export interface JourneyPhaseInfo {
  index: number;
  code: string;
  label: string;
  headline: string;
  caption: string;
}

export const JOURNEY_PHASES: JourneyPhaseInfo[] = [
  {
    index: 0,
    code: "01",
    label: "ORIGIN",
    headline: "Precision lines anchored in transit heritage.",
    caption: "Brushed ice-silver meridians converge above obsidian aubergine architectural rails.",
  },
  {
    index: 1,
    code: "02",
    label: "SCULPT",
    headline: "Counter-rotating rings open the vault.",
    caption: "Pale lavender anodized alloy and crystal prism optics align around the core.",
  },
  {
    index: 2,
    code: "03",
    label: "PULSE",
    headline: "Marigold filaments ignite the concourse.",
    caption: "Forty culinary studios, 250 commons seats, and 24×7 energy trace along the rails.",
  },
  {
    index: 3,
    code: "04",
    label: "SHOWCASE",
    headline: "Step inside curated flavours & craft.",
    caption: "Scroll onward into our flagship kitchens, regional originals, and nocturnal lounge.",
  },
];

export interface EvaluatedSculptureState {
  progress: number;
  phaseIndex: number;
  ringSpread: number;
  coreSpin: number;
  marigoldPulse: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cameraFov: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smooth(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Smooth 4-act 3D scroll choreography [0..1] for the kinetic sculpture centerpiece.
 */
export function evaluateJourneyState(rawProgress: number, isMobile = false): EvaluatedSculptureState {
  const p = clamp01(rawProgress);

  // Camera poses across 4 seamless acts (responsive framing for phone vs widescreen)
  const p0Pos: [number, number, number] = isMobile ? [0.0, 0.35, 7.6] : [-0.95, 0.25, 6.8];
  const p0Tgt: [number, number, number] = isMobile ? [0.0, -0.1, 0.0] : [-0.85, 0.0, 0.0];

  const p1Pos: [number, number, number] = isMobile ? [4.1, 1.4, 6.0] : [3.2, 1.15, 5.2];
  const p1Tgt: [number, number, number] = isMobile ? [0.0, 0.0, 0.0] : [-0.5, 0.0, 0.0];

  const p2Pos: [number, number, number] = isMobile ? [-3.5, 0.85, 5.5] : [-2.95, 0.65, 4.75];
  const p2Tgt: [number, number, number] = isMobile ? [0.0, 0.0, 0.0] : [-0.35, 0.0, 0.0];

  const p3Pos: [number, number, number] = isMobile ? [0.2, 3.8, 5.1] : [0.4, 3.2, 4.6];
  const p3Tgt: [number, number, number] = [0.0, -0.25, -0.4];

  let cameraPos = p0Pos;
  let cameraTarget = p0Tgt;
  let cameraFov = isMobile ? 42 : 36;

  if (p < 0.33) {
    const t = smooth(p / 0.33);
    cameraPos = lerp3(p0Pos, p1Pos, t);
    cameraTarget = lerp3(p0Tgt, p1Tgt, t);
    cameraFov = lerp(isMobile ? 42 : 36, isMobile ? 40 : 34, t);
  } else if (p < 0.66) {
    const t = smooth((p - 0.33) / 0.33);
    cameraPos = lerp3(p1Pos, p2Pos, t);
    cameraTarget = lerp3(p1Tgt, p2Tgt, t);
    cameraFov = lerp(isMobile ? 40 : 34, isMobile ? 38 : 32, t);
  } else {
    const t = smooth((p - 0.66) / 0.34);
    cameraPos = lerp3(p2Pos, p3Pos, t);
    cameraTarget = lerp3(p2Tgt, p3Tgt, t);
    cameraFov = lerp(isMobile ? 38 : 32, isMobile ? 44 : 38, t);
  }

  let phaseIndex = 0;
  if (p >= 0.82) phaseIndex = 3;
  else if (p >= 0.54) phaseIndex = 2;
  else if (p >= 0.25) phaseIndex = 1;

  return {
    progress: p,
    phaseIndex,
    ringSpread: smooth(p * 1.15),
    coreSpin: p * Math.PI * 1.85,
    marigoldPulse: lerp(0.55, 1.85, smooth((p - 0.35) / 0.45)),
    cameraPos,
    cameraTarget,
    cameraFov,
  };
}
