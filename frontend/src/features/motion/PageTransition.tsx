import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { motionTokens } from "./motionTokens";
import { useGsapScope } from "./useGsapScope";

export default function PageTransition({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGsapScope(() => {
    if (!root.current) return;
    gsap.fromTo(root.current, { autoAlpha: 0, y: motionTokens.pageEnter.y }, {
      autoAlpha: 1,
      y: 0,
      duration: motionTokens.pageEnter.duration,
      ease: motionTokens.pageEnter.ease,
      clearProps: "opacity,visibility,transform",
    });
  }, root);
  return <div className="motion-page" ref={root}>{children}</div>;
}
