"""Generate clean, precision-aligned brand SVGs from architecture.json."""

from __future__ import annotations

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ARCH = json.loads((ROOT / "src" / "data" / "architecture.json").read_text(encoding="utf-8"))
OUT_BRAND = ROOT / "public" / "brand"
OUT_PATTERNS = ROOT / "public" / "patterns"
OUT_BRAND.mkdir(parents=True, exist_ok=True)
OUT_PATTERNS.mkdir(parents=True, exist_ok=True)

# World-to-SVG metric transform matching hero camera framing:
# viewBox = 0 0 1000 560  (31.5 SVG units per metre -> 31.746 m x 17.778 m view)
SCALE = 31.5
CX = 500.0
GROUND_Y = 446.0  # world Y = 0.0 m -> svgY = 446.0 (viewport vertical center svgY=280 -> world Y = 5.27 m)


def sx(wx: float) -> float:
    return round(CX + wx * SCALE, 2)


def sy(wy: float) -> float:
    return round(GROUND_Y - wy * SCALE, 2)


def build_elevation_svg() -> str:
    pav = ARCH["pavilion"]
    bay_centers = pav["bayCentersX"]
    bay_w = pav["bayFrameWidth"]
    open_w = pav["bayOpeningWidth"]
    plinth_h = pav["plinthHeight"]
    bay_bot = pav["bayBottomY"]
    bay_top = pav["bayTopY"]
    gable_peak = pav["gablePeakY"]
    finial_top = pav["gableFinialTopY"]
    eaves_y = pav["mainRoofEavesY"]
    eaves_w = pav["mainRoofEavesWidth"]
    soffit_w = pav["mainRoofSoffitWidth"]
    ridge_y = pav["mainRoofRidgeY"]
    ridge_w = pav["mainRoofRidgeWidth"]

    # Helper for Heritage Gamosa pixel-stepped motif (spanning full width y_base)
    def gamosa_band(y_top: float, flip: bool = False) -> list[str]:
        els: list[str] = []
        edge_y = y_top if not flip else y_top + 18
        els.append(
            f'<line x1="0" y1="{edge_y:.1f}" x2="1000" y2="{edge_y:.1f}" '
            f'stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.55"/>'
        )
        step_x = 50.0
        for i in range(20):
            cx = i * step_x + 25.0
            dy = -1 if flip else 1
            base_y = y_top + (9 if not flip else 9)
            pts = [
                (cx - 10, base_y - 4 * dy, 5, 4),
                (cx + 5, base_y - 4 * dy, 5, 4),
                (cx - 5, base_y, 10, 4),
                (cx - 14, base_y + 4 * dy, 7, 4),
                (cx + 7, base_y + 4 * dy, 7, 4),
                (cx - 3.5, base_y + 8 * dy, 7, 4),
            ]
            for rx, ry, rw, rh in pts:
                els.append(
                    f'<rect x="{rx:.1f}" y="{min(ry, ry + 3 * dy):.1f}" '
                    f'width="{rw:.1f}" height="{abs(rh):.1f}" fill="currentColor" opacity="0.5"/>'
                )
        return els

    # Railway track border
    def railway_band(y_center: float) -> list[str]:
        els = [
            f'<line x1="0" y1="{y_center - 4.5:.1f}" x2="1000" y2="{y_center - 4.5:.1f}" stroke="currentColor" stroke-width="1.5" opacity="0.65"/>',
            f'<line x1="0" y1="{y_center + 4.5:.1f}" x2="1000" y2="{y_center + 4.5:.1f}" stroke="currentColor" stroke-width="1.5" opacity="0.65"/>',
        ]
        for tx in range(10, 1000, 18):
            els.append(
                f'<line x1="{tx}" y1="{y_center - 8.5:.1f}" x2="{tx}" y2="{y_center + 8.5:.1f}" '
                f'stroke="currentColor" stroke-width="2.0" opacity="0.6"/>'
            )
        return els

    heritage_els = gamosa_band(6.0, False) + gamosa_band(536.0, True)
    railway_els = railway_band(42.0) + railway_band(514.0)

    # Main roof outline + soffit eaves
    rx_l, rx_r = sx(-ridge_w / 2), sx(ridge_w / 2)
    ex_l, ex_r = sx(-eaves_w / 2), sx(eaves_w / 2)
    sfx_l, sfx_r = sx(-soffit_w / 2), sx(soffit_w / 2)
    ry_t = sy(ridge_y)
    ey_b = sy(eaves_y)
    sf_y1 = sy(eaves_y - 0.16)
    sf_y2 = sy(eaves_y - 0.42)

    main_roof_els = [
        f'<polygon points="{rx_l},{ry_t} {rx_r},{ry_t} {ex_r},{ey_b} {ex_l},{ey_b}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
        f'<line x1="{sfx_l}" y1="{sf_y1}" x2="{sfx_r}" y2="{sf_y1}" stroke="currentColor" stroke-width="1.6"/>',
        f'<line x1="{sfx_l + 8}" y1="{sf_y2}" x2="{sfx_r - 8}" y2="{sf_y2}" stroke="currentColor" stroke-width="1.2"/>',
        # Wall outline under eaves
        f'<rect x="{sx(-12.0)}" y="{sf_y2}" width="{24.0 * SCALE:.2f}" height="{sy(plinth_h) - sf_y2:.2f}" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    ]

    # Roof tile courses (14 staggered rows, clipped cleanly to hipped trapezoid above gables)
    roof_tile_els: list[str] = []
    courses = 13
    for r in range(1, courses):
        t = r / courses
        y_curr = ry_t + t * (ey_b - ry_t)
        y_prev = ry_t + ((r - 1) / courses) * (ey_b - ry_t)
        xl = rx_l + t * (ex_l - rx_l)
        xr = rx_r + t * (ex_r - rx_r)
        roof_tile_els.append(
            f'<line x1="{xl:.1f}" y1="{y_curr:.1f}" x2="{xr:.1f}" y2="{y_curr:.1f}" stroke="currentColor" stroke-width="0.9" opacity="0.72"/>'
        )
        # Vertical staggered tile joints
        tile_w = 18.0
        offset = (tile_w / 2.0) if (r % 2 == 1) else 0.0
        x_tick = xl + offset + 10.0
        while x_tick < xr - 8.0:
            roof_tile_els.append(
                f'<line x1="{x_tick:.1f}" y1="{y_prev:.1f}" x2="{x_tick:.1f}" y2="{y_curr:.1f}" stroke="currentColor" stroke-width="0.75" opacity="0.6"/>'
            )
            x_tick += tile_w

    # 5 Front Gables + circular finials
    gable_els: list[str] = []
    gy_base = sy(bay_top)
    gy_peak = sy(gable_peak)
    gy_fin = sy(finial_top)
    gable_els.append(
        f'<line x1="{sx(-11.4)}" y1="{gy_base}" x2="{sx(11.4)}" y2="{gy_base}" stroke="currentColor" stroke-width="1.7"/>'
    )
    for bx in bay_centers:
        gl = sx(bx - bay_w / 2 - 0.16)
        gr = sx(bx + bay_w / 2 + 0.16)
        gc = sx(bx)
        # Outer gable pediment (with fill mask matching background token so it cleanly overlaps roof lines)
        gable_els.append(
            f'<polygon points="{gl},{gy_base} {gc},{gy_peak} {gr},{gy_base}" fill="var(--svg-mask-fill, #761E1A)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
        )
        # Inner moulded triangle trim
        inset = 10.0
        gable_els.append(
            f'<polygon points="{gl + inset:.1f},{gy_base - 3.5:.1f} {gc},{gy_peak + 11.0:.1f} {gr - inset:.1f},{gy_base - 3.5:.1f}" fill="none" stroke="currentColor" stroke-width="1.05"/>'
        )
        # Finial stem & decorative ring
        gable_els.append(
            f'<line x1="{gc}" y1="{gy_peak}" x2="{gc}" y2="{gy_fin + 4:.1f}" stroke="currentColor" stroke-width="1.3"/>'
        )
        gable_els.append(
            f'<circle cx="{gc}" cy="{gy_fin}" r="3.4" fill="var(--svg-mask-fill, #761E1A)" stroke="currentColor" stroke-width="1.2"/>'
        )

    # Columns & structural pilasters between the 5 bays
    col_els: list[str] = []
    pilaster_edges = [-11.55, -6.54, -2.18, 2.18, 6.54, 11.55]
    wy_top = gy_base + 5.0
    wy_bot = sy(bay_bot)
    for px in pilaster_edges:
        x_center = sx(px)
        w_half = 5.5 if abs(px) < 10 else 4.0
        col_els.append(
            f'<rect x="{x_center - w_half:.1f}" y="{wy_top:.1f}" width="{w_half * 2:.1f}" height="{wy_bot - wy_top:.1f}" fill="none" stroke="currentColor" stroke-width="1.25"/>'
        )
        # Capital & base bands
        col_els.append(
            f'<line x1="{x_center - w_half - 2:.1f}" y1="{wy_top + 6:.1f}" x2="{x_center + w_half + 2:.1f}" y2="{wy_top + 6:.1f}" stroke="currentColor" stroke-width="1.1"/>'
        )

    # Windows (5 tall bays with 2x4 mullion grids & paired teardrop pendant motifs)
    win_els: list[str] = []
    win_h = wy_bot - (wy_top + 8)
    for idx, bx in enumerate(bay_centers):
        ox_l = sx(bx - bay_w / 2)
        ox_r = sx(bx + bay_w / 2)
        ix_l = sx(bx - open_w / 2)
        ix_r = sx(bx + open_w / 2)
        cx_b = sx(bx)
        wt = wy_top + 6
        wb = wy_bot - 4
        # Outer & inner frames
        win_els.append(
            f'<rect x="{ox_l:.1f}" y="{wt - 4:.1f}" width="{ox_r - ox_l:.1f}" height="{wb - wt + 8:.1f}" fill="none" stroke="currentColor" stroke-width="1.4"/>'
        )
        win_els.append(
            f'<rect x="{ix_l:.1f}" y="{wt:.1f}" width="{ix_r - ix_l:.1f}" height="{wb - wt:.1f}" fill="none" stroke="currentColor" stroke-width="1.2"/>'
        )
        # Central vertical mullion
        win_els.append(
            f'<line x1="{cx_b}" y1="{wt:.1f}" x2="{cx_b}" y2="{wb:.1f}" stroke="currentColor" stroke-width="1.15"/>'
        )
        # Three horizontal transoms (creating 2x4 panes)
        pane_h = (wb - wt) / 4.0
        for r in range(1, 4):
            ty = wt + r * pane_h
            win_els.append(
                f'<line x1="{ix_l:.1f}" y1="{ty:.1f}" x2="{ix_r:.1f}" y2="{ty:.1f}" stroke="currentColor" stroke-width="1.0"/>'
            )
        # Two teardrop pendant medallions centered in row 3 panes
        mid_l = (ix_l + cx_b) / 2.0
        mid_r = (cx_b + ix_r) / 2.0
        drop_y = wt + 2.48 * pane_h
        for mx in (mid_l, mid_r):
            d = (
                f"M {mx:.1f} {drop_y - 10:.1f} "
                f"C {mx + 8:.1f} {drop_y - 2:.1f}, {mx + 7:.1f} {drop_y + 10:.1f}, {mx:.1f} {drop_y + 11:.1f} "
                f"C {mx - 7:.1f} {drop_y + 10:.1f}, {mx - 8:.1f} {drop_y - 2:.1f}, {mx:.1f} {drop_y - 10:.1f} Z"
            )
            win_els.append(
                f'<path d="{d}" fill="none" stroke="currentColor" stroke-width="1.05" opacity="0.9"/>'
            )

    # Plinth (raised deck, fluted dado slats, 5 subtle arch reliefs)
    plinth_els: list[str] = []
    px_l, px_r = sx(-12.75), sx(12.75)
    py_t = sy(plinth_h)
    py_m = sy(plinth_h * 0.35)
    py_b = sy(0.0)
    plinth_els.append(
        f'<rect x="{px_l:.1f}" y="{py_t:.1f}" width="{px_r - px_l:.1f}" height="{py_m - py_t:.1f}" fill="none" stroke="currentColor" stroke-width="1.4"/>'
    )
    plinth_els.append(
        f'<rect x="{px_l - 8:.1f}" y="{py_m:.1f}" width="{(px_r - px_l) + 16:.1f}" height="{py_b - py_m:.1f}" fill="none" stroke="currentColor" stroke-width="1.4"/>'
    )
    # Vertical fluting bars along plinth
    fx = px_l + 10.0
    while fx < px_r - 8.0:
        plinth_els.append(
            f'<line x1="{fx:.1f}" y1="{py_t:.1f}" x2="{fx:.1f}" y2="{py_m:.1f}" stroke="currentColor" stroke-width="0.75" opacity="0.58"/>'
        )
        fx += 11.0
    # 5 semicircular arch medallions under the 5 bays
    for bx in bay_centers:
        acx = sx(bx)
        plinth_els.append(
            f'<path d="M {acx - 14:.1f} {py_m:.1f} A 14 11 0 0 1 {acx + 14:.1f} {py_m:.1f}" fill="none" stroke="currentColor" stroke-width="1.1"/>'
        )

    # Central Stairs (3 stepped treads centered on Bay 3)
    stairs_els: list[str] = []
    step_widths = [4.9, 5.55, 6.2]
    step_h = 8.0
    for idx, sw in enumerate(step_widths):
        sx_l = sx(-sw / 2.0)
        sy_top = py_b + idx * step_h
        stairs_els.append(
            f'<rect x="{sx_l:.1f}" y="{sy_top:.1f}" width="{sw * SCALE:.1f}" height="{step_h:.1f}" fill="var(--svg-mask-fill, #761E1A)" stroke="currentColor" stroke-width="1.25"/>'
        )

    # Two Side-Mounted Heritage Lanterns
    lantern_els: list[str] = []
    for side in (-1, 1):
        lx = sx(side * pav["lanternX"][1])
        bracket_x = sx(side * 12.0)
        ly_top = sf_y2
        ly_hang = sy(pav["lanternTopY"] - 0.35)
        ly_bot = sy(pav["lanternBottomY"])
        lantern_els.append(
            f'<line x1="{bracket_x}" y1="{ly_top + 6:.1f}" x2="{lx}" y2="{ly_top + 6:.1f}" stroke="currentColor" stroke-width="1.3"/>'
        )
        lantern_els.append(
            f'<line x1="{lx}" y1="{ly_top}" x2="{lx}" y2="{ly_hang}" stroke="currentColor" stroke-width="1.2"/>'
        )
        # Cap & tapered lantern cage
        lantern_els.append(
            f'<polygon points="{lx - 7:.1f},{ly_hang} {lx + 7:.1f},{ly_hang} {lx + 4.5:.1f},{ly_bot} {lx - 4.5:.1f},{ly_bot}" fill="none" stroke="currentColor" stroke-width="1.3"/>'
        )
        lantern_els.append(
            f'<line x1="{lx - 9:.1f}" y1="{ly_hang}" x2="{lx + 9:.1f}" y2="{ly_hang}" stroke="currentColor" stroke-width="1.4"/>'
        )

    # Landscaping & Foreground Road
    land_els: list[str] = []
    for side in (-1, 1):
        scx = sx(side * 12.9)
        for dx, r in ((-11, 8.5), (0, 10.5), (11, 8.0)):
            land_els.append(
                f'<circle cx="{scx + dx:.1f}" cy="{py_b - r + 2:.1f}" r="{r:.1f}" fill="var(--svg-mask-fill, #761E1A)" stroke="currentColor" stroke-width="1.1"/>'
            )
    road_y1 = py_b + 26.0
    road_y2 = py_b + 41.0
    land_els.append(
        f'<line x1="0" y1="{road_y1:.1f}" x2="1000" y2="{road_y1:.1f}" stroke="currentColor" stroke-width="1.3" opacity="0.75"/>'
    )
    land_els.append(
        f'<line x1="18" y1="{road_y2:.1f}" x2="982" y2="{road_y2:.1f}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="48 28" opacity="0.65"/>'
    )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" fill="none" role="img" aria-label="Architectural line elevation of THE TERMINAL five-gable heritage pavilion">
  <g id="heritage-pattern">
    {"\n    ".join(heritage_els)}
  </g>
  <g id="railway-pattern">
    {"\n    ".join(railway_els)}
  </g>
  <g id="main-roof">
    {"\n    ".join(main_roof_els)}
  </g>
  <g id="roof-tiles">
    {"\n    ".join(roof_tile_els)}
  </g>
  <g id="plinth">
    {"\n    ".join(plinth_els)}
  </g>
  <g id="stairs">
    {"\n    ".join(stairs_els)}
  </g>
  <g id="columns">
    {"\n    ".join(col_els)}
  </g>
  <g id="windows">
    {"\n    ".join(win_els)}
  </g>
  <g id="front-gables">
    {"\n    ".join(gable_els)}
  </g>
  <g id="lanterns">
    {"\n    ".join(lantern_els)}
  </g>
  <g id="landscape">
    {"\n    ".join(land_els)}
  </g>
</svg>
'''
    return svg


def build_logo_svg() -> str:
    # Circular double-T / portal emblem inspired by brand-logo-pnr.jpg
    return '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" role="img" aria-label="THE TERMINAL Emblem">
  <circle cx="60" cy="60" r="52" stroke="currentColor" stroke-width="6.5"/>
  <!-- Top horizontal monumental capital bar -->
  <path d="M 24 32 H 96 L 88 43 H 66 V 104 H 54 V 43 H 32 Z" fill="currentColor"/>
  <!-- Left flanking pillar / inward rail -->
  <path d="M 28 49 H 48 V 59 H 39 V 96 H 28 Z" fill="currentColor"/>
  <!-- Right flanking pillar / inward rail -->
  <path d="M 72 49 H 92 V 96 H 81 V 59 H 72 Z" fill="currentColor"/>
</svg>
'''


def build_patterns() -> tuple[str, str]:
    heritage = '''<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40" fill="none">
  <line x1="0" y1="4" x2="120" y2="4" stroke="#C45C43" stroke-width="2" stroke-dasharray="6 6"/>
  <rect x="24" y="10" width="12" height="6" fill="#C45C43"/>
  <rect x="14" y="16" width="10" height="6" fill="#C45C43"/>
  <rect x="36" y="16" width="10" height="6" fill="#C45C43"/>
  <rect x="26" y="22" width="8" height="6" fill="#C45C43"/>
  <rect x="84" y="10" width="12" height="6" fill="#C45C43"/>
  <rect x="74" y="16" width="10" height="6" fill="#C45C43"/>
  <rect x="96" y="16" width="10" height="6" fill="#C45C43"/>
  <rect x="86" y="22" width="8" height="6" fill="#C45C43"/>
  <line x1="0" y1="36" x2="120" y2="36" stroke="#C45C43" stroke-width="2" stroke-dasharray="6 6"/>
</svg>
'''
    railway = '''<svg xmlns="http://www.w3.org/2000/svg" width="72" height="24" viewBox="0 0 72 24" fill="none">
  <line x1="0" y1="7" x2="72" y2="7" stroke="#E6AB3C" stroke-width="1.6"/>
  <line x1="0" y1="17" x2="72" y2="17" stroke="#E6AB3C" stroke-width="1.6"/>
  <line x1="9" y1="2" x2="9" y2="22" stroke="#E6AB3C" stroke-width="2.2"/>
  <line x1="27" y1="2" x2="27" y2="22" stroke="#E6AB3C" stroke-width="2.2"/>
  <line x1="45" y1="2" x2="45" y2="22" stroke="#E6AB3C" stroke-width="2.2"/>
  <line x1="63" y1="2" x2="63" y2="22" stroke="#E6AB3C" stroke-width="2.2"/>
</svg>
'''
    return heritage, railway


if __name__ == "__main__":
    (OUT_BRAND / "terminal-elevation.svg").write_text(build_elevation_svg(), encoding="utf-8")
    (OUT_BRAND / "terminal-logo.svg").write_text(build_logo_svg(), encoding="utf-8")
    h_svg, r_svg = build_patterns()
    (OUT_PATTERNS / "heritage-border.svg").write_text(h_svg, encoding="utf-8")
    (OUT_PATTERNS / "railway-track.svg").write_text(r_svg, encoding="utf-8")
    print("Generated brand SVGs successfully.")
