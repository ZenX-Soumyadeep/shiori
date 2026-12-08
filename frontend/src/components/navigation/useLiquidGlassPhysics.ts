import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  acceptsPointer,
  advanceLens,
  lensGeometry,
  nearestTab,
  newLensState,
  releaseIndex,
  rubberBand,
  tabCenter,
} from "./lensPhysics";

export function useLiquidGlassPhysics(
  selected: number,
  count: number,
  commit: (index: number) => void,
) {
  const bar = useRef<HTMLDivElement>(null),
    lens = useRef<HTMLDivElement>(null),
    base = useRef<HTMLDivElement>(null),
    accent = useRef<HTMLDivElement>(null);
  const state = useRef(newLensState()),
    frame = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    previous = useRef(0);
  const geometry = useRef({ slot: 0, width: 0, height: 64 });
  const active = useRef(selected),
    navigate = useRef(commit),
    initialized = useRef(false);
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    time: number;
    start: number;
    dragged: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  active.current = selected;
  navigate.current = commit;
  function draw() {
    const p = state.current,
      g = geometry.current;
    if (!lens.current || !g.slot) return;
    const rect = lensGeometry(p, g.slot, g.height),
      { width: w, height: h, x, y, visual, magnification: mag } = rect;
    Object.assign(lens.current.style, {
      width: `${w}px`,
      height: `${h}px`,
      opacity: "1",
      transform: `translate3d(${x}px,${y}px,0)`,
    });
    lens.current.style.setProperty("--lift", String(visual));
    if (accent.current)
      Object.assign(accent.current.style, {
        width: `${g.width}px`,
        height: `${g.height}px`,
        transform: `translate3d(${w / 2 - p.x * mag}px,${h / 2 - (g.height / 2) * mag}px,0) scale(${mag})`,
      });
    const r = Math.max(0, Math.min(w, h) / 2 - 0.05),
      a = x + r,
      b = Math.max(a, x + w - r);
    if (base.current)
      base.current.style.clipPath = `path(evenodd, "M -120 -120 H ${g.width + 120} V ${g.height + 120} H -120 Z M ${a} ${y} H ${b} A ${r} ${r} 0 0 1 ${b} ${y + h} H ${a} A ${r} ${r} 0 0 1 ${a} ${y} Z")`;
  }
  function run() {
    if (frame.current) return;
    previous.current = performance.now();
    const tick = (now: number) => {
      const done = advanceLens(state.current, (now - previous.current) / 1000);
      previous.current = now;
      draw();
      frame.current = 0;
      if (!done) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }
  function clearTimer() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }
  function neutral() {
    if (gesture.current) suppressClick.current = true;
    clearTimer();
    gesture.current = null;
    state.current.dragging = false;
    state.current.targetX = tabCenter(active.current, geometry.current.slot);
    state.current.targetLift = 0;
    run();
  }
  function flight(index: number) {
    clearTimer();
    const p = state.current;
    p.targetX = tabCenter(index, geometry.current.slot);
    p.targetLift = p.reduced ? 0 : 1;
    if (!p.reduced)
      timer.current = setTimeout(() => {
        timer.current = null;
        if (!state.current.dragging) {
          state.current.targetLift = 0;
          run();
        }
      }, 210);
    run();
  }
  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    let resizeFrame = 0;
    const measure = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect();
        geometry.current = {
          slot: Math.max(1, (box.width - 10) / count),
          width: box.width,
          height: box.height || 64,
        };
        if (gesture.current) neutral();
        state.current.targetX = tabCenter(
          active.current,
          geometry.current.slot,
        );
        if (!initialized.current) {
          state.current.x = state.current.targetX;
          initialized.current = true;
        }
        draw();
        run();
      });
    };
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => {
      state.current.reduced = media.matches;
      if (media.matches) {
        state.current.targetLift = 0;
        clearTimer();
      }
      run();
    };
    const cancel = () => {
      suppressClick.current = !!gesture.current;
      neutral();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    motion();
    media.addEventListener("change", motion);
    window.addEventListener("blur", cancel);
    const visibility = () => {
      if (document.hidden) {
        cancel();
        cancelAnimationFrame(frame.current);
        frame.current = 0;
      }
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(resizeFrame);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      clearTimer();
      gesture.current = null;
      state.current.dragging = false;
      initialized.current = false;
      media.removeEventListener("change", motion);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", visibility);
    };
    // All frame callbacks read current refs; a rerender must not restart a gesture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  useEffect(() => {
    if (gesture.current) neutral();
    state.current.targetX = tabCenter(selected, geometry.current.slot);
    run();
  }, [selected]);
  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!acceptsPointer(e) || gesture.current || !geometry.current.slot) return;
    suppressClick.current = false;
    clearTimer();
    const local = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const center = tabCenter(
      nearestTab(local, geometry.current.slot, count),
      geometry.current.slot,
    );
    gesture.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      start: center,
      dragged: false,
    };
    // Capture the semantic link for mouse/pen taps so outside release cannot strand the lens.
    // Keeping capture on the link preserves native tap/modified-link click targeting.
    if (e.pointerType !== "touch")
      (e.target as Element).closest("a")?.setPointerCapture(e.pointerId);
    state.current.dragging = true;
    state.current.targetLift = state.current.reduced ? 0 : 1;
    state.current.targetX = center;
    run();
  }
  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.dragged && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
      suppressClick.current = true;
      neutral();
      return;
    }
    if (!g.dragged && Math.abs(dx) <= 3) return;
    if (!g.dragged) {
      g.dragged = true;
      ((e.target as Element).closest("a") ?? e.currentTarget).setPointerCapture(
        e.pointerId,
      );
    }
    state.current.targetX = rubberBand(
      g.start + dx,
      tabCenter(0, geometry.current.slot),
      tabCenter(count - 1, geometry.current.slot),
    );
    run();
  }
  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const index = releaseIndex(
      state.current,
      geometry.current.slot,
      count,
      g.dragged,
    );
    gesture.current = null;
    state.current.dragging = false;
    if (g.dragged) {
      suppressClick.current = true;
      state.current.targetLift = 0;
      state.current.targetX = tabCenter(index, geometry.current.slot);
      navigate.current(index);
      run();
    } else if (performance.now() - g.time < 240) flight(index);
    else {
      state.current.targetLift = 0;
      run();
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function cancel(e: ReactPointerEvent<HTMLDivElement>) {
    if (gesture.current?.id === e.pointerId) {
      suppressClick.current = true;
      neutral();
    }
  }
  function onClickCapture(e: ReactMouseEvent<HTMLDivElement>) {
    if (
      suppressClick.current &&
      e.detail > 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
  }
  return {
    bar,
    lens,
    base,
    accent,
    flight,
    events: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onClickCapture,
    },
  };
}
