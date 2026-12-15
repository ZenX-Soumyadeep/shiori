import { useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { FALLBACK_ARTWORK, type LandingArtwork } from "./artwork";

type Category = "All" | "Movies" | "TV Series";
type Scene = { key: string; category: Exclude<Category, "All">; artwork: LandingArtwork; title: string; description: string };
const CATEGORIES: Category[] = ["All", "Movies", "TV Series"];

function buildScenes(items: readonly LandingArtwork[]): Scene[] {
  const movies = items.filter((item) => item.mediaType === "movie" && !item.isFallback);
  const choice = (index: number, fallbackIndex: number) => movies[index] ?? FALLBACK_ARTWORK[fallbackIndex]!;
  const movie = (index: number, fallbackIndex: number, description: string): Scene => {
    const artwork = choice(index, fallbackIndex);
    return { key: `movie:${artwork.key}:${index}`, category: "Movies", artwork, title: artwork.isFallback ? (["Beyond the familiar.", "Into the shadows.", "Somewhere new."][index] ?? "Explore a film.") : artwork.title, description };
  };
  return [
    movie(0, 0, "Explore expansive worlds and big-screen adventures."),
    movie(1, 1, "Find tension, mystery and a story that keeps you guessing."),
    { key: "series:1", category: "TV Series", artwork: FALLBACK_ARTWORK[2]!, title: "One more episode.", description: "Find a world worth returning to, one chapter at a time." },
    movie(2, 3, "Discover stories that make the ordinary extraordinary."),
    { key: "series:2", category: "TV Series", artwork: FALLBACK_ARTWORK[4]!, title: "A familiar feeling.", description: "Find a series to share with the people you love." },
  ];
}

export default function Discover({ items, paused }: { items: readonly LandingArtwork[]; paused: boolean }) {
  const [category, setCategory] = useState<Category>("All");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [saved, setSaved] = useState<ReadonlySet<string>>(() => new Set());
  const [status, setStatus] = useState("Swipe or use arrows to explore.");
  const shot = useRef<HTMLDivElement>(null);
  const down = useRef<[number, number] | null>(null);
  const scenes = useMemo(() => buildScenes(items), [items]);
  const filtered = scenes.filter((scene) => category === "All" || scene.category === category);
  const selected = filtered.find((scene) => scene.key === activeKey) ?? filtered[0] ?? scenes[0]!;
  const index = Math.max(0, filtered.findIndex((scene) => scene.key === selected.key));

  function choose(scene: Scene) {
    setActiveKey(scene.key);
    setStatus(scene.artwork.isFallback && scene.category !== "Movies"
      ? `Illustrative ${scene.category.toLowerCase()} scene. Live catalogue artwork is not available for this category.`
      : "Explore this title in the movie catalogue.");
  }
  function step(direction: number) {
    if (!filtered.length) return;
    choose(filtered[(index + direction + filtered.length) % filtered.length]!);
  }
  function onSwipeEnd(event: ReactPointerEvent) {
    const start = down.current;
    down.current = null;
    if (start && Math.abs(event.clientX - start[0]) > 35 && Math.abs(event.clientY - start[1]) < 60) {
      step(event.clientX > start[0] ? -1 : 1);
    }
  }
  function onShotKey(event: ReactKeyboardEvent) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  }
  function onShotMove(event: ReactPointerEvent) {
    if (paused || event.pointerType === "touch" || !shot.current) return;
    const rect = shot.current.getBoundingClientRect();
    shot.current.style.setProperty("--shot-ry", `${((event.clientX - rect.left) / rect.width - 0.5) * 10}deg`);
    shot.current.style.setProperty("--shot-rx", `${-((event.clientY - rect.top) / rect.height - 0.5) * 7}deg`);
  }
  function resetShot() {
    shot.current?.style.setProperty("--shot-ry", "0deg");
    shot.current?.style.setProperty("--shot-rx", "0deg");
  }
  function toggleSaved() {
    setSaved((current) => {
      const next = new Set(current);
      if (next.has(selected.key)) next.delete(selected.key);
      else next.add(selected.key);
      setStatus(next.has(selected.key) ? "Saved for this preview session." : "Removed from preview saves.");
      return next;
    });
  }

  return (
    <section id="discover" className="section inside-discover" aria-labelledby="discover-title">
      <div className="section-intro reveal">
        <h2 id="discover-title">Every mood.<br /><em>Another world.</em></h2>
        <p>Films and series. Find the world you want to escape into.</p>
      </div>
      <div className="tabs" role="group" aria-label="Media category">
        {CATEGORIES.map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => { setCategory(name); setActiveKey(null); setStatus(name === "TV Series" ? "Illustrative TV Series artwork. Live catalogue support is pending." : "Swipe or use arrows to explore."); }}>{name}</button>)}
      </div>
      <div className="film-browser">
        <div
          ref={shot}
          className="selected-shot"
          tabIndex={0}
          role="group"
          aria-label={`${selected.title}. Use left or right arrow keys to change scene.`}
          onKeyDown={onShotKey}
          onPointerDown={(event) => { down.current = [event.clientX, event.clientY]; }}
          onPointerUp={onSwipeEnd}
          onPointerCancel={() => { down.current = null; }}
          onPointerMove={onShotMove}
          onPointerLeave={resetShot}
        >
          <img key={selected.key} className="selected-art changing" src={selected.artwork.backdropUrl || selected.artwork.posterUrl} alt={selected.artwork.isFallback ? `${selected.category} illustrative scene` : `${selected.artwork.title} movie artwork`} />
        </div>
        <div className="selected-meta">
          <h3>{selected.title}</h3>
          <p>{selected.description}</p>
          <div className="controls">
            <button type="button" className="outline" aria-label="Previous scene" onClick={() => step(-1)}>←</button>
            <button type="button" className="outline" aria-label="Next scene" onClick={() => step(1)}>→</button>
            <button type="button" className="outline" aria-pressed={saved.has(selected.key)} onClick={toggleSaved}>{saved.has(selected.key) ? "✓ Saved" : "＋ Save scene"}</button>
          </div>
          <p className="status" aria-live="polite">{status}</p>
        </div>
      </div>
      <div className="strip" role="group" aria-label="Explore scenes">
        {filtered.map((scene, sceneIndex) => <button key={scene.key} type="button" aria-current={scene.key === selected.key ? "true" : undefined} aria-label={`Explore ${scene.title}`} onClick={() => choose(scene)}>
          <img src={scene.artwork.posterUrl || scene.artwork.backdropUrl} alt="" loading="lazy" />
          <span>{String(sceneIndex + 1).padStart(2, "0")} / {scene.category}</span>
        </button>)}
      </div>
      <p className="status discover-credit">Movie artwork and data from TMDB. TV Series scenes are illustrative until catalogue support is available. No streaming is provided.</p>
    </section>
  );
}
