"""Render cohesive studio culinary still-lifes in Blender Cycles for categories without image-gen files."""

from __future__ import annotations

import math
from pathlib import Path
import bmesh
import bpy
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parent.parent
FOOD_OUT = ROOT / "public" / "media" / "food"
TEX_DIR = ROOT / "assets-source" / "textures"
FOOD_OUT.mkdir(parents=True, exist_ok=True)


def clear() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat_color(name: str, hex_c: str, rough: float = 0.5, metal: float = 0.0, tex: str | None = None) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if tex and (TEX_DIR / f"{tex}_albedo.png").exists():
        ti = nt.nodes.new("ShaderNodeTexImage")
        ti.image = bpy.data.images.load(str(TEX_DIR / f"{tex}_albedo.png"))
        nt.links.new(ti.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        h = hex_c.lstrip("#")
        rgb = tuple((int(h[i : i + 2], 16) / 255.0) ** 2.2 for i in (0, 2, 4))
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    return m


def add_studio_lights() -> None:
    scene = bpy.context.scene
    w = bpy.data.worlds.new("FoodWorld")
    scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.08, 0.025, 0.02, 1.0)

    key = bpy.data.lights.new("Key", "AREA")
    key.energy = 260.0
    key.size = 1.6
    key.color = (1.0, 0.90, 0.74)
    ko = bpy.data.objects.new("Key", key)
    ko.location = (1.4, -1.2, 1.8)
    ko.rotation_euler = Euler((math.radians(48), 0, math.radians(42)), "XYZ")
    scene.collection.objects.link(ko)

    rim = bpy.data.lights.new("Rim", "AREA")
    rim.energy = 180.0
    rim.size = 1.2
    rim.color = (1.0, 0.76, 0.48)
    ro = bpy.data.objects.new("Rim", rim)
    ro.location = (-1.3, 1.4, 1.3)
    ro.rotation_euler = Euler((math.radians(-52), 0, math.radians(138)), "XYZ")
    scene.collection.objects.link(ro)


def setup_cycles(res_x: int = 1200, res_y: int = 900) -> bpy.types.Object:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "CUDA"
    scene.cycles.device = "GPU"
    scene.cycles.samples = 48
    scene.cycles.max_bounces = 4
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items]:
        scene.view_settings.view_transform = "AgX"

    cd = bpy.data.cameras.new("Cam")
    cd.lens = 52.0
    cd.dof.use_dof = True
    cd.dof.focus_distance = 1.05
    cd.dof.aperture_fstop = 4.0
    co = bpy.data.objects.new("Cam", cd)
    co.location = (0.0, -0.88, 0.62)
    co.rotation_euler = (Vector((0, 0, 0.05)) - co.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(co)
    scene.camera = co
    return co


def render_pizza() -> None:
    clear()
    add_studio_lights()
    setup_cycles()
    m_wood = mat_color("Wood", "#38211B", 0.55, tex="dark_timber")
    m_board = mat_color("Board", "#7A4832", 0.58)
    m_crust = mat_color("Crust", "#C98548", 0.72)
    m_sauce = mat_color("Sauce", "#9B2318", 0.35)
    m_cheese = mat_color("Cheese", "#F2DFB6", 0.38)
    m_basil = mat_color("Basil", "#2F6632", 0.55)
    m_paneer = mat_color("Paneer", "#C86D2E", 0.45)

    bpy.ops.mesh.primitive_plane_add(size=3.0, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(m_wood)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.28, depth=0.025, location=(0, 0, 0.012))
    bpy.context.active_object.data.materials.append(m_board)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.024, location=(0, 0, 0.036))
    bpy.context.active_object.data.materials.append(m_crust)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.21, depth=0.014, location=(0, 0, 0.031))
    bpy.context.active_object.data.materials.append(m_sauce)

    for i in range(18):
        ang = i * 2.399
        r = 0.03 + (i / 18.0) * 0.145
        x, y = r * math.cos(ang), r * math.sin(ang)
        bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.032, depth=0.008, location=(x, y, 0.041))
        bpy.context.active_object.data.materials.append(m_cheese)
        if i % 2 == 0:
            bpy.ops.mesh.primitive_cube_add(size=0.024, location=(x * 0.85, y * 0.85, 0.049), rotation=(0.1, 0.2, ang))
            bpy.context.active_object.data.materials.append(m_paneer)
        if i % 3 == 0:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.016, location=(x * 0.9, y * 0.9, 0.050))
            bpy.context.active_object.scale = (1.5, 0.8, 0.25)
            bpy.context.active_object.data.materials.append(m_basil)

    bpy.context.scene.render.filepath = str(FOOD_OUT / "artisan-pizza.png")
    bpy.ops.render.render(write_still=True)


def render_thali() -> None:
    clear()
    add_studio_lights()
    setup_cycles()
    m_wood = mat_color("Wood", "#38211B", 0.55, tex="dark_timber")
    m_brass = mat_color("Brass", "#D49B35", 0.25, metal=0.92)
    m_rice = mat_color("Rice", "#F7F1E2", 0.65)
    m_curry1 = mat_color("Curry1", "#B5451E", 0.28)
    m_curry2 = mat_color("Curry2", "#D99224", 0.28)
    m_curry3 = mat_color("Curry3", "#4B6B2D", 0.35)

    bpy.ops.mesh.primitive_plane_add(size=3.0, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(m_wood)
    # Brass thali platter
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.29, depth=0.014, location=(0, 0, 0.007))
    bpy.context.active_object.data.materials.append(m_brass)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.285, minor_radius=0.016, location=(0, 0, 0.020))
    bpy.context.active_object.data.materials.append(m_brass)

    # Fragrant Joha rice mound
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.095, location=(-0.03, -0.05, 0.025))
    bpy.context.active_object.scale = (1.0, 1.0, 0.45)
    bpy.context.active_object.data.materials.append(m_rice)

    # Katori brass bowls arranged around arc
    curries = [m_curry1, m_curry2, m_curry3, m_curry1]
    for i in range(4):
        ang = math.radians(25 + i * 44)
        bx, by = 0.165 * math.cos(ang), 0.165 * math.sin(ang)
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.052, depth=0.042, location=(bx, by, 0.035))
        bpy.context.active_object.data.materials.append(m_brass)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.046, depth=0.010, location=(bx, by, 0.053))
        bpy.context.active_object.data.materials.append(curries[i])

    bpy.context.scene.render.filepath = str(FOOD_OUT / "regional-thali.png")
    bpy.ops.render.render(write_still=True)


def render_momos() -> None:
    clear()
    add_studio_lights()
    setup_cycles()
    m_wood = mat_color("Wood", "#38211B", 0.55, tex="dark_timber")
    m_bamboo = mat_color("Bamboo", "#C29B63", 0.68)
    m_dough = mat_color("Dough", "#F4ECE0", 0.55)
    m_dip = mat_color("Dip", "#A82419", 0.25)
    m_ceramic = mat_color("Ceramic", "#2B2523", 0.30)

    bpy.ops.mesh.primitive_plane_add(size=3.0, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(m_wood)
    # Bamboo steamer basket
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.22, depth=0.015, location=(-0.05, 0.02, 0.008))
    bpy.context.active_object.data.materials.append(m_bamboo)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.215, minor_radius=0.022, location=(-0.05, 0.02, 0.032))
    bpy.context.active_object.data.materials.append(m_bamboo)

    # 7 steamed Himalayan momos
    positions = [(-0.05, 0.02)] + [(-0.05 + 0.105 * math.cos(a), 0.02 + 0.105 * math.sin(a)) for a in [i * math.pi / 3 for i in range(6)]]
    for mx, my in positions:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.044, location=(mx, my, 0.046))
        bpy.context.active_object.scale = (1.0, 1.0, 0.72)
        bpy.context.active_object.data.materials.append(m_dough)

    # Red chilli garlic ceramic dip bowl
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.068, depth=0.04, location=(0.24, -0.08, 0.020))
    bpy.context.active_object.data.materials.append(m_ceramic)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.060, depth=0.01, location=(0.24, -0.08, 0.038))
    bpy.context.active_object.data.materials.append(m_dip)

    bpy.context.scene.render.filepath = str(FOOD_OUT / "pan-asian-momos.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    render_pizza()
    render_thali()
    render_momos()
    print("Rendered remaining 3 culinary category studio stills.")
