# Architectural Analysis — THE TERMINAL ("From Lines to Life")

## 1. Source Reference Breakdown

This document captures measurements and structural observations extracted directly from the supplied reference assets (`assets-source/references/heritage-elevation.jpg` at `819×1024 px` and `assets-source/references/brand-logo-pnr.jpg` at `387×516 px`).

### Supplied Architectural Elevation (`heritage-elevation.jpg`)

- **Palette & Ground**: Deep railway burgundy (`#791B1B` / `#761E1A`) ground with warm terracotta-coral architectural linework (`#D55C49` / `#C45C43`).
- **Outer Heritage & Railway Framing (Graphic Brand Motifs — NOT physical building geometry)**:
  - Upper and lower Assamese *gamosa*-inspired geometric stepped diamond bands (`y = 0..75` and `y = 948..1024`).
  - Upper and lower continuous railway-track borders (double parallel rails with vertical sleeper cross-ties at `y = 78..120` and `y = 900..944`).
- **Physical Building Landmarks (Center Elevation)**:
  1. **Main Hipped Roof**:
     - Ridge spans `x = 136..682` (`546 px`), eaves span `x = 40..779` (`739 px`) — an unmistakable hipped/trapezoidal roof silhouette tapering inward at ~37° from eaves to ridge.
     - Vertical span: ridge at `y = 394` down to main roof eaves at `y = 532` (`138 px`), with 14 horizontal staggered terracotta tile courses spaced ~10 px apart.
     - Projecting double-fascia soffit and gutter eaves extending horizontally past the outer wall corners (`x = 19..799`, `y = 538` and `y = 548`).
  2. **Five Front Gables**:
     - Exactly 5 symmetrical front-facing triangular gables spaced evenly at `123 px` center-to-center (`x = 163.5, 286.5, 409.5, 532.5, 655.5`).
     - Gable cornice base rests at `y = 580`; gable apexes rise to `y = 504`, projecting *in front* of the main roof eaves line (`y = 538`), topped with slender vertical finials and circular ring tips at `y ≈ 490`.
     - Layered triangular fascia moulding inside each gable pediment.
  3. **Front Wall, Columns & Five Glazed Bays**:
     - Outer masonry walls span `x = 71..747` (`676 px`).
     - Five tall rectangular bays (`y = 591..710`), each framed by twin vertical pilasters/piers between bays and outer corner pilasters.
     - Each bay houses a tall recessed rectangular glazed frame (`y = 597..705`, `93 px` wide × `108 px` tall) divided by **1 central vertical mullion** and **3 horizontal transoms** (`y = 622, 648, 673`) into a `2×4` glass pane grid.
     - Centered in the middle panes of all 5 bays (`y ≈ 645..674`) are **two teardrop pendant medallions / interior hanging glass lamps**, giving the façade an immediately recognizable rhythm.
     - Center bay (`Bay 3`, `x = 409.5`) acts as the grand axial entrance portal.
  4. **Raised Plinth & Central Entrance Steps**:
     - Projecting plinth deck at `y = 715` (`x = 20..798`) with a fluted vertical plinth dado (`y = 715..740`) featuring 5 shallow semicircular arch medallions aligned beneath the 5 bays, above a solid plinth base band (`y = 740..753`).
     - Central wide staircase aligned to Bay 3: 3 wide horizontal treads stepping outward/downward (`y = 753, 763, 773, 784`) from `144 px` wide at top to `185 px` wide at ground (`y = 788`).
  5. **Wall/Eave-Mounted Heritage Lanterns**:
     - Two symmetrical tapered trapezoidal lanterns suspended on slim rods under the left (`x ≈ 40..89`, `y = 548..639`) and right (`x ≈ 730..779`) main eave overhangs.
  6. **Landscaping & Foreground Road**:
     - Low clustered ornamental shrubs flanking both plinth corners (`y = 700..735`).
     - Continuous sidewalk curb (`y = 788`) and foreground street lane with dashed horizontal road markings (`y = 808`, `y = 831`).

### Supplied Brand & PNR Artwork (`brand-logo-pnr.jpg`)

- **Circular Emblem**: Bold warm-ivory circle containing a monumental central architectural **T** pillar flanked symmetrically by two inward-facing stepped **L/T** capitals, evoking railway tracks converging at a station portal.
- **Wordmark**: Wide geometric sans-serif `"THE"` stacked above `"TERMINAL"`, underscored by horizontal rules flanking `"RETAIL • FOOD • FUN"`.
- **PNR Graphic Motif**: Deep burgundy backdrop, warm mustard-gold lower border rule (`#E6AB3C`), and stamped `"CONFIRMED"` pill badge — used selectively as inspiration for the commercial leasing enquiry ticket (`"Your next journey begins."`) and railway information board, without turning the site into a train-ticket site.

---

## 2. Proportional Mapping & Inferred 3D Architectural Dimensions

Mapping the `676 px` outer masonry facade width to `24.00 m` yields `1 m ≈ 28.167 px` (`1 px ≈ 0.0355 m`).

| Landmark | Reference Span (px) | Ratio to Wall Width | Conceptual 3D Dimension (m) | Notes |
|---|---:|---:|---:|---|
| Pavilion outer wall width | 676 px | 1.000 | 24.00 m | `X ∈ [-12.0, +12.0]` |
| Bay center-to-center pitch | 123 px | 0.182 | 4.36 m | Centers: `-8.72, -4.36, 0, +4.36, +8.72` |
| Bay frame width | 113 px | 0.167 | 4.00 m | Window opening `3.30 m` |
| Plinth height above street | 38 px + steps | — | 1.05 m | Steps descend from `1.05 m` to `0.00 m` |
| Bay opening height (sill → lintel) | 130 px | 0.192 | 4.60 m | `Y ∈ [1.05, 5.65]` |
| Gable base → gable apex | 76 px | 0.112 | 2.65 m | Apex at `Y = 8.30 m`; finial `8.80 m` |
| Main roof eaves height | — | — | 6.95 m | Sits behind projecting gables (`Z = +6.50` vs gable `+7.15`) |
| Main roof eaves width | 739 px | 1.093 | 26.20 m | Soffit fascia spans `27.60 m` |
| Main roof ridge width | 546 px | 0.808 | 19.40 m | Hipped inward `3.40 m` each side |
| Main roof ridge height | 138 px rise | 0.204 | 11.65 m | `~36°` main pitch |
| Pavilion depth (signature front) | Inferred | — | 13.00 m | `Z ∈ [-6.50, +6.50]` |
| Expanded Culinary Hall depth | Inferred | — | 24.00 m | Rear wing `Z ∈ [-30.50, -6.50]` (total `37.0 m` depth) |

### Architectural Integrity Solution: Fitting 40 Outlets + 250 Seats Believably

Rather than crowding 40 tenants into the `24m × 13m` entrance pavilion, the building extends axially behind the recognizable five-gable pavilion into a `23.6m × 24.0m` rear clerestory food hall (`37.0 m` total complex depth, `~880 m²` interior floorplate):
- **Front Pavilion (`Z = +6.5` to `-6.5`)**: Grand axial foyer, concierge desk, artisanal coffee/bakery kiosks, and 10 front-pavilion units overlooking the boulevard.
- **Rear Culinary Atrium (`Z = -6.5` to `-30.5`)**: Double-height steel-and-timber skylight monitor (`ridge Y = 10.2 m`) bathing 250 dining seats across central timber banquettes, flanked by 30 perimeter and island outlets, 5 vacant commercial units (`V01–V05`), accessible restrooms, family lounge, and cultural pop-up deck.
- From the front hero viewpoint, the rear hall stays tucked neatly behind the `24m` wide, `11.65m` tall main hipped roof so the heritage elevation silhouette stays 100% faithful to the illustration.
