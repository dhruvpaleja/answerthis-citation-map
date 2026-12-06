import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import CitationMap from "./CitationMap.jsx";
import { useMap, short } from "./openalex.jsx";
import { Reveal, easeOut } from "./motion.jsx";

function steps(d) {
  const R = d.R.filter((x) => x.y && x.y <= d.o.y), C = d.C.filter((x) => x.y && x.y >= d.o.y);
  return [
    { k: "ref", n: "01", h: "Navy dots: what it builds on.", p: `The ${R.length} most-cited papers in its reference list, placed by year. Dashed lines run back in time to the work it stands on.` },
    { k: "cit", n: "02", h: "Pink rings: what built on it.", p: `The ${C.length} most-cited papers that cite it, through this year. This is where a literature review finds its newest evidence.` },
    { k: "big", n: "03", h: "Names go to the papers that carry the field.", p: `Dot size is citations; height is citations on a log scale. The two biggest on each side get a label, like ${R[0] ? short(R[0]) + " " + R[0].y : "the top reference"}.` },
    { k: "all", n: "04", h: "Click a dot and the map moves there.", p: "Follow a trail back to the source, or forward to the newest work. After three hops it asks you to save the trail: the sign-up comes after the value, not before it." },
  ];
}

function Step({ s, onActive }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) onActive(s.k); }, [inView]);
  return (
    <div ref={ref} className="flex min-h-[62vh] flex-col justify-center">
      <Reveal>
        <p className="font-mono text-[13px] text-berry">{s.n}</p>
        <h3 className="mt-3 text-[clamp(28px,2.6vw,38px)] font-semibold leading-[1.08] tracking-[-0.04em]">{s.h}</h3>
        <p className="mt-4 max-w-[440px] text-[17px] leading-[1.55] text-muted">{s.p}</p>
      </Reveal>
    </div>
  );
}

export default function Story() {
  const { data } = useMap();
  const [active, setActive] = useState("ref");
  const S = steps(data);
  return (
    <section id="read" className="relative bg-white px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1280px]">
        <Reveal className="max-w-[760px]">
          <h2 className="text-[clamp(38px,4.6vw,66px)] font-bold leading-[1] tracking-[-0.05em]">How to read the map<span className="text-berry">.</span></h2>
          <p className="mt-5 max-w-[560px] text-[17px] leading-[1.55] text-muted">Today the citation map lives behind "Start for free". Here it is the first thing on the page, and it explains itself as you scroll.</p>
        </Reveal>

        {/* desktop: sticky map, steps scroll past it */}
        <div className="mt-6 hidden gap-14 lg:grid lg:grid-cols-[1.15fr_.85fr]">
          <div className="sticky top-[120px] h-fit">
            <div className="contours rounded-[16px] border border-line bg-white p-3 shadow-[0_30px_60px_-40px_rgba(9,30,66,.4)]">
              <CitationMap focus={active} interactive={false} />
            </div>
            <div className="mt-4 flex gap-2">
              {S.map((s) => <motion.span key={s.k} className="h-1 flex-1 rounded-full bg-line" animate={{ backgroundColor: s.k === active ? "#a53e5a" : "#ebe7e9" }} transition={{ duration: 0.4, ease: easeOut }} />)}
            </div>
          </div>
          <div>{S.map((s) => <Step key={s.k} s={s} onActive={setActive} />)}</div>
        </div>

        {/* phone: each step carries its own small map */}
        <div className="mt-10 grid gap-12 lg:hidden">
          {S.map((s) => (
            <Reveal key={s.k}>
              <div className="contours rounded-[14px] border border-line bg-white p-1.5"><CitationMap focus={s.k} interactive={false} /></div>
              <p className="mt-5 font-mono text-[13px] text-berry">{s.n}</p>
              <h3 className="mt-2 text-[27px] font-semibold leading-[1.1] tracking-[-0.04em]">{s.h}</h3>
              <p className="mt-3 text-[16px] leading-[1.55] text-muted">{s.p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
