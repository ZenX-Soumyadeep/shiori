import { useEffect, useRef, useState, type RefObject } from "react";
import {
  CatalogError,
  getMovieCatalog,
} from "../../services/movieCatalog/movieCatalog";
import type { MovieCatalogAdapter } from "../../services/movieCatalog/movieCatalog.types";
import { dominantArtworkColor } from "../../utils/artworkColor";

/** Changing the key aborts immediately, including during the debounce window. */
export function useCatalogResource<T>(
  key: string,
  initial: T,
  loader: (catalog: MovieCatalogAdapter, signal: AbortSignal) => Promise<T>,
  delay = 0,
) {
  const initialRef = useRef(initial),
    loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [state, setState] = useState({
    key,
    data: initial,
    loading: true,
    error: "",
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const load = loaderRef.current;
    setState({ key, data: initialRef.current, loading: true, error: "" });
    const timer = window.setTimeout(() => {
      const catalog = getMovieCatalog();
      if (!catalog) {
        setState({
          key,
          data: initialRef.current,
          loading: false,
          error:
            "The production catalogue is not connected yet. All preferences are optional.",
        });
        return;
      }
      void load(catalog, controller.signal)
        .then((data) => {
          if (!controller.signal.aborted)
            setState({ key, data, loading: false, error: "" });
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted)
            setState({
              key,
              data: initialRef.current,
              loading: false,
              error:
                error instanceof CatalogError
                  ? error.message
                  : "The catalogue could not be loaded. Please retry or continue without it.",
            });
        });
    }, delay);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [key, attempt, delay]);
  // Never render the previous query/region during the effect cleanup window.
  return {
    ...(state.key === key
      ? state
      : { key, data: initialRef.current, loading: true, error: "" }),
    retry: () => setAttempt((a) => a + 1),
  };
}

export function useArtworkAtmosphere(url: string | null) {
  const [color, setColor] = useState("#ffc247");
  useEffect(() => {
    if (!url) {
      setColor("#ffc247");
      return;
    }
    const image = new Image();
    let cancelled = false;
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 24;
        canvas.height = 24;
        const context = canvas.getContext("2d");
        if (!context) return;
        context.drawImage(image, 0, 0, 24, 24);
        const dominant = dominantArtworkColor(
          context.getImageData(0, 0, 24, 24).data,
        );
        setColor(
          dominant
            ? `rgb(${Math.round(dominant.red / dominant.weight)} ${Math.round(dominant.green / dominant.weight)} ${Math.round(dominant.blue / dominant.weight)})`
            : "#ffc247",
        );
      } catch {
        setColor("#ffc247");
      }
    };
    image.onerror = () => {
      if (!cancelled) setColor("#ffc247");
    };
    image.src = url;
    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
      image.src = "";
    };
  }, [url]);
  return color;
}

export function useCinemaPointer(
  ref: RefObject<HTMLElement | null>,
  reduced: boolean,
) {
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      reduced ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    )
      return;
    let frame = 0;
    let point = { x: 0, y: 0 };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      element.style.setProperty("--pointer-x", "0");
      element.style.setProperty("--pointer-y", "0");
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = element.getBoundingClientRect();
      point = {
        x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
        y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
      };
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          element.style.setProperty("--pointer-x", point.x.toFixed(3));
          element.style.setProperty("--pointer-y", point.y.toFixed(3));
        });
    };
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      reset();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, [ref, reduced]);
}
