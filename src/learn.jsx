import { useMemo, useState } from "react";
import { palette, MONO, SANS } from "./theme.js";
import { Section, SectionHeader } from "./ui.jsx";
import { CARDS, splitText } from "./cards.js";

// Text with clickable terms. Clicking a term opens its card right under the paragraph; cards open cards.
function Rich({ text, dark, trail, tag = "p", style }) {
  const p = palette(dark);
  const [open, setOpen] = useState([]);
  const parts = useMemo(() => splitText(text || ""), [text]);
  const Tag = tag;
  const toggle = (id) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  return (
    <>
      <Tag style={{ fontFamily: SANS, fontSize: 15, color: p.soft, lineHeight: 1.75, margin: "0 0 10px", ...style }}>
        {parts.map((s, i) => {
          if (!s.id) return <span key={i}>{s.t}</span>;
          const known = !!CARDS[s.id];
          const cyc = trail.includes(s.id);
          const on = open.includes(s.id);
          return (
            <button key={i} onClick={() => known && !cyc && toggle(s.id)} disabled={!known || cyc}
              title={cyc ? "already open above" : known ? "click to open" : "card not written yet"}
              style={{ all: "unset", cursor: known && !cyc ? "pointer" : "default", color: known ? "#C49060" : p.muted, borderBottom: "1px dotted " + (known ? "#C49060" : p.faint), fontWeight: on ? 700 : 500 }}>
              {s.t}
            </button>
          );
        })}
      </Tag>
      {open.map((id) => (
        <CardPanel key={id} id={id} dark={dark} trail={trail} onClose={() => toggle(id)} />
      ))}
    </>
  );
}

function Sources({ c, dark }) {
  const p = palette(dark);
  if (!c.sources?.length) return null;
  return (
    <details style={{ marginTop: 8 }}>
      <summary style={{ fontFamily: MONO, fontSize: 12, color: p.muted, cursor: "pointer" }}>sources ({c.sources.length})</summary>
      <ol style={{ margin: "6px 0 0", paddingLeft: 20 }}>
        {c.sources.map((s, i) => (
          <li key={i} style={{ fontFamily: SANS, fontSize: 12.5, color: p.soft, lineHeight: 1.6, marginBottom: 4 }}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "#C49060" }}>{s.label}</a>
            {s.read && <span style={{ color: p.muted }}> · read: {s.read}</span>}
            {s.supports && <span style={{ color: p.muted }}> · backs: {s.supports}</span>}
          </li>
        ))}
      </ol>
    </details>
  );
}

export function CardPanel({ id, dark, trail = [], onClose }) {
  const p = palette(dark);
  const c = CARDS[id];
  const [deep, setDeep] = useState(false);
  if (!c) return null;
  const t = [...trail, id];
  const extra = [["known", "What is known"], ["unknown", "What is not"], ["best_experiment", "Best experiment today"], ["molecular", "Down to the molecules"], ["why_not_else", "Why this and not the alternatives"], ["also_seen_in", "Same idea, somewhere else"]].filter(([k]) => c[k]);
  return (
    <div style={{ margin: "4px 0 14px", padding: "12px 14px", borderLeft: "3px solid #C49060", background: p.card, borderRadius: "0 8px 8px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <h4 style={{ fontFamily: MONO, fontSize: 14, fontWeight: 700, color: p.fg, margin: "0 0 6px" }}>{c.title}</h4>
        {onClose && <button onClick={onClose} aria-label="close" style={{ all: "unset", cursor: "pointer", fontFamily: MONO, color: p.muted }}>✕</button>}
      </div>
      <Rich text={c.gist} dark={dark} trail={t} style={{ color: p.fg }} />
      {(c.body?.length || extra.length || c.numbers?.length) ? (
        <>
          <button onClick={() => setDeep(!deep)} style={{ all: "unset", cursor: "pointer", fontFamily: MONO, fontSize: 12, color: "#C49060", margin: "2px 0 8px" }}>
            {deep ? "▾ less" : "▸ go deeper"}
          </button>
          {deep && (
            <div>
              {(c.body || []).map((b, i) => <Rich key={i} text={b} dark={dark} trail={t} />)}
              {extra.map(([k, label]) => (
                <div key={k} style={{ margin: "6px 0" }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: p.muted, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
                  <Rich text={c[k]} dark={dark} trail={t} />
                </div>
              ))}
              {c.numbers?.length > 0 && (
                <div style={{ margin: "6px 0" }}>
                  {c.numbers.map((n, i) => (
                    <div key={i} style={{ fontFamily: SANS, fontSize: 13.5, color: p.soft, marginBottom: 4 }}>
                      <b style={{ color: p.fg }}>{n.value}</b> {n.what} <span style={{ color: p.muted }}>(measure: {n.measure}{n.src != null && c.sources?.[n.src] ? `; source ${n.src + 1}` : ""})</span>
                    </div>
                  ))}
                </div>
              )}
              <Sources c={c} dark={dark} />
            </div>
          )}
        </>
      ) : <Sources c={c} dark={dark} />}
    </div>
  );
}

// The three pipelines, laid out in order. Step ids are cards in src/cards/*.json.
export const PIPELINES = [
  { id: "evolution", extras: ["profile-hmm", "dn-ds", "archaeal-gene-acquisitions", "rrna-phylogenetic-marker", "design-build-test-genome", "fba-vs-transposon-essentiality", "mutation-rate-per-genome", "gene-duplication-ddc", "computational-evolution"], icon: "🧬", title: "Evolution", blurb: "How we read the history of life from sequences, back to a minimal cell and the last universal common ancestor.", steps: ["pipeline-overview","pipe-collect","pipe-align","pipe-tree","pipe-date-root","pipe-test"] },
  { id: "evals", extras: ["pass-at-k", "ece-worked-example", "cohens-d-effect-size", "simpsons-paradox", "permutation-test", "benchmark-saturation", "test-set-reuse-adaptive-overfitting", "test-set-label-errors", "ngram-decontamination", "judge-position-bias-swap-test", "evaluating-agents"], icon: "📏", title: "Evals", blurb: "How we find out whether a claim, a model or a designed organism is actually good, and what the metric cannot see.", steps: ["eval-pipeline","eval-step-1-claim","eval-step-2-measure","eval-step-3-split","eval-step-4-baseline","eval-step-5-run-uncertainty","eval-step-6-audit"] },
  { id: "drug", extras: ["enthalpy-entropy-compensation", "phase-success-rates", "glycans-lectins"], icon: "💊", title: "Drug discovery", blurb: "From a protein target to an approved medicine, with the attrition at each gate.", steps: ["pipe-1-target","pipe-2-hits","pipe-3-leads","pipe-4-candidate","pipe-5-trials","pipe-6-approval"] },
  { id: "unread", extras: [], icon: "🔭", title: "What we can't read yet", blurb: "How much of biology we still cannot read: each number is fetched from its primary source, with what was counted and when. Where a number could not be pinned, it says so.", steps: ["unread-overview","unread-unsampled-tree","unread-luca-genes","unread-syn3a-unknown","unread-noncoding-transcripts","unread-disordered-regions","unread-duf-domains","unread-uncharacterised-proteins","unread-vus","unread-interactome","unread-ptmome"] },
];

export function LearnPage({ dark }) {
  const p = palette(dark);
  const [q, setQ] = useState("");
  const [pl, setPl] = useState(PIPELINES[0].id);
  const [pick, setPick] = useState(null);
  const [exPick, setExPick] = useState(null);
  const all = Object.values(CARDS);
  const cur = PIPELINES.find((x) => x.id === pl);
  const steps = cur.steps.map((i) => CARDS[i]).filter(Boolean);
  const hits = q.trim().length > 1 ? all.filter((c) => (c.title + " " + c.gist).toLowerCase().includes(q.toLowerCase())).slice(0, 12) : [];
  return (
    <Section dark={dark}>
      <SectionHeader dark={dark} title="Learn" sub="Evolution, evals and drug discovery. Every underlined term opens a card. Keep clicking: it goes down to the molecules." />
      <p style={{ fontFamily: MONO, fontSize: 12.5, color: p.muted, margin: "0 0 12px" }}>The Evols and Evals blog is coming soon (see Blog).</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "0 0 14px" }}>
        {PIPELINES.map((x) => (
          <button key={x.id} onClick={() => setPl(x.id)} style={{ fontFamily: MONO, fontSize: 13, padding: "8px 14px", cursor: "pointer", borderRadius: 8, border: "1px solid " + (pl === x.id ? "#C49060" : p.border), background: pl === x.id ? "rgba(196,144,96,0.15)" : p.card, color: p.fg }}>
            {x.icon} {x.title}
          </button>
        ))}
      </div>
      <p style={{ fontFamily: SANS, fontSize: 15, color: p.soft, lineHeight: 1.7 }}>{cur.blurb}</p>
      {steps.length === 0 && <p style={{ fontFamily: MONO, fontSize: 13, color: p.muted }}>Pipeline steps for this one are still being written.</p>}
      <ol style={{ listStyle: "none", padding: 0, margin: "10px 0 24px" }}>
        {steps.map((c, i) => (
          <li key={c.id} style={{ display: "flex", gap: 10 }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, color: "#C49060", minWidth: 22, paddingTop: 12 }}>{i + 1}</div>
            <div style={{ flex: 1 }}><CardPanel id={c.id} dark={dark} trail={[]} /></div>
          </li>
        ))}
      </ol>
      {cur.extras?.length > 0 && (
        <div style={{ margin: "0 0 18px" }}>
          <div style={{ fontFamily: MONO, fontSize: 12, color: p.muted, margin: "0 0 6px" }}>go deeper on {cur.title.toLowerCase()}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {cur.extras.map((i) => CARDS[i] && <button key={i} onClick={() => setExPick(exPick === i ? null : i)} style={{ fontFamily: SANS, fontSize: 12.5, padding: "4px 9px", borderRadius: 14, cursor: "pointer", border: "1px solid " + (exPick === i ? "#C49060" : p.border), background: p.card, color: p.soft }}>{CARDS[i].title}</button>)}
          </div>
          {exPick && cur.extras.includes(exPick) && <CardPanel key={exPick} id={exPick} dark={dark} trail={[]} onClose={() => setExPick(null)} />}
        </div>
      )}
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`search ${all.length} cards`} style={{ width: "100%", boxSizing: "border-box", fontFamily: MONO, fontSize: 14, padding: "10px 12px", borderRadius: 8, border: "1px solid " + p.border, background: p.card, color: p.fg }} />
      {hits.map((c) => <CardPanel key={c.id} id={c.id} dark={dark} trail={[]} />)}
      <details style={{ marginTop: 14 }}>
        <summary style={{ fontFamily: MONO, fontSize: 13, color: p.muted, cursor: "pointer" }}>browse all {all.length} cards</summary>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "10px 0" }}>
          {[...all].sort((a, b) => a.title.localeCompare(b.title)).map((c) => (
            <button key={c.id} onClick={() => setPick(c.id)} style={{ fontFamily: SANS, fontSize: 12.5, padding: "4px 9px", borderRadius: 14, cursor: "pointer", border: "1px solid " + (pick === c.id ? "#C49060" : p.border), background: p.card, color: p.soft }}>{c.title}</button>
          ))}
        </div>
        {pick && <CardPanel key={pick} id={pick} dark={dark} trail={[]} onClose={() => setPick(null)} />}
      </details>
    </Section>
  );
}
