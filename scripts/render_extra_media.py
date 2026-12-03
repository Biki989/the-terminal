"""Render architectural lifestyle and vacant unit showcase stills from terminal-master.blend."""

from __future__ import annotations

import json
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
FLOOR = json.loads((ROOT / "src" / "data" / "floorplan.json").read_text(encoding="utf-8"))
ARCH_OUT = ROOT / "public" / "media" / "architecture"
LIFE_OUT = ROOT / "public" / "media" / "lifestyle"


def to_bl(x: float, y_up: float, z_three: float) -> Vector:
    return Vector((x, -z_three, y_up))


def aim(cam: bpy.types.Object, pos: tuple[float, float, float], tgt: tuple[float, float, float], lens: float = 34.0) -> None:
    cam.location = to_bl(*pos)
    cam.data.lens = lens
    cam.rotation_euler = (to_bl(*tgt) - cam.location).to_track_quat("-Z", "Y").to_euler()


def run() -> None:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.eevee.taa_render_samples = 32

    cd = bpy.data.cameras.new("Cam_Still")
    co = bpy.data.objects.new("Cam_Still", cd)
    scene.collection.objects.link(co)
    scene.camera = co

    # 1. Vacant Unit Showcase aimed cleanly from East Arcade at Vacant_V02 (ivory & brass leasing bay)
    v02 = next(u for u in FLOOR["units"] if u["unitId"] == "V02")
    vx, _, vz = v02["position"]
    aim(co, (6.2, 2.7, vz + 3.2), (vx, 2.4, vz), lens=32.0)
    scene.render.filepath = str(ARCH_OUT / "vacant-unit-showcase.png")
    bpy.ops.render.render(write_still=True)

    # 2. Acoustic Cultural Deck aimed from unobstructed Central Concourse toward Concourse_Cultural_Stage (0, 2, -14.5)
    sun = bpy.data.objects.get("Sun_GoldenHour")
    if sun:
        sun.data.energy = 0.75
    aim(co, (0.0, 2.75, -8.0), (0.0, 2.1, -15.5), lens=32.0)
    scene.render.filepath = str(LIFE_OUT / "acoustic-deck.png")
    bpy.ops.render.render(write_still=True)

    print("Re-rendered vacant-unit-showcase & acoustic-deck cleanly.")


if __name__ == "__main__":
    run()
