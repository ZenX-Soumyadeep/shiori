import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router";
import type { LandingArtwork } from "./artwork";
import { FALLBACK_ARTWORK } from "./artwork";
import { createProjectionRenderer, createWorldRenderer } from "./projection";
import GridMotionBackground from "./GridMotionBackground";
import { useMotion } from "../../motion/MotionProvider";
import "./entrance.css";

const HERO_SEQUENCE = [0, 1, 3, 4, 6, 7, 8];
const ASSET_BASE = import.meta.env.BASE_URL + "landing/";
const clamp = (value: number, a = 0, b = 1) => Math.min(b, Math.max(a, value));
const smooth = (value: number) => {
  const v = clamp(value);
  return v * v * (3 - 2 * v);
};
const mix = (a: number, b: number, fraction: number) => a + (b - a) * fraction;

/** A decoded incoming image fades over the retained previous image. */
function ImageLayer({ src, alt = "", className = "" }: { src: string; alt?: string; className?: string }) {
  const source = useRef(src);
  const [current, setCurrent] = useState(src);
  const [previous, setPrevious] = useState<string | null>(null);

  useEffect(() => {
    if (src === source.current) return;
    setPrevious(source.current);
    source.current = src;
    setCurrent(src);
    const timer = window.setTimeout(() => setPrevious(null), 820);
    return () => window.clearTimeout(timer);
  }, [src]);

  return (
    <span className={"cinema-image-layer " + className}>
      {previous && <img className="cinema-image-previous" src={previous} alt="" aria-hidden="true" draggable={false} />}
      <img className={previous ? "cinema-image-current cinema-image-arriving" : "cinema-image-current"} src={current} alt={alt} draggable={false} />
    </span>
  );
}

function FilmTransport({ items, offset = 0 }: { items: readonly LandingArtwork[]; offset?: number }) {
  // The second identical segment keeps translateX(-50%) seamless at every width.
  const cells = Array.from({ length: 18 }, (_, index) => items[(index + offset) % items.length] ?? FALLBACK_ARTWORK[0]!);
  return (
    <div className="film-transport" aria-hidden="true">
      {[0, 1].map((repeat) => (
        <div className="film-segment" key={repeat}>
          {cells.map((item, index) => (
            <div className="reel-cell" key={index}>
              <ImageLayer src={item.posterUrl} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Entrance({ items, suspended }: { items: readonly LandingArtwork[]; suspended: boolean }) {
  const { scrollTo } = useMotion();
  const entryRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLImageElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const projectionRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<HTMLCanvasElement>(null);
  const projectedFilmRef = useRef<HTMLDivElement>(null);
  const creditRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const heroArtRef = useRef<HTMLDivElement>(null);
  const entryUiRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const suspendedRef = useRef(suspended);
  const [heroShot, setHeroShot] = useState(0);
  suspendedRef.current = suspended;

  const artwork = items.length > 0 ? items : FALLBACK_ARTWORK;
  const front = artwork[(HERO_SEQUENCE[heroShot] ?? 0) % artwork.length] ?? FALLBACK_ARTWORK[0]!;
  const next = artwork[(HERO_SEQUENCE[(heroShot + 1) % HERO_SEQUENCE.length] ?? 0) % artwork.length] ?? FALLBACK_ARTWORK[0]!;

  useLayoutEffect(() => {
    const entry = entryRef.current;
    const stage = stageRef.current;
    const room = roomRef.current;
    const screen = screenRef.current;
    const projectionCanvas = projectionRef.current;
    const worldCanvas = worldRef.current;
    const projectedFilm = projectedFilmRef.current;
    const credit = creditRef.current;
    const plane = planeRef.current;
    const hero = heroRef.current;
    const heroCopy = heroCopyRef.current;
    const heroArt = heroArtRef.current;
    const entryUi = entryUiRef.current;
    const enter = enterRef.current;
    const root = entry?.closest<HTMLElement>(".cinema-landing");
    if (!entry || !stage || !room || !screen || !projectionCanvas || !worldCanvas || !projectedFilm || !credit || !plane || !hero || !heroCopy || !heroArt || !entryUi || !enter || !root) return;

    const projection = createProjectionRenderer(projectionCanvas);
    const world = createWorldRenderer(worldCanvas);
    if (!projection) projectionCanvas.hidden = true;
    if (!world) worldCanvas.hidden = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let tickerActive = false;
    let last = 0;
    let clock = 0;
    let heroElapsed = 0;
    let pointerX = 0;
    let pointerY = 0;
    let progress = 0;
    let dirty = true;

    const paused = () => reduced.matches || root.dataset.motionPaused === "true" || suspendedRef.current;
    const entryTop = () => entry.getBoundingClientRect().top + window.scrollY;

    const layout = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!(width > 0 && height > 0)) return;
      const mobile = width < 700;
      const distance = Math.max(1, entry.offsetHeight - height);
      progress = reduced.matches ? 1 : clamp((window.scrollY - entryTop()) / distance);
      const eased = smooth(progress);
      const baseWidth = mobile ? width : Math.max(width, height * 1672 / 941);
      const baseHeight = baseWidth * 941 / 1672;
      const baseX = (width - baseWidth) / 2;
      const baseY = mobile ? (height - baseHeight) * .43 : (height - baseHeight) / 2;
      const rectangle = { x: baseWidth * .259, y: baseHeight * .224, w: baseWidth * .484, h: baseHeight * .329 };
      const centreX = baseX + rectangle.x + rectangle.w / 2;
      const centreY = baseY + rectangle.y + rectangle.h / 2;
      const startScale = (mobile ? .92 : .80) * width / rectangle.w;
      const endScale = Math.max(width / rectangle.w, height / rectangle.h) * 1.12;
      const scale = mix(startScale, endScale, eased);
      const cameraX = width / 2;
      const cameraY = mix(height * (mobile ? .43 : .44), height / 2, eased);
      const tx = cameraX - scale * centreX;
      const ty = cameraY - scale * centreY;
      room.style.width = baseWidth + "px";
      room.style.height = baseHeight + "px";
      room.style.transform = "translate(" + (baseX * scale + tx) + "px," + (baseY * scale + ty) + "px) scale(" + scale + ")";

      // The physical screen uses the same image-plane transform as the auditorium.
      const left = (baseX + rectangle.x) * scale + tx;
      const top = (baseY + rectangle.y) * scale + ty;
      const screenWidth = rectangle.w * scale;
      const screenHeight = rectangle.h * scale;
      screen.style.left = left + "px";
      screen.style.top = top + "px";
      screen.style.width = screenWidth + "px";
      screen.style.height = screenHeight + "px";
      const bezel = Math.max(2, baseWidth * .0038 * scale);
      stage.style.setProperty("--frame", bezel + "px");
      stage.style.setProperty("--edge", Math.max(6, bezel * 2.1) + "px");
      const covering = Math.min((screenWidth - width) / width, (screenHeight - height - 2 * Math.abs(cameraY - height / 2)) / height);
      const clear = smooth(covering / .065);
      const finish = smooth((progress - .86) / .14);
      stage.style.setProperty("--room-opacity", String(1 - clear));
      stage.style.setProperty("--screen-shadow", String(1 - clear));
      stage.style.setProperty("--projection-opacity", String(1 - finish));
      stage.style.setProperty("--fabric-opacity", String(.22 * (1 - finish)));

      const advance = smooth((progress - .28) / .56);
      const reveal = smooth((progress - .37) / .49);
      projectedFilm.style.clipPath = "inset(" + advance * 8 + "% " + advance * 8 + "% round 0px)";
      projectedFilm.style.opacity = String(1 - smooth((progress - .35) / .52));
      projectedFilm.style.transform = "scale(" + (1 + advance * .20) + ")";
      const titleExit = smooth((progress - .26) / .35);
      credit.style.clipPath = "none";
      credit.style.opacity = String(1 - titleExit);
      credit.style.transform = "translateY(" + (-titleExit * 28) + "cqh) scale(" + (1 + titleExit * .12) + ")";

      const fit = Math.min(1, screenWidth / width, screenHeight / height);
      plane.style.setProperty("--landing-w", width + "px");
      plane.style.setProperty("--landing-h", height + "px");
      plane.style.setProperty("--landing-scale", String(mix(Math.min(fit, .82), 1, smooth((progress - .54) / .39))));
      plane.style.setProperty("--feather", mix(22, 0, smooth((progress - .69) / .31)) + "%");
      plane.style.setProperty("--landing-film", String(reveal));
      plane.style.setProperty("--landing-content", String(smooth((progress - .44) / .38)));
      hero.style.clipPath = "none";
      hero.inert = progress < .94 || suspendedRef.current;
      heroCopy.style.transform = "translateY(" + ((1 - reveal) * 8) + "cqh)";
      heroArt.style.transform = "translateX(" + ((1 - reveal) * 10) + "cqw) rotateY(" + ((1 - reveal) * 14) + "deg)";
      entryUi.style.opacity = String(1 - smooth(progress / .38));
      entryUi.style.visibility = progress > .39 ? "hidden" : "visible";
      enter.disabled = progress > .38 || suspendedRef.current;
      const entered = progress > .96 ? "true" : "false";
      if (root.dataset.entered !== entered) root.dataset.entered = entered;
      stage.style.setProperty("--approach", String(progress));
    };

    const visible = () => {
      const top = entryTop();
      return window.scrollY < top + entry.offsetHeight && window.scrollY + window.innerHeight > top;
    };
    const animate = () => !paused() && document.visibilityState === "visible" && visible();
    function tick(time: number) {
      const now = time * 1000;
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (dirty) {
        layout();
        dirty = false;
      }
      if (!animate()) {
        gsap.ticker.remove(tick);
        tickerActive = false;
        return;
      }
      clock += dt;
      if (progress > .96 && window.scrollY < entryTop() + entry!.offsetHeight) {
        heroElapsed += dt;
        if (heroElapsed > 5.5) {
          heroElapsed = 0;
          setHeroShot((index) => (index + 1) % HERO_SEQUENCE.length);
        }
      }
      const projectionWidth = Math.min(900, Math.max(1, Math.round(screen!.clientWidth)));
      const projectionHeight = Math.max(1, Math.round(projectionWidth * screen!.clientHeight / Math.max(1, screen!.clientWidth)));
      projection?.draw(projectionWidth, projectionHeight, clock, pointerX, pointerY);
      const worldWidth = Math.min(1000, Math.max(1, window.innerWidth));
      const worldHeight = Math.max(1, Math.round(worldWidth * window.innerHeight / Math.max(1, window.innerWidth)));
      world?.draw(worldWidth, worldHeight, clock, pointerX, pointerY);
    }
    const wake = () => {
      if (!animate()) {
        if (tickerActive) {
          gsap.ticker.remove(tick);
          tickerActive = false;
        }
        if (dirty) {
          layout();
          dirty = false;
        }
        return;
      }
      if (!tickerActive) {
        last = gsap.ticker.time * 1000;
        tickerActive = true;
        gsap.ticker.add(tick);
      }
    };
    const update = () => { dirty = true; wake(); };
    const scrollTrigger = ScrollTrigger.create({
      trigger: entry,
      start: "top bottom",
      end: "bottom top",
      onUpdate: update,
      onToggle: update,
      onRefresh: update,
    });
    wakeRef.current = update;
    const onPointer = (event: PointerEvent) => {
      pointerX = event.clientX / Math.max(1, window.innerWidth) * 2 - 1;
      pointerY = event.clientY / Math.max(1, window.innerHeight) * 2 - 1;
    };
    const onScreenPointer = (event: PointerEvent) => {
      if (paused()) return;
      const bounds = screen.getBoundingClientRect();
      screen.style.setProperty("--px", ((event.clientX - bounds.left) / Math.max(1, bounds.width) * 100) + "%");
      screen.style.setProperty("--py", ((event.clientY - bounds.top) / Math.max(1, bounds.height) * 100) + "%");
      screen.classList.add("touching");
    };
    const onScreenLeave = () => screen.classList.remove("touching");
    const onMotionChange = () => update();
    const onVisibilityChange = () => { last = gsap.ticker.time * 1000; update(); };
    const motionObserver = new MutationObserver(update);
    motionObserver.observe(root, { attributes: true, attributeFilter: ["data-motion-paused"] });
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(stage);
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    screen.addEventListener("pointermove", onScreenPointer, { passive: true });
    screen.addEventListener("pointerdown", onScreenPointer, { passive: true });
    screen.addEventListener("pointerleave", onScreenLeave);
    screen.addEventListener("pointerup", onScreenLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reduced.addEventListener("change", onMotionChange);
    update();
    return () => {
      wakeRef.current = null;
      if (tickerActive) gsap.ticker.remove(tick);
      tickerActive = false;
      scrollTrigger.kill();
      motionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("pointermove", onPointer);
      screen.removeEventListener("pointermove", onScreenPointer);
      screen.removeEventListener("pointerdown", onScreenPointer);
      screen.removeEventListener("pointerleave", onScreenLeave);
      screen.removeEventListener("pointerup", onScreenLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduced.removeEventListener("change", onMotionChange);
      projection?.destroy();
      world?.destroy();
    };
  }, []);

  useEffect(() => { wakeRef.current?.(); }, [suspended]);

  const enterLanding = () => {
    const entry = entryRef.current;
    const stage = stageRef.current;
    if (!entry || !stage) return;
    const top = entry.getBoundingClientRect().top + window.scrollY;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo(top + entry.offsetHeight - stage.clientHeight, reduced ? 0 : 1.1);
  };

  return (
    <>
      <div className="world" aria-hidden="true" data-suspended={suspended}>
        <div className="world-light light-a" />
        <div className="world-light light-b" />
        <div className="world-light light-c" />
        <canvas ref={worldRef} id="world-shader" />
        <div className="world-texture" />
      </div>
      <section ref={entryRef} id="opening" className="entry" aria-label="Cinematic entrance" data-suspended={suspended}>
        <span id="home" className="home-anchor" aria-hidden="true" />
        <div ref={stageRef} id="stage" className="stage" style={{ "--room-art": "url('" + ASSET_BASE + "auditorium.jpg')" } as CSSProperties}>
          <img ref={roomRef} className="room" src={ASSET_BASE + "auditorium.jpg"} alt="Dark cinema auditorium with velvet curtains" draggable={false} />
          <div ref={screenRef} id="screen" className="screen">
            <div className="filmplate" />
            <div className="projection-fabric" aria-hidden="true" />
            <canvas ref={projectionRef} id="projection" aria-hidden="true" />
              <div ref={projectedFilmRef} id="projectedFilm" className="projected-film" aria-hidden="true">
                <GridMotionBackground items={artwork} suspended={suspended} />
              <div className="projected-grade" />
            </div>
            <div className="screen-inner">
              <div ref={creditRef} id="credit" className="credit">
                <img src={ASSET_BASE + "shiori-mark.svg"} alt="" />
                <strong>SHIORI</strong>
                <small>Your Cinema. Your People.</small>
              </div>
              <div className="projection-touch" aria-hidden="true" />
              <div ref={planeRef} id="landingPlane" className="landing-plane">
                <div id="filmframe" className="filmframe"><ImageLayer src={front.backdropUrl} /></div>
                <div ref={heroRef} id="hero" className="hero" inert>
                  <div ref={heroCopyRef} className="hero-copy">
                    <div className="eyebrow">For your next movie night</div>
                    <h1>Different tastes.<br /><em>One great movie.</em></h1>
                    <p>Discover movies and series. Choose together. Make every movie night count.</p>
                    <Link className="primary" to="/register">Find your next film ↗</Link>
                  </div>
                  <div ref={heroArtRef} className="hero-art">
                    <div className="gate back"><ImageLayer src={next.backdropUrl} /></div>
                    <div className="gate front" id="hero-gate">
                      <ImageLayer src={front.backdropUrl} alt={"Artwork for " + front.title} />
                      <div className="gate-caption">35 MM / FRAME {String(heroShot + 1).padStart(3, "0")}</div>
                    </div>
                  </div>
                  <div className="hero-filmline" aria-hidden="true"><FilmTransport items={artwork} offset={1} /></div>
                </div>
              </div>
            </div>
          </div>
          <div className="grain" aria-hidden="true" />
          <div className="stage-vignette" aria-hidden="true" />
          <div ref={entryUiRef} id="entryui" className="entry-ui">
            <button ref={enterRef} id="enter" className="enter" type="button" aria-label="Scroll to enter SHIORI" onClick={enterLanding}>
              <svg width="30" height="44" viewBox="0 0 30 44" fill="none" aria-hidden="true">
                <rect x="4" y="2" width="22" height="34" rx="11" stroke="currentColor" strokeWidth="1.8" />
                <path className="mouse-wheel" d="M15 10v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path className="mouse-arrow" d="m10 39 5 4 5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Scroll to enter</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
