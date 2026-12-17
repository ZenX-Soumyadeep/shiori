import { useEffect, type RefObject } from "react";
import { useMotion } from "./MotionProvider";

type AnimationHandle = { cancel: () => unknown };
type AnimeInteraction<T extends Element> = (
  element: T,
  active: boolean,
) => AnimationHandle | void;

export function useAnimeInteraction<T extends Element>(
  target: RefObject<T | null>,
  active: boolean,
  animateState: AnimeInteraction<T>,
  dependencies: unknown[] = [],
) {
  const { reducedMotion } = useMotion();
  useEffect(() => {
    const element = target.current;
    if (!element || reducedMotion) return;
    const animation = animateState(element, active);
    return () => {
      animation?.cancel();
    };
    // The caller passes every captured value that should rebuild the interaction.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reducedMotion, target, ...dependencies]);
}
