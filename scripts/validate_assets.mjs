import { NodeIO } from "@gltf-transform/core";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REQUIRED_EXTERIOR_NODES = [
  "Terminal_Root",
  "Foundation",
  "MainRoof_Group",
  "Facade_Group",
  "Gable_01",
  "Gable_02",
  "Gable_03",
  "Gable_04",
  "Gable_05",
  "Window_01",
  "Window_02",
  "Window_04",
  "Window_05",
  "Door_Main_Left",
  "Door_Main_Right",
  "Lantern_Left",
  "Lantern_Right",
  "Landscape_Group",
];

async function validateModel(relPath, requiredNodes) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing GLB asset: ${relPath}`);
  }
  const io = new NodeIO();
  const doc = await io.read(full);
  const names = new Set(doc.getRoot().listNodes().map((n) => n.getName()));
  const missing = requiredNodes.filter((n) => !names.has(n));
  if (missing.length > 0) {
    throw new Error(`Model ${relPath} is missing required named nodes: ${missing.join(", ")}`);
  }
  console.log(`PASS ${relPath}: ${names.size} nodes verified.`);
}

async function main() {
  await validateModel("public/models/terminal-exterior.glb", REQUIRED_EXTERIOR_NODES);

  const explorerRequired = [
    ...REQUIRED_EXTERIOR_NODES,
    "Interior_Group",
    "Seating_Group",
    ...Array.from({ length: 40 }, (_, i) => `Outlet_A${String(i + 1).padStart(2, "0")}`),
    ...Array.from({ length: 5 }, (_, i) => `Vacant_V${String(i + 1).padStart(2, "0")}`),
  ];
  await validateModel("public/models/terminal-explorer.glb", explorerRequired);

  const svg = fs.readFileSync(path.join(ROOT, "public/brand/terminal-elevation.svg"), "utf8");
  const requiredGroups = [
    "main-roof", "roof-tiles", "front-gables", "windows", "columns",
    "plinth", "stairs", "lanterns", "landscape", "railway-pattern", "heritage-pattern",
  ];
  const missingSvg = requiredGroups.filter((id) => !svg.includes(`id="${id}"`));
  if (missingSvg.length > 0) {
    throw new Error(`SVG missing named groups: ${missingSvg.join(", ")}`);
  }
  console.log("PASS public/brand/terminal-elevation.svg: all 11 groups verified.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
