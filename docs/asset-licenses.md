# Asset & Media Licenses Manifest — THE TERMINAL

Every 3D model, texture, vector graphic, font, video, and photographic asset in this project is either procedurally synthesized, rendered locally in Blender 5.3.0, derived from supplied brand references, or generated cleanly for the showcase.

| Asset / Folder | Origin / Method | License / Terms | Usage |
|---|---|---|---|
| `assets-source/references/brand-logo-pnr.jpg` | User-supplied brand & PNR promotional artwork | Client-supplied brand reference | Brand color & emblem reference |
| `assets-source/references/heritage-elevation.jpg` | User-supplied heritage architectural illustration | Client-supplied architectural reference | Primary elevation geometry & SVG reference |
| `public/brand/terminal-elevation.svg` | Reconstructed via `scripts/generate_brand_svgs.py` | Original project vector artwork | Hero "From Lines to Life" drawing & About page |
| `public/brand/terminal-logo.svg` | Vectorized from supplied brand emblem | Project brand asset | Navbar, footer, PNR confirmation ticket |
| `public/patterns/*.svg` | Procedurally generated heritage & railway bands | Original project vector motifs | Section borders & dividers |
| `public/textures/*.png` | Synthesized via NumPy & Pillow (`scripts/generate_pbr_textures.py`) | CC0 / Original procedural PBR maps | Blender & Three.js surface albedo, roughness, normal maps |
| `assets-source/blender/terminal-master.blend` | Generated via `scripts/build_terminal.py` (Blender 5.3.0) | Original project 3D source | Master architectural CAD/BIM source |
| `public/models/terminal-*.glb` | Exported & optimized from Blender 5.3.0 via `@gltf-transform/cli` | Original project 3D runtime assets | Real-time Three.js hero & explorer |
| `public/media/cinematic/*.mp4`, `*.webm` | Rendered in Blender 5.3.0 Cycles/Eevee + FFmpeg 9.0.2 | Original project renders | Cinematic arrival, entrance & evening sequences |
| `public/media/posters/*.jpg`, `public/media/architecture/*.png` | Extracted/rendered from Blender 5.3.0 & curated showcase renders | Original project renders | Hero poster fallback, About & Leasing previews |
| `public/media/food/*.png`, `public/media/lifestyle/*.png` | Bespoke AI-generated studio culinary & destination photography | Original generated showcase media | Outlet directory, restaurant detail pages, events |
| Typography (`Space Grotesk`, `Cormorant Garamond`, `JetBrains Mono`) | Google Fonts via `next/font/google` | SIL Open Font License (OFL 1.1) | Display, editorial serif & railway wayfinding monospace |
