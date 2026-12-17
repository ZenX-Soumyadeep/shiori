import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";
import { gsap } from "gsap";
import { useMotion } from "./MotionProvider";

gsap.registerPlugin(useGSAP);

export function useGsapScope(
  callback: () => void,
  scope: RefObject<HTMLElement | null>,
  dependencies: unknown[] = [],
) {
  const { reducedMotion } = useMotion();
  useGSAP(() => {
    if (reducedMotion) return;
    return callback();
  }, { scope, dependencies: [reducedMotion, ...dependencies], revertOnUpdate: true });
}
