import { SmoothScroll } from "./motion.jsx";
import { MapProvider } from "./openalex.jsx";
import Hero from "./Hero.jsx";
import Story from "./Story.jsx";
import { Nav, Logos, Product, Final } from "./Sections.jsx";

export default function App() {
  return (
    <MapProvider>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Logos />
        <Story />
        <Product />
        <Final />
      </main>
    </MapProvider>
  );
}
