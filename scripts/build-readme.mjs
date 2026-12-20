// Writes profile/README.md (the GitHub profile page) from src/profile.json.
// The site reads the same JSON, so the two cannot drift. Never edit the README by hand.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const p = JSON.parse(await readFile(new URL("src/profile.json", root), "utf8"));

const link = (x) => `[${x.name}](${x.url})`;
const item = (x) => `- **${link(x)}**: ${x.what}${x.extra ? ` Also: ${link(x.extra)}.` : ""}`;

const out = [
  `# ${p.name}`, "", `> *Mission: ${p.mission}*`, "", p.intro, "",
  `**${p.location}** • [${p.email}](mailto:${p.email}) • [LinkedIn](${p.linkedin}) • [Website](${p.site})`,
  "", "---", "", "## Experience", "",
  "| Where | When | What | Public examples |", "|---|---|---|---|",
  ...p.experience.map((e) =>
    `| **${e.short}** | ${e.time} | ${e.what} | ${e.examples.length ? e.examples.map(link).join(", ") : "none public"} |`),
  "", "*Linked examples are my own public side work or proposed open-source changes, not lab results.*", "",
];
for (const s of p.sections) {
  out.push(`## ${s.icon} ${s.title}`, "", s.intro, "");
  out.push(...(s.public.length ? s.public.map(item) : ["- No public example yet."]), "");
  if (s.private.length) {
    out.push(`**${s.privateLabel || "Private work in progress"}:** ` + s.private.map((x) => `*${x.name}* (${x.what.replace(/\.$/, "")})`).join("; ") + ".", "");
  }
}
if (p.featured?.length) out.push("## In the news", "", ...p.featured.map((f) => `- **[${f.title}](${f.url})**, ${f.outlet}, ${f.date}. ${f.what}`), "");
out.push("---", "", "## What I'm interested in", "", ...p.interests.flatMap((t) => [t, ""]));
out.push("## Conference presentations", "", ...p.presentations.map((t) => `- ${t}`), "");
out.push("## Tech stack", "", p.stack, "", "---", "", `*"${p.quote}"*`, "");

await mkdir(new URL("profile/", root), { recursive: true });
await writeFile(new URL("profile/README.md", root), out.join("\n"));
console.log("wrote profile/README.md");
