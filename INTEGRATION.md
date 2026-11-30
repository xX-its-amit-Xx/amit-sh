# amit.sh — Self-Update & Integration Guide

The site is **living and self-updating**. Content comes from two places:

1. **`src/data.js`** — the hand-written source of truth (edit + push to change the site).
2. **External sources** — GitHub, Substack, Notion, and an Obsidian vault, pulled
   in automatically at **build time** and written to `src/generated/*.json`.

**Vercel** hosts the site (<https://amit-sh.vercel.app>) and rebuilds on every push
**and daily at noon UTC** (a Vercel Cron → `api/rebuild.js` → Deploy Hook), so posts/repos/
notes appear on their own without you touching code.

```
  integrations.config.json   ← non-secret settings you edit (handles, usernames)
  Vercel environment variables ← tokens (NOTION_TOKEN, VAULT_TOKEN, …) — never in code
        │
        ▼
  scripts/build-data.mjs      ← runs before `vite build` (npm "prebuild" hook)
        │  each source isolated in try/catch — a failure keeps the last good copy
        ▼
  src/generated/*.json        ← blog / github / wellness / graph
        │
        ▼
  the pages read these; if empty, they fall back to data.js defaults
```

**Nothing breaks if a source is down or unconfigured** — the build always
succeeds and ships the last good data.

---

## Status of each integration

| Source | State | What's needed |
|---|---|---|
| **GitHub repos** | ✅ Live | Nothing — working now |
| **Substack blog** | 🟡 Wired, waiting on posts | Confirm publication subdomain; publish a post |
| **Notion** (wellness) | ⚙️ Ready, needs secrets | Steps in §3 below |
| **Obsidian** (graph) | ⚙️ Ready, needs vault repo | Steps in §4 below |

---

## 1. GitHub repos — done ✅

The Projects page shows:
- **A rotating carousel of "featured" repos** = repos you **own and have starred**.
  To feature a repo, just **star your own repo** on GitHub. To un-feature it, unstar.
- **All repositories** further down (newest first, forks/archived excluded).

Configured in `integrations.config.json` → `github`. Currently featuring:
`pxr-effector-uncoupling, BayesBio, ATAC-QC, scRNA-flow, OmicsQC, amit-sh`.
(If you don't want the website's own repo shown, unstar `amit-sh`.)

No token required, but the deploy passes the built-in `GITHUB_TOKEN` to raise API
rate limits. Nothing for you to do.

---

## 2. Substack blog — 🟡 almost there

Configured in `integrations.config.json` → `substack.publication` (currently
`knowledgegraphlover`). The build reads `https://<publication>.substack.com/feed`.

Right now that feed returns **0 posts** — either the publication has no posts yet,
or your posts live on a different subdomain than the profile `@knowledgegraphlover`.

**To finish:**
1. Publish at least one post on Substack.
2. Open your **publication's** home page and check its subdomain (the part before
   `.substack.com`). If it isn't `knowledgegraphlover`, update
   `substack.publication` in `integrations.config.json` and push.
3. That's it — posts then appear on the Blog page automatically (title, date,
   excerpt, link), refreshed on every build.

Until a post exists, the Blog page shows a tasteful "follow on Substack" card.

---

## 3. Notion → Wellness (recipes and their pictures) — ⚙️ step by step

The fetcher (`scripts/fetch-notion.mjs`) reads **one** Notion database, the recipe
database named in `integrations.config.json` → `notion.mealsDbId`, and renders it
as the recipe list on the Wellness page. Until a token is set, the build uses the
recipe list and pictures committed in this repository.

### What gets published (and what never does)
The Notion workspace is private and this site is public, so the fetcher is strict.
The full rules are at the top of `scripts/fetch-notion.mjs`; in short:
- **Name and macro line.** A recipe already in `src/generated/wellness.json` keeps
  the text committed there. A new recipe is shown with an automatically cleaned
  name (batch counts like "(×3)" and trailing notes like "— NO PEAS" removed) and a
  detail line rebuilt from the macro numbers only. To change the wording of any
  recipe, edit its row in `wellness.json` and push.
- **Never published:** ingredients, recipe steps, notes, rating, prep slot, or any
  column not listed in `notion.mealFacets`.
- **Pictures.** Only an image whose caption starts with "AI-generated" is taken
  from a recipe page; it is downloaded during the build, shrunk to 480 px and
  bundled (Notion's own file links expire after about an hour). A picture already
  in `src/assets/recipes/<page id>.webp` wins.
- **Hiding a recipe.** Add its page id to `notion.mealsHide`.
- **Workout page.** Not fetched unless `notion.publishWorkout` is set to `true`.

### Step 1 — Create a Notion integration
1. Go to <https://www.notion.so/my-integrations> → **New integration**.
2. Name it `amit-sh site`, pick your workspace, **Internal** integration.
3. Under **Capabilities**, tick "Read content" only. Save.
4. Copy the **Internal Integration Secret** (starts with `ntn_` or `secret_`).
   Treat it like a password: it goes into Vercel in Step 3 and nowhere else.

### Step 2 — Share the recipe database, and only that, with the integration
Open the 🍽️ Meal Plan & Recipe Database as a full page → top-right **⋯** →
**Connections** → select `amit-sh site`. Without this the API sees nothing.
Do not connect any other page: the integration can read whatever it is connected to.

### Step 3 — Add the secret to Vercel
Vercel → project `amit-sh` → **Settings → Environment Variables** → add
`NOTION_TOKEN` with the secret from Step 1, for Production (and Preview if you
want preview builds to fetch too).

### Step 4 — Turn on the daily rebuild
The site only changes when it is rebuilt.
1. Vercel → project → **Settings → Git → Deploy Hooks** → create a hook named
   `daily` for branch `main`; copy its URL.
2. Add two more environment variables: `DEPLOY_HOOK_URL` (that URL) and
   `CRON_SECRET` (any long random string; it stops strangers from triggering
   rebuilds).
`vercel.json` already calls `/api/rebuild` every day at 12:00 UTC.

### Step 5 — Trigger a build and read its log
Vercel → **Deployments → Redeploy**. In the build log look for
`[build-data] notion: N recipes (M new, shown with auto-cleaned text)` and
`[build-data] recipe images: …`. If it says `notion 404` or `notion 401`, the
database is not connected (Step 2) or the token is wrong (Step 3); the site keeps
its last good list either way.

## 4. Obsidian → knowledge graph — ⚙️ when your vault is ready

The graph on the Home page is currently the hand-written one in `data.js`. Once
you point the build at a vault repo, it **regenerates the graph from your notes**
and takes over automatically (`src/data.js` prefers the generated graph when it exists).

### Step 1 — Put the vault in a GitHub repo
Keep editing in Obsidian; commit/push the vault to a repo (e.g. `xX-its-amit-Xx/brain`).

### Step 2 — Point the site at it
In `integrations.config.json` → `obsidian.repo`, set `"owner/repo"` and `branch`.
If the repo is **private**, also create a fine-grained token (Settings → Developer
settings → Fine-grained tokens; **Contents: read-only**, that repo only) and add
it as GitHub secret **`VAULT_TOKEN`**.

### Step 3 — Mark notes for the graph (conventions)
The parser (`scripts/fetch-obsidian.mjs`) only includes notes you opt in. In a
note's frontmatter:
```markdown
---
site: true            # required — only these notes appear (private notes stay private)
category: research    # self | research | project | community | skill | value | life  → node color
page: Work            # optional — makes the node click through to that site section
blurb: ML for TPD.    # optional — hover text (else the first non-heading line is used)
size: 2               # optional — node size (default 1.5; "me" should be biggest)
symbol: trophy        # optional — 3D symbol override (see SYMBOL_NAMES in src/symbols3d.js);
                      #   otherwise picked automatically from the title/blurb keywords
---
# UCB Biosciences
Working on [[Cheminformatics]] and [[ML]]…
```
Every `[[wikilink]]` between two `site: true` notes becomes an **edge**. Name one
central note `Amit` with `category: self` and it becomes the hub. The graph
self-lays-out — no coordinates to manage. New notes even become new `NODE.LINK`
puzzles for free.

Verified: the parser correctly ignores non-`site:true` notes and de-duplicates
edges, so your private thoughts never leak.

---

## 5. Where things live

| File | Responsibility |
|---|---|
| `integrations.config.json` | non-secret handles/usernames you edit |
| `scripts/build-data.mjs` | orchestrator (runs before build, never fails the build) |
| `scripts/fetch-*.mjs` | one fetcher per source (github/blog/notion/obsidian) |
| `src/generated/*.json` | committed data snapshots (fallback + initial state) |
| `src/data.js` | hand-written content + graph + personas + achievements |
| `src/pages.jsx` | pages; read generated JSON, fall back to `data.js` |
| Vercel project `amit-sh` | builds every push: `main` → production, other branches → preview URLs |
| `vercel.json` + `api/rebuild.js` | daily 12:00 UTC rebuild via a Deploy Hook |
| `.github/workflows/deploy.yml` | only redirects the old github.io/amit-sh address to Vercel |

### Everyday updates
- **Content** (jobs, projects, bio): edit `src/data.js`, push.
- **Repos**: star/unstar on GitHub — nothing else.
- **Blog**: just write on Substack.
- **Wellness**: edit your Notion databases.
- **Graph**: edit your Obsidian vault and push it.

Everything is picked up on the next build (push, manual, or the daily cron).

---

## 6. Tracking LinkedIn posts & "ideas I'm interested in" (an Updates feed)

The goal: a live **"Now / Updates"** strip on the site that reflects what you're
posting and thinking about, without manual copy-paste. Reuse the same build-time
pattern (`scripts/fetch-*.mjs` → `src/generated/updates.json` → a page section).

### LinkedIn — the honest version
LinkedIn has **no official public feed** for personal posts (their API needs an
approved OAuth app, and scraping violates their ToS). So don't fetch LinkedIn
directly. Three ToS-safe options, best first:

1. **Notion "Updates" database (recommended).** Keep a simple database:
   `Title`, `Detail`, `Link`, `Date`, `Type` (post / idea / milestone). When you
   post on LinkedIn, drop a one-line row in Notion (or automate it — next option).
   A `fetch-updates.mjs` (copy of `fetch-notion.mjs`) renders it as a feed. Fully
   in your control, ToS-clean, and doubles as your idea inbox.
2. **Zapier / Make automation (automated + safe).** Trigger: "New LinkedIn post
   by me" → Action: "Create Notion row." Now the Updates database fills itself,
   and the site picks it up on the daily build. Zero manual work after setup.
3. **RSS bridge (fastest, least robust).** Services like `rss.app` generate an
   RSS URL from a public LinkedIn profile. Add it to `integrations.config.json`
   → `updates.feed` and reuse the Substack RSS parser. These bridges break when
   LinkedIn changes markup, so treat it as best-effort.

### Ideas / interests
Model interests as first-class content so they can show as a feed **and** as graph
nodes. Two low-effort sources:
- an **Obsidian note per idea** with `site: true` + `category: value` (or a new
  `interest` category) → they appear in the knowledge graph automatically; or
- an **"Exploring" Notion database** → rendered as a "Currently exploring" list on
  Home or Blog.

Either way it becomes part of the living map — someone can literally watch your
interests connect to your work in the graph.

## 7. Making bullets "modern to match" (optional AI polish step)

Raw LinkedIn blurbs and idea notes rarely match the site's tight, witty,
action-verb voice. Add a build-time pass that **rewrites incoming text into
on-brand bullets** using the Claude API, so everything reads consistently without
you hand-editing each item.

Sketch — `scripts/polish.mjs`, run inside `build-data.mjs` after the fetchers:
```js
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env/secret

const VOICE = `You rewrite career/update blurbs in Amit Shenoy's voice:
concise, one line each, lead with a strong action verb, end with a concrete
outcome or number when available, dry wit allowed, no buzzword soup. Return JSON
{"bullets": string[]}.`;

export async function polish(rawText) {
  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",   // cheap + fast is plenty here
    max_tokens: 400,
    system: VOICE,
    messages: [{ role: "user", content: rawText }],
  });
  return JSON.parse(msg.content[0].text).bullets;
}
```
Notes:
- Store the key as GitHub secret **`ANTHROPIC_API_KEY`**; `npm i @anthropic-ai/sdk`.
- **Cache by content hash** (write `polished[hash] = bullets` to a JSON) so a given
  post is only rewritten once — the daily build then spends ~0 tokens on unchanged
  items. Only new/edited text hits the API.
- Keep the raw text too, so you can always fall back or diff.
- Same trick can auto-generate a node `blurb:` for new Obsidian notes that lack one.

This closes the loop: you post a rough thought on LinkedIn → it lands in Notion →
the build polishes it into a crisp, on-brand bullet → it shows up on the site and,
if you tagged it, as a new node in your knowledge graph. Hands-off and consistent.

---

## 8. Suggestion form → Notion (with bot protection)

**Why it needs a helper:** the site is static (no server of its own). A browser can't hold
your Notion token or write to Notion directly without exposing the secret. So a
tiny serverless function sits in between. Code is in `workers/` (a free Cloudflare
Worker).

### Set it up (once, ~10 min)
1. **Create a "Suggestions" database** in Notion (just needs a Title/Name column;
   details go into each page's body). Share it with your `amit-sh-recs` integration
   (⋯ → Connections).
2. **Install Wrangler** and deploy the Worker:
   ```bash
   npm i -g wrangler
   cd workers
   wrangler deploy
   wrangler secret put NOTION_TOKEN            # your integration secret
   wrangler secret put NOTION_SUGGESTIONS_DB   # the Suggestions database id
   ```
3. **Lock the origin:** `ALLOWED_ORIGIN` must be your site, `https://amit-sh.vercel.app`
   (already set in `workers/wrangler.toml` and, as of Oct 2026, in the Cloudflare
   dashboard → Workers & Pages → amit-sh-recipe-form → Settings → Variables).
   If you ever move domains, change it there; no redeploy of the site needed.
4. **Point the form at it:** set `FORM_ENDPOINT` in `src/pages.jsx` to the Worker
   URL Wrangler prints (e.g. `https://amit-sh-recipe-form.<you>.workers.dev`).
   Push. Submissions now create Notion pages.

Until `FORM_ENDPOINT` is set, the form just shows a local "thank you" and posts
nowhere — so nothing is broken in the meantime.

### Keeping bots out (layered, all in the Worker)
- **Honeypot (already live):** the form has a hidden `website` field. Humans leave
  it blank; bots fill it. The Worker silently drops those. Zero friction.
- **Cloudflare Turnstile (recommended):** a free, privacy-friendly CAPTCHA. Create
  a widget in the Cloudflare dashboard, `wrangler secret put TURNSTILE_SECRET`,
  add the Turnstile script + widget to the form, and send its token as `token` in
  the POST. The Worker rejects requests without a valid token.
- **Length caps & required fields:** enforced server-side in the Worker.
- **Rate limiting (optional):** uncomment the KV binding in `wrangler.toml` to cap
  each IP to 5 submissions/hour.

> Prefer zero code? A form backend like **Formspree** or **Basin** gives you an
> endpoint + built-in spam filtering; pipe it to Notion via Zapier. Less control,
> but no Worker to maintain.

## 9. Auto-updating Projects (and the LinkedIn question)

The Projects page already self-updates from **GitHub**: it merges your curated
projects (in `src/data.js`) with your public repos, auto-classifies each into a
subsection (bioinformatics / cheminformatics / wet lab / engineering) via
`classifyRepo()`, and tags it by type (research / class / repo / hackathon /
product). Star your own repo to feature it in the carousel.

**LinkedIn, honestly:** there's no public API for personal LinkedIn posts/projects
(their API needs an approved OAuth app; scraping breaks their ToS). So the site
can't pull LinkedIn directly. The robust, ToS-safe equivalent — and the one I'd
recommend — is a **Notion "Projects" database** that the build reads, exactly like
meals:
- Columns: `Name`, `Description`, `Area` (select: bioinformatics/…/engineering),
  `Type` (select: class/hackathon/…), `Link`, `Featured` (checkbox).
- A `fetch-projects.mjs` (copy of the meals query in `fetch-notion.mjs`) writes
  `src/generated/projects.json`; the Projects page merges it in with the curated +
  GitHub lists.
- Now you add a project once in Notion (or auto-create a row from LinkedIn via a
  Zapier "new post → Notion row" rule, per §6) and it appears on the next build.

To classify a **hackathon** or **class project** that lives only on GitHub, add a
GitHub **topic** like `hackathon` or `coursework` to the repo — `classifyRepo` and
the type filter can key off topics.

---

## 10. Proposal: "tell it once" auto-updates (hackathons, papers, roles, posts)

**Goal:** you win a hackathon, read a paper, start a role, or publish a post, and
the site updates itself: a new node in the knowledge graph, a card in Projects or
Work, an item in the Blog feed. No hand-editing React.

### The core idea: one "life log" file, many ways to write to it

Add a single data file, `src/content/updates.json`. Each entry is one event:

```json
{
  "date": "2026-10-12",
  "type": "hackathon",              // hackathon | paper | role | award | post | project
  "title": "HackMIT — 2nd place",
  "blurb": "Built an agent that triages lab protocols.",
  "link": "https://devpost.com/…",
  "graph": { "cat": "project", "connectsTo": ["ml", "broad"] }
}
```

The build (`scripts/build-data.mjs`) then fans each entry out automatically:
- **Knowledge graph:** every entry with `graph` becomes a node wired to
  `connectsTo`. Its 3D symbol is picked by keyword (`symbols3d.js`), so
  "hackathon / 2nd place" gets a trophy and "paper / preprint" gets a stack of
  papers with a magnifying glass, with no extra config.
- **Projects:** `hackathon` / `project` entries become project cards.
- **Work:** `role` entries become experience cards.
- **Blog → "Now" strip:** the newest entries of any type show as a feed.

Nothing else needs to change when you add an entry. The file is the whole
interface.

### Three ways to write to it (pick any, or all)

| Channel | How it feels | How it works |
|---|---|---|
| **A. Message Claude** (recommended) | From the Claude app on your phone: *"Add: placed 2nd at HackMIT with Priya, link …"* | A Claude Code cloud session on this repo appends the entry, runs the build to check it, and pushes to `main`. The deploy workflow publishes it in ~2 min. |
| **B. GitHub issue** | GitHub mobile → *New issue → "Site update"* template → fill 3 fields | A GitHub Action (Claude Code GitHub Action, or a small script) turns the issue into a commit on `updates.json`, then closes the issue. Good when you want a paper trail. |
| **C. Notion database** | Add a row to an "Updates" database (like your existing Blogmaker Ideas/Posts) | `scripts/fetch-updates.mjs` (same pattern as `fetch-notion.mjs`) pulls rows marked `Publish ✓` on every build. Best if you already live in Notion. |

A is the lowest-friction option. It uses the same kind of session that made this
change, and Claude can also write the polished blurb and choose sensible `connectsTo`
edges.

### Blog auto-population

- **Substack is already wired:** posts appear via RSS on every build. The only
  gap is freshness. The Vercel cron rebuilds daily (Vercel's Hobby plan allows
  one cron run per day; Pro allows more frequent schedules).
- **LinkedIn has no public feed for personal posts** (the official API needs an
  approved app, and scraping breaks LinkedIn's Terms of Service). ToS-safe routes, best first:
  1. **Write once, publish from Substack.** Draft in Notion → publish on
     Substack → share the Substack link on LinkedIn. The site picks it up from
     RSS, and LinkedIn gets the same post.
  2. **Automation:** a Zapier/Make zap "new LinkedIn post → new Notion Updates
     row" (check whether your plan supports *personal-profile* triggers) feeds
     channel C.
  3. **RSS bridge** (e.g. rss.app) for your LinkedIn profile → add it as a second
     feed in `fetch-blog.mjs`. Fastest to set up, and it breaks whenever LinkedIn
     changes its HTML.
- **Instant publishing (optional):** any tool that can make an HTTP call (Zapier's
  "new RSS item", a Notion button) can POST to the Vercel Deploy Hook URL to
  rebuild immediately instead of waiting for the cron.

### Suggested rollout
1. Add `updates.json` + the fan-out in `build-data.mjs` (small change; no new deps).
2. (Optional) Upgrade the rebuild cadence if daily isn't fresh enough.
3. Use channel A for a week; add B or C only if you find yourself wanting them.

### Weekly Notion sync (agents → Notion → site)

Your job-search / hackathon / news agents already write to Notion, so Notion can
be the **inbox**, with a weekly Claude run as the **publisher**:

1. **A "🌐 Site Updates" Notion database** that agents append to. Columns:
   `Title` · `Type` (hackathon / paper / role / award / post / project) · `Date` ·
   `Summary` · `Link` · `Connects to` (text: graph node ids like `ml, broad`) ·
   `Status` (Draft → Ready → Published).
2. **Agents write rows as `Draft`**, or as `Ready` for low-risk types (a paper you
   read). You flip anything sensitive (placements, roles) to `Ready` yourself, so
   nothing reaches your public site unless you or a rule approved it.
3. **A weekly Claude Code Routine** (Saturdays ~6 AM ET, set up in Sept 2026) reads `Ready`
   rows, adds them to the site data (projects/work/graph), runs the build to
   make sure nothing breaks, pushes (or opens a PR for review), and marks each
   row `Published` with the date, then emails a summary (or "no changes") to
   shenoy.am@northeastern.edu. It publishes straight to `main`.

   Database: <https://app.notion.com/p/e9326c38f6f847c6a53adc61531df480> (under Personal Home).
   **Telling an agent to use it:** "When you have a notable update for Amit's website
   (hackathon result, new role, paper, award, post), add a row to the Notion database
   🌐 Site Updates with Title, Type, Date, Summary (plain facts), Link, Source = your name,
   and Status = Draft. Never set Status to Ready."

This complements channel A: message Claude for anything urgent, and let the
weekly run sweep up everything else.

---

## 11. The "ask about Amit" chatbot (Groq)

The floating 💬 on every page is `src/chat.jsx`. It posts to the site's own
Vercel Function, `api/chat.js`, which holds your **Groq API key** as an
environment variable and relays to Groq's chat API with a fixed persona prompt.

**Why a server function?** Anything in the page's JavaScript can be read by any
visitor, so a key there would be copied and drained. The function keeps it
server-side, accepts only same-site requests, caps message length/history, and
applies a best-effort per-IP limit.

### Turn it on
Vercel → project **amit-sh** → Settings → Environment Variables → add
`GROQ_API_KEY` (from console.groq.com → API Keys), then redeploy. Optional:
`GROQ_MODEL` to pick a different Groq model.

Until the key is set, the widget runs in "offline mode": the suggested hype/roast
questions have hand-written answers; free-form questions get a friendly reply.

### Editing it
- **Facts:** `public/chat-facts.txt` (one `- ` line per fact), bundled into the
  function at build time. The weekly Notion sync appends new facts automatically.
- **Personality/rules:** the `SYSTEM` prompt in `api/chat.js`.
- **Suggested questions + offline answers:** the `HYPE` and `ROAST` lists in `src/chat.jsx`.

### What the bot can look up (retrieval)
At build time `scripts/fetch-knowledge.mjs` collects text into `api/_knowledge.js`:
- **Other sites** listed in `integrations.config.json → chatKnowledge.sites`
  (Rooftop Rangers, Route9WebCo, Just Another Studios). Pages are read as plain
  HTML; content a site draws with JavaScript needs its data file in `extraScripts`.
- **Recipes** from the Notion meal database (`src/generated/wellness.json`).
- **Workout plan** from the Notion page in `notion.workoutPageId` (needs `NOTION_TOKEN`).

Per question, `api/chat.js` scores every passage with TF-IDF and adds the best few
to the prompt as REFERENCE. Visit `/api/chat` in a browser to see how many passages
each source contributed (no content shown). The daily rebuild keeps it fresh.
To add a source, add a site to `chatKnowledge.sites` and push.

---

## 12. Hosting, previews, and secrets (Vercel)

- **Production:** every push to `main` deploys to <https://amit-sh.vercel.app>.
- **Previews:** every push to any other branch gets its own URL, listed in the Vercel
  dashboard (and on GitHub next to the commit). Preview URLs require logging in
  to Vercel (Deployment Protection), so drafts stay private; production is public.
- **Daily refresh:** `vercel.json` runs `/api/rebuild` at 12:00 UTC, which pings the
  Deploy Hook in `DEPLOY_HOOK_URL`. `CRON_SECRET` blocks outside callers.
- **Secrets** (Notion, vault, etc.) now live in Vercel → Settings → Environment
  Variables. Changes apply to the *next* build.
- **Old address:** `.github/workflows/deploy.yml` publishes a redirect page to
  GitHub Pages so old `xx-its-amit-xx.github.io/amit-sh` links forward here.
