"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Html, Line, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import arch from "@/data/architecture.json";
import floorplan from "@/data/floorplan.json";
import type { ExplorerViewMode, LightingPreset } from "@/stores/useTerminalStore";
import type { RouteResult } from "@/lib/pathfinding";

interface ExplorerSceneProps {
  viewMode: ExplorerViewMode;
  lighting: LightingPreset;
  selectedUnitId: string | null;
  onSelectUnit: (unitId: string) => void;
  route: RouteResult | null;
  showFacilities: boolean;
  cameraResetToken: number;
}

const unitMetaByObject = new Map(floorplan.units.map((u) => [u.objectName, u]));
const unitMetaById = new Map(floorplan.units.map((u) => [u.unitId, u]));

function ExplorerSceneInner({
  viewMode,
  lighting,
  selectedUnitId,
  onSelectUnit,
  route,
  showFacilities,
  cameraResetToken,
}: ExplorerSceneProps) {
  const { scene } = useGLTF("/models/terminal-explorer.optimized.glb");
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const targetGoalRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 2.5, -10));
  const posGoalRef = useRef<THREE.Vector3>(new THREE.Vector3(24, 18, 22));
  const isAnimatingCamRef = useRef<boolean>(false);

  const handlesRef = useRef<{
    mainRoof: THREE.Object3D | null;
    roofOrigY: number;
    doorLeft: THREE.Object3D | null;
    doorRight: THREE.Object3D | null;
  } | null>(null);

  useEffect(() => {
    const mainRoof = scene.getObjectByName("MainRoof_Group") ?? null;
    const doorLeft = scene.getObjectByName("Door_Main_Left") ?? null;
    const doorRight = scene.getObjectByName("Door_Main_Right") ?? null;

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const micro =
          obj.name.includes("Plinth_Flute") ||
          obj.name.includes("Window_") ||
          obj.name.includes("seat_") ||
          obj.name.includes("Roof_Rib");
        obj.castShadow = !micro;
        obj.receiveShadow = true;
      }
    });

    handlesRef.current = {
      mainRoof,
      roofOrigY: mainRoof ? mainRoof.position.y : 0,
      doorLeft,
      doorRight,
    };
  }, [scene]);

  // Camera transition whenever viewMode or reset changes
  useEffect(() => {
    if (viewMode === "exterior") {
      posGoalRef.current.set(22, 10, 29);
      targetGoalRef.current.set(0, 4.5, -2);
    } else if (viewMode === "cutaway") {
      posGoalRef.current.set(25, 23, 19);
      targetGoalRef.current.set(0, 2.2, -11.5);
    } else if (viewMode === "floorplan") {
      posGoalRef.current.set(0.01, 42, -11.5);
      targetGoalRef.current.set(0, 1.0, -11.5);
    } else if (viewMode === "interior") {
      posGoalRef.current.set(0, 2.8, 4.4);
      targetGoalRef.current.set(0, 2.5, -15.5);
    }
    isAnimatingCamRef.current = true;
  }, [viewMode, cameraResetToken]);

  // Focus camera gently when a specific unit is selected
  useEffect(() => {
    if (!selectedUnitId) return;
    const u = unitMetaById.get(selectedUnitId);
    if (!u) return;
    if (viewMode === "floorplan") {
      posGoalRef.current.set(u.position[0], 22, u.position[2] + 0.01);
      targetGoalRef.current.set(u.position[0], 1.1, u.position[2]);
    } else {
      posGoalRef.current.set(u.cameraPosition[0], Math.max(5.5, u.cameraPosition[1] + 2.5), u.cameraPosition[2] + 3.5);
      targetGoalRef.current.set(u.cameraTarget[0], u.cameraTarget[1], u.cameraTarget[2]);
    }
    isAnimatingCamRef.current = true;
  }, [selectedUnitId, viewMode]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-7 * dt);
    const refs = handlesRef.current;
    const cutaway = viewMode === "cutaway" || viewMode === "floorplan";

    if (refs) {
      if (refs.mainRoof) {
        const targetY = refs.roofOrigY + (cutaway ? 13.0 : 0.0);
        refs.mainRoof.position.y = THREE.MathUtils.lerp(refs.mainRoof.position.y, targetY, k);
        refs.mainRoof.visible = viewMode !== "floorplan" || refs.mainRoof.position.y < refs.roofOrigY + 12.2;
      }

      const doorDeg = viewMode === "interior" || cutaway ? 84 : 0;
      const rad = THREE.MathUtils.degToRad(doorDeg);
      if (refs.doorLeft) refs.doorLeft.rotation.y = THREE.MathUtils.lerp(refs.doorLeft.rotation.y, rad, k);
      if (refs.doorRight) refs.doorRight.rotation.y = THREE.MathUtils.lerp(refs.doorRight.rotation.y, -rad, k);
    }

    if (isAnimatingCamRef.current && controlsRef.current) {
      const cam = state.camera;
      cam.position.lerp(posGoalRef.current, k);
      controlsRef.current.target.lerp(targetGoalRef.current, k);
      controlsRef.current.update();
      if (
        cam.position.distanceTo(posGoalRef.current) < 0.15 &&
        controlsRef.current.target.distanceTo(targetGoalRef.current) < 0.15
      ) {
        isAnimatingCamRef.current = false;
      }
    }
  });

  // Resolve clicked mesh up to Outlet_Axx or Vacant_Vxx ancestor
  const handlePointerClick = (e: ThreeEvent<MouseEvent>) => {
    let curr: THREE.Object3D | null = e.object;
    while (curr) {
      const meta = unitMetaByObject.get(curr.name);
      if (meta) {
        e.stopPropagation();
        onSelectUnit(meta.unitId);
        return;
      }
      curr = curr.parent;
    }
  };

  const selectedUnit = selectedUnitId ? unitMetaById.get(selectedUnitId) : null;
  const sunEnergy = lighting === "day" ? 3.2 : lighting === "golden" ? 2.6 : 0.7;
  const sunColor = lighting === "day" ? "#FFF7E8" : lighting === "golden" ? "#FFCC85" : "#8992C4";
  const ambEnergy = lighting === "evening" ? 0.38 : 0.72;

  return (
    <>
      <color attach="background" args={[lighting === "evening" ? "#260908" : "#40100F"]} />
      <ambientLight intensity={ambEnergy} color="#F7E5D4" />
      <hemisphereLight args={["#FFE7CE", "#3A100D", lighting === "evening" ? 0.42 : 0.72]} />
      <directionalLight
        position={[24, 28, 22]}
        intensity={sunEnergy}
        color={sunColor}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
      />
      <pointLight position={[0, 6.2, -10]} intensity={lighting === "evening" ? 26 : 10} distance={36} color="#FFD28A" />
      <pointLight position={[0, 6.2, -22]} intensity={lighting === "evening" ? 26 : 10} distance={32} color="#FFD28A" />

      <primitive object={scene} onClick={handlePointerClick} />

      {/* Highlight ring & beacon around selected unit */}
      {selectedUnit && (
        <group position={[selectedUnit.position[0], selectedUnit.position[1] + 1.5, selectedUnit.position[2]]}>
          <mesh>
            <boxGeometry args={[selectedUnit.size[0] + 0.35, 3.2, selectedUnit.size[2] + 0.35]} />
            <meshBasicMaterial color="#E6AB3C" wireframe />
          </mesh>
        </group>
      )}

      {/* Shortest Walkable Corridor Route in 3D */}
      {route?.found && route.waypoints.length >= 2 && (
        <Line points={route.waypoints} color="#E6AB3C" lineWidth={4} dashed dashScale={1.5} dashSize={0.5} gapSize={0.25} />
      )}

      {/* Facility Markers */}
      {showFacilities &&
        arch.facilities.map((fac) => (
          <Html key={fac.id} position={[fac.position[0], fac.position[1] + 2.4, fac.position[2]]} center distanceFactor={32}>
            <div className="pointer-events-none whitespace-nowrap border border-[#E6AB3C]/65 bg-[#211D1A]/90 px-2 py-0.5 font-mono text-[10px] text-[#E6AB3C] shadow-md">
              {fac.name.split(" (")[0]}
            </div>
          </Html>
        ))}

      <ContactShadows frames={1} position={[0, -0.02, -11]} opacity={0.4} scale={64} blur={1.6} far={12} color="#160605" />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={6}
        maxDistance={65}
        maxPolarAngle={Math.PI * 0.48}
        onStart={() => {
          isAnimatingCamRef.current = false;
        }}
      />
    </>
  );
}

export function ExplorerCanvas(props: ExplorerSceneProps) {
  const [contextLost, setContextLost] = useState(false);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    const r = requestAnimationFrame(check);
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(r);
      window.removeEventListener("resize", check);
    };
  }, []);

  if (contextLost) {
    return (
      <div className="flex h-full items-center justify-center bg-[#211D1A] p-8 text-center font-mono text-sm text-[#E6AB3C]">
        WebGL context unavailable — please switch to the accessible 2D Floorplan view above.
      </div>
    );
  }

  return (
    <Canvas
      shadows={!isMobile}
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [22, 10, 29], fov: 40, near: 0.4, far: 220 }}
      gl={{
        antialias: !isMobile,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        powerPreference: isMobile ? "default" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute("role", "img");
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive 3D architectural explorer of THE TERMINAL building, 40 outlets, 5 vacant units, and walkable corridors"
        );
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
    >
      <Suspense fallback={null}>
        <ExplorerSceneInner {...props} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload("/models/terminal-explorer.optimized.glb");
