// All explainer cards (src/cards/*.json), merged by id. Cards link to cards with {{id|text}}.
const mods = import.meta.glob("./cards/*.json", { eager: true });
export const CARDS = {};
for (const m of Object.values(mods)) {
  for (const c of m.default || m) if (c && c.id) CARDS[c.id] = c;
}
export const LINK_RE = /\{\{([a-z0-9-]+)(?:\|([^}]*))?\}\}/g;
export function splitText(text) {
  const out = []; let last = 0; let m;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index) });
    out.push({ id: m[1], t: m[2] || (CARDS[m[1]]?.title ?? m[1].replace(/-/g, " ")).toLowerCase() });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}
