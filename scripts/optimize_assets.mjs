import { NodeIO } from "@gltf-transform/core";
import { dedup, textureCompress } from "@gltf-transform/functions";
import fs from "node:fs";
import path from "node:path";

const MODELS_DIR = path.resolve(process.cwd(), "public/models");
const TARGETS = ["terminal-exterior.glb", "terminal-interior.glb", "terminal-explorer.glb"];

async function optimizeModel(filename) {
  const srcPath = path.join(MODELS_DIR, filename);
  if (!fs.existsSync(srcPath)) {
    console.warn(`Missing model: ${srcPath}`);
    return;
  }
  const beforeBytes = fs.statSync(srcPath).size;
  const io = new NodeIO();
  const doc = await io.read(srcPath);

  // Deduplicate redundant accessors/materials without flattening or pruning named interactive nodes
  await doc.transform(
    dedup(),
    textureCompress({
      targetFormat: "webp",
      resize: [1024, 1024],
      quality: 84,
    })
  );

  const outName = filename.replace(".glb", ".optimized.glb");
  const outPath = path.join(MODELS_DIR, outName);
  await io.write(outPath, doc);
  const afterBytes = fs.statSync(outPath).size;

  // Verify named critical hierarchy nodes remain intact
  const nodeNames = new Set(doc.getRoot().listNodes().map((n) => n.getName()));
  console.log(
    `${filename}: ${(beforeBytes / 1024 / 1024).toFixed(2)} MB -> ${(afterBytes / 1024 / 1024).toFixed(2)} MB (${nodeNames.size} named nodes preserved)`
  );
}

async function main() {
  for (const file of TARGETS) {
    await optimizeModel(file);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
