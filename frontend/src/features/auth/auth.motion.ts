/** Animate the outer box; its natural-size child is never clipped or measured per frame. */
export function observeAuthSize(card: HTMLElement, content: HTMLElement, reduced: boolean) {
  if (typeof ResizeObserver === "undefined") return () => {};
  let frame = 0, animation: Animation | undefined, target = 0, stopped = false;
  const measure = () => {
    frame = 0;
    if (stopped) return;
    const next = content.offsetHeight;
    if (!next || Math.abs(next - target) < 1) return;
    const from = animation ? card.offsetHeight : target || next;
    const initial = target === 0;
    target = next;
    animation?.cancel();
    animation = undefined;
    if (initial || reduced || !card.animate || Math.abs(from - next) < 1) return;
    animation = card.animate([{ height: `${from}px` }, { height: `${next}px` }], {
      duration: 300, easing: "cubic-bezier(.22,1,.36,1)",
    });
    const current = animation;
    current.onfinish = () => { if (animation === current) animation = undefined; };
  };
  const observer = new ResizeObserver(() => {
    if (!frame) frame = requestAnimationFrame(measure);
  });
  measure();
  observer.observe(content);
  return () => {
    stopped = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    animation?.cancel();
  };
}

/** Numeric identifiers benefit from country context; email never requires it. */
export function needsPhoneRegion(identifier: string): boolean {
  return !identifier.includes("@") && /^\s*(?:\+|\d|\(\d)/.test(identifier);
}
