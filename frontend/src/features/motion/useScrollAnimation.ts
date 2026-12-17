import { gsap } from "gsap";
import type { RefObject } from "react";
import { useGsapScope } from "./useGsapScope";

type RevealOptions = {
  y: number;
  duration: number;
  ease: string;
};

export function useScrollAnimation(
  scope: RefObject<HTMLElement | null>,
  selector: string,
  options: RevealOptions,
  start = "top 88%",
) {
  useGsapScope(() => {
    const root = scope.current;
    if (!root) return;
    gsap.utils.toArray<HTMLElement>(selector, root).forEach((element) => {
      gsap.from(element, {
        y: options.y,
        autoAlpha: 0,
        duration: options.duration,
        ease: options.ease,
        scrollTrigger: {
          trigger: element,
          start,
          once: true,
        },
      });
    });
  }, scope, [selector, options.duration, options.ease, options.y, start]);
}
