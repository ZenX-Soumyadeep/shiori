import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigationType } from "react-router";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionTokens } from "./motionTokens";

gsap.registerPlugin(ScrollTrigger);

type ScrollTarget = number | HTMLElement;
type MotionContextValue = {
  reducedMotion: boolean;
  backgroundPaused: boolean;
  setBackgroundPaused: (paused: boolean) => void;
  dialogOpen: boolean;
  setScrollPaused: (reason: string, paused: boolean) => void;
  scrollTo: (target: ScrollTarget, duration?: number) => void;
};

const MotionContext = createContext<MotionContextValue | null>(null);

function scrollEligible(path: string) {
  return path === "/" ||
    /^\/(?:login|register|forgot-password|reset-password|terms)$/.test(path) ||
    /^\/(?:app|dev\/app)(?:\/|$)/.test(path);
}

function queryDialog() {
  return Boolean(document.querySelector("dialog[open], [role='dialog'][aria-modal='true']"));
}

function isPublicOverlayPath(path: string) {
  return /^\/(?:login|register|forgot-password|reset-password|admin\/(?:login|enroll|recover))$/.test(path);
}

function rememberPosition(positions: Map<string, number>, key: string, top: number) {
  positions.delete(key);
  positions.set(key, top);
  if (positions.size > 40) positions.delete(positions.keys().next().value!);
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const path = location.pathname;
  const lenisRef = useRef<Lenis | null>(null);
  const tickerRef = useRef<((time: number) => void) | null>(null);
  const pauseReasons = useRef(new Set<string>());
  const positions = useRef(new Map<string, number>());
  const previousLocation = useRef<{ key: string; pathname: string } | null>(null);
  const activeLocationKey = useRef(location.key);
  const pendingNavigationFrom = useRef<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [backgroundPaused, setBackgroundPaused] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const eligible = scrollEligible(path);

  const syncScroll = useCallback(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (document.hidden || pauseReasons.current.size > 0) lenis.stop();
    else lenis.start();
  }, []);

  const setScrollPaused = useCallback((reason: string, paused: boolean) => {
    if (paused) pauseReasons.current.add(reason);
    else pauseReasons.current.delete(reason);
    syncScroll();
  }, [syncScroll]);

  const scrollTo = useCallback((target: ScrollTarget, duration = 1.1) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, {
        duration: reducedMotion ? 0 : duration,
        immediate: reducedMotion,
        force: true,
      });
      return;
    }
    const top = typeof target === "number"
      ? target
      : target.getBoundingClientRect().top + window.scrollY;
    if (Number.isFinite(top)) window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const savePosition = () => {
      if (pendingNavigationFrom.current === activeLocationKey.current) return;
      rememberPosition(positions.current, activeLocationKey.current, window.scrollY);
    };
    const saveBeforeLinkNavigation = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target && anchor.target !== "_self" || anchor.hasAttribute("download")) return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      const current = new URL(window.location.href);
      if (destination.pathname === current.pathname && destination.search === current.search && destination.hash === current.hash) return;
      rememberPosition(positions.current, activeLocationKey.current, window.scrollY);
      const sourceKey = activeLocationKey.current;
      pendingNavigationFrom.current = sourceKey;
      requestAnimationFrame(() => {
        if (activeLocationKey.current === sourceKey) pendingNavigationFrom.current = null;
      });
    };
    window.addEventListener("scroll", savePosition, { passive: true });
    document.addEventListener("click", saveBeforeLinkNavigation, true);
    return () => {
      window.removeEventListener("scroll", savePosition);
      document.removeEventListener("click", saveBeforeLinkNavigation, true);
    };
  }, []);

  useLayoutEffect(() => {
    const previous = previousLocation.current;
    if (previous && previous.key !== location.key) {
      if (!positions.current.has(previous.key)) {
        rememberPosition(positions.current, previous.key, window.scrollY);
      }
      const saved = positions.current.get(location.key);
      const preservePublicBackground =
        (previous.pathname === "/" || isPublicOverlayPath(previous.pathname)) &&
        (path === "/" || isPublicOverlayPath(path));
      const top = navigationType === "POP"
        ? saved
        : previous.pathname === path || preservePublicBackground
          ? undefined
          : 0;
      if (top !== undefined) {
        const lenis = lenisRef.current;
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(top, { immediate: true, force: true });
        } else {
          window.scrollTo(0, top);
        }
        requestAnimationFrame(() => {
          lenisRef.current?.resize();
          ScrollTrigger.refresh();
        });
      }
    }
    previousLocation.current = { key: location.key, pathname: path };
    activeLocationKey.current = location.key;
    pendingNavigationFrom.current = null;
  }, [location.key, navigationType, path]);

  useEffect(() => {
    const updateDialogs = () => {
      const open = queryDialog();
      setDialogOpen((current) => current === open ? current : open);
      if (open) pauseReasons.current.add("dialog");
      else pauseReasons.current.delete("dialog");
      syncScroll();
    };
    const observer = new MutationObserver(updateDialogs);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open", "aria-modal"],
    });
    updateDialogs();
    return () => observer.disconnect();
  }, [syncScroll]);

  useEffect(() => {
    gsap.ticker.lagSmoothing(0);
    const finePointer = window.matchMedia("(min-width: 901px) and (pointer: fine)");
    let active = true;
    const onVisibility = () => syncScroll();
    const create = () => {
      if (!active || !eligible || !finePointer.matches || reducedMotion || lenisRef.current) return;
      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        lerp: motionTokens.scroll.lerp,
        wheelMultiplier: motionTokens.scroll.wheelMultiplier,
        anchors: true,
        respectReducedMotion: true,
        allowNestedScroll: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      lenisRef.current = lenis;
      const ticker = (time: number) => lenis.raf(time * 1000);
      tickerRef.current = ticker;
      gsap.ticker.add(ticker);
      syncScroll();
    };
    const destroy = () => {
      const lenis = lenisRef.current;
      if (!lenis) return;
      const ticker = tickerRef.current;
      if (ticker) gsap.ticker.remove(ticker);
      tickerRef.current = null;
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
    const sync = () => {
      if (eligible && finePointer.matches && !reducedMotion) create();
      else destroy();
      syncScroll();
    };
    finePointer.addEventListener("change", sync);
    document.addEventListener("visibilitychange", onVisibility);
    sync();
    return () => {
      active = false;
      finePointer.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onVisibility);
      destroy();
    };
  }, [eligible, reducedMotion, syncScroll]);

  const value = useMemo<MotionContextValue>(() => ({
    reducedMotion,
    backgroundPaused,
    setBackgroundPaused,
    dialogOpen,
    setScrollPaused,
    scrollTo,
  }), [backgroundPaused, dialogOpen, reducedMotion, scrollTo, setScrollPaused]);

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion() {
  const value = useContext(MotionContext);
  if (!value) throw new Error("useMotion must be used inside MotionProvider.");
  return value;
}
