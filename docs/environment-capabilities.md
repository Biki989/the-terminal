# Environment Capabilities Audit — THE TERMINAL

Discovered on Windows 11 workstation (`d:\Codeflare\terminal-web`):

| Capability | Status | Version / Path / Notes |
|---|---|---|
| Terminal & Filesystem | Available | Windows PowerShell, full read/write inside `d:\Codeflare` |
| Node.js & npm | Available | `node v24.19.0`, `npm.cmd 11.17.0` (`npm.ps1` blocked by ExecutionPolicy; use `npm.cmd` / `npx.cmd`) |
| Python | Available | `Python 3.12.5` (`%LOCALAPPDATA%\Programs\Python\Python312\python.exe`) with `PIL` & `numpy` |
| Blender | Installed (Portable Official) | `Blender 5.3.0` (`%USERPROFILE%\tools\blender-5.3.0-windows-x64\blender.exe`) — `winget` MSI skipped (non-admin session); official portable zip installed cleanly |
| GPU & Cycles Rendering | Available | `NVIDIA GeForce RTX 3050 Laptop GPU` (`CUDA` backend enabled; `OPTIX` skipped due to older driver; `BLENDER_EEVEE` also available) |
| FFmpeg & FFprobe | Available | `ffmpeg 9.0.2` & `ffprobe 9.0.2` (WinGet `Gyan.FFmpeg`) |
| Git | Available | `git 2.55.0.windows.3` |
| Browser Automation | Installed | Playwright `@playwright/test 1.65.2` + Chromium v1255 (`chrome-win64` + headless shell) |
| Asset Pipeline | Installed | `@gltf-transform/cli 4.5.1` (`inspect`, `optimize`, `meshopt`) |
| Image Generation | Available | Agent `image-generator` subagent available for bespoke food, lifestyle, and interior photography |
| Video Generation | Not native / Fallback | Blender 5.3.0 Cycles/Eevee sequence rendering + FFmpeg (`libx264` desktop & mobile MP4 + JPG posters) used for architectural cinematics |
| Supabase Remote Credentials | Not configured | Local PostgreSQL migrations + `seed.sql` prepared; public site runs on verified illustrative dataset and enquiry API falls back clearly to demonstration mode when env keys are absent |
| Reference Assets | Verified | `brand-logo-pnr.jpg` (`387×516`) and `heritage-elevation.jpg` (`819×1024`) copied to `assets-source/references/` |
