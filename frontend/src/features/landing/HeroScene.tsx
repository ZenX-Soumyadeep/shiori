import type { ReactNode } from "react";
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import useGpuSupport from "../../hooks/useGpuSupport";
import HeroFallback from "./HeroFallback";
import HeroGlyphField from "./HeroGlyphField";
import SpiralGallery from "./SpiralGallery";

import "../../styles/hero-scene.css";

const GlassCanvas = lazy(() => import("./GlassCanvas"));

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroScene() {
  const support = useGpuSupport();

  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [inView, setInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [constrained, setConstrained] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 810px), (pointer: coarse)");
    const update = () => setConstrained(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const handleFailure = useCallback(() => {
    setFailed(true);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    function resetPointer() {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    }

    function handleVisibility() {
      const visible = !document.hidden;
      setPageVisible(visible);

      if (!visible) resetPointer();
    }

    handleVisibility();

    document.addEventListener("visibilitychange", handleVisibility);

    let observer: IntersectionObserver | undefined;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      setHasEntered(true);
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;

          setInView(entry.isIntersecting);

          if (entry.isIntersecting) {
            setHasEntered(true);
          } else {
            resetPointer();
          }
        },
        { threshold: 0 },
      );

      observer.observe(container);
    }

    return () => {
      observer?.disconnect();

      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (support !== "supported" || failed) return;

    const heroElement = containerRef.current?.parentElement;

    if (!heroElement) return;

    const hero = heroElement;

    function resetPointer() {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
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

      if (bounds.width === 0 || bounds.height === 0) return;

      pointerRef.current.x = Math.max(
        -1,
        Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
      );

      pointerRef.current.y = Math.max(
        -1,
        Math.min(1, 1 - ((event.clientY - bounds.top) / bounds.height) * 2),
      );
    }

    hero.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    hero.addEventListener("pointerleave", resetPointer);
    hero.addEventListener("pointercancel", resetPointer);
    window.addEventListener("blur", resetPointer);

    return () => {
      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerleave", resetPointer);
      hero.removeEventListener("pointercancel", resetPointer);
      window.removeEventListener("blur", resetPointer);

      resetPointer();
    };
  }, [support, failed]);

  const active = inView && pageVisible;

  const showCanvas =
    support === "supported" && hasEntered && !failed && !constrained;

  const lightweight =
    constrained || support === "reduced-motion" || support === "unavailable";

  return (
    <div ref={containerRef} className="hero-scene">
      {lightweight ? <SpiralGallery forceFallback /> : <HeroFallback />}

      {showCanvas && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <div className="hero-canvas-layer" aria-hidden="true">
              <GlassCanvas
                active={active}
                pointer={pointerRef}
                onFailure={handleFailure}
              />
            </div>
          </Suspense>
        </SceneErrorBoundary>
      )}

      {!lightweight && <HeroGlyphField active={active} />}
    </div>
  );
}
