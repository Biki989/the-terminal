"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { evaluateJourneyState } from "./JourneyTimeline";
import { applyLanternEmissive, applyMaterialReveal, styleHeroPlaza, type MaterialRevealEntry } from "./MaterialReveal";
import type { SceneMode } from "@/stores/useTerminalStore";

interface HotspotSpec {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
}

const ARCHITECTURAL_HOTSPOTS: HotspotSpec[] = [
  {
    id: "gables",
    label: "Five Heritage Gables",
    detail: "Symmetrical terracotta pediments & antique brass ring finials inspired by Guwahati station.",
    position: [0.0, 8.7, 7.7],
  },
  {
    id: "portal",
    label: "Grand Central Portal",
    detail: "Axial double timber-and-glass entrance doors opening onto the 40-outlet concourse.",
    position: [0.0, 3.2, 6.9],
  },
  {
    id: "lanterns",
    label: "Eave Brass Lanterns",
    detail: "Suspended heritage carriage lanterns warming from daylight to 24×7 dusk glow.",
    position: [12.85, 5.9, 6.9],
  },
  {
    id: "plinth",
    label: "Fluted Sandstone Plinth",
    detail: "1.05m raised veranda podium with stepped central entry and barrier-free west ramp.",
    position: [-8.7, 1.3, 7.6],
  },
];

interface TerminalModelRigProps {
  journeyRef: React.MutableRefObject<number>;
  isMobile: boolean;
  sceneMode: SceneMode;
  activeHotspot: string | null;
  onSelectHotspot: (id: string | null) => void;
  orbitResetToken: number;
  onModelReady?: () => void;
}

function TerminalModelRig({
  journeyRef,
  isMobile,
  sceneMode,
  activeHotspot,
  onSelectHotspot,
  orbitResetToken,
  onModelReady,
}: TerminalModelRigProps) {
  const { scene: rawScene } = useGLTF("/models/terminal-explorer.optimized.glb");
  const scene = useMemo(() => rawScene.clone(true), [rawScene]);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const rootGroupRef = useRef<THREE.Group>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.AmbientLight>(null);
  const lanternLeftLightRef = useRef<THREE.PointLight>(null);
  const lanternRightLightRef = useRef<THREE.PointLight>(null);
  const interiorLightRef = useRef<THREE.PointLight>(null);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);
  const tmpColorDay = useMemo(() => new THREE.Color("#FFF2DC"), []);
  const tmpColorEve = useMemo(() => new THREE.Color("#FFAA5C"), []);
  const tmpSunColor = useMemo(() => new THREE.Color(), []);
  const prevProgressRef = useRef<number>(-1);
  const prevRevealRef = useRef<number>(-1);
  const prevEveRef = useRef<number>(-1);
  const interiorMidLightRef = useRef<THREE.PointLight>(null);
  const onModelReadyRef = useRef(onModelReady);

  useEffect(() => {
    onModelReadyRef.current = onModelReady;
  }, [onModelReady]);

  const handlesRef = useRef<{
    doorLeft: THREE.Object3D | null;
    doorRight: THREE.Object3D | null;
    mainRoof: THREE.Object3D | null;
    roofOrigY: number;
    lanternMats: THREE.MeshStandardMaterial[];
    baseMaterialProps: MaterialRevealEntry[];
  } | null>(null);

  useEffect(() => {
    const doorLeft = scene.getObjectByName("Door_Main_Left") ?? null;
    const doorRight = scene.getObjectByName("Door_Main_Right") ?? null;
    const mainRoof = scene.getObjectByName("MainRoof_Group") ?? null;
    const lanternMats: THREE.MeshStandardMaterial[] = [];
    const baseMaterialProps: Array<{
      mat: THREE.MeshStandardMaterial;
      baseRoughness: number;
      baseMetalness: number;
    }> = [];

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        // Skip dynamic shadows on mobile GPUs and high-count micro-trim to maintain 60fps
        const isMicroDetail =
          mesh.name.includes("Plinth_Flute") ||
          mesh.name.includes("Window_") ||
          mesh.name.includes("seat_") ||
          mesh.name.includes("Roof_Rib");
        mesh.castShadow = !isMobile && !isMicroDetail;
        mesh.receiveShadow = !isMobile;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (m && (m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            const std = m as THREE.MeshStandardMaterial;
            if (std.name.includes("Lantern_Glow") && !lanternMats.includes(std)) {
              lanternMats.push(std);
            }
            if (!baseMaterialProps.some((entry) => entry.mat === std)) {
              baseMaterialProps.push({
                mat: std,
                baseRoughness: std.roughness,
                baseMetalness: std.metalness,
              });
            }
          }
        }
      }
    });

    styleHeroPlaza(scene);

    handlesRef.current = {
      doorLeft,
      doorRight,
      mainRoof,
      roofOrigY: mainRoof ? mainRoof.position.y : 0,
      lanternMats,
      baseMaterialProps,
    };
    onModelReadyRef.current?.();
  }, [scene]);

  useEffect(() => {
    if (sceneMode === "FREE_INSPECTION" && controlsRef.current) {
      const cam = controlsRef.current.object as THREE.PerspectiveCamera;
      cam.position.set(17.5, 8.8, 26.0);
      controlsRef.current.target.set(0.0, 4.6, 0.2);
      controlsRef.current.update();
      if (cam.isPerspectiveCamera) {
        cam.fov = 38;
        cam.updateProjectionMatrix();
      }
    }
  }, [sceneMode, orbitResetToken]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const evalState = evaluateJourneyState(journeyRef.current, isMobile);
    const refs = handlesRef.current;
    const isJump =
      prevProgressRef.current < 0 ||
      Math.abs(evalState.progress - prevProgressRef.current) > 0.05;
    prevProgressRef.current = evalState.progress;
    const dampFast = isJump ? 1.0 : 1 - Math.exp(-10 * dt);

    // 1. Visibility & architectural emergence (Phase B -> C)
    if (rootGroupRef.current) {
      rootGroupRef.current.visible = evalState.modelOpacity > 0.01;
      const riseOffset = (1.0 - evalState.geometryRise) * -0.45;
      rootGroupRef.current.position.y = riseOffset;
    }

    if (refs) {
      if (Math.abs(evalState.materialReveal - prevRevealRef.current) > 0.01) {
        prevRevealRef.current = evalState.materialReveal;
        applyMaterialReveal(refs.baseMaterialProps, evalState.materialReveal);
      }

      const doorRad = THREE.MathUtils.degToRad(84 * evalState.doorOpen);
      if (refs.doorLeft && Math.abs(refs.doorLeft.rotation.y - doorRad) > 0.001) {
        refs.doorLeft.rotation.y = doorRad;
      }
      if (refs.doorRight && Math.abs(refs.doorRight.rotation.y - -doorRad) > 0.001) {
        refs.doorRight.rotation.y = -doorRad;
      }

      if (refs.mainRoof) {
        const targetLift = sceneMode === "FREE_INSPECTION" ? 0 : evalState.cutawayLift * 12.5;
        const targetY = refs.roofOrigY + targetLift;
        if (Math.abs(refs.mainRoof.position.y - targetY) > 0.005) {
          refs.mainRoof.position.y = THREE.MathUtils.lerp(
            refs.mainRoof.position.y,
            targetY,
            isJump ? 1.0 : 1 - Math.exp(-8 * dt)
          );
        }
      }

      const eve = sceneMode === "FREE_INSPECTION" ? 0.55 : evalState.eveningBlend;
      if (Math.abs(eve - prevEveRef.current) > 0.01) {
        prevEveRef.current = eve;
        applyLanternEmissive(refs.lanternMats, eve);
        if (sunRef.current) {
          sunRef.current.intensity = THREE.MathUtils.lerp(3.2, 1.35, eve);
          tmpSunColor.lerpColors(tmpColorDay, tmpColorEve, eve);
          sunRef.current.color.copy(tmpSunColor);
        }
        if (fillRef.current) {
          fillRef.current.intensity = THREE.MathUtils.lerp(0.85, 0.42, eve);
        }
        const lanternIntensity = THREE.MathUtils.lerp(1.2, 22.0, eve);
        if (lanternLeftLightRef.current) lanternLeftLightRef.current.intensity = lanternIntensity;
        if (lanternRightLightRef.current) lanternRightLightRef.current.intensity = lanternIntensity;
        const hallGlow = THREE.MathUtils.lerp(10.0, 32.0, eve);
        if (interiorLightRef.current) interiorLightRef.current.intensity = hallGlow;
        if (interiorMidLightRef.current) interiorMidLightRef.current.intensity = hallGlow * 1.15;
      }
    }

    // 6. Camera rig (ONLY active outside FREE_INSPECTION so OrbitControls never fights)
    if (sceneMode !== "FREE_INSPECTION") {
      const cam = state.camera as THREE.PerspectiveCamera;
      tmpPos.set(...evalState.cameraPos);
      tmpTarget.set(...evalState.cameraTarget);
      const damp = evalState.progress < 0.45 ? 1.0 : dampFast;
      if (cam.position.distanceToSquared(tmpPos) > 0.0004 || isJump) {
        cam.position.lerp(tmpPos, damp);
        cam.lookAt(tmpTarget);
      }
      if (cam.isPerspectiveCamera && Math.abs(cam.fov - evalState.cameraFov) > 0.03) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, evalState.cameraFov, damp);
        cam.updateProjectionMatrix();
      }
    }
  });

  return (
    <>
      <ambientLight ref={fillRef} intensity={0.85} color="#F7E5D4" />
      <hemisphereLight args={["#FFE6CB", "#3D120F", 0.72]} />
      <directionalLight
        ref={sunRef}
        position={[22, 24, 24]}
        intensity={3.0}
        color="#FFF2DC"
        castShadow={!isMobile}
        shadow-mapSize={[512, 512]}
        shadow-camera-near={5}
        shadow-camera-far={95}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={20}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-18, 12, -16]} intensity={0.9} color="#C45C43" />
      <pointLight ref={lanternLeftLightRef} position={[-12.85, 5.8, 7.1]} color="#FFBB55" intensity={3} distance={14} decay={2} />
      <pointLight ref={lanternRightLightRef} position={[12.85, 5.8, 7.1]} color="#FFBB55" intensity={3} distance={14} decay={2} />
      <pointLight ref={interiorLightRef} position={[0, 4.8, 1.5]} color="#FFD088" intensity={10} distance={26} decay={1.5} />
      <pointLight ref={interiorMidLightRef} position={[0, 5.8, -11.5]} color="#FFD28A" intensity={12} distance={34} decay={1.4} />

      <group ref={rootGroupRef}>
        <primitive object={scene} />
      </group>

      {sceneMode === "FREE_INSPECTION" &&
        ARCHITECTURAL_HOTSPOTS.map((spot) => {
          const open = activeHotspot === spot.id;
          return (
            <Html key={spot.id} position={spot.position} center distanceFactor={28}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => onSelectHotspot(open ? null : spot.id)}
                  aria-label={spot.label}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#F2E8D8] bg-[#E6AB3C] text-[11px] font-bold text-[#211D1A] shadow-lg transition hover:scale-110"
                >
                  +
                </button>
                {open && (
                  <div className="absolute left-9 top-0 z-30 w-56 border border-[#E6AB3C]/50 bg-[#211D1A]/95 p-3 text-left text-xs text-[#F2E8D8] shadow-2xl backdrop-blur-md">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#E6AB3C]">
                      Architectural Feature
                    </p>
                    <p className="mt-0.5 font-semibold">{spot.label}</p>
                    <p className="mt-1 leading-relaxed text-[#F2E8D8]/80">{spot.detail}</p>
                  </div>
                )}
              </div>
            </Html>
          );
        })}

      {sceneMode === "FREE_INSPECTION" && (
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.07}
          minDistance={12}
          maxDistance={48}
          maxPolarAngle={Math.PI * 0.48}
          minPolarAngle={Math.PI * 0.12}
        />
      )}
    </>
  );
}

interface TerminalCanvasProps {
  journeyRef: React.MutableRefObject<number>;
  sceneMode: SceneMode;
  isMobile: boolean;
  orbitResetToken: number;
  active?: boolean;
  onWebglError?: () => void;
  onModelReady?: () => void;
}

export function TerminalCanvas({
  journeyRef,
  sceneMode,
  isMobile,
  orbitResetToken,
  active = true,
  onWebglError,
  onModelReady,
}: TerminalCanvasProps) {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/media/architecture/pavilion-twilight.png"
          alt="THE TERMINAL heritage five-gable pavilion"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={!isMobile}
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 5.27, isMobile ? 84 : 68.5], fov: isMobile ? 15.8 : 14.78, near: 0.5, far: 220 }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        powerPreference: isMobile ? "default" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute("role", "img");
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive 3D architectural model of THE TERMINAL five-gable heritage pavilion"
        );
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          setContextLost(true);
          onWebglError?.();
        });
      }}
      className={sceneMode === "FREE_INSPECTION" ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"}
    >
      <Suspense fallback={null}>
        <TerminalModelRig
          journeyRef={journeyRef}
          isMobile={isMobile}
          sceneMode={sceneMode}
          activeHotspot={activeHotspot}
          onSelectHotspot={setActiveHotspot}
          orbitResetToken={orbitResetToken}
          onModelReady={onModelReady}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload("/models/terminal-explorer.optimized.glb");
