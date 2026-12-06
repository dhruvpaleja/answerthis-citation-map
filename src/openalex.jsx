// Live citation data from OpenAlex (CC0), fetched in the visitor's browser.
import { createContext, useCallback, useContext, useRef, useState } from "react";
import SEED from "./seed.json";

const API = "https://api.openalex.org";
const SEL = "id,doi,display_name,publication_year,cited_by_count,authorships,primary_location,referenced_works";
const cache = new Map();
const sid = (u) => u.split("/").pop();

async function j(u) {
  if (cache.has(u)) return cache.get(u);
  const r = await fetch(u);
  if (!r.ok) throw new Error(String(r.status));
  const d = await r.json();
  cache.set(u, d);
  return d;
}
function slim(w) {
  const a = w.authorships || [];
  return { id: sid(w.id), t: w.display_name || "Untitled", y: w.publication_year, c: w.cited_by_count || 0, a: a[0]?.author?.display_name || "", n: a.length,
    v: w.primary_location?.source?.display_name || "", doi: (w.doi || "").replace("https://doi.org/", ""), r: (w.referenced_works || []).length, refs: (w.referenced_works || []).map(sid) };
}
async function find(q) {
  q = q.trim();
  const doi = q.match(/10\.\d{4,9}\/\S+/);
  if (/^W\d+$/i.test(q)) return j(`${API}/works/${q}?select=${SEL}`);
  if (doi) return j(`${API}/works/doi:${encodeURIComponent(doi[0])}?select=${SEL}`);
  const d = await j(`${API}/works?search=${encodeURIComponent(q)}&per_page=1&select=${SEL}`);
  if (!d.results.length) throw new Error("none");
  return d.results[0];
}
export async function fetchMap(q) {
  const w = slim(await find(q));
  const ids = w.refs.slice(0, 100);
  const refsP = (async () => {
    const out = [];
    for (let i = 0; i < ids.length; i += 50) out.push(...(await j(`${API}/works?filter=openalex:${ids.slice(i, i + 50).join("|")}&per_page=50&select=${SEL}`)).results);
    return out.map(slim).sort((a, b) => b.c - a.c).slice(0, 24);
  })();
  const citsP = j(`${API}/works?filter=cites:${w.id}&sort=cited_by_count:desc&per_page=24&select=${SEL}`).then((d) => d.results.map(slim));
  const [R, C] = await Promise.all([refsP, citsP]);
  return { o: w, R, C };
}

export const short = (x) => {
  const last = (x.a || "").split(" ").pop();
  return last ? `${last}${x.n > 1 ? " et al." : ""}` : "Unknown";
};
export const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "K" : String(n));

const Ctx = createContext(null);
export function MapProvider({ children }) {
  const [data, setData] = useState(SEED);
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [hops, setHops] = useState(0);
  const seq = useRef(0);
  const go = useCallback(async (q, hop = false) => {
    if (!q || !q.trim()) return;
    const n = ++seq.current;
    setStatus("loading");
    try {
      const d = await fetchMap(q);
      if (n !== seq.current) return;
      setData(d); setStatus("idle");
      if (hop) setHops((h) => h + 1);
    } catch {
      if (n === seq.current) setStatus("error");
    }
  }, []);
  return <Ctx.Provider value={{ data, status, go, hops }}>{children}</Ctx.Provider>;
}
export const useMap = () => useContext(Ctx);
