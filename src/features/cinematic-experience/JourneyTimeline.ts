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
    label: "LINES",
    headline: "Drawn from railway heritage.",
    caption: "Five symmetrical gables and timber mullions trace the station pavilion elevation.",
  },
  {
    index: 1,
    code: "02",
    label: "MASSING",
    headline: "Lines gain physical depth.",
    caption: "Plinth, columns, recessed openings, and pitched rafters extrude into solid form.",
  },
  {
    index: 2,
    code: "03",
    label: "MATERIALS",
    headline: "Terracotta, timber & brass.",
    caption: "Tactile clay roof tiles, chunar stone plinths, and burnished bronze trim emerge.",
  },
  {
    index: 3,
    code: "04",
    label: "DEPTH",
    headline: "Stepping into the third dimension.",
    caption: "A slow three-quarter orbit reveals the hipped roof eaves and projecting bay shadows.",
  },
  {
    index: 4,
    code: "05",
    label: "AWAKENS",
    headline: "As dusk falls, the lanterns ignite.",
    caption: "Golden-hour transition warms the side lanterns and interior culinary counters.",
  },
  {
    index: 5,
    code: "06",
    label: "ENTER",
    headline: "The grand portal opens.",
    caption: "Twin timber-and-glass doors swing inward toward 40+ kitchens and 250 seats.",
  },
  {
    index: 6,
    code: "07",
    label: "EXPLORE",
    headline: "Find your favourite corner.",
    caption: "Lift the heritage roof to explore every corridor, outlet, and leasing bay.",
  },
];

export interface EvaluatedJourneyState {
  progress: number;
  phaseIndex: number;
  svgDraw: number;
  svgOpacity: number;
  modelOpacity: number;
  geometryRise: number;
  materialReveal: number;
  eveningBlend: number;
  doorOpen: number;
  cutawayLift: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cameraFov: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function range(p: number, start: number, end: number): number {
  return clamp01((p - start) / (end - start));
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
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
 * Deterministic, fully reversible mapping from normalized scroll progress [0..1]
 * across Phases A through G:
 *  A (0.00-0.15): SVG stroke animation
 *  B (0.15-0.30): Geometry emerges aligned behind SVG
 *  C (0.30-0.45): Tactile PBR materials & architectural lighting reveal
 *  D (0.45-0.60): Camera orbits smoothly to front 3/4 view (~27 deg)
 *  E (0.60-0.75): Golden-hour -> evening lanterns & interior warmth
 *  F (0.75-0.90): Entrance doors swing open & camera approaches portal
 *  G (0.90-1.00): Aerial cutaway preview & "Find your favourite corner."
 */
export function evaluateJourneyState(rawProgress: number, isMobile = false): EvaluatedJourneyState {
  const p = clamp01(rawProgress);

  const svgDraw = smooth(range(p, 0.0, 0.15));
  const geomT = smooth(range(p, 0.15, 0.30));
  const matT = smooth(range(p, 0.30, 0.45));
  const orbitT = smooth(range(p, 0.45, 0.60));
  const eveT = smooth(range(p, 0.60, 0.75));
  const enterT = smooth(range(p, 0.75, 0.90));
  const exploreT = smooth(range(p, 0.90, 1.0));

  // SVG fades smoothly as real geometry solidifies
  const svgOpacity = 1.0 - smooth(range(p, 0.18, 0.34));
  const modelOpacity = smooth(range(p, 0.14, 0.28));

  // Matched front telephoto framing to SVG viewBox (0 0 1000 560 -> target Y=5.27m, height=17.778m)
  const orthoZ = isMobile ? 84.0 : 68.5;
  const orthoFov = isMobile ? 15.8 : 14.78;
  const camOrthoPos: [number, number, number] = [0.0, 5.27, orthoZ];
  const camOrthoTgt: [number, number, number] = [0.0, 5.27, 0.0];

  const camThreeQPos: [number, number, number] = isMobile ? [18.5, 9.4, 31.0] : [16.8, 8.4, 25.5];
  const camThreeQTgt: [number, number, number] = [0.0, 4.6, 0.4];

  const camEnterPos: [number, number, number] = [0.0, 2.75, 7.05];
  const camEnterTgt: [number, number, number] = [0.0, 2.35, -11.5];

  const camExplorePos: [number, number, number] = isMobile ? [26.0, 25.0, 23.0] : [22.0, 21.0, 17.5];
  const camExploreTgt: [number, number, number] = [0.0, 2.6, -11.5];

  let cameraPos = camOrthoPos;
  let cameraTarget = camOrthoTgt;
  let cameraFov = orthoFov;

  if (p < 0.45) {
    cameraPos = camOrthoPos;
    cameraTarget = camOrthoTgt;
    cameraFov = orthoFov;
  } else if (p < 0.75) {
    cameraPos = lerp3(camOrthoPos, camThreeQPos, orbitT);
    cameraTarget = lerp3(camOrthoTgt, camThreeQTgt, orbitT);
    cameraFov = lerp(orthoFov, 38.0, orbitT);
  } else if (p < 0.90) {
    cameraPos = lerp3(camThreeQPos, camEnterPos, enterT);
    cameraTarget = lerp3(camThreeQTgt, camEnterTgt, enterT);
    cameraFov = lerp(38.0, 52.0, enterT);
  } else {
    cameraPos = lerp3(camEnterPos, camExplorePos, exploreT);
    cameraTarget = lerp3(camEnterTgt, camExploreTgt, exploreT);
    cameraFov = lerp(52.0, 40.0, exploreT);
  }

  let phaseIndex = 0;
  if (p > 0.905) phaseIndex = 6;
  else if (p >= 0.75) phaseIndex = 5;
  else if (p >= 0.60) phaseIndex = 4;
  else if (p >= 0.45) phaseIndex = 3;
  else if (p >= 0.30) phaseIndex = 2;
  else if (p >= 0.15) phaseIndex = 1;

  return {
    progress: p,
    phaseIndex,
    svgDraw,
    svgOpacity,
    modelOpacity,
    geometryRise: geomT,
    materialReveal: matT,
    eveningBlend: eveT,
    doorOpen: smooth(range(p, 0.76, 0.87)),
    cutawayLift: exploreT,
    cameraPos,
    cameraTarget,
    cameraFov,
  };
}
