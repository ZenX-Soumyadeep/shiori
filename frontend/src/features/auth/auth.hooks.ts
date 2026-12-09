import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { publicAuthError } from "./auth.service";

export interface AuthNotice {
  kind: "success" | "error";
  text: string;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function useDebouncedValue<T>(value: T, delay = 450): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);

    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function useAuthAction(active: boolean) {
  const controller = useRef<AbortController | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<AuthNotice | null>(null);

  useLayoutEffect(() => {
    if (active) return;

    controller.current?.abort();
    controller.current = null;
    setPending(false);
  }, [active]);

  useEffect(() => {
    return () => {
      controller.current?.abort();
      controller.current = null;
    };
  }, []);

  async function run(
    task: (signal: AbortSignal) => Promise<string | void>,
  ): Promise<void> {
    if (!active || controller.current) return;

    const current = new AbortController();
    controller.current = current;
    setPending(true);
    setNotice(null);

    try {
      const message = await task(current.signal);

      if (
        !current.signal.aborted &&
        controller.current === current &&
        message
      ) {
        setNotice({ kind: "success", text: message });
      }
    } catch (error) {
      if (!current.signal.aborted && controller.current === current) {
        setNotice({
          kind: "error",
          text: publicAuthError(error),
        });
      }
    } finally {
      if (controller.current === current) {
        controller.current = null;
        setPending(false);
      }
    }
  }

  return {
    pending,
    notice,
    run,
    clearNotice: () => setNotice(null),
  };
}
