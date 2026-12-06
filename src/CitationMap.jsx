import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { useMap, short, fmt } from "./openalex.jsx";
import { easeOut } from "./motion.jsx";

const W = 760, H = 430, P = { l: 40, r: 30, t: 30, b: 34 };
function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }

export function layout(data) {
  const { o } = data;
  const R = data.R.filter((x) => x.y && x.y <= o.y);
  const C = data.C.filter((x) => x.y && x.y >= o.y);
  const all = [o, ...R, ...C];
  let y0 = Math.min(...all.map((x) => x.y)), y1 = Math.max(...all.map((x) => x.y));
  if (y1 === y0) { y0--; y1++; }
  const cmax = Math.max(...all.map((x) => x.c), 10), cmin = Math.max(1, Math.min(...all.map((x) => x.c)));
  const L = (c) => Math.log10(Math.max(c, cmin));
  const lo = Math.floor(L(cmin) * 2) / 2, hi = L(cmax);
  // origin in the middle: references fan out to the left (older further left), citers to the right
  const xC = W * 0.5, gap = 34;
  const X = (y) => {
    if (y < o.y || (y === o.y && false)) return xC - gap - Math.sqrt((o.y - y) / Math.max(1, o.y - y0)) * (xC - gap - P.l);
    return xC + gap + ((y - o.y) / Math.max(1, y1 - o.y)) * (W - P.r - xC - gap - 60);
  };
  const Y = (c) => H - P.b - ((L(c) - lo) / (hi - lo || 1)) * (H - P.t - P.b - 16);
  const rad = (c) => 3.5 + Math.sqrt(c / cmax) * 15;
  const nodes = [];
  const add = (x, k, i) => nodes.push({ ...x, k, i, x0: X(x.y) + ((hash(x.id) % 15) - 7), y0: Y(x.c) + ((hash(x.id + "y") % 11) - 5), r: k === "o" ? Math.max(11, rad(x.c)) : rad(x.c) });
  R.forEach((x, i) => add(x, x.y === o.y ? "ref" : "ref", i)); C.forEach((x, i) => add(x, "cit", i)); add(o, "o", 0);
  nodes.forEach((n) => { if (n.k === "ref" && n.y === o.y) n.x0 = xC - gap - 6 - (hash(n.id) % 10); if (n.k === "o") n.x0 = xC; });
  const years = [];
  const ly = [...new Set([y0, Math.round(y0 + (o.y - y0) * 0.45), Math.round(y0 + (o.y - y0) * 0.8), o.y - 1].filter((y) => y < o.y))];
  ly.forEach((y) => years.push({ y, x: X(y) }));
  years.push({ y: o.y, x: xC });
  const rs = Math.max(1, Math.ceil((y1 - o.y) / 5));
  for (let y = o.y + rs; y <= y1; y += rs) years.push({ y, x: X(y) });
  const top = new Set([...R.slice(0, 2), ...C.slice(0, 2)].map((x) => x.id));
  return { nodes, years, origin: nodes[nodes.length - 1], top, R, C };
}

export default function CitationMap({ focus = "all", interactive = true, className = "" }) {
  const { data, go, status } = useMap();
  const L = useMemo(() => layout(data), [data]);
  const [tip, setTip] = useState(null);
  const box = useRef(null);
  const o = L.origin;
  const dim = (n) => focus !== "all" && n.k !== "o" && !(focus === n.k || (focus === "big" && L.top.has(n.id)));
  const curve = (n) => {
    const mx = (o.x0 + n.x0) / 2, my = Math.min(o.y0, n.y0) - Math.abs(o.x0 - n.x0) * 0.12;
    return `M${o.x0},${o.y0} Q${mx},${my} ${n.x0},${n.y0}`;
  };
  return (
    <div ref={box} className={`relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Citation map for ${data.o.t}`}>
        <g className="font-mono" fontSize="11" fill="#8a93a3">
          {L.years.map((g) => <g key={g.y}><line x1={g.x} x2={g.x} y1={P.t} y2={H - P.b} stroke="#efe8eb" strokeDasharray="2 4" /><text x={g.x} y={H - 12} textAnchor="middle">{g.y}</text></g>)}
          <text x={P.l} y={16}>more cited ↑</text>
        </g>
        <AnimatePresence initial={true}>
          <motion.g key={data.o.id} initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {L.nodes.filter((n) => n.k !== "o").map((n, idx) => (
              <motion.path key={"e" + n.id} d={curve(n)} fill="none" stroke={n.k === "ref" ? "#091e42" : "#a53e5a"} strokeWidth="1" strokeDasharray={n.k === "ref" ? "3 4" : undefined}
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: dim(n) ? 0.06 : n.k === "ref" ? 0.28 : 0.38 }}
                transition={{ pathLength: { duration: 0.9, delay: 0.15 + idx * 0.018, ease: easeOut }, opacity: { duration: 0.4 } }} />
            ))}
            {L.nodes.map((n, idx) => (
              <motion.g key={"n" + n.id} className="node" tabIndex={interactive && n.k !== "o" ? 0 : -1}
                initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: dim(n) ? 0.18 : 1, scale: 1 }} style={{ transformOrigin: `${n.x0}px ${n.y0}px` }}
                transition={{ duration: 0.7, delay: n.k === "o" ? 0 : 0.25 + idx * 0.02, ease: easeOut }}
                onMouseEnter={() => setTip(n)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(n)} onBlur={() => setTip(null)}
                onClick={() => interactive && n.k !== "o" && go(n.id, true)} onKeyDown={(e) => { if (interactive && e.key === "Enter" && n.k !== "o") go(n.id, true); }}>
                {n.k === "o" && <circle cx={n.x0} cy={n.y0} r={n.r} fill="#a53e5a" style={{ transformOrigin: `${n.x0}px ${n.y0}px`, animation: "ping 2.4s cubic-bezier(.22,1,.36,1) infinite" }} data-anim />}
                <circle cx={n.x0} cy={n.y0} r={n.r} fill={n.k === "o" ? "#a53e5a" : n.k === "ref" ? "#091e42" : "#fff"} stroke={n.k === "cit" ? "#a53e5a" : "#fff"} strokeWidth={n.k === "cit" ? 1.6 : 1.2} fillOpacity={n.k === "ref" ? 0.88 : 1} />
                {(n.k === "o" || L.top.has(n.id)) && (
                  <text x={n.x0 > W - 150 ? n.x0 - n.r - 5 : n.x0 + n.r + 5} textAnchor={n.x0 > W - 150 ? "end" : "start"} y={n.y0 + 4} fontSize={n.k === "o" ? 13 : 11.5} fontWeight={n.k === "o" ? 600 : 500} fill="#091e42" paintOrder="stroke" stroke="#fff" strokeWidth="4" strokeLinejoin="round">{short(n)} {n.y}</text>
                )}
              </motion.g>
            ))}
          </motion.g>
        </AnimatePresence>
      </svg>
      <AnimatePresence>
        {tip && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="pointer-events-none absolute z-20 w-[280px] rounded-[10px] border border-line bg-white p-3 text-[12.5px] leading-[1.4] shadow-[0_20px_40px_-20px_rgba(9,30,66,.35)]"
            style={{ left: `min(calc(${(tip.x0 / W) * 100}% + 14px), calc(100% - 290px))`, top: `calc(${(tip.y0 / H) * 100}% + 12px)` }}>
            <p className="font-medium text-navy">{tip.t}</p>
            <p className="mt-1 text-muted">{short(tip)} · {tip.y} · {fmt(tip.c)} citations{tip.k !== "o" ? " · click to map it" : ""}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {status === "loading" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center rounded-[12px] bg-white/70 backdrop-blur-[2px]">
            <span className="flex items-center gap-2 text-[14px] font-medium text-berry"><span className="h-2 w-2 rounded-full bg-berry" style={{ animation: "ping 1s infinite" }} />Mapping…</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
