import { useEffect, useRef, useState } from "react";
import "./home-background.css";

export default function HomeBackground({
  paused = false,
}: {
  paused?: boolean;
}) {
  const fogRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", updateMotion);
    return () => preference.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const element = fogRef.current;
    if (paused || reducedMotion || !visible || !element) return;
    let cancelled = false;
    let effect: { destroy: () => void } | null = null;
    void Promise.all([import("vanta/dist/vanta.fog.min"), import("three")])
      .then(([{ default: fogFactory }, THREE]) => {
        if (cancelled || !element.isConnected) return;
        effect = fogFactory({
          el: element,
          THREE,
          mouseControls: false,
          touchControls: false,
          gyroControls: false,
          highlightColor: 0xc99a4e,
          midtoneColor: 0x4b402e,
          lowlightColor: 0x202a31,
          baseColor: 0x090e14,
          backgroundColor: 0x090e14,
          backgroundAlpha: 1,
          blurFactor: 0.72,
          speed: 2,
          zoom: 0.85,
          scale: 1.7,
          scaleMobile: 2.5,
        }) as { destroy: () => void } | null;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      effect?.destroy();
    };
  }, [paused, reducedMotion, visible]);

  const motionPaused = paused || reducedMotion || !visible;
  return (
    <div
      className="home-background"
      data-paused={motionPaused}
      aria-hidden="true"
    >
      <div className="home-background-fog" ref={fogRef} />
      <div className="home-background-veil" />
    </div>
  );
}
