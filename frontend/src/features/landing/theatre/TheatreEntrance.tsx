import { useRef } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import useTheatreScroll from "./useTheatreScroll";
import TheatreStory from "./TheatreStory";
import "./theatre.css";

type TheatreRefs = {
  entry: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  room: RefObject<HTMLDivElement | null>;
  projection: RefObject<HTMLDivElement | null>;
  screenReveal: RefObject<HTMLDivElement | null>;
  intro: RefObject<HTMLDivElement | null>;
  dust: RefObject<HTMLDivElement | null>;
  progress: RefObject<HTMLSpanElement | null>;
  story: RefObject<HTMLElement | null>;
};

function makeDust() {
  return Array.from({ length: 22 }, (_, index) => ({
    left: 12 + ((index * 37) % 77),
    top: 12 + ((index * 53) % 80),
    duration: 6 + (index % 7),
    delay: -index * 0.6,
  }));
}

const DUST = makeDust();

export default function TheatreEntrance({
  children,
  onHeroActiveChange,
}: {
  children: ReactNode;
  onHeroActiveChange: (active: boolean) => void;
}) {
  const refs: TheatreRefs = {
    entry: useRef<HTMLElement>(null),
    stage: useRef<HTMLDivElement>(null),
    room: useRef<HTMLDivElement>(null),
    projection: useRef<HTMLDivElement>(null),
    screenReveal: useRef<HTMLDivElement>(null),
    intro: useRef<HTMLDivElement>(null),
    dust: useRef<HTMLDivElement>(null),
    progress: useRef<HTMLSpanElement>(null),
    story: useRef<HTMLElement>(null),
  };
  const storyIndex = useTheatreScroll(refs, onHeroActiveChange);

  return (
    <>
      <section ref={refs.entry} className="theatre-entry" aria-label="The SHIORI cinema entrance">
        <div ref={refs.stage} className="theatre-stage">
          <div className="theatre-frame">
            <div ref={refs.room} className="theatre-room">
              <img
                className="theatre-room-image"
                src={`${import.meta.env.BASE_URL}theatre/auditorium.jpg`}
                alt="Dark cinema auditorium with burgundy curtains, seats and dim step lights"
                draggable={false}
                onError={(event) => {
                  event.currentTarget.dataset.failed = "true";
                  event.currentTarget.parentElement?.setAttribute("data-image-failed", "true");
                }}
              />
              <div className="theatre-projection">
                <div ref={refs.projection} className="theatre-projection-content">
                  <img src={`${import.meta.env.BASE_URL}theatre/shiori-mark.svg`} alt="" />
                  <strong>SHIORI</strong>
                  <span>Your cinema. Your people.</span>
                </div>
              </div>
            </div>
            <div className="theatre-grain" aria-hidden="true" />
            <div ref={refs.dust} className="theatre-dust" aria-hidden="true">
              {DUST.map((particle, index) => (
                <i
                  key={index}
                  style={{
                    left: `${particle.left}%`,
                    top: `${particle.top}%`,
                    "--duration": `${particle.duration}s`,
                    "--delay": `${particle.delay}s`,
                  } as CSSProperties}
                />
              ))}
            </div>
            <div ref={refs.screenReveal} className="theatre-screen-reveal">
              <div className="theatre-gallery-motion">
                {children}
              </div>
            </div>
            <div ref={refs.intro} className="theatre-intro">
              <button
                className="theatre-enter"
                type="button"
                onClick={() => {
                  const entry = refs.entry.current;
                  if (!entry) return;
                  const top = entry.getBoundingClientRect().top + window.scrollY;
                  const motionReduced = window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches;
                  window.scrollTo({
                    top: top + entry.offsetHeight - window.innerHeight,
                    behavior: motionReduced ? "auto" : "smooth",
                  });
                }}
              >
                <span className="theatre-enter-line" aria-hidden="true" />
                <span>SCROLL TO ENTER</span>
              </button>
              <button
                className="theatre-skip"
                type="button"
                onClick={() => {
                  const entry = refs.entry.current;
                  if (!entry) return;
                  const top = entry.getBoundingClientRect().top + window.scrollY;
                  const motionReduced = window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches;
                  window.scrollTo({
                    top: top + entry.offsetHeight - window.innerHeight,
                    behavior: motionReduced ? "auto" : "smooth",
                  });
                }}
              >
                Skip intro ↗
              </button>
            </div>
            <div className="theatre-progress" aria-hidden="true">
              <span ref={refs.progress} />
            </div>
          </div>
        </div>
      </section>
      <TheatreStory storyRef={refs.story} index={storyIndex} />
    </>
  );
}
