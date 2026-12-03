"""Render three cinematic sequences from terminal-master.blend using Blender 5.3.0.

Sequences:
  - arrival: Frontal elevation curving into a golden-hour 3/4 exterior reveal (120 frames @ 24fps)
  - enter:   Approach central steps as Door_Main_Left/Right open into the concourse (120 frames @ 24fps)
  - evening: Dusk 3/4 exterior orbit with warm illuminated lanterns & storefronts (120 frames @ 24fps)
"""

from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
RENDERS_DIR = ROOT / "artifacts" / "renders"
ARCH_MEDIA_DIR = ROOT / "public" / "media" / "architecture"
RENDERS_DIR.mkdir(parents=True, exist_ok=True)
ARCH_MEDIA_DIR.mkdir(parents=True, exist_ok=True)


def to_bl(x: float, y_up: float, z_three: float) -> Vector:
    return Vector((x, -z_three, y_up))


def aim_camera(cam_obj: bpy.types.Object, pos: tuple[float, float, float], target: tuple[float, float, float]) -> None:
    cam_obj.location = to_bl(*pos)
    direction = to_bl(*target) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def setup_eevee(res_x: int = 1280, res_y: int = 720, samples: int = 24) -> None:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.render.image_settings.file_format = "PNG"
    scene.eevee.taa_render_samples = samples
    if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items]:
        scene.view_settings.view_transform = "AgX"


def ease_in_out(t: float) -> float:
    return t * t * (3.0 - 2.0 * t)


def lerp3(a: tuple[float, float, float], b: tuple[float, float, float], t: float) -> tuple[float, float, float]:
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def set_lighting_mode(mode: str) -> None:
    scene = bpy.context.scene
    sun = bpy.data.objects.get("Sun_GoldenHour")
    fill = bpy.data.objects.get("Fill_Sky")
    bg = scene.world.node_tree.nodes.get("Background") if scene.world else None
    p_l = bpy.data.objects.get("Point_Lantern_L")
    p_r = bpy.data.objects.get("Point_Lantern_R")

    if mode == "day":
        if bg:
            bg.inputs["Color"].default_value = (0.34, 0.09, 0.08, 1.0)
            bg.inputs["Strength"].default_value = 0.95
        if sun:
            sun.data.energy = 4.0
            sun.data.color = (1.0, 0.95, 0.86)
        if fill:
            fill.data.energy = 1050.0
        for p in (p_l, p_r):
            if p:
                p.data.energy = 140.0
    elif mode == "golden":
        if bg:
            bg.inputs["Color"].default_value = (0.32, 0.08, 0.07, 1.0)
            bg.inputs["Strength"].default_value = 0.82
        if sun:
            sun.data.energy = 4.4
            sun.data.color = (1.0, 0.84, 0.60)
        if fill:
            fill.data.energy = 780.0
        for p in (p_l, p_r):
            if p:
                p.data.energy = 320.0
    elif mode == "evening":
        if bg:
            bg.inputs["Color"].default_value = (0.14, 0.04, 0.05, 1.0)
            bg.inputs["Strength"].default_value = 0.45
        if sun:
            sun.data.energy = 0.7
            sun.data.color = (0.65, 0.70, 0.95)
        if fill:
            fill.data.energy = 360.0
        for p in (p_l, p_r):
            if p:
                p.data.energy = 780.0


def render_sequence(seq_name: str, frames: int, cam_fn) -> None:
    out_dir = RENDERS_DIR / seq_name
    out_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new(f"Cam_Cine_{seq_name}")
    cam_data.lens = 38.0
    cam_data.clip_start = 0.2
    cam_data.clip_end = 250.0
    cam_obj = bpy.data.objects.new(f"Cam_Cine_{seq_name}", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    for f in range(1, frames + 1):
        t = (f - 1) / float(frames - 1) if frames > 1 else 0.0
        cam_fn(cam_obj, t, f)
        scene.render.filepath = str(out_dir / f"{f:04d}.png")
        bpy.ops.render.render(write_still=True)


def run() -> None:
    setup_eevee(1280, 720, samples=24)
    scene = bpy.context.scene
    door_l = bpy.data.objects.get("Door_Main_Left")
    door_r = bpy.data.objects.get("Door_Main_Right")

    def set_doors(deg: float) -> None:
        if door_l:
            door_l.rotation_euler = (0.0, 0.0, math.radians(deg))
        if door_r:
            door_r.rotation_euler = (0.0, 0.0, math.radians(-deg))

    # Sequence A: Architectural Arrival (120 frames = 5s @ 24fps)
    set_lighting_mode("golden")
    set_doors(0.0)

    def seq_arrival(cam: bpy.types.Object, t: float, _f: int) -> None:
        e = ease_in_out(t)
        pos = lerp3((0.0, 5.2, 34.0), (16.5, 8.2, 23.5), e)
        tgt = lerp3((0.0, 5.0, 2.0), (0.0, 4.6, 0.0), e)
        cam.data.lens = 46.0 - 8.0 * e
        aim_camera(cam, pos, tgt)

    render_sequence("arrival", 120, seq_arrival)

    # Sequence B: Enter The Terminal (120 frames = 5s @ 24fps)
    set_lighting_mode("golden")

    def seq_enter(cam: bpy.types.Object, t: float, _f: int) -> None:
        e = ease_in_out(t)
        door_t = max(0.0, min(1.0, (t - 0.12) / 0.45))
        set_doors(84.0 * ease_in_out(door_t))
        pos = lerp3((0.0, 2.6, 13.8), (0.0, 2.8, -5.5), e)
        tgt = lerp3((0.0, 2.8, 3.0), (0.0, 2.7, -18.5), e)
        cam.data.lens = 36.0 - 8.0 * e
        aim_camera(cam, pos, tgt)

    render_sequence("enter", 120, seq_enter)

    # Sequence C: Evening Atmosphere (120 frames = 5s @ 24fps)
    set_lighting_mode("evening")
    set_doors(22.0)

    def seq_evening(cam: bpy.types.Object, t: float, _f: int) -> None:
        e = ease_in_out(t)
        ang = math.radians(-26.0 + 52.0 * e)
        rad = 29.0
        pos = (math.sin(ang) * rad, 7.6 + 1.4 * math.sin(e * math.pi), math.cos(ang) * rad + 2.0)
        tgt = (0.0, 4.4, 0.5)
        cam.data.lens = 38.0
        aim_camera(cam, pos, tgt)

    render_sequence("evening", 120, seq_evening)

    # Save crisp high-res hero/editorial stills to public/media/architecture/
    set_doors(0.0)
    set_lighting_mode("evening")
    cam_hero = bpy.data.objects.get("Cam_ThreeQuarter")
    if cam_hero:
        scene.camera = cam_hero
        scene.render.filepath = str(ARCH_MEDIA_DIR / "pavilion-twilight.png")
        bpy.ops.render.render(write_still=True)

    set_lighting_mode("day")
    if cam_hero:
        scene.render.filepath = str(ARCH_MEDIA_DIR / "pavilion-daylight.png")
        bpy.ops.render.render(write_still=True)

    cam_cut = bpy.data.objects.get("Cam_Isometric_Cutaway")
    main_roof = bpy.data.objects.get("MainRoof_Group")
    if cam_cut and main_roof:
        orig_z = main_roof.location.z
        main_roof.location.z = orig_z + 11.5
        scene.camera = cam_cut
        scene.render.filepath = str(ARCH_MEDIA_DIR / "pavilion-cutaway.png")
        bpy.ops.render.render(write_still=True)
        main_roof.location.z = orig_z

    print("All 3 cinematic sequences and architectural stills rendered cleanly.")


if __name__ == "__main__":
    run()
