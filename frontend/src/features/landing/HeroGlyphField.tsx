import { useEffect, useRef } from "react";

interface HeroGlyphFieldProps {
  active: boolean;
}

const GLYPHS = ".:+x*#%@";
const CELL_WIDTH = 13;
const CELL_HEIGHT = 17;
const RADIUS = 250;
const FRAME_INTERVAL = 1000 / 30;

export default function HeroGlyphField({ active }: HeroGlyphFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvasElement = canvasRef.current;
    if (!canvasElement) return;

    const contextValue = canvasElement.getContext("2d");
    const heroElement = canvasElement.closest<HTMLElement>(".landing-hero");

    if (!contextValue || !heroElement) return;

    const canvas = canvasElement;
    const context = contextValue;
    const hero = heroElement;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    let enabled = finePointer.matches && !motion.matches;
    let disposed = false;
    let frame: number | null = null;
    let lastDraw = 0;
    let width = 0;
    let height = 0;

    const target = { x: 0, y: 0, strength: 0 };
    const cursor = { x: 0, y: 0, strength: 0 };

    function scheduleDraw() {
      if (disposed || !enabled || frame !== null) return;
      frame = window.requestAnimationFrame(draw);
    }

    function draw(now: number) {
      frame = null;

      if (disposed || !enabled) return;

      if (lastDraw > 0 && now - lastDraw < FRAME_INTERVAL) {
        scheduleDraw();
        return;
      }

      const dt =
        lastDraw === 0 ? 1 / 30 : Math.min((now - lastDraw) / 1000, 0.05);

      lastDraw = now;

      const positionBlend = 1 - Math.exp(-12 * dt);
      const strengthBlend = 1 - Math.exp(-7 * dt);

      cursor.x += (target.x - cursor.x) * positionBlend;
      cursor.y += (target.y - cursor.y) * positionBlend;
      cursor.strength += (target.strength - cursor.strength) * strengthBlend;

      context.clearRect(0, 0, width, height);

      if (cursor.strength < 0.002 && target.strength === 0) {
        cursor.strength = 0;
        return;
      }

      const firstColumn = Math.max(
        0,
        Math.floor((cursor.x - RADIUS) / CELL_WIDTH),
      );

      const lastColumn = Math.min(
        Math.ceil(width / CELL_WIDTH),
        Math.ceil((cursor.x + RADIUS) / CELL_WIDTH),
      );

      const firstRow = Math.max(
        0,
        Math.floor((cursor.y - RADIUS) / CELL_HEIGHT),
      );

      const lastRow = Math.min(
        Math.ceil(height / CELL_HEIGHT),
        Math.ceil((cursor.y + RADIUS) / CELL_HEIGHT),
      );

      for (let row = firstRow; row <= lastRow; row += 1) {
        for (let column = firstColumn; column <= lastColumn; column += 1) {
          const x = column * CELL_WIDTH + CELL_WIDTH / 2;
          const y = row * CELL_HEIGHT + CELL_HEIGHT / 2;

          const distance = Math.hypot(x - cursor.x, y - cursor.y);

          if (distance >= RADIUS) continue;

          const falloff = 1 - distance / RADIUS;
          const hash = (column * 17 + row * 31 + column * row * 7) % 97;

          const variation = 0.65 + (hash / 97) * 0.35;

          context.globalAlpha =
            Math.pow(falloff, 1.1) * variation * cursor.strength * 0.82;

          const glyphIndex = Math.max(
            0,
            Math.min(
              GLYPHS.length - 1,
              Math.floor(falloff * (GLYPHS.length - 1)) + (hash % 3) - 1,
            ),
          );

          context.fillText(GLYPHS.charAt(glyphIndex), x, y);
        }
      }

      const unsettled =
        Math.abs(cursor.x - target.x) > 0.1 ||
        Math.abs(cursor.y - target.y) > 0.1 ||
        Math.abs(cursor.strength - target.strength) > 0.002;

      if (unsettled) scheduleDraw();
    }

    function resize() {
      if (disposed) return;

      if (!enabled) {
        canvas.width = 1;
        canvas.height = 1;
        return;
      }

      const bounds = hero.getBoundingClientRect();

      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      context.font =
        "500 11px ui-monospace, SFMono-Regular, Consolas, monospace";

      context.textAlign = "center";
      context.textBaseline = "middle";

      context.fillStyle =
        window
          .getComputedStyle(canvas)
          .getPropertyValue("--hero-glyph-color")
          .trim() || "#ffdc8a";

      if (cursor.strength > 0) scheduleDraw();
    }

    function resetPointer() {
      target.strength = 0;
      scheduleDraw();
    }

    function handlePointerMove(event: PointerEvent) {
      if (!enabled || event.pointerType !== "mouse") {
        resetPointer();
        return;
      }

      if (
        event.target instanceof Element &&
        event.target.closest(
          "a, button, input, textarea, select, [role='link']",
        )
      ) {
        resetPointer();
        return;
      }

      const bounds = hero.getBoundingClientRect();

      target.x = Math.max(0, Math.min(width, event.clientX - bounds.left));

      target.y = Math.max(0, Math.min(height, event.clientY - bounds.top));

      if (cursor.strength < 0.01) {
        cursor.x = target.x;
        cursor.y = target.y;
      }

      target.strength = 1;
      scheduleDraw();
    }

    function handlePreferenceChange() {
      enabled = finePointer.matches && !motion.matches;

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }

      target.strength = 0;
      cursor.strength = 0;
      lastDraw = 0;

      resize();
    }

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);

    resize();
    observer?.observe(hero);

    hero.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    hero.addEventListener("pointerleave", resetPointer);
    hero.addEventListener("pointercancel", resetPointer);

    window.addEventListener("blur", resetPointer);
    window.addEventListener("scroll", resetPointer, {
      passive: true,
    });
    window.addEventListener("resize", resize);

    motion.addEventListener("change", handlePreferenceChange);
    finePointer.addEventListener("change", handlePreferenceChange);

    return () => {
      disposed = true;

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }

      observer?.disconnect();

      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerleave", resetPointer);
      hero.removeEventListener("pointercancel", resetPointer);

      window.removeEventListener("blur", resetPointer);
      window.removeEventListener("scroll", resetPointer);
      window.removeEventListener("resize", resize);

      motion.removeEventListener("change", handlePreferenceChange);
      finePointer.removeEventListener("change", handlePreferenceChange);

      canvas.width = 1;
      canvas.height = 1;
    };
  }, [active]);

  return (
    <canvas ref={canvasRef} className="hero-glyph-field" aria-hidden="true" />
  );
}
