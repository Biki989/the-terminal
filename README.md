# THE TERMINAL — From Lines to Life

> **RETAIL · FOOD · FUN** — An architectural 3D web destination inspired by the five-gable heritage aesthetic and journeys of Guwahati Railway Station.

## Architecture & Pipeline Overview

This project builds a single unified 3D architectural model (`assets-source/blender/terminal-master.blend`) from `src/data/architecture.json` and `src/data/floorplan.json`, powering:

1. **Animated Vector Elevation** (`public/brand/terminal-elevation.svg` & `BlueprintOverlay.tsx`) aligned pixel-for-pixel with the front orthographic WebGL camera.
2. **Real-Time Interactive Three.js / React Three Fiber Scenes** (`terminal-exterior.optimized.glb` and `terminal-explorer.optimized.glb`) featuring animated entrance doors, day-to-evening carriage lanterns, roof cutaway exploded view, raycasted outlet selection, and Dijkstra walkable routing.
3. **Offline Cinematic Sequences** rendered in Blender 5.3.0 and optimized via FFmpeg (`public/media/cinematic/arrival.mp4`, `enter.mp4`, `evening.mp4`).
4. **Full Multi-Page Next.js 16 App Router Destination** with 40 illustrative restaurant profiles (`/outlets/[slug]`), split-flap discovery board, cultural events, amenities, visitor guide, architectural story, and 3-stage commercial leasing workflow (`/leasing`).

---

## Quick Start

### 1. Install Dependencies

```bash
cd terminal-web
npm install
npx playwright install chromium
```

### 2. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`.

### 3. Regenerate the 3D Building in Blender

Requires Blender 4.2+ / 5.3+ (`blender.exe`):

```bash
python scripts/generate_pbr_textures.py
python scripts/generate_floorplan.py
python scripts/generate_brand_svgs.py
blender --background --factory-startup --python-exit-code 1 --python scripts/build_terminal.py
```

Outputs `assets-source/blender/terminal-master.blend`, `public/models/terminal-*.glb`, and verification renders in `artifacts/previews/`.

### 4. Render Cinematic Sequences & Encode Video

```bash
blender --background assets-source/blender/terminal-master.blend --python-exit-code 1 --python scripts/render_terminal.py
ffmpeg -y -framerate 24 -start_number 1 -i artifacts/renders/arrival/%04d.png -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p -movflags +faststart -an public/media/cinematic/arrival.mp4
```

### 5. Optimize & Validate GLB Hierarchy

```bash
npx gltf-transform optimize public/models/terminal-exterior.glb public/models/terminal-exterior.optimized.glb --texture-compress webp --flatten false --join false --simplify false --compress false
npx gltf-transform optimize public/models/terminal-explorer.glb public/models/terminal-explorer.optimized.glb --texture-compress webp --flatten false --join false --simplify false --compress false
node scripts/validate_assets.mjs
```

### 6. Modify Architecture, Restaurants, or Commercial Units

- **Building dimensions & cameras**: Edit `src/data/architecture.json`, then rerun `scripts/generate_brand_svgs.py` and `scripts/build_terminal.py`.
- **Floorplan booths & corridors**: Edit `scripts/generate_floorplan.py` and regenerate `src/data/floorplan.json`.
- **Outlets (40 illustrative brands)**: Edit `src/data/outlets.ts`.
- **Vacant commercial units (5 units)**: Edit `src/data/commercial-units.ts`.

### 7. Configure Supabase (Optional Production Persistence)

Copy `.env.example` to `.env.local` and supply your Supabase project keys:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Apply `supabase/migrations/001_terminal_schema.sql` and `supabase/seed.sql` inside your Supabase SQL Editor. Without Supabase env credentials, public showcase data runs locally and `/api/leasing` / `/api/contact` execute server-validated demonstration mode transparently.

### 8. Validate, Build & Test

```bash
npx tsc --noEmit
npm run lint
npm run build
npx playwright test
```

### 9. Deployment

Deploy seamlessly to Vercel (`npx vercel --prod` or Git integration targeting `terminal-web/` as root directory) with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` set in Vercel environment settings.
