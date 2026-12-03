import * as THREE from "three";

export interface MaterialRevealEntry {
  mat: THREE.MeshStandardMaterial;
  baseRoughness: number;
  baseMetalness: number;
}

export function applyMaterialReveal(entries: MaterialRevealEntry[], reveal: number): void {
  for (const entry of entries) {
    const m = entry.mat;
    if (m.name.includes("Glass")) continue;
    if (reveal < 0.99) {
      m.roughness = THREE.MathUtils.lerp(0.92, entry.baseRoughness, reveal);
      m.metalness = THREE.MathUtils.lerp(0.0, entry.baseMetalness, reveal);
    } else {
      m.roughness = entry.baseRoughness;
      m.metalness = entry.baseMetalness;
    }
  }
}

export function applyLanternEmissive(mats: THREE.MeshStandardMaterial[], eveningBlend: number): void {
  const target = THREE.MathUtils.lerp(1.2, 4.2, eveningBlend);
  for (const m of mats) {
    m.emissiveIntensity = target;
  }
}

export function styleHeroPlaza(scene: THREE.Object3D): void {
  const plaza = scene.getObjectByName("Site_Plaza_Ground");
  if (plaza) {
    plaza.scale.set(0.62, 1.0, 0.72);
    plaza.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const orig = mesh.material as THREE.MeshStandardMaterial;
        if (orig && orig.isMeshStandardMaterial) {
          const cloned = orig.clone();
          cloned.color.set("#441C19");
          cloned.roughness = 0.92;
          mesh.material = cloned;
        }
      }
    });
  }
}
