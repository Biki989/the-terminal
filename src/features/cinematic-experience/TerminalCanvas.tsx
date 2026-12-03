"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { evaluateJourneyState } from "./JourneyTimeline";
import type { SceneMode } from "@/stores/useTerminalStore";

interface HotspotSpec {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
}

const SCULPTURE_HOTSPOTS: HotspotSpec[] = [
  {
    id: "meridian-ring",
    label: "Ice-Silver Chrono Meridian",
    detail: "Machined brushed alloy ring indexed to 12 station hours & 24×7 concourse cadence.",
    position: [2.15, 0.4, 0.25],
  },
  {
    id: "crystal-core",
    label: "Lavender Crystal Core",
    detail: "Faceted refractive prism housing the monolithic T emblem — From Lines to Life.",
    position: [0.0, 0.15, 0.65],
  },
  {
    id: "horizon-rails",
    label: "Guwahati Transit Filaments",
    detail: "Continuous curved brushed steel & marigold rail arcs leading into 40+ culinary studios.",
    position: [-1.85, -1.25, 1.4],
  },
];

function createBrushedMetalTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#b8b8b8";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 1) {
    const shade = 148 + Math.floor(Math.sin(y * 1.7) * 26 + ((y * 37) % 38));
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  return tex;
}

function createTransitRailCurves(): THREE.TubeGeometry[] {
  const offsets = [-1.85, -0.92, 0.0, 0.92, 1.85];
  return offsets.map((xOff, i) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xOff * 1.55, -2.05, 8.5),
      new THREE.Vector3(xOff * 1.05, -1.65 + (i === 2 ? 0.08 : 0), 2.8),
      new THREE.Vector3(xOff * 0.88, -1.35, -2.4),
      new THREE.Vector3(xOff * 1.35, -1.42, -9.5),
    ]);
    return new THREE.TubeGeometry(curve, 52, i === 2 ? 0.024 : 0.015, 10, false);
  });
}

interface KineticMonumentProps {
  journeyRef: React.MutableRefObject<number>;
  isMobile: boolean;
  sceneMode: SceneMode;
  activeHotspot: string | null;
  onSelectHotspot: (id: string | null) => void;
  orbitResetToken: number;
  onModelReady?: () => void;
}

function KineticMonument({
  journeyRef,
  isMobile,
  sceneMode,
  activeHotspot,
  onSelectHotspot,
  orbitResetToken,
  onModelReady,
}: KineticMonumentProps) {
  const rigRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Group>(null);
  const monolithsRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const marigoldTrackMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const onModelReadyRef = useRef(onModelReady);
  useEffect(() => {
    onModelReadyRef.current = onModelReady;
  }, [onModelReady]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);
  const prevProgressRef = useRef<number>(-1);

  const brushedTex = useMemo(() => createBrushedMetalTexture(), []);
  const railTubes = useMemo(() => createTransitRailCurves(), []);

  // Subtle metallic & marigold micro dust points
  const particleGeo = useMemo(() => {
    const count = 84;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 1.6 + ((i * 19) % 45) * 0.14;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (((i * 29) % 50) - 25) * 0.18;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.85 - 0.8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useEffect(() => {
    onModelReadyRef.current?.();
    return () => {
      brushedTex?.dispose();
      railTubes.forEach((g) => g.dispose());
      particleGeo.dispose();
    };
  }, [brushedTex, railTubes, particleGeo]);

  useEffect(() => {
    if (sceneMode === "FREE_INSPECTION" && controlsRef.current) {
      const cam = controlsRef.current.object as THREE.PerspectiveCamera;
      cam.position.set(2.4, 0.85, 5.8);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
      if (cam.isPerspectiveCamera) {
        cam.fov = isMobile ? 42 : 36;
        cam.updateProjectionMatrix();
      }
    }
  }, [sceneMode, orbitResetToken, isMobile]);

  const hourPins = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);

  const portfolioCards = useMemo(
    () => [
      { angle: 0.4, y: 1.22, r: 2.32 },
      { angle: 1.98, y: -1.14, r: 2.38 },
      { angle: 3.52, y: 1.16, r: 2.34 },
      { angle: 5.05, y: -1.2, r: 2.38 },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const evalState = evaluateJourneyState(journeyRef.current, isMobile);
    const isJump =
      prevProgressRef.current < 0 || Math.abs(evalState.progress - prevProgressRef.current) > 0.06;
    prevProgressRef.current = evalState.progress;

    const k = isJump ? 1.0 : 1 - Math.exp(-8 * dt);

    // Subtle pointer tilt on desktop & phones without obstructing vertical scroll
    if (rigRef.current) {
      const targetRotY = sceneMode === "FREE_INSPECTION" ? 0 : state.pointer.x * 0.24;
      const targetRotX = sceneMode === "FREE_INSPECTION" ? 0 : -state.pointer.y * 0.14;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetRotY, 1 - Math.exp(-5 * dt));
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetRotX, 1 - Math.exp(-5 * dt));
    }

    if (outerRingRef.current) {
      const targetZ = evalState.coreSpin * 0.42 + t * 0.08;
      outerRingRef.current.rotation.z = targetZ;
      outerRingRef.current.rotation.y = 0.22 + evalState.ringSpread * 0.55;
      outerRingRef.current.position.z = THREE.MathUtils.lerp(
        outerRingRef.current.position.z,
        -0.35 * evalState.ringSpread,
        k
      );
    }

    if (midRingRef.current) {
      midRingRef.current.rotation.x = 0.52 + evalState.coreSpin * 0.35 + Math.sin(t * 0.35) * 0.05;
      midRingRef.current.rotation.y = -0.45 - evalState.ringSpread * 0.85;
      midRingRef.current.position.z = THREE.MathUtils.lerp(
        midRingRef.current.position.z,
        0.24 * evalState.ringSpread,
        k
      );
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -evalState.coreSpin * 0.7 - t * 0.14;
      innerRingRef.current.rotation.x = 0.88 - evalState.ringSpread * 0.45;
      innerRingRef.current.position.z = THREE.MathUtils.lerp(
        innerRingRef.current.position.z,
        0.58 * evalState.ringSpread,
        k
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = Math.sin(t * 0.4) * 0.18 + evalState.coreSpin * 0.28;
      coreRef.current.position.y = Math.sin(t * 0.9) * 0.055;
    }

    if (monolithsRef.current) {
      monolithsRef.current.rotation.y = t * 0.045 + evalState.coreSpin * 0.45;
    }

    if (marigoldTrackMatRef.current) {
      marigoldTrackMatRef.current.emissiveIntensity = evalState.marigoldPulse;
    }

    if (sceneMode !== "FREE_INSPECTION") {
      const cam = state.camera as THREE.PerspectiveCamera;
      tmpPos.set(...evalState.cameraPos);
      tmpTarget.set(...evalState.cameraTarget);
      cam.position.lerp(tmpPos, k);
      cam.lookAt(tmpTarget);
      if (cam.isPerspectiveCamera && Math.abs(cam.fov - evalState.cameraFov) > 0.04) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, evalState.cameraFov, k);
        cam.updateProjectionMatrix();
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#120919"]} />
      <fog attach="fog" args={["#120919", 8.5, 22]} />

      {/* Crisp Zero-Network Studio Softbox Environment (1 GPU frame) */}
      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 4, 0.4, 0]}>
          <Lightformer
            form="rect"
            intensity={3.1}
            color="#EEF2F8"
            scale={[10, 3, 1]}
            position={[0, 5, -4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#DFD5F2"
            scale={5}
            position={[-6, 1.5, 2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.4}
            color="#F2A72C"
            scale={[4, 8, 1]}
            position={[6, -1, 3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#351C4B"
            scale={[14, 14, 1]}
            position={[0, -6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </group>
      </Environment>

      {/* Studio 3-Point Key/Rim Lighting */}
      <ambientLight intensity={0.42} color="#DFD5F2" />
      <directionalLight position={[6, 8, 6]} intensity={2.2} color="#EEF2F8" />
      <directionalLight position={[-6, 3, -5]} intensity={1.8} color="#C4B3E6" />
      <pointLight position={[3.5, -1.2, 3.2]} intensity={8} distance={14} decay={2} color="#F2A72C" />
      <pointLight position={[-3.2, 2.2, 2.6]} intensity={5.5} distance={14} decay={2} color="#DFD5F2" />

      <group ref={rigRef}>
        {/* 1. Outer Brushed Ice-Silver Chronometer Gimbal + 12 Marigold Pins */}
        <group ref={outerRingRef}>
          <mesh>
            <torusGeometry args={[2.15, 0.044, 28, 128]} />
            <meshPhysicalMaterial
              color="#EDF1F7"
              metalness={0.96}
              roughness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.12}
              bumpMap={brushedTex ?? undefined}
              bumpScale={0.008}
              roughnessMap={brushedTex ?? undefined}
              envMapIntensity={1.65}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[2.01, 0.012, 16, 120]} />
            <meshStandardMaterial color="#B8C3D6" metalness={0.94} roughness={0.22} envMapIntensity={1.4} />
          </mesh>
          {hourPins.map((a, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[0.11, 0.024, 0.068]} />
              <meshStandardMaterial
                color="#F2A72C"
                metalness={0.94}
                roughness={0.14}
                emissive="#472802"
                emissiveIntensity={0.45}
                envMapIntensity={1.6}
              />
            </mesh>
          ))}
        </group>

        {/* 2. Middle Satin Pale-Lavender Anodized Ring */}
        <mesh ref={midRingRef}>
          <torusGeometry args={[1.62, 0.056, 28, 112]} />
          <meshPhysicalMaterial
            color="#C9BBE6"
            metalness={0.86}
            roughness={0.22}
            clearcoat={0.75}
            bumpMap={brushedTex ?? undefined}
            bumpScale={0.005}
            envMapIntensity={1.45}
          />
        </mesh>

        {/* 3. Inner Marigold Orbital Track */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.14, 0.022, 24, 96]} />
          <meshStandardMaterial
            ref={marigoldTrackMatRef}
            color="#F2A72C"
            metalness={0.95}
            roughness={0.14}
            emissive="#543003"
            emissiveIntensity={0.8}
            envMapIntensity={1.7}
          />
        </mesh>

        {/* 4. Central Faceted Crystal Lens & Deep Aubergine T Emblem Monolith */}
        <group ref={coreRef}>
          {/* Faceted Pale Lavender Crystal Lens */}
          <mesh rotation={[Math.PI / 2, Math.PI / 8, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.22, 8]} />
            <meshPhysicalMaterial
              color="#E7DDF8"
              roughness={0.08}
              metalness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transparent
              opacity={0.78}
              iridescence={0.75}
              iridescenceIOR={1.38}
              reflectivity={1}
              envMapIntensity={1.9}
            />
          </mesh>

          {/* Outer Beveled Metallic Rim of Core */}
          <mesh>
            <torusGeometry args={[0.79, 0.026, 20, 48]} />
            <meshStandardMaterial color="#EEF2F8" metalness={0.96} roughness={0.15} envMapIntensity={1.6} />
          </mesh>

          {/* Architectural "T" Terminal Core Monogram inside Prism */}
          <group position={[0, 0, 0.13]}>
            {/* Top T crossbar */}
            <mesh position={[0, 0.23, 0]}>
              <boxGeometry args={[0.62, 0.09, 0.04]} />
              <meshStandardMaterial color="#EEF2F8" metalness={0.94} roughness={0.15} envMapIntensity={1.5} />
            </mesh>
            {/* Central stem */}
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[0.11, 0.56, 0.04]} />
              <meshStandardMaterial color="#F2A72C" metalness={0.92} roughness={0.16} envMapIntensity={1.6} />
            </mesh>
            {/* Flanking portal lintels */}
            <mesh position={[-0.21, 0.02, 0]}>
              <boxGeometry args={[0.14, 0.34, 0.035]} />
              <meshStandardMaterial color="#251335" metalness={0.7} roughness={0.28} />
            </mesh>
            <mesh position={[0.21, 0.02, 0]}>
              <boxGeometry args={[0.14, 0.34, 0.035]} />
              <meshStandardMaterial color="#251335" metalness={0.7} roughness={0.28} />
            </mesh>
          </group>
        </group>

        {/* 5. Orbiting Perimeter Frosted Amethyst & Silver Beacons */}
        <group ref={monolithsRef}>
          {portfolioCards.map((c, idx) => (
            <group
              key={idx}
              position={[Math.cos(c.angle) * c.r, c.y, Math.sin(c.angle) * c.r]}
              rotation={[0, -c.angle + Math.PI / 2, 0]}
            >
              <mesh>
                <boxGeometry args={[0.16, 0.32, 0.026]} />
                <meshPhysicalMaterial
                  color="#392154"
                  metalness={0.35}
                  roughness={0.14}
                  clearcoat={1}
                  transparent
                  opacity={0.78}
                  iridescence={0.6}
                  envMapIntensity={1.6}
                />
              </mesh>
              <mesh position={[0, 0.12, 0.016]}>
                <boxGeometry args={[0.12, 0.02, 0.01]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#F2A72C" : "#EEF2F8"}
                  emissive={idx % 2 === 0 ? "#704204" : "#3E3159"}
                  emissiveIntensity={1.0}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* 6. Sweeping Architectural Station Meridian Tracks ("From Lines to Life") */}
        <group>
          {railTubes.map((geo, idx) => (
            <mesh key={idx} geometry={geo}>
              <meshStandardMaterial
                color={idx === 2 ? "#F2A72C" : "#B5C0D4"}
                metalness={0.92}
                roughness={0.2}
                emissive={idx === 2 ? "#472902" : "#150D1E"}
                emissiveIntensity={idx === 2 ? 0.75 : 0.15}
                envMapIntensity={1.4}
              />
            </mesh>
          ))}
        </group>

        {/* 7. Atmospheric Micro-Dust Motes */}
        <points geometry={particleGeo}>
          <pointsMaterial size={0.036} color="#DFD5F2" transparent opacity={0.55} sizeAttenuation />
        </points>
      </group>

      {sceneMode === "FREE_INSPECTION" &&
        SCULPTURE_HOTSPOTS.map((spot) => {
          const open = activeHotspot === spot.id;
          return (
            <Html key={spot.id} position={spot.position} center distanceFactor={10}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => onSelectHotspot(open ? null : spot.id)}
                  aria-label={spot.label}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#EEF2F8]/70 bg-[#F2A72C] text-xs font-bold text-[#140A1C] shadow-lg transition hover:scale-110"
                >
                  +
                </button>
                {open && (
                  <div className="aubergine-glass absolute left-9 top-0 z-30 w-56 rounded-xl p-3 text-left text-xs text-[#EEF2F8] backdrop-blur-xl">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#F2A72C]">
                      Sculptural Detail
                    </p>
                    <p className="mt-0.5 font-semibold">{spot.label}</p>
                    <p className="mt-1 leading-relaxed text-[#AAB6CA]">{spot.detail}</p>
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
          dampingFactor={0.06}
          minDistance={3.2}
          maxDistance={12}
          maxPolarAngle={Math.PI * 0.72}
          minPolarAngle={Math.PI * 0.2}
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
          src="/media/architecture/terminal-aubergine-atrium.jpg"
          alt="THE TERMINAL vaulted aubergine and ice-silver concourse"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={false}
      dpr={isMobile ? [1, 1.35] : [1, 1.75]}
      camera={{ position: isMobile ? [0, 0.35, 7.6] : [-0.95, 0.25, 6.8], fov: isMobile ? 42 : 36, near: 0.2, far: 60 }}
      gl={{
        antialias: true,
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: isMobile ? "default" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute("role", "img");
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive 3D kinetic meridian sculpture for THE TERMINAL in brushed ice silver, pale lavender crystal, and marigold"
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
        <KineticMonument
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
