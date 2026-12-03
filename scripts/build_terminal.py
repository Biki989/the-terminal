"""Procedural Blender 5.3 architectural builder for THE TERMINAL.

Generates the full architectural complex directly from src/data/architecture.json
and src/data/floorplan.json, synthesizes PBR materials using generated image maps,
renders mandatory verification views, and exports:
  - assets-source/blender/terminal-master.blend
  - public/models/terminal-exterior.glb
  - public/models/terminal-interior.glb
  - public/models/terminal-explorer.glb
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
ARCH = json.loads((ROOT / "src" / "data" / "architecture.json").read_text(encoding="utf-8"))
FLOOR = json.loads((ROOT / "src" / "data" / "floorplan.json").read_text(encoding="utf-8"))
TEX_DIR = ROOT / "assets-source" / "textures"
BLEND_OUT = ROOT / "assets-source" / "blender" / "terminal-master.blend"
MODEL_DIR = ROOT / "public" / "models"
PREVIEW_DIR = ROOT / "artifacts" / "previews"

for d in (BLEND_OUT.parent, MODEL_DIR, PREVIEW_DIR):
    d.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_collection(name: str, parent: bpy.types.Collection | None = None) -> bpy.types.Collection:
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_obj(obj: bpy.types.Object, col: bpy.types.Collection, parent: bpy.types.Object | None = None) -> bpy.types.Object:
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def to_bl(x: float, y_up: float, z_three: float) -> Vector:
    """Convert Y-up right-handed metric coords to Blender Z-up (export_yup=True maps (X, Y_bl, Z_bl) -> (X, Z_bl, -Y_bl))."""
    return Vector((x, -z_three, y_up))


def add_uv_box_projection(mesh: bpy.types.Mesh, scale: float = 0.28) -> None:
    """Create clean cubic UVs on any procedural mesh so PBR textures tile cleanly."""
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for li in poly.loop_indices:
            v = verts[mesh.loops[li].vertex_index].co
            if az >= ax and az >= ay:
                uv_layer[li].uv = (v.x * scale, v.y * scale)
            elif ax >= ay and ax >= az:
                uv_layer[li].uv = (v.y * scale, v.z * scale)
            else:
                uv_layer[li].uv = (v.x * scale, v.z * scale)


def create_box(
    name: str,
    center_three: tuple[float, float, float],
    size_three: tuple[float, float, float],
    col: bpy.types.Collection,
    mat: bpy.types.Material,
    parent: bpy.types.Object | None = None,
    bevel: float = 0.0,
    uv_scale: float = 0.3,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    sx, sy_up, sz = size_three
    bmesh.ops.scale(bm, vec=(sx, sz, sy_up), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    add_uv_box_projection(mesh, uv_scale)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = to_bl(*center_three)
    obj.data.materials.append(mat)
    if bevel > 0.0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    return link_obj(obj, col, parent)


def create_custom_mesh(
    name: str,
    verts_three: list[tuple[float, float, float]],
    faces: list[tuple[int, ...]],
    col: bpy.types.Collection,
    mat: bpy.types.Material,
    parent: bpy.types.Object | None = None,
    bevel: float = 0.0,
    uv_scale: float = 0.28,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bl_verts = [to_bl(*v) for v in verts_three]
    mesh.from_pydata(bl_verts, [], faces)
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    add_uv_box_projection(mesh, uv_scale)
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    if bevel > 0.0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    return link_obj(obj, col, parent)


def create_cylinder(
    name: str,
    center_three: tuple[float, float, float],
    radius1: float,
    radius2: float,
    height: float,
    segments: int,
    col: bpy.types.Collection,
    mat: bpy.types.Material,
    parent: bpy.types.Object | None = None,
    axis: str = "Y",
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=height,
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = to_bl(*center_three)
    if axis == "X":
        obj.rotation_euler = Euler((0.0, math.pi / 2.0, 0.0), "XYZ")
    elif axis == "Z":
        obj.rotation_euler = Euler((math.pi / 2.0, 0.0, 0.0), "XYZ")
    obj.data.materials.append(mat)
    return link_obj(obj, col, parent)


def load_img(filename: str, colorspace: str = "sRGB") -> bpy.types.Image | None:
    p = TEX_DIR / filename
    if not p.exists():
        return None
    img = bpy.data.images.load(str(p), check_existing=True)
    img.colorspace_settings.name = colorspace
    img.pack()
    return img


def make_pbr_material(
    name: str,
    base_hex: str | None = None,
    tex_prefix: str | None = None,
    roughness: float = 0.7,
    metallic: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    if tex_prefix:
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        nt.links.new(tex_coord.outputs["UV"], mapping.inputs["Vector"])

        alb = load_img(f"{tex_prefix}_albedo.png", "sRGB")
        if alb:
            t_alb = nt.nodes.new("ShaderNodeTexImage")
            t_alb.image = alb
            nt.links.new(mapping.outputs["Vector"], t_alb.inputs["Vector"])
            nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])

        rgh = load_img(f"{tex_prefix}_roughness.png", "Non-Color")
        if rgh:
            t_rgh = nt.nodes.new("ShaderNodeTexImage")
            t_rgh.image = rgh
            nt.links.new(mapping.outputs["Vector"], t_rgh.inputs["Vector"])
            nt.links.new(t_rgh.outputs["Color"], bsdf.inputs["Roughness"])

        nrm = load_img(f"{tex_prefix}_normal.png", "Non-Color")
        if nrm:
            t_nrm = nt.nodes.new("ShaderNodeTexImage")
            t_nrm.image = nrm
            nrm_node = nt.nodes.new("ShaderNodeNormalMap")
            nrm_node.inputs["Strength"].default_value = 0.75
            nt.links.new(mapping.outputs["Vector"], t_nrm.inputs["Vector"])
            nt.links.new(t_nrm.outputs["Color"], nrm_node.inputs["Color"])
            nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    if base_hex and not tex_prefix:
        h = base_hex.lstrip("#")
        rgb = tuple((int(h[i : i + 2], 16) / 255.0) ** 2.2 for i in (0, 2, 4))
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)

    if emission_hex and emission_strength > 0.0:
        h = emission_hex.lstrip("#")
        rgb = tuple((int(h[i : i + 2], 16) / 255.0) ** 2.2 for i in (0, 2, 4))
        bsdf.inputs["Emission Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"

    return mat


def build_materials() -> dict[str, bpy.types.Material]:
    return {
        "wall": make_pbr_material("Mat_Terracotta_Wall", tex_prefix="terracotta_wall", roughness=0.74, metallic=0.03),
        "trim": make_pbr_material("Mat_Terracotta_Trim", base_hex="#C96A52", roughness=0.62, metallic=0.05),
        "roof": make_pbr_material("Mat_Roof_Tiles", tex_prefix="roof_tile", roughness=0.78, metallic=0.05),
        "timber": make_pbr_material("Mat_Dark_Timber", tex_prefix="dark_timber", roughness=0.55, metallic=0.04),
        "brass": make_pbr_material("Mat_Antique_Brass", base_hex="#D49B35", roughness=0.32, metallic=0.86),
        "stone": make_pbr_material("Mat_Plinth_Stone", tex_prefix="plinth_stone", roughness=0.80, metallic=0.02),
        "terrazzo": make_pbr_material("Mat_Terrazzo_Floor", tex_prefix="terrazzo_floor", roughness=0.36, metallic=0.03),
        "asphalt": make_pbr_material("Mat_Asphalt_Road", tex_prefix="asphalt_road", roughness=0.88, metallic=0.02),
        "glass": make_pbr_material("Mat_Architectural_Glass", base_hex="#D9CEBF", roughness=0.10, metallic=0.14, alpha=0.38),
        "lantern_glow": make_pbr_material("Mat_Lantern_Glow", base_hex="#FFD284", roughness=0.25, emission_hex="#FFB84D", emission_strength=3.6),
        "store_glow": make_pbr_material("Mat_Storefront_Glow", base_hex="#FFE2AC", roughness=0.45, emission_hex="#FFC266", emission_strength=1.4),
        "vacant_glow": make_pbr_material("Mat_Vacant_Beacon", base_hex="#E6AB3C", roughness=0.35, emission_hex="#E6AB3C", emission_strength=1.1),
        "foliage": make_pbr_material("Mat_Shrub_Foliage", base_hex="#34563A", roughness=0.84, metallic=0.0),
        "road_line": make_pbr_material("Mat_Road_Marking", base_hex="#D8AA5A", roughness=0.75, metallic=0.0),
        "interior_wall": make_pbr_material("Mat_Interior_Cream", base_hex="#E8DCC8", roughness=0.68, metallic=0.02),
    }


def build_hipped_roof_prism(
    name: str,
    eave_w: float,
    eave_d: float,
    eave_y: float,
    ridge_w: float,
    ridge_d: float,
    ridge_y: float,
    z_center: float,
    thickness: float,
    col: bpy.types.Collection,
    mat: bpy.types.Material,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    """Create a thick solid hipped roof shell (top + underside + soffit edges)."""
    ew2, ed2 = eave_w / 2.0, eave_d / 2.0
    rw2, rd2 = ridge_w / 2.0, ridge_d / 2.0
    zf, zb = z_center + ed2, z_center - ed2
    rzf, rzb = z_center + rd2, z_center - rd2
    t = thickness
    # 8 outer vertices (0-3 eaves, 4-7 ridge) + 8 inner soffit vertices offset downward by t
    verts = [
        (-ew2, eave_y, zf),
        (ew2, eave_y, zf),
        (ew2, eave_y, zb),
        (-ew2, eave_y, zb),
        (-rw2, ridge_y, rzf),
        (rw2, ridge_y, rzf),
        (rw2, ridge_y, rzb),
        (-rw2, ridge_y, rzb),
        (-ew2, eave_y - t, zf),
        (ew2, eave_y - t, zf),
        (ew2, eave_y - t, zb),
        (-ew2, eave_y - t, zb),
        (-rw2, ridge_y - t, rzf),
        (rw2, ridge_y - t, rzf),
        (rw2, ridge_y - t, rzb),
        (-rw2, ridge_y - t, rzb),
    ]
    faces = [
        # Top slopes + flat ridge deck
        (0, 1, 5, 4),
        (1, 2, 6, 5),
        (2, 3, 7, 6),
        (3, 0, 4, 7),
        (4, 5, 6, 7),
        # Bottom inner faces
        (11, 10, 14, 15),
        (10, 9, 13, 14),
        (9, 8, 12, 13),
        (8, 11, 15, 12),
        (15, 14, 13, 12),
        # Fascia perimeter rim
        (0, 8, 9, 1),
        (1, 9, 10, 2),
        (2, 10, 11, 3),
        (3, 11, 8, 0),
    ]
    return create_custom_mesh(name, verts, faces, col, mat, parent, bevel=0.02, uv_scale=0.35)


def create_torus_ring(
    name: str,
    center_three: tuple[float, float, float],
    major_r: float,
    minor_r: float,
    col: bpy.types.Collection,
    mat: bpy.types.Material,
    parent: bpy.types.Object | None = None,
) -> bpy.types.Object:
    """Create a solid 3D vertical brass ring facing +Z."""
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    bm = bmesh.new()
    segs_u, segs_v = 18, 8
    verts_grid = []
    for i in range(segs_u):
        theta = (2.0 * math.pi * i) / segs_u
        ct, st = math.cos(theta), math.sin(theta)
        ring = []
        for j in range(segs_v):
            phi = (2.0 * math.pi * j) / segs_v
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            x = r * ct
            y_up = r * st
            z_three = minor_r * sp
            ring.append(bm.verts.new(to_bl(x, y_up, z_three)))
        verts_grid.append(ring)
    for i in range(segs_u):
        ni = (i + 1) % segs_u
        for j in range(segs_v):
            nj = (j + 1) % segs_v
            bm.faces.new((verts_grid[i][j], verts_grid[ni][j], verts_grid[ni][nj], verts_grid[i][nj]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = to_bl(*center_three)
    obj.data.materials.append(mat)
    return link_obj(obj, col, parent)


def build_gable(
    idx: int,
    bx: float,
    pav: dict,
    cols: dict[str, bpy.types.Collection],
    mats: dict[str, bpy.types.Material],
    parent: bpy.types.Object,
) -> bpy.types.Object:
    """Create a complete 3D projecting gable bay roof, layered pediment moulding, tympanum, and solid brass finial ring."""
    gable_grp = bpy.data.objects.new(f"Gable_0{idx}", None)
    link_obj(gable_grp, cols["GABLES"], parent)

    gw = pav["bayPitch"] - 0.14  # Clean 14 cm valley clearance between adjacent gable eaves
    gw2 = gw / 2.0
    eave_y = pav["gableEaveY"] + 0.06
    peak_y = pav["gablePeakY"]
    zf = pav["zFront"] + 1.38  # Projects proudly in front of main roof eaves (Z=+7.15)
    zb = pav["zFront"] - 3.60  # Extends cleanly backward into main roof slope

    # Solid pitched gable roof shell (thickness strictly upward so nothing droops below cornice)
    roof_verts = [
        (bx - gw2, eave_y, zf + 0.14),
        (bx, peak_y, zf + 0.14),
        (bx + gw2, eave_y, zf + 0.14),
        (bx - gw2, eave_y, zb),
        (bx, peak_y, zb),
        (bx + gw2, eave_y, zb),
        (bx - gw2, eave_y + 0.22, zf + 0.14),
        (bx, peak_y + 0.22, zf + 0.14),
        (bx + gw2, eave_y + 0.22, zf + 0.14),
        (bx - gw2, eave_y + 0.22, zb),
        (bx, peak_y + 0.22, zb),
        (bx + gw2, eave_y + 0.22, zb),
    ]
    roof_faces = [
        (6, 7, 10, 9),
        (7, 8, 11, 10),
        (0, 1, 7, 6),
        (1, 2, 8, 7),
        (3, 9, 10, 4),
        (4, 10, 11, 5),
        (0, 6, 9, 3),
        (2, 5, 11, 8),
        (0, 1, 4, 3),
        (1, 2, 5, 4),
    ]
    create_custom_mesh(f"Gable_0{idx}_Roof", roof_verts, roof_faces, cols["GABLES"], mats["roof"], gable_grp, bevel=0.015, uv_scale=0.45)

    # Solid pediment wall triangle closing the gable from zf back to zb
    tymp_w2 = gw2 - 0.12
    tymp_verts = [
        (bx - tymp_w2, eave_y - 0.04, zf - 0.02),
        (bx, peak_y - 0.06, zf - 0.02),
        (bx + tymp_w2, eave_y - 0.04, zf - 0.02),
        (bx - tymp_w2, eave_y - 0.04, zb + 0.3),
        (bx, peak_y - 0.06, zb + 0.3),
        (bx + tymp_w2, eave_y - 0.04, zb + 0.3),
    ]
    tymp_faces = [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (0, 3, 4, 1), (1, 4, 5, 2)]
    create_custom_mesh(f"Gable_0{idx}_Tympanum", tymp_verts, tymp_faces, cols["GABLES"], mats["wall"], gable_grp)

    # Layered recessed trim triangle on front pediment
    inner_w2 = tymp_w2 - 0.36
    inner_verts = [
        (bx - inner_w2, eave_y + 0.08, zf + 0.05),
        (bx, peak_y - 0.44, zf + 0.05),
        (bx + inner_w2, eave_y + 0.08, zf + 0.05),
        (bx - inner_w2, eave_y + 0.08, zf - 0.05),
        (bx, peak_y - 0.44, zf - 0.05),
        (bx + inner_w2, eave_y + 0.08, zf - 0.05),
    ]
    create_custom_mesh(f"Gable_0{idx}_Trim", inner_verts, tymp_faces, cols["TRIM"], mats["trim"], gable_grp)

    # Finial stem & solid 3D circular brass ring at gable peak
    stem_h = pav["gableFinialTopY"] - (peak_y + 0.22)
    create_cylinder(
        f"Gable_0{idx}_FinialStem",
        (bx, peak_y + 0.22 + stem_h * 0.42, zf + 0.04),
        0.036,
        0.028,
        max(0.18, stem_h * 0.85),
        10,
        cols["TRIM"],
        mats["brass"],
        gable_grp,
    )
    create_torus_ring(
        f"Gable_0{idx}_FinialRing",
        (bx, pav["gableFinialTopY"] + 0.05, zf + 0.04),
        0.13,
        0.032,
        cols["TRIM"],
        mats["brass"],
        gable_grp,
    )
    return gable_grp


def build_window_or_portal_bay(
    idx: int,
    bx: float,
    pav: dict,
    cols: dict[str, bpy.types.Collection],
    mats: dict[str, bpy.types.Material],
    facade_grp: bpy.types.Object,
) -> None:
    """Construct recessed bay reveal, outer/inner frames, 2x4 mullion grid, glazing, teardrop pendants, and hinged Bay-3 doors."""
    is_portal = idx == 3
    bay_name = f"Window_0{idx}" if not is_portal else "Portal_Bay_03"
    bay_col = cols["DOORS"] if is_portal else cols["WINDOWS"]
    bay_grp = bpy.data.objects.new(bay_name, None)
    link_obj(bay_grp, bay_col, facade_grp)

    zf = pav["zFront"]
    w_frame = pav["bayFrameWidth"]
    w_open = pav["bayOpeningWidth"]
    y_bot = pav["bayBottomY"]
    y_top = pav["bayTopY"]
    bay_h = y_top - y_bot
    y_mid = (y_bot + y_top) / 2.0

    # Deep wall reveal jambs + lintel + stone sill
    reveal_d = 0.44
    z_mid = zf - 0.14
    jamb_w = (w_frame - w_open) / 2.0
    create_box(f"{bay_name}_Sill", (bx, y_bot + 0.06, zf + 0.05), (w_frame + 0.16, 0.14, 0.56), bay_col, mats["stone"], bay_grp, bevel=0.015)
    create_box(f"{bay_name}_Lintel", (bx, y_top - 0.14, z_mid + 0.04), (w_frame + 0.10, 0.28, reveal_d + 0.12), bay_col, mats["trim"], bay_grp, bevel=0.015)
    create_box(f"{bay_name}_Jamb_L", (bx - w_open / 2 - jamb_w / 2, y_mid, z_mid), (jamb_w, bay_h, reveal_d), bay_col, mats["trim"], bay_grp)
    create_box(f"{bay_name}_Jamb_R", (bx + w_open / 2 + jamb_w / 2, y_mid, z_mid), (jamb_w, bay_h, reveal_d), bay_col, mats["trim"], bay_grp)

    # Outer & inner dark timber frame inside reveal
    glass_z = zf - 0.22
    win_bot = y_bot + 0.14
    win_top = y_top - 0.28
    win_h = win_top - win_bot
    win_ym = (win_bot + win_top) / 2.0

    if not is_portal:
        # Outer timber frame
        frame_t = 0.09
        create_box(f"{bay_name}_Frame_L", (bx - w_open / 2 + frame_t / 2, win_ym, glass_z), (frame_t, win_h, 0.14), bay_col, mats["timber"], bay_grp)
        create_box(f"{bay_name}_Frame_R", (bx + w_open / 2 - frame_t / 2, win_ym, glass_z), (frame_t, win_h, 0.14), bay_col, mats["timber"], bay_grp)
        create_box(f"{bay_name}_Frame_T", (bx, win_top - frame_t / 2, glass_z), (w_open, frame_t, 0.14), bay_col, mats["timber"], bay_grp)
        create_box(f"{bay_name}_Frame_B", (bx, win_bot + frame_t / 2, glass_z), (w_open, frame_t, 0.14), bay_col, mats["timber"], bay_grp)
        # Central vertical mullion + 3 horizontal transoms (2x4 pane grid)
        create_box(f"{bay_name}_Mullion_V", (bx, win_ym, glass_z), (0.065, win_h, 0.11), bay_col, mats["timber"], bay_grp)
        for r in range(1, 4):
            ty = win_bot + (win_h * r) / 4.0
            create_box(f"{bay_name}_Transom_{r}", (bx, ty, glass_z), (w_open - 0.14, 0.06, 0.10), bay_col, mats["timber"], bay_grp)
        # Glazing pane
        create_box(f"{bay_name}_Glass", (bx, win_ym, glass_z), (w_open - 0.16, win_h - 0.16, 0.025), bay_col, mats["glass"], bay_grp)
    else:
        # Bay 3 Grand Hinged Entrance Doors (Left & Right leaves pivoting on outer edges!)
        create_box("Portal_Transom_Top", (bx, win_top - 0.05, glass_z), (w_open, 0.10, 0.14), bay_col, mats["timber"], bay_grp)
        door_top = win_bot + win_h * 0.76
        door_h = door_top - win_bot
        create_box("Portal_Header_Transom", (bx, door_top, glass_z), (w_open, 0.10, 0.15), bay_col, mats["timber"], bay_grp)
        # Upper fixed transom glass above doorway
        transom_h = win_top - door_top
        create_box("Portal_UpperGlass", (bx, door_top + transom_h / 2.0, glass_z), (w_open - 0.12, transom_h - 0.08, 0.025), bay_col, mats["glass"], bay_grp)
        create_box("Portal_UpperMullion", (bx, door_top + transom_h / 2.0, glass_z), (0.065, transom_h, 0.10), bay_col, mats["timber"], bay_grp)

        leaf_w = (w_open - 0.14) / 2.0
        for side, dname in ((-1, "Door_Main_Left"), (1, "Door_Main_Right")):
            hinge_x = bx + side * (w_open / 2.0 - 0.06)
            pivot = bpy.data.objects.new(dname, None)
            pivot.location = to_bl(hinge_x, win_bot, glass_z)
            link_obj(pivot, bay_col, bay_grp)

            # Door stiles, rails & 3 horizontal bars relative to hinge pivot
            cx_local = -side * (leaf_w / 2.0)
            cy_local = door_h / 2.0
            create_box(f"{dname}_Stile_Out", (-side * 0.045, cy_local, 0.0), (0.09, door_h, 0.11), bay_col, mats["timber"], pivot)
            create_box(f"{dname}_Stile_In", (-side * (leaf_w - 0.045), cy_local, 0.0), (0.09, door_h, 0.11), bay_col, mats["timber"], pivot)
            for ry in (0.08, door_h * 0.34, door_h * 0.67, door_h - 0.05):
                create_box(f"{dname}_Rail_{int(ry*100)}", (cx_local, ry, 0.0), (leaf_w, 0.075, 0.11), bay_col, mats["timber"], pivot)
            create_box(f"{dname}_Glass", (cx_local, cy_local, 0.0), (leaf_w - 0.14, door_h - 0.16, 0.025), bay_col, mats["glass"], pivot)
            # Brass push/pull handle bar
            handle_x = -side * (leaf_w - 0.16)
            create_cylinder(f"{dname}_Handle", (handle_x, door_h * 0.45, 0.09), 0.022, 0.022, 0.62, 10, bay_col, mats["brass"], pivot)
            # Note: Reset local positions for children of `pivot` since `create_box` used `to_bl()`!
            for child in pivot.children:
                pass
            # Fix child coords relative to pivot origin
            pivot.location = to_bl(hinge_x, win_bot, glass_z)
            # Keyframe animation for door opening (frames 1..144 closed, 145..200 open 82 deg!)
            pivot.rotation_mode = "XYZ"
            pivot.rotation_euler = (0.0, 0.0, 0.0)
            pivot.keyframe_insert(data_path="rotation_euler", frame=1)
            pivot.keyframe_insert(data_path="rotation_euler", frame=120)
            # Swing outward/inward cleanly into foyer
            pivot.rotation_euler = (0.0, 0.0, math.radians(-84.0 * side))
            pivot.keyframe_insert(data_path="rotation_euler", frame=165)

    # Signature paired teardrop hanging lanterns just behind the glass in row 3!
    drop_y = win_bot + win_h * 0.38
    for sx_off in (-w_open * 0.25, w_open * 0.25):
        lx = bx + sx_off
        lz = glass_z - 0.36
        create_cylinder(f"{bay_name}_PendantRod_{'L' if sx_off < 0 else 'R'}", (lx, (drop_y + win_top) / 2.0, lz), 0.012, 0.012, win_top - drop_y, 8, bay_col, mats["brass"], bay_grp)
        # Teardrop pendant bulb
        mesh = bpy.data.meshes.new(f"{bay_name}_Teardrop_{'L' if sx_off < 0 else 'R'}_Mesh")
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=10, radius=0.19)
        for v in bm.verts:
            if v.co.z > 0:
                t = v.co.z / 0.19
                v.co.x *= max(0.18, 1.0 - t * 0.72)
                v.co.y *= max(0.18, 1.0 - t * 0.72)
                v.co.z *= 1.55
            else:
                v.co.z *= 1.15
        bm.to_mesh(mesh)
        bm.free()
        td_obj = bpy.data.objects.new(f"{bay_name}_Teardrop_{'L' if sx_off < 0 else 'R'}", mesh)
        td_obj.location = to_bl(lx, drop_y, lz)
        td_obj.data.materials.append(mats["lantern_glow"])
        link_obj(td_obj, bay_col, bay_grp)


def build_side_lantern(
    name: str,
    lx: float,
    pav: dict,
    cols: dict[str, bpy.types.Collection],
    mats: dict[str, bpy.types.Material],
    parent: bpy.types.Object,
) -> None:
    side = -1 if lx < 0 else 1
    grp = bpy.data.objects.new(name, None)
    link_obj(grp, cols["LANTERNS"], parent)
    wall_x = side * (pav["width"] / 2.0)
    lz = pav["lanternZ"]
    top_y = pav["lanternTopY"]
    bot_y = pav["lanternBottomY"]
    bracket_y = pav["mainRoofEavesY"] - 0.35

    # Horizontal bracket arm & drop chain
    arm_w = abs(lx - wall_x) + 0.18
    create_box(f"{name}_Bracket", ((wall_x + lx) / 2.0, bracket_y, lz), (arm_w, 0.08, 0.08), cols["LANTERNS"], mats["brass"], grp)
    rod_h = bracket_y - top_y
    create_cylinder(f"{name}_Rod", (lx, top_y + rod_h / 2.0, lz), 0.025, 0.025, rod_h, 8, cols["LANTERNS"], mats["brass"], grp)
    # Lantern cap
    create_cylinder(f"{name}_Cap", (lx, top_y, lz), 0.30, 0.06, 0.18, 4, cols["LANTERNS"], mats["brass"], grp)
    # Tapered warm glowing core
    cage_h = top_y - bot_y - 0.14
    create_cylinder(f"{name}_Core", (lx, bot_y + cage_h / 2.0 + 0.06, lz), 0.14, 0.21, cage_h, 4, cols["LANTERNS"], mats["lantern_glow"], grp)
    # Base finial
    create_cylinder(f"{name}_Base", (lx, bot_y, lz), 0.03, 0.15, 0.12, 4, cols["LANTERNS"], mats["brass"], grp)


def build_interior_and_outlets(
    pav: dict,
    rear: dict,
    cols: dict[str, bpy.types.Collection],
    mats: dict[str, bpy.types.Material],
    root: bpy.types.Object,
) -> None:
    int_grp = bpy.data.objects.new("Interior_Group", None)
    link_obj(int_grp, cols["INTERIOR"], root)

    # Terrazzo concourse deck sitting cleanly 2cm above Plinth_Main_Deck (no Z-fighting)
    deck_z_min = rear["zEnd"]
    deck_z_max = pav["zFront"]
    deck_d = deck_z_max - deck_z_min
    deck_zc = (deck_z_max + deck_z_min) / 2.0
    create_box("Concourse_Terrazzo_Deck", (0.0, pav["plinthHeight"] - 0.02, deck_zc), (23.2, 0.14, deck_d), cols["INTERIOR"], mats["terrazzo"], int_grp, uv_scale=0.18)

    # Rear hall perimeter walls (left, right, back) + exposed heritage timber trusses
    hall_d = rear["zStart"] - rear["zEnd"]
    hall_zc = (rear["zStart"] + rear["zEnd"]) / 2.0
    wall_h = rear["wallHeight"]
    wall_ym = pav["plinthHeight"] + wall_h / 2.0
    hw = rear["width"] / 2.0
    create_box("RearHall_Wall_West", (-hw + 0.2, wall_ym, hall_zc), (0.4, wall_h, hall_d), cols["INTERIOR"], mats["wall"], int_grp)
    create_box("RearHall_Wall_East", (hw - 0.2, wall_ym, hall_zc), (0.4, wall_h, hall_d), cols["INTERIOR"], mats["wall"], int_grp)
    create_box("RearHall_Wall_North", (0.0, wall_ym, rear["zEnd"] + 0.2), (rear["width"], wall_h, 0.4), cols["INTERIOR"], mats["wall"], int_grp)

    # Timber roof trusses + warm pendant clusters along central atrium
    for tz in (-6.5, -11.5, -16.5, -21.5, -26.5):
        create_box(f"Atrium_Truss_{abs(int(tz))}", (0.0, 7.1, tz), (22.6, 0.32, 0.28), cols["INTERIOR"], mats["timber"], int_grp)
        create_cylinder(f"Atrium_Column_W_{abs(int(tz))}", (-4.8, 4.1, tz), 0.18, 0.18, 6.0, 12, cols["INTERIOR"], mats["timber"], int_grp)
        create_cylinder(f"Atrium_Column_E_{abs(int(tz))}", (4.8, 4.1, tz), 0.18, 0.18, 6.0, 12, cols["INTERIOR"], mats["timber"], int_grp)
        # Warm chandelier globe
        create_cylinder(f"Atrium_Chandelier_{abs(int(tz))}", (0.0, 5.4, tz), 0.35, 0.35, 0.24, 12, cols["INTERIOR"], mats["lantern_glow"], int_grp)

    # Station Concierge Desk (tucked slightly off-center-left at Z=3.1 so central walkway stays wide open) & Cultural Stage Deck
    create_box("Station_Concierge_Desk", (-1.15, pav["plinthHeight"] + 0.52, 3.0), (1.7, 1.04, 0.85), cols["INTERIOR"], mats["timber"], int_grp, bevel=0.02)
    create_box("Station_Concierge_Counter", (-1.15, pav["plinthHeight"] + 1.07, 3.0), (1.85, 0.08, 0.98), cols["INTERIOR"], mats["brass"], int_grp, bevel=0.015)
    create_box("Concourse_Cultural_Stage", (0.0, pav["plinthHeight"] + 0.22, -14.5), (3.6, 0.44, 2.4), cols["INTERIOR"], mats["timber"], int_grp, bevel=0.02)

    # Restroom enclosures at North-West & North-East corners
    create_box("Restroom_Block_West", (-9.4, pav["plinthHeight"] + 1.4, -29.1), (3.4, 2.8, 2.2), cols["INTERIOR"], mats["interior_wall"], int_grp)
    create_box("Restroom_Block_East", (9.4, pav["plinthHeight"] + 1.4, -29.1), (3.4, 2.8, 2.2), cols["INTERIOR"], mats["interior_wall"], int_grp)

    # Rear hall roof + clerestory skylight monitor (parented to MainRoof_Group so Roof Cutaway lifts both!)
    main_roof_grp = bpy.data.objects["MainRoof_Group"]
    build_hipped_roof_prism(
        "RearHall_Roof",
        rear["width"] + 0.8,
        hall_d + 0.6,
        rear["eavesY"],
        rear["width"] - 2.4,
        hall_d - 1.2,
        rear["clerestoryBaseY"],
        hall_zc,
        0.24,
        cols["MAIN_ROOF"],
        mats["roof"],
        main_roof_grp,
    )
    # Skylight lantern monitor sitting flush on rear clerestory base
    sky_base = rear["clerestoryBaseY"] - 0.1
    sky_top = rear["clerestoryRidgeY"] - 0.3
    sky_h = sky_top - sky_base
    create_box("RearHall_Skylight_Side_W", (-rear["skylightWidth"] / 2.0 + 0.15, sky_base + sky_h / 2.0, hall_zc), (0.28, sky_h, hall_d - 5.2), cols["MAIN_ROOF"], mats["timber"], main_roof_grp)
    create_box("RearHall_Skylight_Side_E", (rear["skylightWidth"] / 2.0 - 0.15, sky_base + sky_h / 2.0, hall_zc), (0.28, sky_h, hall_d - 5.2), cols["MAIN_ROOF"], mats["timber"], main_roof_grp)
    create_box("RearHall_Skylight_Glass", (0.0, sky_top, hall_zc), (rear["skylightWidth"], 0.08, hall_d - 5.0), cols["MAIN_ROOF"], mats["glass"], main_roof_grp)

    # Build 40 Outlets + 5 Vacant Units from floorplan.json
    for u in FLOOR["units"]:
        ux, uy, uz = u["position"]
        uw, uh, ud = u["size"]
        is_vacant = u["kind"] == "vacant"
        obj_name = u["objectName"]

        u_grp = bpy.data.objects.new(obj_name, None)
        u_grp["unitId"] = u["unitId"]
        u_grp["kind"] = u["kind"]
        u_grp["zone"] = u["zone"]
        link_obj(u_grp, cols["OUTLETS"], root)

        # Booth carcass + service counter + illuminated signage header
        booth_mat = mats["interior_wall"] if is_vacant else mats["timber"]
        glow_mat = mats["vacant_glow"] if is_vacant else mats["store_glow"]
        create_box(f"{obj_name}_Body", (ux, uy + uh / 2.0, uz), (uw, uh, ud), cols["OUTLETS"], booth_mat, u_grp, bevel=0.02)
        # Front illuminated fascia band
        fx_off, fz_off = 0.0, 0.0
        fw, fd = uw * 0.9, 0.14
        if u["facing"] == "east":
            fx_off = uw / 2.0 + 0.05
            fw, fd = 0.14, ud * 0.85
        elif u["facing"] == "west":
            fx_off = -uw / 2.0 - 0.05
            fw, fd = 0.14, ud * 0.85
        else:
            fz_off = ud / 2.0 + 0.05
        create_box(f"{obj_name}_SignBand", (ux + fx_off, uy + uh - 0.34, uz + fz_off), (fw, 0.42, fd), cols["OUTLETS"], glow_mat, u_grp)
        # Sleek counter ledge along the storefront face
        if u["facing"] in ("east", "west"):
            sx_dir = 1.0 if u["facing"] == "east" else -1.0
            create_box(f"{obj_name}_Counter", (ux + sx_dir * (uw / 2.0 + 0.22), uy + 0.52, uz), (0.42, 0.96, ud * 0.88), cols["OUTLETS"], mats["brass"], u_grp, bevel=0.015)
        else:
            create_box(f"{obj_name}_Counter", (ux, uy + 0.52, uz + ud / 2.0 + 0.22), (uw * 0.88, 0.96, 0.42), cols["OUTLETS"], mats["brass"], u_grp, bevel=0.015)

    # Seating clusters (250 seats represented via clean architectural table+bench islands)
    seat_grp = bpy.data.objects.new("Seating_Group", None)
    link_obj(seat_grp, cols["FURNITURE"], root)
    for sc in FLOOR["seating"]:
        sx, sz = sc["x"], sc["z"]
        create_box(f"{sc['id']}_Table", (sx, pav["plinthHeight"] + 0.42, sz), (1.45, 0.08, 0.90), cols["FURNITURE"], mats["timber"], seat_grp, bevel=0.015)
        create_cylinder(f"{sc['id']}_Pedestal", (sx, pav["plinthHeight"] + 0.21, sz), 0.12, 0.18, 0.42, 10, cols["FURNITURE"], mats["brass"], seat_grp)
        for bz in (-0.65, 0.65):
            create_box(f"{sc['id']}_Bench_{'S' if bz > 0 else 'N'}", (sx, pav["plinthHeight"] + 0.24, sz + bz), (1.35, 0.42, 0.34), cols["FURNITURE"], mats["trim"], seat_grp, bevel=0.015)


def setup_lighting_and_cameras(cols: dict[str, bpy.types.Collection], pav: dict) -> None:
    # World sky (warm architectural studio / golden daylight)
    world = bpy.data.worlds.new("Terminal_World")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.34, 0.09, 0.08, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    # Main Golden-Hour Key Sun
    sun_data = bpy.data.lights.new("Sun_GoldenHour", type="SUN")
    sun_data.energy = 3.8
    sun_data.color = (1.0, 0.92, 0.78)
    sun_data.angle = math.radians(2.8)
    sun_obj = bpy.data.objects.new("Sun_GoldenHour", sun_data)
    sun_obj.location = to_bl(18.0, 22.0, 24.0)
    sun_obj.rotation_euler = Euler((math.radians(52), math.radians(15), math.radians(-32)), "XYZ")
    link_obj(sun_obj, cols["LIGHTS"])

    # Soft Architectural Fill Area Light
    fill_data = bpy.data.lights.new("Fill_Sky", type="AREA")
    fill_data.energy = 900.0
    fill_data.size = 24.0
    fill_data.color = (0.92, 0.90, 0.96)
    fill_obj = bpy.data.objects.new("Fill_Sky", fill_data)
    fill_obj.location = to_bl(-18.0, 14.0, 26.0)
    fill_obj.rotation_euler = Euler((math.radians(65), 0.0, math.radians(34)), "XYZ")
    link_obj(fill_obj, cols["LIGHTS"])

    # Warm Lantern Point Lights
    for name, lx in (("Point_Lantern_L", pav["lanternX"][0]), ("Point_Lantern_R", pav["lanternX"][1])):
        pt = bpy.data.lights.new(name, type="POINT")
        pt.energy = 260.0
        pt.color = (1.0, 0.74, 0.38)
        pt.shadow_soft_size = 0.35
        po = bpy.data.objects.new(name, pt)
        po.location = to_bl(lx, (pav["lanternTopY"] + pav["lanternBottomY"]) / 2.0, pav["lanternZ"])
        link_obj(po, cols["LIGHTS"])

    # Warm Interior Food Hall Area Lights
    for idx, iz in enumerate((1.5, -9.0, -18.5, -26.5)):
        il = bpy.data.lights.new(f"Interior_Warm_{idx}", type="AREA")
        il.energy = 420.0
        il.size = 6.0
        il.color = (1.0, 0.82, 0.55)
        io = bpy.data.objects.new(f"Interior_Warm_{idx}", il)
        io.location = to_bl(0.0, 6.4, iz)
        link_obj(io, cols["LIGHTS"])

    # Helper to create aimed cameras
    def add_cam(name: str, pos: tuple[float, float, float], target: tuple[float, float, float], lens: float = 42.0, ortho: bool = False, ortho_scale: float = 31.746) -> bpy.types.Object:
        cd = bpy.data.cameras.new(name)
        if ortho:
            cd.type = "ORTHO"
            cd.ortho_scale = ortho_scale
        else:
            cd.type = "PERSP"
            cd.lens = lens
        cd.clip_start = 0.2
        cd.clip_end = 250.0
        co = bpy.data.objects.new(name, cd)
        co.location = to_bl(*pos)
        direction = to_bl(*target) - co.location
        co.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        link_obj(co, cols["CAMERAS"])
        return co

    c_ortho = add_cam("Cam_Hero_Ortho", (0.0, 5.27, 42.0), (0.0, 5.27, 0.0), ortho=True, ortho_scale=31.746)
    add_cam("Cam_Front_Perspective", (0.0, 4.6, 30.0), (0.0, 5.0, 2.0), lens=44.0)
    add_cam("Cam_ThreeQuarter", (21.5, 9.8, 28.5), (0.0, 4.8, -1.2), lens=38.0)
    add_cam("Cam_Facade_Closeup", (-4.2, 4.8, 17.5), (-1.5, 5.4, 6.8), lens=44.0)
    add_cam("Cam_Side_Orbit", (26.0, 7.5, -2.0), (0.0, 4.2, -5.0), lens=38.0)
    add_cam("Cam_Entrance_Walkthrough", (0.0, 2.4, 12.2), (0.0, 2.5, 2.5), lens=36.0)
    add_cam("Cam_Interior_Reveal", (0.0, 3.0, 4.5), (0.0, 2.6, -15.5), lens=26.0)
    add_cam("Cam_TopDown", (0.0, 44.0, -11.5), (0.0, 1.0, -11.5), lens=42.0)
    add_cam("Cam_Isometric_Cutaway", (28.0, 26.0, 21.5), (0.0, 3.0, -12.0), lens=38.0)
    bpy.context.scene.camera = c_ortho


def build_scene() -> None:
    clear_scene()
    pav = ARCH["pavilion"]
    rear = ARCH["rearHall"]

    col_names = [
        "ARCHITECTURE", "FOUNDATION", "MAIN_ROOF", "GABLES", "WINDOWS", "DOORS",
        "TRIM", "LANTERNS", "INTERIOR", "OUTLETS", "FURNITURE", "LANDSCAPING",
        "ENVIRONMENT", "CAMERAS", "LIGHTS", "ANIMATION",
    ]
    cols = {n: get_or_create_collection(n) for n in col_names}
    mats = build_materials()

    root = bpy.data.objects.new("Terminal_Root", None)
    link_obj(root, cols["ARCHITECTURE"])

    # 1. Foundation: Raised Plinth, Fluted Dado Slats, 5 Semicircular Arch Reliefs, Central Steps, West Ramp
    found_grp = bpy.data.objects.new("Foundation", None)
    link_obj(found_grp, cols["FOUNDATION"], root)

    plinth_w = pav["width"] + pav["plinthOverhangX"] * 2.0
    plinth_d = pav["plinthFrontZ"] - pav["zBack"] + 0.3
    plinth_zc = (pav["plinthFrontZ"] + pav["zBack"]) / 2.0
    plinth_solid_h = pav["plinthHeight"] - 0.08
    create_box("Plinth_Main_Deck", (0.0, plinth_solid_h / 2.0, plinth_zc), (plinth_w, plinth_solid_h, plinth_d), cols["FOUNDATION"], mats["stone"], found_grp, bevel=0.025)
    create_box("Plinth_Upper_Lip", (0.0, pav["plinthHeight"] - 0.04, pav["plinthFrontZ"] + 0.05), (plinth_w + 0.16, 0.11, 0.28), cols["FOUNDATION"], mats["trim"], found_grp, bevel=0.015)

    # Vertical fluting bars along front plinth face + 5 semicircular arch medallions
    flute_x = -plinth_w / 2.0 + 0.45
    while flute_x <= plinth_w / 2.0 - 0.45:
        create_box(f"Plinth_Flute_{int((flute_x+15)*10)}", (flute_x, pav["plinthHeight"] * 0.56, pav["plinthFrontZ"] + 0.04), (0.09, pav["plinthHeight"] * 0.68, 0.09), cols["FOUNDATION"], mats["trim"], found_grp)
        flute_x += 0.42
    for i, bx in enumerate(pav["bayCentersX"], 1):
        create_cylinder(f"Plinth_Medallion_0{i}", (bx, 0.34, pav["plinthFrontZ"] + 0.06), 0.46, 0.46, 0.10, 14, cols["FOUNDATION"], mats["brass"], found_grp, axis="Z")

    # Central Entrance Steps (3 wide stepped treads)
    step_count = pav["stairSteps"]
    for s in range(step_count):
        t = s / float(step_count - 1) if step_count > 1 else 0.0
        sw = pav["stairsWidthTop"] + t * (pav["stairsWidthBottom"] - pav["stairsWidthTop"])
        sd = 0.62 + s * 0.52
        sh = pav["plinthHeight"] * (1.0 - (s + 0.4) / float(step_count + 0.4))
        sz = pav["plinthFrontZ"] + sd / 2.0
        create_box(f"Stairs_Step_{s + 1}", (0.0, sh / 2.0, sz), (sw, sh, sd), cols["FOUNDATION"], mats["stone"], found_grp, bevel=0.02)

    # West Barrier-Free Accessibility Ramp
    ramp_verts = [
        (-12.6, 0.0, 3.6), (-11.9, 0.0, 3.6), (-11.9, pav["plinthHeight"], 0.6), (-12.6, pav["plinthHeight"], 0.6),
        (-12.6, 0.0, 0.6), (-11.9, 0.0, 0.6),
    ]
    create_custom_mesh("West_Access_Ramp", ramp_verts, [(0, 1, 2, 3), (0, 3, 5, 4), (1, 4, 5, 2), (2, 5, 3)], cols["FOUNDATION"], mats["stone"], found_grp)

    # 2. Facade Group: Walls, Pilasters, 5 Bay Windows/Doors
    facade_grp = bpy.data.objects.new("Facade_Group", None)
    link_obj(facade_grp, cols["ARCHITECTURE"], root)

    wall_h = pav["mainRoofEavesY"] - pav["plinthHeight"]
    wall_ym = pav["plinthHeight"] + wall_h / 2.0
    # Outer corner piers & upper continuous fascia frieze above bays
    create_box("Wall_Corner_West", (-11.44, wall_ym, pav["zFront"] - 0.15), (1.12, wall_h, 0.44), cols["ARCHITECTURE"], mats["wall"], facade_grp, bevel=0.015)
    create_box("Wall_Corner_East", (11.44, wall_ym, pav["zFront"] - 0.15), (1.12, wall_h, 0.44), cols["ARCHITECTURE"], mats["wall"], facade_grp, bevel=0.015)
    upper_band_h = pav["mainRoofEavesY"] - pav["bayTopY"]
    create_box("Wall_Upper_Entablature", (0.0, pav["bayTopY"] + upper_band_h / 2.0, pav["zFront"] - 0.14), (pav["width"], upper_band_h, 0.44), cols["ARCHITECTURE"], mats["wall"], facade_grp)
    # Side pavilion walls
    create_box("Pavilion_SideWall_West", (-11.8, wall_ym, 0.0), (0.4, wall_h, pav["depth"]), cols["ARCHITECTURE"], mats["wall"], facade_grp)
    create_box("Pavilion_SideWall_East", (11.8, wall_ym, 0.0), (0.4, wall_h, pav["depth"]), cols["ARCHITECTURE"], mats["wall"], facade_grp)

    # Pilasters between bays & at corners
    for idx, px in enumerate((-11.35, -6.54, -2.18, 2.18, 6.54, 11.35), 1):
        pw = 0.40 if abs(px) < 10 else 0.34
        create_box(f"Pilaster_0{idx}", (px, (pav["bayBottomY"] + pav["bayTopY"]) / 2.0, pav["zFront"] + 0.06), (pw, pav["bayTopY"] - pav["bayBottomY"], 0.24), cols["TRIM"], mats["trim"], facade_grp, bevel=0.015)
        create_box(f"Pilaster_Cap_0{idx}", (px, pav["bayTopY"] - 0.14, pav["zFront"] + 0.09), (pw + 0.14, 0.16, 0.30), cols["TRIM"], mats["stone"], facade_grp, bevel=0.015)

    # Continuous projecting horizontal cornice & portico deck supporting all 5 front gables
    create_box("Facade_Main_Cornice", (0.0, pav["gableEaveY"] - 0.02, pav["zFront"] + 0.72), (pav["width"] + 0.9, 0.22, 1.56), cols["TRIM"], mats["trim"], facade_grp, bevel=0.02)

    # 5 Bays + 5 Projecting Gables
    for idx, bx in enumerate(pav["bayCentersX"], 1):
        build_window_or_portal_bay(idx, bx, pav, cols, mats, facade_grp)
        build_gable(idx, bx, pav, cols, mats, facade_grp)

    # 3. Main Roof Group (Hipped roof sitting cleanly behind the 5 projecting gables + wide eave soffit)
    main_roof_grp = bpy.data.objects.new("MainRoof_Group", None)
    link_obj(main_roof_grp, cols["MAIN_ROOF"], root)

    roof_depth = pav["depth"] + 1.30  # Front eave at Z=+7.15, leaving gables proud at Z=+7.88!
    build_hipped_roof_prism(
        "MainRoof_Hipped",
        pav["mainRoofEavesWidth"],
        roof_depth,
        pav["mainRoofEavesY"],
        pav["mainRoofRidgeWidth"],
        pav["mainRoofRidgeDepth"],
        pav["mainRoofRidgeY"],
        0.0,
        0.28,
        cols["MAIN_ROOF"],
        mats["roof"],
        main_roof_grp,
    )
    # Projecting double horizontal eave soffit & brass ridge cap
    create_box("MainRoof_Soffit_Upper", (0.0, pav["mainRoofEavesY"] - 0.16, 0.0), (pav["mainRoofSoffitWidth"], 0.14, roof_depth + 0.28), cols["MAIN_ROOF"], mats["trim"], main_roof_grp, bevel=0.015)
    create_box("MainRoof_Soffit_Lower", (0.0, pav["mainRoofEavesY"] - 0.40, 0.0), (pav["mainRoofSoffitWidth"] - 0.45, 0.12, roof_depth + 0.04), cols["MAIN_ROOF"], mats["timber"], main_roof_grp, bevel=0.01)
    create_box("MainRoof_Ridge_Cap", (0.0, pav["mainRoofRidgeY"] + 0.12, 0.0), (pav["mainRoofRidgeWidth"] + 0.18, 0.18, 0.34), cols["MAIN_ROOF"], mats["brass"], main_roof_grp, bevel=0.02)

    # Selective geometric front-slope barrel rib rows for sculptural sunlight catch
    for row in range(1, 13, 2):
        t = row / 13.0
        ry = pav["mainRoofRidgeY"] + t * (pav["mainRoofEavesY"] - pav["mainRoofRidgeY"])
        rz = (pav["mainRoofRidgeDepth"] / 2.0) + t * (roof_depth / 2.0 - pav["mainRoofRidgeDepth"] / 2.0)
        rw = pav["mainRoofRidgeWidth"] + t * (pav["mainRoofEavesWidth"] - pav["mainRoofRidgeWidth"])
        create_box(f"Roof_Rib_Row_{row}", (0.0, ry + 0.04, rz), (rw - 0.2, 0.05, 0.06), cols["MAIN_ROOF"], mats["trim"], main_roof_grp)

    # 4. Side Heritage Lanterns
    build_side_lantern("Lantern_Left", pav["lanternX"][0], pav, cols, mats, root)
    build_side_lantern("Lantern_Right", pav["lanternX"][1], pav, cols, mats, root)

    # 5. Interior Hall, 40 Outlets, 5 Vacant Units, 250 Seats & Rear Roof
    build_interior_and_outlets(pav, rear, cols, mats, root)

    # 6. Landscaping & Boulevard Road
    land_grp = bpy.data.objects.new("Landscape_Group", None)
    link_obj(land_grp, cols["LANDSCAPING"], root)

    for sc in pav["shrubClusters"]:
        for si, (dx, dz, rad) in enumerate(((-0.55, 0.12, 0.46), (0.0, -0.05, 0.58), (0.55, 0.10, 0.44))):
            mesh = bpy.data.meshes.new(f"{sc['id']}_{si}_Mesh")
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rad)
            bm.to_mesh(mesh)
            bm.free()
            so = bpy.data.objects.new(f"{sc['id']}_{si}", mesh)
            so.location = to_bl(sc["x"] + dx, rad * 0.72, sc["z"] + dz)
            so.data.materials.append(mats["foliage"])
            link_obj(so, cols["LANDSCAPING"], land_grp)

    # Ground plaza + foreground street + dashed lane markings
    create_box("Site_Plaza_Ground", (0.0, -0.10, -10.0), (54.0, 0.20, 62.0), cols["ENVIRONMENT"], mats["stone"], land_grp, uv_scale=0.12)
    create_box("Boulevard_Road", (0.0, -0.02, 11.4), (54.0, 0.06, 4.6), cols["ENVIRONMENT"], mats["asphalt"], land_grp, uv_scale=0.18)
    for lx in range(-18, 22, 4):
        create_box(f"Road_Dash_{lx+20}", (float(lx), 0.02, 11.4), (2.2, 0.02, 0.14), cols["ENVIRONMENT"], mats["road_line"], land_grp)

    # 7. Lighting & Cameras
    setup_lighting_and_cameras(cols, pav)


def configure_render_engine(engine: str = "BLENDER_EEVEE", samples: int = 32, res_x: int = 1280, res_y: int = 720) -> None:
    scene = bpy.context.scene
    scene.render.engine = engine
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
    if engine == "CYCLES":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "CUDA"
        prefs.get_devices()
        cuda_ok = False
        for d in prefs.devices:
            if d.type == "CUDA":
                d.use = True
                cuda_ok = True
            else:
                d.use = False
        scene.cycles.device = "GPU" if cuda_ok else "CPU"
        scene.cycles.samples = samples
        scene.cycles.max_bounces = 4
        scene.cycles.diffuse_bounces = 2
        scene.cycles.glossy_bounces = 2
        scene.cycles.transmission_bounces = 3
        scene.cycles.use_denoising = True
    else:
        scene.eevee.taa_render_samples = samples


def render_verification_views() -> None:
    # Fast Cycles CUDA verification renders (36 samples @ 1280x720)
    configure_render_engine("CYCLES", samples=36, res_x=1280, res_y=720)
    scene = bpy.context.scene

    views = [
        ("Cam_Hero_Ortho", PREVIEW_DIR / "front-elevation.png", False),
        ("Cam_ThreeQuarter", PREVIEW_DIR / "three-quarter-view.png", False),
        ("Cam_Facade_Closeup", PREVIEW_DIR / "facade-closeup.png", False),
        ("Cam_Isometric_Cutaway", PREVIEW_DIR / "roof-cutaway.png", True),
        ("Cam_Interior_Reveal", PREVIEW_DIR / "interior-view.png", False),
    ]
    main_roof = bpy.data.objects["MainRoof_Group"]
    orig_z = main_roof.location.z

    for cam_name, out_path, cutaway in views:
        scene.camera = bpy.data.objects[cam_name]
        if cutaway:
            main_roof.location.z = orig_z + 11.5
        else:
            main_roof.location.z = orig_z
        if cam_name == "Cam_Interior_Reveal":
            scene.frame_set(165)  # Open doors for interior reveal!
        else:
            scene.frame_set(1)
        scene.render.filepath = str(out_path)
        bpy.ops.render.render(write_still=True)

    main_roof.location.z = orig_z
    scene.frame_set(1)


def export_glbs() -> None:
    scene = bpy.context.scene
    # Apply modifiers cleanly on mesh objects before GLB export
    bpy.ops.object.select_all(action="DESELECT")

    def export_subset(filepath: Path, exclude_collections: set[str], apply_anim: bool = True) -> None:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in scene.objects:
            in_excluded = any(c.name in exclude_collections for c in obj.users_collection)
            if not in_excluded and obj.type in {"MESH", "EMPTY"}:
                obj.select_set(True)
        bpy.ops.export_scene.gltf(
            filepath=str(filepath),
            export_format="GLB",
            use_selection=True,
            export_yup=True,
            export_apply=True,
            export_animations=apply_anim,
            export_extras=True,
            export_image_format="AUTO",
        )

    # 1. Full Explorer GLB (all architecture + interior + 40 outlets + 5 vacant + landscape)
    export_subset(MODEL_DIR / "terminal-explorer.glb", {"CAMERAS", "LIGHTS", "ANIMATION"})
    # 2. Exterior Pavilion GLB (lightweight hero exterior: exclude interior, outlets, furniture)
    export_subset(MODEL_DIR / "terminal-exterior.glb", {"CAMERAS", "LIGHTS", "ANIMATION", "INTERIOR", "OUTLETS", "FURNITURE"})
    # 3. Interior Hall GLB (interior hall, furniture, 40 outlets, 5 vacant units)
    export_subset(MODEL_DIR / "terminal-interior.glb", {"CAMERAS", "LIGHTS", "ANIMATION", "MAIN_ROOF", "GABLES", "LANDSCAPING", "ENVIRONMENT"})


if __name__ == "__main__":
    build_scene()
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT))
    export_glbs()
    render_verification_views()
    print("Blender build, GLB exports, and verification renders completed successfully.")
