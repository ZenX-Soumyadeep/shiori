import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router";
import { FALLBACK_ARTWORK, type LandingArtwork } from "./artwork";

const FEATURES = [
  { label: "Discover", title: "A world beyond your watchlist.", copy: "Explore movies and series through your interests.", action: "Explore Discover ↗", target: "discover", artworkIndex: 0 },
  { label: "Cinema Arena", title: "Different tastes. One great movie.", copy: "Bring friends together and make a shared decision.", action: "Try the voting demo ↗", target: "arena", artworkIndex: 3 },
  { label: "Social", title: "Find the people behind the stories.", copy: "Connect with friends and share the titles that matter.", action: "Get started ↗", target: null, artworkIndex: 4 },
  { label: "Library", title: "Keep the stories that stay with you.", copy: "Save, remember and revisit your favourite titles.", action: "Get started ↗", target: null, artworkIndex: 8 },
] as const;

export default function Features({ items, paused }: { items: readonly LandingArtwork[]; paused: boolean }) {
  const [selected, setSelected] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const feature = FEATURES[selected]!;
  const movieArtwork = items.filter((item) => item.mediaType === "movie" && !item.isFallback);
  const artwork = movieArtwork[selected] ?? FALLBACK_ARTWORK[feature.artworkIndex]!;

  function jump(target: string) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(target)?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  }
  function move(event: ReactPointerEvent) {
    if (paused || event.pointerType === "touch" || !view.current) return;
    const rect = view.current.getBoundingClientRect();
    view.current.style.setProperty("--view-y", `${((event.clientX - rect.left) / rect.width - 0.5) * 10}deg`);
    view.current.style.setProperty("--view-x", `${-((event.clientY - rect.top) / rect.height - 0.5) * 7}deg`);
  }
  function reset() {
    view.current?.style.setProperty("--view-y", "0deg");
    view.current?.style.setProperty("--view-x", "0deg");
  }

  return (
    <section id="features" className="section features" aria-labelledby="features-title">
      <h2 id="features-title" className="reveal">Make it <em>yours.</em></h2>
      <div className="feature-stage">
        <div className="feature-menu" role="group" aria-label="Explore SHIORI features">
          {FEATURES.map((item, index) => <button key={item.label} type="button" className="feature-select" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            {item.label}<i aria-hidden="true">↗</i>
          </button>)}
        </div>
        <div ref={view} className="feature-view" onPointerMove={move} onPointerLeave={reset}>
          <img key={artwork.key} src={artwork.backdropUrl || artwork.posterUrl} alt="" />
          <h3>{feature.title}</h3>
          <p>{feature.copy}</p>
          {feature.target ? <button className="primary" type="button" onClick={() => jump(feature.target!)}>{feature.action}</button> : <Link className="primary" to="/register">{feature.action}</Link>}
        </div>
      </div>
    </section>
  );
}
