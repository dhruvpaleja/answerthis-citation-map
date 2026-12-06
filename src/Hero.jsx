import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import CitationMap from "./CitationMap.jsx";
import { useMap, short, fmt } from "./openalex.jsx";
import { easeOut, Arrow } from "./motion.jsx";

const WORDS = ["lineage.", "references.", "citers.", "whole field."];
const TRY = [["PRISMA 2020", "10.1136/bmj.n71"], ["Attention Is All You Need", "Attention is all you need"], ["CRISPR-Cas9, Jinek 2012", "10.1126/science.1225829"], ["Thinking, Fast and Slow", "Thinking, fast and slow"]];

function Word({ text }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span key={text} className="inline-flex whitespace-pre" initial="hidden" animate="show" exit="exit">
        {text.split("").map((ch, k) => (
          <motion.span key={k} className="inline-block whitespace-pre"
            variants={{ hidden: { y: "105%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-105%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.24, delay: k * 0.006, ease: "easeIn" } } }}
            transition={{ duration: 0.55, delay: k * 0.022, ease: easeOut }}>{ch}</motion.span>
        ))}
      </motion.span>
    </AnimatePresence>
  );
}

function Row({ x, onPick, tone }) {
  return (
    <button type="button" onClick={() => onPick(x.id)} className="group flex w-full items-start gap-2.5 rounded-[8px] px-2 py-2 text-left transition hover:bg-blush">
      <span className={`mt-[5px] h-2 w-2 shrink-0 rounded-full ${tone === "ref" ? "bg-navy" : "border-[1.6px] border-berry bg-white"}`} />
      <span className="min-w-0">
        <span className="line-clamp-1 text-[13.5px] font-medium text-navy group-hover:text-berry">{x.t}</span>
        <span className="block font-mono text-[11.5px] text-muted">{short(x)} · {x.y} · {fmt(x.c)} cites</span>
      </span>
    </button>
  );
}

export function MapCard() {
  const { data, go, status, hops } = useMap();
  const [tab, setTab] = useState("ref");
  const o = data.o;
  const R = data.R.filter((x) => x.y && x.y <= o.y), C = data.C.filter((x) => x.y && x.y >= o.y);
  const pick = (id) => go(id, true);
  return (
    <div className="overflow-hidden rounded-[16px] border-[3px] border-berry bg-white shadow-[0_40px_80px_-40px_rgba(165,62,90,.55)]">
      <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-berry">Origin paper</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={o.id} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: easeOut }}>
              <p className="mt-1 line-clamp-2 text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] text-navy sm:line-clamp-1">{o.t}</p>
              <p className="mt-0.5 font-mono text-[11.5px] text-muted">{short(o)} · {o.y}{o.v ? ` · ${o.v}` : ""} · {fmt(o.c)} citations</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="hidden shrink-0 flex-col gap-1 pt-1 text-[11.5px] text-muted sm:flex">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-navy" />builds on</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full border-[1.6px] border-berry" />built on it</span>
        </div>
      </div>
      <div className="contours px-1 pt-2 sm:px-2"><CitationMap /></div>
      {status === "error" && <p className="border-t border-line px-5 py-2.5 text-[13px] text-berry">Couldn't find that paper. Try a DOI or a fuller title.</p>}
      <AnimatePresence>
        {hops >= 3 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="overflow-hidden border-t border-line bg-blush">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[14px]">
              <span className="text-navy">You've followed {hops} papers. Save this trail and its {R.length + C.length + 1} papers.</span>
              <a href="https://answerthis.io/" className="rounded-[5px] bg-berry px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-berry-600">Start for free</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="border-t border-line">
        <div className="flex gap-1 px-3 pt-2.5 text-[13px]" role="tablist">
          {[["ref", `Builds on · ${R.length}`], ["cit", `Built on it · ${C.length}`]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`relative rounded-[6px] px-3 py-1.5 font-medium transition ${tab === k ? "text-navy" : "text-muted hover:text-navy"}`}>
              {l}{tab === k && <motion.span layoutId="tabline" className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-berry" />}
            </button>
          ))}
        </div>
        <div className="grid gap-0.5 px-2 pb-2.5 pt-1 sm:grid-cols-2">
          {(tab === "ref" ? R : C).slice(0, 4).map((x) => <Row key={x.id} x={x} tone={tab} onPick={pick} />)}
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const { go, data } = useMap();
  const [i, setI] = useState(0);
  const [q, setQ] = useState("");
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2400);
    return () => clearInterval(t);
  }, []);
  const submit = (e) => { e.preventDefault(); go(q); };
  return (
    <section ref={ref} id="top" className="relative overflow-x-clip pb-16 pt-[118px] sm:pb-24 sm:pt-[150px]">
      <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_50%_at_80%_20%,#f8eef1,transparent_70%),radial-gradient(40%_40%_at_10%_90%,#f8eef1,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1280px] gap-12 px-5 sm:px-8 lg:grid-cols-[.94fr_1.06fr] lg:items-center lg:gap-14">
        <motion.div style={{ y: textY }}>
          <p className="rise flex items-center gap-2 text-[13px] font-medium text-navy/80"><span className="h-2 w-2 rounded-full bg-[#d11ad1]" />Citation mapper</p>
          <h1 className="rise mt-5 text-[clamp(46px,4.5vw,72px)] font-bold leading-[0.98] tracking-[-0.05em]" style={{ animationDelay: ".06s" }}>
            <span className="block">Paste one paper.</span>
            <span className="block">See its</span>
            <span className="relative block h-[1.08em] overflow-hidden whitespace-nowrap text-berry" aria-live="polite"><Word text={WORDS[i]} /></span>
          </h1>
          <p className="rise mt-6 max-w-[470px] text-[17px] leading-[1.5] text-muted" style={{ animationDelay: ".14s" }}>
            Type a DOI or a title. The map draws in a second, before any sign-up: what the paper builds on, what built on it, and which ones carry the field.
          </p>
          <form onSubmit={submit} className="rise mt-8 flex max-w-[520px] gap-2 rounded-[12px] border border-line bg-white p-1.5 shadow-[0_20px_40px_-28px_rgba(9,30,66,.45)] focus-within:border-berry/50" style={{ animationDelay: ".22s" }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="DOI or paper title" aria-label="DOI or paper title" className="min-w-0 flex-1 bg-transparent px-3 text-[16px] text-navy outline-0 placeholder:text-muted/70" />
            <button className="flex h-[48px] items-center gap-2 rounded-[8px] bg-berry px-5 text-[15px] font-medium text-white transition hover:bg-berry-600 active:scale-[.98]">Map it <Arrow className="h-4 w-4" /></button>
          </form>
          <p className="rise mt-3.5 flex flex-wrap gap-x-3 gap-y-1 text-[13.5px] text-muted" style={{ animationDelay: ".28s" }}>
            <span>Try</span>
            {TRY.map(([l, v]) => <button key={l} type="button" onClick={() => { setQ(v); go(v); }} className={`underline decoration-line underline-offset-4 transition hover:text-berry hover:decoration-berry ${data.o.doi && v.includes(data.o.doi) ? "text-navy decoration-berry" : ""}`}>{l}</button>)}
          </p>
          <div className="rise mt-9 flex items-center gap-3" style={{ animationDelay: ".34s" }}>
            <img src="./media/avatars.png" alt="" className="h-8 w-auto" />
            <span className="text-[13.5px] font-medium text-navy">Trusted by 1 Million+ researchers</span>
          </div>
        </motion.div>
        <motion.div style={{ y: cardY }}>
          <motion.div initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: 0.25, ease: easeOut }}>
            <MapCard />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
