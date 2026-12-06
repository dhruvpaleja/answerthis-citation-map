# Citation Map, rebuilt for AnswerThis

A concept rebuild of answerthis.io/citation-map by Dhruv Paleja (not affiliated). The citation map is the first thing on the page: paste a DOI or title and it draws what the paper builds on and what built on it, live from OpenAlex, before any sign-up. After three hops it asks the visitor to save the trail.

Live: https://answerthis-by-dhruv.pages.dev

Vite, React, Tailwind 4, framer-motion, lenis. AnswerThis's own tokens (Geist, navy #091e42, berry #a53e5a), logo, customer logos and product shots.

```
npm install && npm run build
```
`src/openalex.jsx` fetches and shapes the data; `src/CitationMap.jsx` lays out and animates the map; `src/seed.json` is a baked PRISMA 2020 map so the first paint never waits on the network.
