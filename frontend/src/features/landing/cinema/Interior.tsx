import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router";
import { FALLBACK_ARTWORK, type LandingArtwork } from "./artwork";
import { selectDemoPair, type DemoPair } from "./arena.model";
import { createInteriorBackground, type InteriorBackground } from "./background";
import Discover from "./discover";
import Features from "./features";
import Arena from "./arena";
import "./interior.css";

const CHAPTERS = [
  { title: <>Too many<br />choices.<br /><em>No decision.</em></>, copy: "Movie night shouldn’t end in a group chat." },
  { title: <>Different<br />people.<br /><em>Different worlds.</em></>, copy: "Everyone brings a different story to the table." },
  { title: <>One shared<br /><em>decision.</em></>, copy: "Discover together. Vote privately. Find a film everyone can get behind." },
  { title: <>Two finalists.<br /><em>One Final Cut.</em></>, copy: "One AI Fusion recommendation and one human nomination reach the final round in this example." },
] as const;

export default function Interior({ items, suspended }: { items: readonly LandingArtwork[]; suspended: boolean }) {
  const world = useRef<HTMLDivElement>(null);
  const glCanvas = useRef<HTMLCanvasElement>(null);
  const filmCanvas = useRef<HTMLCanvasElement>(null);
  const story = useRef<HTMLElement>(null);
  const finalists = useRef<HTMLDivElement>(null);
  const holdButton = useRef<HTMLButtonElement>(null);
  const renderer = useRef<InteriorBackground | null>(null);
  const heldComplete = useRef(false);
  const pairFrozen = useRef(false);
  const roundOffset = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [aligned, setAligned] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [pair, setPair] = useState<DemoPair | null>(() => selectDemoPair(items) ?? selectDemoPair(FALLBACK_ARTWORK));
  const storyCopy = CHAPTERS[chapter] ?? CHAPTERS[0];

  useEffect(() => {
    if (!world.current || !glCanvas.current || !filmCanvas.current || !story.current || !finalists.current || !holdButton.current) return;
    const instance = createInteriorBackground({
      world: world.current,
      glCanvas: glCanvas.current,
      filmCanvas: filmCanvas.current,
      story: story.current,
      finalists: finalists.current,
      holdButton: holdButton.current,
      onChapter: setChapter,
      onHoldComplete: () => {
        heldComplete.current = true;
        pairFrozen.current = true;
        setAligned(true);
      },
    });
    renderer.current = instance;
    return () => {
      instance.destroy();
      renderer.current = null;
    };
  }, []);
  useEffect(() => { renderer.current?.setArtwork(items); }, [items]);
  useEffect(() => { renderer.current?.setAligned(aligned); }, [aligned]);
  useEffect(() => { renderer.current?.setSuspended(suspended); }, [suspended]);
  useEffect(() => {
    renderer.current?.setPaused(paused);
    story.current?.closest(".cinema-landing")?.setAttribute("data-motion-paused", String(paused));
  }, [paused]);
  useEffect(() => {
    if (pairFrozen.current) return;
    const live = items.filter((item) => item.mediaType === "movie" && !item.isFallback);
    setPair(selectDemoPair(live.length >= 2 ? live : FALLBACK_ARTWORK, roundOffset.current));
  }, [items]);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = (event: MediaQueryListEvent) => setPaused(event.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  function align() {
    if (heldComplete.current) {
      heldComplete.current = false;
      return;
    }
    pairFrozen.current = true;
    setAligned((value) => !value);
  }
  function startHold(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || aligned) return;
    heldComplete.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    renderer.current?.setHolding(true);
  }
  function stopHold() { renderer.current?.setHolding(false); }
  function resetRound() {
    pairFrozen.current = false;
    roundOffset.current++;
    const live = items.filter((item) => item.mediaType === "movie" && !item.isFallback);
    setPair(selectDemoPair(live.length >= 2 ? live : FALLBACK_ARTWORK, roundOffset.current));
  }

  return <>
    <div ref={world} id="inside-world" aria-hidden="true">
      <canvas ref={glCanvas} id="inside-gl" />
      <canvas ref={filmCanvas} id="inside-film" />
      <div className="inside-grain" />
      <div className="inside-edge" />
    </div>
    <section ref={story} id="story" className="story" aria-label="The story of movie night" data-aligned={aligned}>
      <div className="story-pin inside-pin">
        <div className="story-left inside-copy">
          <h2>{storyCopy.title}</h2>
          <p>{storyCopy.copy}</p>
        </div>
        <div ref={finalists} id="aligned-finalists" className="aligned-finalists" aria-label="Two sample finalists" aria-hidden={!aligned}>
          {(pair ?? selectDemoPair(FALLBACK_ARTWORK)!).map((candidate, index) => <article key={`${candidate.key}:${index}`}>
            <img src={candidate.posterUrl || candidate.backdropUrl} alt={candidate.isFallback ? "Illustrative film artwork" : `${candidate.title} poster`} data-actual={!candidate.isFallback || undefined} />
            <div><span>{index === 0 ? "AI Fusion" : "Human nomination"}</span><h3>{candidate.title}</h3></div>
          </article>)}
          <p>Example Final Cut shortlist <span className="sample-art-note">· Illustrative artwork if posters are unavailable</span></p>
        </div>
        <div className="inside-hud">
          <button
            ref={holdButton}
            className="inside-hold"
            type="button"
            aria-pressed={aligned}
            aria-label="Hold or press to bring choices together"
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerCancel={stopHold}
            onLostPointerCapture={stopHold}
            onClick={align}
          >{aligned ? "Reset choices ↗" : "Bring choices together ↗"}</button>
        </div>
      </div>
    </section>
    <div className="content inside-content">
      <Discover items={items} paused={paused} />
      <Features items={items} paused={paused} />
      <Arena pair={pair} onVoteStart={() => { pairFrozen.current = true; }} onReset={resetRound} />
      <section id="inside-finale" className="inside-finale" aria-labelledby="finale-title">
        <div><h2 id="finale-title">Make tonight<br /><em>count.</em></h2><p>Different people. Different stories. One movie night.</p><Link className="primary" to="/register">Get started ↗</Link></div>
      </section>
    </div>
    <footer className="footer inside-footer">
      <div><strong>SHIORI 栞</strong><br />Your Cinema. Your People.</div>
      <div>Interactive landing demonstration · local votes only<br /><a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">Movie artwork and data · TMDB ↗</a><br />This product is not endorsed or certified by TMDB.</div>
      <a href="#opening">Back to opening ↑</a>
    </footer>
    <button className="cinema-motion" type="button" aria-label={paused ? "Resume decorative motion" : "Pause decorative motion"} aria-pressed={paused} onClick={() => setPaused((value) => !value)}>{paused ? "▶" : "Ⅱ"}</button>
  </>;
}
