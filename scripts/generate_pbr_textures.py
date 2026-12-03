"""Synthesize tileable procedural PBR texture maps (albedo, roughness, normal) via NumPy + Pillow."""

from __future__ import annotations

from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSET_TEX = ROOT / "assets-source" / "textures"
PUBLIC_TEX = ROOT / "public" / "textures"
ASSET_TEX.mkdir(parents=True, exist_ok=True)
PUBLIC_TEX.mkdir(parents=True, exist_ok=True)


def height_to_normal(height: np.ndarray, strength: float = 2.5) -> np.ndarray:
    """Convert seamless 2D float heightfield [0..1] to tangent-space RGB normal map."""
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    nx = -gx * strength
    ny = -gy * strength
    nz = np.ones_like(height)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    rgb = np.stack([(nx / norm) * 0.5 + 0.5, (ny / norm) * 0.5 + 0.5, (nz / norm) * 0.5 + 0.5], axis=-1)
    return np.clip(rgb * 255.0, 0, 255).astype(np.uint8)


def save_map(name: str, albedo: np.ndarray, rough: np.ndarray, height: np.ndarray, strength: float = 2.4) -> None:
    normal = height_to_normal(height, strength)
    for folder in (ASSET_TEX, PUBLIC_TEX):
        Image.fromarray(np.clip(albedo, 0, 255).astype(np.uint8), "RGB").save(folder / f"{name}_albedo.png")
        Image.fromarray(np.clip(rough * 255.0, 0, 255).astype(np.uint8), "L").save(folder / f"{name}_roughness.png")
        Image.fromarray(normal, "RGB").save(folder / f"{name}_normal.png")


def make_noise(size: int, seed: int, octaves: int = 3) -> np.ndarray:
    rng = np.random.default_rng(seed)
    acc = np.zeros((size, size), dtype=np.float32)
    amp = 1.0
    freq = 8
    for _ in range(octaves):
        grid = rng.uniform(0.0, 1.0, (freq, freq)).astype(np.float32)
        im = Image.fromarray((grid * 255).astype(np.uint8)).resize((size, size), Image.Resampling.BILINEAR)
        acc += (np.array(im, dtype=np.float32) / 255.0) * amp
        amp *= 0.5
        freq = min(size, freq * 2)
    acc = (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)
    return acc


def build_all() -> None:
    S = 512

    # 1. Heritage Terracotta Roof Tiles (staggered rows + subtle per-tile variance)
    h_roof = make_noise(S, 101, 4) * 0.18
    albedo_roof = np.zeros((S, S, 3), dtype=np.float32)
    rough_roof = np.full((S, S), 0.76, dtype=np.float32)
    rows = 8
    cols = 8
    row_h = S // rows
    col_w = S // cols
    rng = np.random.default_rng(102)
    yy, xx = np.mgrid[0:S, 0:S]
    row_idx = yy // row_h
    shift = (row_idx % 2) * (col_w // 2)
    col_idx = ((xx + shift) % S) // col_w
    local_y = (yy % row_h) / float(row_h)
    local_x = ((xx + shift) % col_w) / float(col_w)

    tile_var = rng.uniform(-14.0, 14.0, (rows, cols))
    var_map = tile_var[row_idx, col_idx]
    mortar = (local_y < 0.08) | (local_x < 0.06)
    # Curved barrel-tile profile
    profile = np.sin(local_x * np.pi) * 0.45 + (1.0 - local_y) * 0.35
    h_roof = np.where(mortar, 0.05, 0.35 + profile * 0.45 + h_roof)
    albedo_roof[..., 0] = np.where(mortar, 64, 122 + var_map + profile * 16)
    albedo_roof[..., 1] = np.where(mortar, 24, 38 + var_map * 0.4 + profile * 5)
    albedo_roof[..., 2] = np.where(mortar, 20, 32 + var_map * 0.3 + profile * 4)
    rough_roof = np.where(mortar, 0.92, 0.72 + (1.0 - profile) * 0.14)
    save_map("roof_tile", albedo_roof, rough_roof, h_roof, strength=3.6)

    # 2. Terracotta Heritage Plaster / Masonry Wall
    n_wall = make_noise(S, 201, 4)
    n_fine = make_noise(S, 202, 5)
    h_wall = n_wall * 0.55 + n_fine * 0.45
    albedo_wall = np.stack([
        142.0 + (h_wall - 0.5) * 24.0,
        46.0 + (h_wall - 0.5) * 14.0,
        38.0 + (h_wall - 0.5) * 12.0,
    ], axis=-1)
    rough_wall = 0.68 + (1.0 - h_wall) * 0.16
    save_map("terracotta_wall", albedo_wall, rough_wall, h_wall, strength=1.5)

    # 3. Warm Dark Timber
    yy_f = np.linspace(0, 16 * np.pi, S)[:, None]
    xx_f = np.linspace(0, 4 * np.pi, S)[None, :]
    grain = np.sin(xx_f * 7.0 + make_noise(S, 301, 3) * 6.0 + np.sin(yy_f) * 0.4) * 0.5 + 0.5
    h_wood = grain * 0.7 + make_noise(S, 302, 4) * 0.3
    albedo_wood = np.stack([
        58.0 + h_wood * 32.0,
        33.0 + h_wood * 18.0,
        24.0 + h_wood * 12.0,
    ], axis=-1)
    rough_wood = 0.48 + (1.0 - grain) * 0.18
    save_map("dark_timber", albedo_wood, rough_wood, h_wood, strength=1.8)

    # 4. Warm Ivory Heritage Sandstone Plinth
    n_stone = make_noise(S, 401, 4)
    joint_y = (yy % 128) < 4
    joint_x = ((xx + (yy // 128 % 2) * 128) % 256) < 4
    joints = joint_y | joint_x
    h_stone = np.where(joints, 0.1, 0.5 + n_stone * 0.4)
    albedo_stone = np.stack([
        np.where(joints, 178, 222 + (n_stone - 0.5) * 18),
        np.where(joints, 166, 208 + (n_stone - 0.5) * 16),
        np.where(joints, 148, 188 + (n_stone - 0.5) * 16),
    ], axis=-1)
    rough_stone = np.where(joints, 0.92, 0.76 + (1.0 - n_stone) * 0.12)
    save_map("plinth_stone", albedo_stone, rough_stone, h_stone, strength=2.2)

    # 5. Station Terrazzo Interior Floor
    base = make_noise(S, 501, 3)
    h_terr = 0.7 + base * 0.15
    albedo_terr = np.stack([
        228.0 + (base - 0.5) * 12.0,
        214.0 + (base - 0.5) * 10.0,
        195.0 + (base - 0.5) * 10.0,
    ], axis=-1)
    # Specks of terracotta, dark slate, and brass aggregate
    rng_t = np.random.default_rng(502)
    for _ in range(1800):
        px, py = rng_t.integers(0, S, 2)
        rad = rng_t.integers(1, 4)
        col = rng_t.choice([0, 1, 2])
        color = [(150, 62, 50), (65, 55, 52), (205, 160, 75)][col]
        y0, y1 = max(0, py - rad), min(S, py + rad + 1)
        x0, x1 = max(0, px - rad), min(S, px + rad + 1)
        albedo_terr[y0:y1, x0:x1] = color
    rough_terr = np.full((S, S), 0.34, dtype=np.float32)
    save_map("terrazzo_floor", albedo_terr, rough_terr, h_terr, strength=0.6)

    # 6. Promenade Asphalt Road
    n_asp = make_noise(S, 601, 5)
    albedo_asp = np.stack([
        38.0 + n_asp * 18.0,
        31.0 + n_asp * 14.0,
        30.0 + n_asp * 14.0,
    ], axis=-1)
    rough_asp = 0.85 + (1.0 - n_asp) * 0.1
    save_map("asphalt_road", albedo_asp, rough_asp, n_asp, strength=1.4)

    print("Generated all PBR texture sets in assets-source/textures & public/textures.")


if __name__ == "__main__":
    build_all()
