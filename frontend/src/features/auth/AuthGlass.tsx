import type { CSSProperties, PropsWithChildren } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";

import type { AuthView } from "./auth.types";

export type TransitionPhase = "idle" | "exit" | "enter";

interface AuthGlassProps extends PropsWithChildren {
  view: AuthView;
  phase: TransitionPhase;
}

/**
 * Optical geometry adapted from Vesper Glass Auth.
 * Attribution and MIT notice: frontend/THIRD_PARTY_NOTICES.md.
 */
export function AuthGlass({ view, phase, children }: AuthGlassProps) {
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    const element = content.current;
    if (!element) return;

    const measure = () => {
      const next = element.offsetHeight;
      setHeight((previous) => (previous === next ? previous : next));
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, [view]);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;

    let frame = 0;
    let point: { x: number; y: number } | null = null;

    const media = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) " +
        "and (prefers-reduced-motion: no-preference)",
    );

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      point = null;

      [
        "--prism-pitch",
        "--prism-yaw",
        "--prism-light-x",
        "--prism-light-y",
        "--prism-light-pitch",
        "--prism-light-yaw",
      ].forEach((name) => element?.style.removeProperty(name));
    }

    function draw() {
      frame = 0;
      if (!element || !point || !media.matches) return;

      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const u = Math.max(
        0,
        Math.min(1, (point.x - bounds.left) / bounds.width),
      );
      const v = Math.max(
        0,
        Math.min(1, (point.y - bounds.top) / bounds.height),
      );

      const focused = document.activeElement;
      const editing =
        focused instanceof HTMLElement &&
        element.contains(focused) &&
        focused.matches("input, select, textarea");

      const pitch = (0.5 - v) * 18;
      const yaw = (u - 0.5) * 26;
      const tilt = editing || phase !== "idle" ? 0 : 0.5;
      const glare = editing ? 0.3 : 0.75;

      element.style.setProperty(
        "--prism-pitch",
        `${(pitch * tilt).toFixed(2)}deg`,
      );
      element.style.setProperty("--prism-yaw", `${(yaw * tilt).toFixed(2)}deg`);
      element.style.setProperty(
        "--prism-light-pitch",
        `${(pitch * glare).toFixed(2)}deg`,
      );
      element.style.setProperty(
        "--prism-light-yaw",
        `${(yaw * glare).toFixed(2)}deg`,
      );
      element.style.setProperty(
        "--prism-light-x",
        `${27 + (u * 100 - 27) * glare}%`,
      );
      element.style.setProperty(
        "--prism-light-y",
        `${33 + (v * 100 - 33) * glare}%`,
      );
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || !media.matches) {
        reset();
        return;
      }

      point = { x: event.clientX, y: event.clientY };
      schedule();
    }

    function focusIn() {
      element?.style.setProperty("--prism-pitch", "0deg");
      element?.style.setProperty("--prism-yaw", "0deg");
      schedule();
    }

    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", reset);
    element.addEventListener("pointercancel", reset);
    element.addEventListener("focusin", focusIn);
    element.addEventListener("focusout", schedule);
    window.addEventListener("blur", reset);
    media.addEventListener("change", reset);

    return () => {
      reset();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", reset);
      element.removeEventListener("pointercancel", reset);
      element.removeEventListener("focusin", focusIn);
      element.removeEventListener("focusout", schedule);
      window.removeEventListener("blur", reset);
      media.removeEventListener("change", reset);
    };
  }, [phase]);

  return (
    <div ref={stage} className="prism-stage">
      <section
        className="prism-card"
        data-view={view}
        data-phase={phase}
        data-switching={phase !== "idle"}
      >
        <GlassOptics />

        <div className="prism-viewport" style={{ height }}>
          <div ref={content} className="prism-content" inert={phase !== "idle"}>
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}

function lensPath(
  width: number,
  height: number,
  cut: number,
  inset = 1,
): string {
  const x = width - inset;
  const y = height - inset;
  const radius = Math.max(4, 25 - inset);
  const bevel = 7;
  const notch = cut + inset * (Math.SQRT2 - 1);

  return [
    `M ${notch + bevel} ${inset}`,
    `H ${x - radius}`,
    `Q ${x} ${inset} ${x} ${inset + radius}`,
    `V ${height - notch - bevel}`,
    `Q ${x} ${height - notch} ${x - bevel} ${height - notch + bevel}`,
    `L ${width - notch + bevel} ${y - bevel}`,
    `Q ${width - notch} ${y} ${width - notch - bevel} ${y}`,
    `H ${inset + radius}`,
    `Q ${inset} ${y} ${inset} ${y - radius}`,
    `V ${notch + bevel}`,
    `Q ${inset} ${notch} ${inset + bevel} ${notch - bevel}`,
    `L ${notch - bevel} ${inset + bevel}`,
    `Q ${notch} ${inset} ${notch + bevel} ${inset} Z`,
  ].join(" ");
}

const FRAGMENT =
  "M 17 2 H 47 Q 56 2 49 9 L 10 48 Q 2 56 2 46 " + "V 18 Q 2 2 17 2 Z";

function GlassOptics() {
  const ref = useRef<HTMLDivElement>(null);
  const id = `prism-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [[width, height], setSize] = useState([450, 540]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const w = element.clientWidth;
      const h = element.clientHeight;

      if (!w || !h) return;

      setSize((previous) =>
        previous[0] === w && previous[1] === h ? previous : [w, h],
      );
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const cut = Math.min(69, width * 0.155);
  const bevel = Math.min(14, width * 0.029);
  const perimeter = lensPath(width, height, cut);
  const inner = lensPath(width, height, cut, bevel);
  const edge = `${perimeter} ${inner}`;

  return (
    <div
      ref={ref}
      className="prism-optics"
      aria-hidden="true"
      style={{ "--prism-shard-size": `${cut - 6}px` } as CSSProperties}
    >
      <svg className="prism-defs" width="0" height="0" focusable="false">
        <defs>
          <clipPath id={`${id}-shape`}>
            <path d={perimeter} />
          </clipPath>
          <clipPath id={`${id}-core`}>
            <path d={inner} />
          </clipPath>
          <clipPath id={`${id}-edge`}>
            <path d={edge} clipRule="evenodd" />
          </clipPath>

          <filter
            id={`${id}-bend`}
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".011 .016"
              numOctaves="2"
              seed="7"
              result="surface"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="surface"
              scale="46"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--platinum)" stopOpacity=".95" />
            <stop
              offset=".15"
              stopColor="var(--prism-accent)"
              stopOpacity=".64"
            />
            <stop offset=".37" stopColor="var(--titanium)" stopOpacity=".24" />
            <stop offset=".52" stopColor="var(--platinum)" stopOpacity=".74" />
            <stop offset=".68" stopColor="var(--graphite)" stopOpacity=".14" />
            <stop
              offset=".87"
              stopColor="var(--prism-accent)"
              stopOpacity=".65"
            />
            <stop offset="1" stopColor="var(--platinum)" stopOpacity=".95" />
          </linearGradient>

          <linearGradient id={`${id}-gem`} x1=".08" y1="0" x2=".86" y2="1">
            <stop stopColor="var(--platinum)" stopOpacity=".42" />
            <stop
              offset=".17"
              stopColor="var(--prism-accent)"
              stopOpacity=".29"
            />
            <stop offset=".41" stopColor="var(--graphite)" stopOpacity=".45" />
            <stop
              offset=".7"
              stopColor="var(--prism-accent)"
              stopOpacity=".22"
            />
            <stop offset=".84" stopColor="var(--platinum)" stopOpacity=".8" />
            <stop offset="1" stopColor="var(--platinum)" stopOpacity=".36" />
          </linearGradient>
        </defs>
      </svg>

      <svg
        className="prism-back-rim"
        width="100%"
        height="100%"
        focusable="false"
      >
        <path
          d={perimeter}
          fill="none"
          stroke="var(--obsidian)"
          strokeWidth="3.2"
        />
        <path
          d={perimeter}
          fill="none"
          stroke={`url(#${id}-rim)`}
          strokeWidth="1"
        />
      </svg>

      <div className="prism-shell" style={{ clipPath: `url(#${id}-core)` }} />

      <div
        className="prism-bent-light"
        style={{
          clipPath: `url(#${id}-edge)`,
          backdropFilter: `url(#${id}-bend)`,
        }}
      />

      <svg className="prism-glaze" width="100%" height="100%" focusable="false">
        <path d={perimeter} fill={`url(#${id}-gem)`} opacity=".21" />
        <path
          d={edge}
          fillRule="evenodd"
          fill={`url(#${id}-gem)`}
          opacity=".48"
        />
        <path
          className="prism-bevel-glint"
          d={lensPath(width, height, cut, bevel * 0.34)}
          fill="none"
          stroke={`url(#${id}-rim)`}
          strokeWidth={bevel * 0.28}
          opacity=".48"
        />
      </svg>

      <div className="prism-face" style={{ clipPath: `url(#${id}-shape)` }}>
        <div className="prism-switch-light" />
        <div className="prism-reflections" />
      </div>

      <div
        className="prism-refraction"
        style={{ clipPath: `url(#${id}-edge)` }}
      />

      <svg className="prism-rim" width="100%" height="100%" focusable="false">
        <path
          d={perimeter}
          fill="none"
          stroke={`url(#${id}-rim)`}
          strokeWidth="1.45"
        />
        <path
          d={inner}
          fill="none"
          stroke={`url(#${id}-rim)`}
          strokeOpacity=".34"
          strokeWidth=".8"
        />
      </svg>

      {(["tl", "br"] as const).map((corner) => (
        <div key={corner} className={`prism-shard prism-shard--${corner}`}>
          <svg viewBox="0 0 56 56" focusable="false">
            <path
              d={FRAGMENT}
              fill={`url(#${id}-gem)`}
              stroke={`url(#${id}-rim)`}
              strokeWidth="1.25"
            />
            <path
              d="M 6 35 V 18 Q 6 6 18 6 H 34"
              fill="none"
              stroke="var(--platinum)"
              strokeOpacity=".37"
              strokeWidth=".75"
            />
          </svg>
        </div>
      ))}

      <div
        className="prism-ripple-mask"
        style={{ clipPath: `url(#${id}-shape)` }}
      >
        <div className="prism-ripple" />
      </div>
    </div>
  );
}
