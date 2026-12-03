import { create } from "zustand";

export type SceneMode =
  | "INTRO"
  | "SCROLL_GUIDED"
  | "FREE_INSPECTION"
  | "ENTRANCE_TRANSITION"
  | "INTERACTIVE_EXPLORER";

export type LightingPreset = "day" | "golden" | "evening";

export type ExplorerViewMode = "exterior" | "cutaway" | "floorplan" | "interior";

interface TerminalState {
  sceneMode: SceneMode;
  activePhaseIndex: number;
  lightingPreset: LightingPreset;
  explorerViewMode: ExplorerViewMode;
  cutawayActive: boolean;
  selectedUnitId: string | null;
  activeRouteStart: string;
  accessibleRouteOnly: boolean;
  webglSupported: boolean;
  reducedMotion: boolean;
  setSceneMode: (mode: SceneMode) => void;
  setActivePhaseIndex: (idx: number) => void;
  setLightingPreset: (preset: LightingPreset) => void;
  setExplorerViewMode: (mode: ExplorerViewMode) => void;
  setCutawayActive: (active: boolean) => void;
  setSelectedUnitId: (unitId: string | null) => void;
  setActiveRouteStart: (nodeId: string) => void;
  setAccessibleRouteOnly: (val: boolean) => void;
  setWebglSupported: (ok: boolean) => void;
  setReducedMotion: (val: boolean) => void;
}

export const useTerminalStore = create<TerminalState>((set) => ({
  sceneMode: "SCROLL_GUIDED",
  activePhaseIndex: 0,
  lightingPreset: "golden",
  explorerViewMode: "exterior",
  cutawayActive: false,
  selectedUnitId: null,
  activeRouteStart: "n_ent_main",
  accessibleRouteOnly: false,
  webglSupported: true,
  reducedMotion: false,
  setSceneMode: (sceneMode) => set({ sceneMode }),
  setActivePhaseIndex: (activePhaseIndex) => set({ activePhaseIndex }),
  setLightingPreset: (lightingPreset) => set({ lightingPreset }),
  setExplorerViewMode: (explorerViewMode) =>
    set({
      explorerViewMode,
      cutawayActive: explorerViewMode === "cutaway" || explorerViewMode === "floorplan",
    }),
  setCutawayActive: (cutawayActive) => set({ cutawayActive }),
  setSelectedUnitId: (selectedUnitId) => set({ selectedUnitId }),
  setActiveRouteStart: (activeRouteStart) => set({ activeRouteStart }),
  setAccessibleRouteOnly: (accessibleRouteOnly) => set({ accessibleRouteOnly }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
