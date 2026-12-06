import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { Reveal, Arrow } from "./motion.jsx";

const UNI = ["u06", "u07", "u08", "u09", "u05", "u10", "u11", "u03"];
const SHOTS = [
  ["p24", "Screening: include, exclude, with reasons"],
  ["p37", "Claims checked against their sources"],
  ["p25", "Answers with the sentence they came from"],
  ["p28", "Research gaps, mapped"],
  ["p38", "Open the PDF behind any citation"],
  ["p31", "Projects and libraries"],
  ["p30", "Writing with citations in place"],
  ["p40", "Your own sources, connected"],
];

export function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 30));
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-navy px-4 py-1.5 text-center text-[12px] text-white/75">Concept by Dhruv Paleja · not AnswerThis's official site</div>
      <motion.nav animate={{ backgroundColor: solid ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0)", boxShadow: solid ? "0 1px 0 #ebe7e9" : "0 1px 0 rgba(0,0,0,0)" }} className="backdrop-blur-[12px]">
        <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <a href="#top" aria-label="AnswerThis"><img src="./media/logo.svg" alt="AnswerThis" className="h-[15px] w-auto sm:h-[17px]" /></a>
          <div className="flex items-center gap-1 text-[14px]">
            <a href="#read" className="hidden rounded-[6px] px-3 py-2 text-navy/75 transition hover:text-navy md:block">How to read it</a>
            <a href="#product" className="hidden rounded-[6px] px-3 py-2 text-navy/75 transition hover:text-navy md:block">Everything else</a>
            <a href="https://answerthis.io/" className="ml-2 hidden rounded-[5px] border border-line px-3.5 py-2 font-medium text-navy transition hover:border-navy/30 sm:block">Sign in</a>
            <a href="https://answerthis.io/" className="ml-2 rounded-[5px] bg-berry px-3.5 py-2 font-medium text-white transition hover:bg-berry-600">Start for free</a>
          </div>
        </div>
      </motion.nav>
    </header>
  );
}

export function Logos() {
  const row = [...UNI, ...UNI];
  return (
    <section className="border-y border-line bg-white py-9">
      <p className="text-center text-[13px] text-muted">Trusted by 1 Million+ researchers</p>
      <div className="marquee mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="track flex w-max items-center gap-14 pl-14" style={{ animation: "ticker 40s linear infinite" }}>
          {row.map((u, k) => <img key={k} src={`./media/${u}.png`} alt="" className="h-9 w-auto opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 sm:h-10" />)}
        </div>
      </div>
    </section>
  );
}

export function Product() {
  const a = [...SHOTS.slice(0, 4), ...SHOTS.slice(0, 4)], b = [...SHOTS.slice(4), ...SHOTS.slice(4)];
  const Shot = ([src, cap], k) => (
    <figure key={k} className="group w-[min(78vw,400px)] shrink-0">
      <div className="overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_24px_48px_-32px_rgba(9,30,66,.45)] transition duration-500 group-hover:-translate-y-1.5">
        <img src={`./media/${src}.png`} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
      </div>
      <figcaption className="mt-3 text-[14px] font-medium text-navy">{cap}</figcaption>
    </figure>
  );
  return (
    <section id="product" className="overflow-hidden bg-[#fbf8f9] py-20 sm:py-28">
      <Reveal className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <h2 className="max-w-[820px] text-[clamp(38px,4.6vw,66px)] font-bold leading-[1] tracking-[-0.05em]">One map in, then everything else <span className="text-berry">in the same tab.</span></h2>
        <p className="mt-5 max-w-[520px] text-[17px] leading-[1.55] text-muted">The map is the door. These are the rooms behind it, straight from the product.</p>
      </Reveal>
      <div className="marquee mt-12 grid gap-8 [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
        <div className="track flex w-max gap-6 pl-6" style={{ animation: "ticker 70s linear infinite" }}>{a.map(Shot)}</div>
        <div className="track flex w-max gap-6 pl-6" style={{ animation: "ticker-r 80s linear infinite" }}>{b.map(Shot)}</div>
      </div>
    </section>
  );
}

export function Final() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#fbf8f9_0%,#c98a9b_22%,#a53e5a_46%,#5a2135_74%,#140a0e_100%)] px-5 pb-16 pt-36 text-white sm:px-8 sm:pt-48">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <h2 className="max-w-[900px] text-[clamp(42px,6vw,92px)] font-bold leading-[0.96] tracking-[-0.055em]">Your next literature review starts with one paper.</h2>
          <div className="mt-10 grid gap-3 sm:flex">
            <a href="#top" className="flex h-[52px] items-center justify-center gap-2 rounded-[6px] bg-white px-6 text-[16px] font-medium text-berry transition hover:scale-[1.03] active:scale-[.98]">Map a paper <Arrow className="h-4 w-4" /></a>
            <a href="https://answerthis.io/" className="flex h-[52px] items-center justify-center rounded-[6px] px-6 text-[16px] font-medium text-white ring-1 ring-white/40 transition hover:bg-white/10">Start for free</a>
          </div>
        </Reveal>
        <div className="mt-28 flex flex-col justify-between gap-6 border-t border-white/15 pt-8 text-[13px] text-white/60 sm:flex-row">
          <img src="./media/logo-white.png" alt="AnswerThis" className="h-5 w-auto self-start opacity-90" />
          <p className="max-w-[640px] sm:text-right">A concept rebuild of answerthis.io/citation-map by Dhruv Paleja, not affiliated with AnswerThis. Logos, product shots and photos are AnswerThis's own. Citation data from OpenAlex (CC0), fetched live in your browser.</p>
        </div>
      </div>
    </section>
  );
}
