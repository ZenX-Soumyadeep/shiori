export const motionTokens = {
  pageEnter: { duration: 0.42, y: 8, ease: "power2.out" },
  homeReveal: { duration: 0.7, y: 18, ease: "power2.out" },
  textRoll: { duration: 430, stagger: 35 },
  scroll: { lerp: 0.09, wheelMultiplier: 0.86 },
} as const;
