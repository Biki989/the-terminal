/**
 * Shared animation timing and spring tokens (aligned with motion-foundations).
 * Only compositor-safe properties (transform, opacity) are animated cleanly at 60fps.
 */
export const motionTokens = {
  duration: {
    instant: 0.08,
    fast: 0.16,
    normal: 0.3,
    slow: 0.45,
  },
  ease: {
    out: [0.22, 1, 0.36, 1] as const,
    inOut: [0.4, 0, 0.2, 1] as const,
  },
  scale: {
    press: 0.96,
    pop: 1.02,
  },
} as const;

export const springs = {
  snappy: { type: "spring" as const, stiffness: 460, damping: 32, mass: 0.8 },
  gentle: { type: "spring" as const, stiffness: 280, damping: 28, mass: 1 },
} as const;
