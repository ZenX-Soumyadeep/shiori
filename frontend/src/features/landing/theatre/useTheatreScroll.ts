import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  calculateTheatreFrame,
  canUseLandingHero,
  theatreStoryIndex,
} from "./theatre.model";

export interface TheatreElements {
  entry: HTMLElement | null;
  stage: HTMLElement | null;
  room: HTMLElement | null;
  projection: HTMLElement | null;
  screenReveal: HTMLElement | null;
  intro: HTMLElement | null;
  dust: HTMLElement | null;
  progress: HTMLElement | null;
  story: HTMLElement | null;
}

type TheatreRefs = { [Key in keyof TheatreElements]: RefObject<TheatreElements[Key]> };

export function createFrameScheduler(
  render: () => void,
  requestFrame: (callback: FrameRequestCallback) => number,
  cancelFrame: (handle: number) => void,
) {
  let handle: number | null = null;
  let paused = false;
  let disposed = false;

  const schedule = () => {
    if (disposed || paused || handle !== null) return;
    handle = requestFrame(() => {
      handle = null;
      if (!disposed && !paused) render();
    });
  };

  const pause = () => {
    paused = true;
    if (handle !== null) cancelFrame(handle);
    handle = null;
  };

  const resume = () => {
    if (disposed) return;
    paused = false;
    schedule();
  };

  const dispose = () => {
    disposed = true;
    if (handle !== null) cancelFrame(handle);
    handle = null;
  };

  return { schedule, pause, resume, dispose };
}

export default function useTheatreScroll(
  refs: TheatreRefs,
  onHeroActiveChange: (active: boolean) => void,
) {
  const [storyIndex, setStoryIndex] = useState(0);
  const storyIndexRef = useRef(0);
  const activeRef = useRef(false);
  const callbackRef = useRef(onHeroActiveChange);
  callbackRef.current = onHeroActiveChange;

  useEffect(() => {
    const entry = refs.entry.current;
    const stage = refs.stage.current;
    const room = refs.room.current;
    const projection = refs.projection.current;
    const screenReveal = refs.screenReveal.current;
    const intro = refs.intro.current;
    const dust = refs.dust.current;
    const progress = refs.progress.current;
    const story = refs.story.current;
    const hero = screenReveal?.querySelector<HTMLElement>(".landing-hero") ?? null;
    const copy = hero?.querySelector<HTMLElement>(".hero-content") ?? null;
    const gallery = hero?.querySelector<HTMLElement>(".poster-gallery") ?? null;

    if (
      !entry ||
      !stage ||
      !room ||
      !projection ||
      !screenReveal ||
      !gallery ||
      !hero ||
      !copy ||
      !intro ||
      !dust ||
      !progress ||
      !story
    ) {
      return;
    }

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let reducedMotion = motionPreference.matches;

    const render = () => {
      const entryRect = entry.getBoundingClientRect();
      const frame = calculateTheatreFrame({
        entryTop: entryRect.top,
        entryHeight: entry.offsetHeight,
        width: stage.clientWidth,
        height: stage.clientHeight,
        reducedMotion,
      });
      room.style.width = `${frame.baseWidth}px`;
      room.style.height = `${frame.baseHeight}px`;
      room.style.transformOrigin = "50% 38.6%";
      room.style.transform = frame.roomTransform;
      screenReveal.style.clipPath = frame.clipPath;
      hero.style.transform = frame.heroTransform;
      hero.style.visibility = frame.revealProgress > 0 ? "visible" : "hidden";
      projection.style.transform = frame.projectionTransform;
      copy.style.transform = frame.copyTransform;
      gallery.style.transform = frame.galleryTransform;
      intro.style.opacity = String(frame.introOpacity);
      intro.style.visibility = frame.introVisible ? "visible" : "hidden";
      dust.style.visibility = frame.dustVisible ? "visible" : "hidden";
      progress.style.width = frame.progressWidth;

      const heroRect = hero.getBoundingClientRect();
      const heroVisible = heroRect.bottom > 0 && heroRect.top < window.innerHeight;
      const active = canUseLandingHero(frame.revealProgress, heroVisible);
      hero.inert = !active;
      hero.classList.toggle("is-ready", active);
      if (active !== activeRef.current) {
        activeRef.current = active;
        callbackRef.current(active);
      }

      if (story) {
        const storyRect = story.getBoundingClientRect();
        const nextStoryIndex = theatreStoryIndex(
          storyRect.top,
          story.offsetHeight,
          window.innerHeight,
        );
        if (nextStoryIndex !== storyIndexRef.current) {
          storyIndexRef.current = nextStoryIndex;
          setStoryIndex(nextStoryIndex);
        }
      }

    };

    const scheduler = createFrameScheduler(
      render,
      (callback) => window.requestAnimationFrame(callback),
      (handle) => window.cancelAnimationFrame(handle),
    );
    const onScroll = () => scheduler.schedule();
    const onResize = () => scheduler.schedule();
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      scheduler.schedule();
    };
    const onVisibilityChange = () => {
      entry.dataset.pageHidden = String(document.hidden);
      if (document.hidden) scheduler.pause();
      else scheduler.resume();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    motionPreference.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    resizeObserver?.observe(entry);
    resizeObserver?.observe(stage);
    resizeObserver?.observe(story);

    scheduler.schedule();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motionPreference.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver?.disconnect();
      scheduler.dispose();
      if (activeRef.current) callbackRef.current(false);
      activeRef.current = false;
    };
  }, [
    refs.entry,
    refs.stage,
    refs.room,
    refs.projection,
    refs.screenReveal,
    refs.intro,
    refs.dust,
    refs.progress,
    refs.story,
  ]);

  return storyIndex;
}
