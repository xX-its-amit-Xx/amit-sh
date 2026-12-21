import { useEffect, useRef, useState } from "react";
import { MONO } from "./theme.js";

// Pixel-art splash: a tree of life grows in the middle, evaluation ticks land on its tips,
// and the things Amit likes orbit it. Coded (canvas), skippable, honours reduced motion.
const W = 160, H = 90;
const SPR = {
  tennis: ["..yyyy..", ".yyyyyy.", "yywyyyyy", "ywyyyyyy", "yywyyyyy", "yyyywyyy", ".yyyyyy.", "..yyyy.."],
  glove: ["..rrrr..", ".rrrrrr.", "rrrrrrrr", "rrrrrrrr", "rrrrrrr.", ".rrrrr..", ".wwwww..", ".wwwww.."],
  climb: ["........", "..gggg..", ".gggggg.", "gggggggg", "gggggggg", ".gggggg.", "..gggg..", "........"],
  trophy: ["yyyyyyyy", "y.yyyy.y", "y.yyyy.y", ".yyyyyy.", "..yyyy..", "...yy...", "..yyyy..", ".yyyyyy."],
  leaf: ["......gg", "....gggg", "..ggggg.", ".ggggg..", "gggggg..", "ggggg...", "g.g.....", "g......."],
  mega: ["......ww", "..rr.www", ".rrwwwww", "rrrwwwww", ".rrwwwww", "..rr.www", "..r...ww", "........"],
};
const COL = { y: "#E8D44D", w: "#F5E6D3", r: "#D9573F", g: "#8B9D77" };

function seg(x, y, a, len, d, out) {
  if (d === 0) { out.push({ tip: true, x, y }); return; }
  const x2 = x + Math.cos(a) * len, y2 = y - Math.sin(a) * len;
  out.push({ x, y, x2, y2 });
  seg(x2, y2, a + 0.45, len * 0.74, d - 1, out);
  seg(x2, y2, a - 0.45, len * 0.74, d - 1, out);
}

export function Splash({ onEnter, onTour }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, g = cv.getContext("2d");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const segs = []; seg(W / 2, H - 14, Math.PI / 2, 15, 6, segs);
    const lines = segs.filter((s) => !s.tip), tips = segs.filter((s) => s.tip);
    const sprites = Object.keys(SPR);
    let t0 = performance.now(), raf, last = 0;
    const px = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const draw = (now) => {
      const t = reduce ? 99 : (now - t0) / 1000;
      g.fillStyle = "#14110e"; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) px((i * 53) % W, (i * 31) % (H - 20), i % 7 === 0 ? "#6B5E52" : "#2b2620");
      g.fillStyle = "#2b2620"; g.fillRect(0, H - 14, W, 14);
      const show = Math.min(lines.length, Math.floor(t * 28));
      for (let i = 0; i < show; i++) {
        const s = lines[i], n = 14;
        for (let k = 0; k <= n; k++) px(s.x + (s.x2 - s.x) * k / n, s.y + (s.y2 - s.y) * k / n, i < 6 ? "#8a6a44" : "#C49060");
      }
      if (show >= lines.length) tips.forEach((p, i) => {
        const ok = (i * 7) % 5 !== 0, tt = t - lines.length / 28 - i * 0.04;
        if (tt > 0) { px(p.x, p.y, ok ? "#8B9D77" : "#D9573F"); px(p.x + 1, p.y, ok ? "#8B9D77" : "#D9573F"); px(p.x, p.y - 1, ok ? "#8B9D77" : "#D9573F"); }
      });
      sprites.forEach((k, i) => {
        const a = (reduce ? 0 : t * 0.5) + (i / sprites.length) * Math.PI * 2;
        const x = W / 2 + Math.cos(a) * 62 - 4, y = H / 2 - 8 + Math.sin(a) * 26 - 4;
        SPR[k].forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== ".") px(x + c, y + r, COL[ch]); }));
      });
    };
    const loop = (now) => { if (now - last > 50) { draw(now); last = now; } raf = requestAnimationFrame(loop); };
    draw(performance.now());
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const btn = { fontFamily: MONO, fontSize: 14, padding: "10px 18px", cursor: "pointer", borderRadius: 6, border: "2px solid #C49060", background: "transparent", color: "#F5E6D3" };
  return (
    <div role="dialog" aria-label="Welcome" style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#14110e", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 16 }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "min(92vw, 720px)", imageRendering: "pixelated", border: "2px solid #3a322a" }} />
      <div style={{ fontFamily: MONO, color: "#F5E6D3", fontSize: 22, fontWeight: 700, textAlign: "center" }}>evolution · evals</div>
      <div style={{ fontFamily: MONO, color: "#9E958A", fontSize: 13, textAlign: "center", maxWidth: 520 }}>a tree grows, something checks it, and a few things I love keep orbiting</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button style={{ ...btn, background: "#C49060", color: "#1E1C19", fontWeight: 700 }} onClick={onEnter} autoFocus>Enter</button>
        <button style={btn} onClick={onTour}>Give me a tour</button>
        <button style={{ ...btn, border: "2px solid #3a322a", color: "#9E958A" }} onClick={onEnter}>Skip</button>
      </div>
    </div>
  );
}

const STEPS = [
  { page: "Home", title: "The front door", text: "This is the quick version of me. Everything on the site starts skimmable; the depth is one click away." },
  { page: "Learn", title: "Evolution, evals, drug discovery", text: "Three pipelines laid out step by step. Pick one, open a step." },
  { page: "Learn", title: "Click the underlined words", text: "Each underlined term opens a card under the sentence. Cards contain more underlined terms. It goes all the way down to the molecules." },
  { page: "Learn", title: "Sources are inside the cards", text: "Open 'go deeper' on any card, then 'sources'. Each says whether the paper was read in full or only the abstract." },
  { page: "About", title: "And then there is me", text: "The work, the writing and the in-the-news items. The mission part is for people who want to know why I do any of this." },
];
export function Tour({ setPage, onDone }) {
  const [i, setI] = useState(0);
  useEffect(() => { setPage(STEPS[i].page); }, [i]); // eslint-disable-line
  const s = STEPS[i];
  return (
    <div role="dialog" aria-label="Tour" style={{ position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 9998, maxWidth: 480, margin: "0 auto", background: "#1E1C19", border: "2px solid #C49060", borderRadius: 8, padding: 14, boxShadow: "0 8px 30px rgba(0,0,0,.5)" }}>
      <div style={{ fontFamily: MONO, fontSize: 11, color: "#9E958A" }}>tour {i + 1}/{STEPS.length}</div>
      <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, color: "#F5E6D3", margin: "4px 0" }}>{s.title}</div>
      <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#BEB5AA", lineHeight: 1.6 }}>{s.text}</div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, justifyContent: "flex-end" }}>
        <button onClick={onDone} style={{ all: "unset", cursor: "pointer", fontFamily: MONO, fontSize: 12, color: "#9E958A", padding: 6 }}>end tour</button>
        {i > 0 && <button onClick={() => setI(i - 1)} style={{ all: "unset", cursor: "pointer", fontFamily: MONO, fontSize: 12, color: "#F5E6D3", padding: 6 }}>back</button>}
        <button onClick={() => (i + 1 < STEPS.length ? setI(i + 1) : onDone())} style={{ all: "unset", cursor: "pointer", fontFamily: MONO, fontSize: 12, fontWeight: 700, color: "#1E1C19", background: "#C49060", padding: "6px 12px", borderRadius: 4 }}>{i + 1 < STEPS.length ? "next" : "done"}</button>
      </div>
    </div>
  );
}
