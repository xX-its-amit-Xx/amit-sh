// Pull Notion content at build time:
//   • recipe database → rows with facets (for the same filters as Notion)
//   • recipe pictures → src/assets/recipes/<page id>.webp
//   • workout page    → the page's block tree (OFF unless notion.publishWorkout is true)
// Requires NOTION_TOKEN. Without it every function here skips and the build
// keeps the JSON and pictures committed in the repository.
//
// PUBLISHING RULES (this site is public; the Notion workspace is private):
//   1. Only the database named in config (notion.mealsDbId) is read. There is
//      no search-by-keyword: a database that merely happens to be shared with
//      the integration is never published.
//   2. A recipe's name and detail line are never copied raw. A recipe already
//      in the committed wellness.json keeps that committed (hand-checked) text.
//      A recipe that is new gets cleanName()/cleanDetail(): batch counts and
//      working notes are stripped, and the detail line is rebuilt from the
//      macro numbers only. Ingredients, steps and notes are never published.
//   3. Only the facets listed in notion.mealFacets are exported.
//   4. Rows whose name marks them as junk, or whose id is in notion.mealsHide,
//      are left out.
//   5. A picture is taken from a recipe page only if its caption starts with
//      "AI-generated" (the caption the image sweep writes). Any other image
//      on the page (say, a personal photo) is ignored.
//   6. The workout page and any workouts database are not fetched unless
//      notion.publishWorkout is true.
import { mkdir, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { log, readGenerated } from "./lib.mjs";

const NOTION_VERSION = "2022-06-28";
const IMAGE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "assets", "recipes");
const DEFAULT_FACETS = ["Category", "Cuisine Tags", "Flavor Profile", "Key Micronutrients"];
const headers = (token) => ({ Authorization: `Bearer ${token}`, "Notion-Version": NOTION_VERSION, "Content-Type": "application/json" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function plain(prop) {
  if (!prop) return "";
  if (prop.title) return prop.title.map((t) => t.plain_text).join("");
  if (prop.rich_text) return prop.rich_text.map((t) => t.plain_text).join("");
  return "";
}

// 32-hex Notion page id from a page id or a page link: the LAST 32 hex characters.
// Anchored at the end on purpose: in ".../Peanut-Sauce-359b..." the letters "ce"
// are hex too, and an unanchored match would start early and return the wrong id.
export const pageId = (s) => String(s || "").replace(/-/g, "").match(/([0-9a-f]{32})(?:[?#].*)?$/)?.[1] || null;

// One request with a polite retry when Notion says "slow down" (HTTP 429).
async function notion(url, token, init = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { ...init, headers: headers(token) });
    if (res.status === 429 && attempt < 4) { await sleep(1000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(`notion ${res.status} for ${new URL(url).pathname}`);
    return res.json();
  }
}

// ── Cleaning: what a new recipe is allowed to show ───────────────────────────
const JUNK_ROW = /delete me|not a recipe|🗑/i;
const NOTE_TAIL = /no peas|label check|rewrite|check|allerg|warning|⚠/i;

export function cleanName(raw) {
  let s = String(raw || "");
  s = s.replace(/\s*\([^()]*×[^()]*\)/g, "");              // "(×3)", "(×4 — Tuesday batch)"
  const parts = s.split(/\s+—\s+/);                         // em-dash separated tail notes
  while (parts.length > 1) {
    const tail = parts[parts.length - 1];
    const shouting = /[A-Z]/.test(tail) && tail === tail.toUpperCase();
    if (NOTE_TAIL.test(tail) || shouting) parts.pop(); else break;
  }
  s = parts.join(" — ");
  return s.replace(/[⚠️]/g, "").replace(/\s{2,}/g, " ").trim();
}

// Rebuild the detail line from the macro numbers alone; anything else in the
// field (training notes, shopping notes, reminders) is dropped.
export function cleanDetail(raw) {
  const s = String(raw || "");
  const num = "(~?\\d+(?:\\.\\d+)?)";
  const grab = (word) =>
    s.match(new RegExp(`${num}\\s*g\\s*${word}`, "i"))?.[1] || s.match(new RegExp(`${word}s?:?\\s*${num}\\s*g`, "i"))?.[1];
  const protein = grab("protein"), carb = grab("carb"), fat = grab("fat");
  const kcal = s.match(new RegExp(`${num}\\s*kcal`, "i"))?.[1];
  if (!protein) return "";
  return [`Protein ${protein} g`, carb && `Carbs ${carb} g`, fat && `Fat ${fat} g`, kcal && `${kcal} kcal`].filter(Boolean).join(" · ");
}

function facetsOf(props, allowed) {
  const f = {};
  for (const k of allowed) {
    const pr = props[k];
    if (!pr) continue;
    if (pr.type === "multi_select") { const v = pr.multi_select.map((o) => o.name); if (v.length) f[k] = v; }
    else if (pr.type === "select" && pr.select) f[k] = [pr.select.name];
    else if (pr.type === "status" && pr.status) f[k] = [pr.status.name];
  }
  return f;
}

async function queryRecipes(dbId, token, n, approved) {
  const pages = [];
  let cursor;
  do {
    const j = await notion(`https://api.notion.com/v1/databases/${dbId}/query`, token, {
      method: "POST", body: JSON.stringify({ page_size: 100, start_cursor: cursor }),
    });
    pages.push(...j.results);
    cursor = j.has_more ? j.next_cursor : null;
  } while (cursor);

  const allowed = n.mealFacets || DEFAULT_FACETS;
  const hide = new Set((n.mealsHide || []).map(pageId));
  const meals = [];
  let fresh = 0;
  for (const page of pages) {
    const id = pageId(page.id);
    const props = page.properties || {};
    const nameKey = Object.keys(props).find((k) => props[k].type === "title") || "Name";
    const rawName = plain(props[nameKey]);
    if (!id || !rawName || JUNK_ROW.test(rawName) || hide.has(id)) continue;
    const known = approved.get(id);
    if (!known) fresh += 1;
    const name = known ? known.name : cleanName(rawName);
    if (!name) continue;
    const facets = facetsOf(props, allowed);
    meals.push({
      name,
      detail: known ? known.detail : cleanDetail(plain(props["Estimated Macros"])),
      tags: [...new Set(Object.values(facets).flat())].slice(0, 6),
      facets,
      link: `https://app.notion.com/p/${id}`,
    });
  }
  log(`notion: ${meals.length} recipes (${fresh} new, shown with auto-cleaned text)`);
  return meals;
}

// ── Recipe pictures ──────────────────────────────────────────────────────────
const exists = (p) => access(p).then(() => true, () => false);

async function firstGeneratedImage(id, token) {
  const j = await notion(`https://api.notion.com/v1/blocks/${id}/children?page_size=30`, token);
  for (const b of j.results || []) {
    if (b.type !== "image") continue;
    const caption = (b.image.caption || []).map((t) => t.plain_text).join("").trim();
    if (!/^AI-generated/i.test(caption)) continue;
    return b.image.file?.url || b.image.external?.url || null;
  }
  return null;
}

// Download each missing picture while its signed Notion link is still valid
// (they expire after about an hour), shrink it, and write it where Vite will
// bundle it. Pictures already committed to the repository are left alone.
async function fetchRecipeImages(meals, token) {
  let sharp;
  try { sharp = (await import("sharp")).default; }
  catch { log("recipe images: 'sharp' not installed, skipping picture download"); return; }
  await mkdir(IMAGE_DIR, { recursive: true });
  let made = 0, none = 0, failed = 0;
  for (const m of meals) {
    const id = pageId(m.link);
    const out = join(IMAGE_DIR, `${id}.webp`);
    if (await exists(out)) continue;
    try {
      const url = await firstGeneratedImage(id, token);
      if (!url) { none += 1; }
      else {
        const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
        if (!res.ok) throw new Error(`download ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 12 * 1024 * 1024) throw new Error("larger than 12 MB");
        await writeFile(out, await sharp(buf).resize({ width: 480 }).webp({ quality: 74 }).toBuffer());
        made += 1;
      }
    } catch (e) { failed += 1; log(`recipe images: ${m.name} — ${e.message}`); }
    await sleep(350); // Notion allows about three requests a second
  }
  log(`recipe images: ${made} downloaded, ${none} recipes without a generated picture, ${failed} failed`);
}

// ── Workout page → block tree (only when notion.publishWorkout is true) ──────
const rich = (rt) => (rt || []).map((t) => ({
  t: t.plain_text, b: !!t.annotations?.bold, i: !!t.annotations?.italic,
  c: !!t.annotations?.code, s: !!t.annotations?.strikethrough, href: t.href || null,
}));

function serializeBlock(b) {
  const type = b.type;
  const d = b[type] || {};
  const node = { type };
  if (d.rich_text) node.rt = rich(d.rich_text);
  if (type === "to_do") node.checked = !!d.checked;
  if (type === "code") node.language = d.language || "";
  if (type === "child_page") node.title = d.title || "";
  if (type === "callout") node.icon = d.icon?.emoji || "💡";
  if (type === "table") { node.width = d.table_width; node.hasHeader = !!d.has_column_header; }
  if (type === "table_row") node.cells = (d.cells || []).map((c) => rich(c));
  if (type === "image") { node.url = d.file?.url || d.external?.url || null; node.caption = rich(d.caption); }
  return node;
}

async function fetchBlocks(blockId, token, depth, budget) {
  const out = [];
  let cursor;
  do {
    const url = new URL(`https://api.notion.com/v1/blocks/${blockId}/children`);
    url.searchParams.set("page_size", "100");
    if (cursor) url.searchParams.set("start_cursor", cursor);
    const j = await notion(url.href, token);
    out.push(...j.results);
    cursor = j.has_more ? j.next_cursor : null;
  } while (cursor);

  const nodes = [];
  for (const b of out) {
    if (budget.n <= 0) break;
    budget.n -= 1;
    const node = serializeBlock(b);
    if ((b.has_children || b.type === "child_page") && depth > 0) {
      node.children = await fetchBlocks(b.id, token, depth - 1, budget);
    }
    nodes.push(node);
  }
  return nodes;
}

export async function fetchWorkout(cfg) {
  const token = process.env.NOTION_TOKEN;
  const n = cfg.notion || {};
  if (n.publishWorkout !== true) { log("workout: not published (notion.publishWorkout is not true), skipping"); return null; }
  if (!token || !n.workoutPageId) { log("workout: token or workoutPageId missing, skipping"); return null; }
  const budget = { n: 600 };
  const blocks = await fetchBlocks(n.workoutPageId, token, 4, budget);
  if (!blocks.length) { log("workout: 0 blocks (is the page shared with the integration?)"); return null; }
  log(`workout: ${blocks.length} top-level blocks (${600 - budget.n} total)`);
  return { title: n.workoutTitle || "Periodized Plan", url: n.workoutUrl || null, blocks, fetchedAt: new Date().toISOString() };
}

export async function fetchNotion(cfg) {
  const token = process.env.NOTION_TOKEN;
  if (!token) { log("notion: NOTION_TOKEN missing, skipping"); return null; }
  const n = cfg.notion || {};
  const dbId = process.env[n.mealsDbEnv || "NOTION_MEALS_DB"] || n.mealsDbId;
  if (!dbId) { log("notion: no recipe database id (notion.mealsDbId), skipping"); return null; }

  const committed = (await readGenerated("wellness.json")) || {};
  const approved = new Map((committed.meals || []).map((m) => [pageId(m.link), m]));
  const meals = await queryRecipes(dbId, token, n, approved);

  // A sudden collapse means the wrong database, lost sharing, or an API change:
  // keep the last good copy rather than publish a near-empty page.
  if (meals.length < Math.max(1, approved.size / 2)) {
    throw new Error(`only ${meals.length} recipes came back against ${approved.size} committed`);
  }
  await fetchRecipeImages(meals, token);
  return { meals, workouts: committed.workouts || [], fetchedAt: new Date().toISOString() };
}
