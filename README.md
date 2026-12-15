# hardware

Public monorepo centralizing personal hardware builds, DIY home automation devices, firmware, schematics, enclosures, and bills of materials.

This repository and its static site (`https://hardware.bapttf.com`) are **public**: no secrets and no private site-identifying data live here. Wi-Fi SSIDs/passwords, API/OTA keys, Home Assistant tokens stay in local ignored files (`secrets.yaml`, `.env`) or Infisical, with `*.example` templates committed instead. Exact GPS coordinates, street addresses, village/property names, aerial orthophotos, private hostnames, and tailnet details live in the private companion repo `BaptTF/infra-private` (`devices/`, `tailscale/README.md`).

## Projects

| Project | Status | Platform | Integration | Doc |
|---|---|---|---|---|
| [multicapteur-esp32](projects/multicapteur-esp32/) | design | ESP32 + ESPHome | Home Assistant, proxy Bluetooth | [README](projects/multicapteur-esp32/README.md) |
| [niveau-bassin](projects/niveau-bassin/) | design | Heltec Wireless Stick Lite V3 + LoRa 868 MHz | Home Assistant (ESPHome) | [README](projects/niveau-bassin/README.md) |
| [volets-somfy](projects/volets-somfy/) | deployed | WT32-ETH01 + CC1101 · ESPSomfy-RTS | Home Assistant, Alexa via Matter Hub | [README](projects/volets-somfy/README.md) |

Statuses: `idea`, `design`, `prototype`, `deployed`, `archived`.

Priorité : `multicapteur-esp32` d'abord ; `niveau-bassin` ensuite.

## Layout

| Path | Content |
|---|---|
| `site/` | Static SvelteKit site **Hardware Journey** published at `https://hardware.bapttf.com` (shopping checklists, step-by-step tutorials, wiring diagrams, terrain & solar charts, YAML viewer) |
| `projects/<name>/README.md` | Device sheet: overview, status, BOM, pinout/wiring, build/flash instructions, calibration/manual steps |
| `projects/<name>/firmware/` | Firmware source and configs (ESPHome, PlatformIO, Arduino, Rust, etc.) |
| `projects/<name>/hardware/` | Schematics, KiCad files, Gerbers, datasheets |
| `projects/<name>/enclosure/` | CAD sources (STEP, FreeCAD, OpenSCAD) and print files (STL, 3MF) |
| `projects/<name>/assets/` | Photos and wiring diagrams |
| `Dockerfile` / `.github/workflows/ci-cd.yml` | Builds and pushes `ghcr.io/bapttf/hardware` (`latest` + `sha-*`), deployed via Flux Image Automation in `BaptTF/vps-infra` |

Subdirectories are optional: each project only includes what it uses.

## Conventions

- One self-contained directory per project under `projects/<name>/`, listed in the Projects table above.
- Document current state only (tables over prose, no dated logs). Manual steps (flashing quirks, soldering mods, calibration, pairing) belong in the project's `README.md`.
- Private site details (exact GPS coordinates, aerial orthophotos, Wi-Fi SSIDs, private hostnames, tailnet hosts and ACLs) stay in `BaptTF/infra-private` (`devices/`, `tailscale/README.md`); link there instead of repeating them.
- Commits follow Conventional Commits (`feat(<project>): …`, `fix(<project>): …`, `docs(<project>): …`, `chore: …`). See [`AGENTS.md`](AGENTS.md).
