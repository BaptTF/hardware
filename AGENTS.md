# AGENTS.md

**Public** monorepo for personal hardware, electronics, and DIY home automation projects (custom devices, ESPHome/microcontroller firmware, wiring, PCBs, 3D-printed enclosures, and BOMs).

Read `README.md` and the target project's `README.md` before changing anything.

## Public repository & privacy boundary

This repository and the site deployed at `https://hardware.bapttf.com` are **public** (same public/private split as `BaptTF/vps-infra` + `BaptTF/infra-private`):

- **Everything safe to share lives here**: designs, schematics, KiCad/OpenSCAD files, firmwares, 3D renders, anonymized terrain/solar curves (relative elevation, distance, generic region), BOMs, and build tutorials.
- **Everything private or site-identifying lives in `BaptTF/infra-private`** (`devices/`, `tailscale/README.md`): exact GPS coordinates (`lat`/`lon`), street addresses, exact village or property names, aerial/satellite orthophotos, Wi-Fi SSIDs, private hostnames/subdomains, LAN/Tailscale IPs, MAC addresses, and tailnet ACLs. Link to `BaptTF/infra-private` instead of duplicating them here.
- **Secrets** (Wi-Fi passwords, API/OTA/MQTT keys, Home Assistant tokens) never go in Git — keep them in local gitignored files (`secrets.yaml`, `.env`) or Infisical, and commit `*.example` templates only.

## Repo layout

- `README.md` -- project index, conventions, and repo-level notes
- `projects/<name>/` -- one self-contained directory per hardware project
- `site/` -- SvelteKit 5 + Tailwind v4 public static site (`@sveltejs/adapter-static`, served by `static-web-server`) published at `https://hardware.bapttf.com`
- `Dockerfile` & `.github/workflows/ci-cd.yml` -- builds and pushes `ghcr.io/bapttf/hardware` on push to `main` (Flux Image Automation in `BaptTF/vps-infra` tracks the `latest` digest)

Run `bun install --frozen-lockfile`, `bun run check` and `bun run build` from `site/`. The static build imports firmware and terrain assets from `../projects/`.

Production caches static files for 24 hours, and ZIP, PDF and WebP files for a year. Version their URLs when loading from `site/static/` (`stationFile`, `stationImage`) and test the switch from the poster to WebGL with a previously cached model.

Restart `bun run preview` after rebuilding the site. A running preview can return 404 for the new hashed JavaScript files even when they exist in `build/`.

For MC-A edits, run `python projects/multicapteur-esp32/hardware/export.py site/static/pcb` from the root with KiCad 10 and the standard libraries. This verifies ERC, DRC, schematic parity, connector nets and firmware GPIOs before generating the downloadable fabrication files. Regenerate the 3D model after layout or enclosure changes using the project README.

For NB-A or NB-B edits, run `python projects/niveau-bassin/hardware/export.py` from the root with KiCad 10 and OpenSCAD to refresh the download archives, including firmware. The pond README covers the seven PlatformIO profiles, ESPHome receiver, protocol test and 3D exports.

`scan.glb`, `scan-2k.glb` and `plants.glb` in `site/static/bassin/` come from `projects/niveau-bassin/enclosure/scan.py` and the raw scan and photos in `BaptTF/infra-private`. Never publish either: they show the surroundings. The `*-scan.webp` posters are transparent 1950 × 1300 captures of the site’s 3D view, to redo after any change to the scan or camera.

The 3D pond is generated from `projects/niveau-bassin/assets/bassin.json`. After changing it, `enclosure/render.py` or `enclosure/wiring.py`, export `station.glb` again and run `bun test` from `site/`: it checks the cables against the exported model.

Inside `projects/<name>/`, create only the subdirectories the project actually uses:

- `README.md` -- current state of the device: purpose, status, BOM, wiring/pinout, flashing/build instructions, manual steps, and integration notes
- `firmware/` -- ESPHome configs, PlatformIO/Arduino/Rust/C code
- `hardware/` -- schematics, KiCad projects, Gerber exports, datasheets
- `enclosure/` -- CAD sources (FreeCAD, OpenSCAD, STEP) and printable STLs/3MFs
- `assets/` -- photos, wiring diagrams

## Adding a new project

1. Create `projects/<name>/` with a `README.md` covering: summary, status, BOM (table with part, qty, specs/link), wiring/pinout (table), build/flash steps, and integration (e.g. Home Assistant, MQTT, Zigbee, Matter).
2. Add a row to the Projects table in the root `README.md`.
3. Provide `*.example` templates for any local secret files (`secrets.yaml.example`, `.env.example`) instead of real credentials.

## Commit conventions

This repo uses **Conventional Commits**: `type(scope): description`

- **type**: `feat` (new project, feature, hardware revision), `fix` (bug or wiring/pinout fix), `docs` (documentation, BOM, diagrams), `chore` (maintenance, cleanup, tooling), `refactor`, `build`
- **scope**: the project directory name under `projects/` (e.g., `desk-sensor`, `water-valve`). Omit scope for repo-wide changes
- **description**: lowercase, imperative mood, concise

Examples:
```
feat(plant-monitor): add initial ESPHome config and wiring
fix(plant-monitor): swap I2C SDA/SCL pins for ESP32-C3 board
docs(plant-monitor): add BOM and calibration procedure
chore: add KiCad backup patterns to .gitignore
```

## Manual operations policy

Any manual step performed outside code or config (soldering notes, jumper/resistor mods, bootloader mode, sensor calibration, Home Assistant pairing/adoption, 3D print settings that matter for fit) **must** be documented in the project's `README.md` for reproducibility.

## Writing documentation

- Describe the current state: what is built, wired, configured, and what to know to reproduce or operate it. Not a log: no dated narrative ("renamed on…", "was…"), no list of steps already done, no backup files. Git history keeps that.
- Keep it short: one fact per line, tables over prose, link to another doc instead of repeating it.
- No rationale that does not help build or operate the device (e.g. why a project has its name).
- If a device connects to the tailnet or depends on private site details (GPS coordinates, orthophotos, Wi-Fi SSIDs, private hostnames), store those in `BaptTF/infra-private` (`devices/`, `tailscale/README.md`) and link there instead of restating them here.

## Never

- Commit secrets: Wi-Fi passwords, API keys, OTA/MQTT passwords, Home Assistant tokens, encryption keys. Keep them in ignored local files (`secrets.yaml`, `.env`) or Infisical, and commit `*.example` files with placeholders.
- Commit private site-identifying data: exact GPS coordinates (`lat`/`lon` in Markdown or JSON terrain files), street addresses, exact village/property names, aerial/satellite orthophotos, Wi-Fi SSIDs, private hostnames, LAN/Tailscale IPs, personal identifiers or occupancy details. Check generated files too: PDFs, Gerbers, renders and 3D models. Those belong in `BaptTF/infra-private`.
- Commit build artifacts, firmware binaries, or tool caches (`.esphome/`, `.pio/`, `build/`, `target/`, KiCad backups).
