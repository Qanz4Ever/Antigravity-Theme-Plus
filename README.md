<div align="center">

# Antigravity Theme+

**Full-Window Custom Wallpaper, Glassmorphism Frost, Inset Panel Layout, & Realtime Usage Widget for Antigravity Desktop**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-0ea5e9)](#security--architecture)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS*-64748b)](#platform-support)

**English** | **[Bahasa Indonesia](README.id.md)**

</div>

---

**Antigravity Theme+** is a zero-dependency visual customization mod for **Antigravity Desktop** (Electron). It brings full-app image & looping video wallpapers, granular *Glassmorphism Frost* effects, clean inset panel boundaries, and a realtime model quota monitor directly into the workspace.

---

## Table of Contents

- [Key Features](#key-features)
- [Theme Presets](#theme-presets)
- [Quick Start (Windows)](#quick-start-windows)
- [CLI Commands & NPM Scripts](#cli-commands--npm-scripts)
- [Shortcuts & Slash Commands](#shortcuts--slash-commands)
- [Project Structure](#project-structure)
- [Security & Architecture](#security--architecture)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Bug Reports, Feature Requests, & Contributing](#bug-reports-feature-requests--contributing)
- [License (GNU AGPLv3)](#license-gnu-affero-general-public-license-v3)

---

## Key Features

### 1. Theme+ & Glassmorphism Engine
- **7 Built-in Theme Presets** + **Custom Accent Color** picker with one-click *Auto* reset.
- **Glassmorphism Frost:** Independent glass blur and translucency controls for workspace panes and the **Chat Bar (Composer)** (`Apply Glassmorphism on Chat Bar`, *Opacity*, and *Blur* sliders).
- **Typing Animation:** Non-destructive typewriter reveal when switching the active conversation in the sidebar (toggleable on/off).
- **Synchronized UI:** Both the Theme+ settings drawer and Usage popover automatically adapt their colors, corner radius, border contrast, and frost blur to your active settings.

### 2. Full-Window Custom Wallpaper (Images & Looping Videos)
- **Supported Formats:** `PNG`, `JPG`, `JPEG`, `WebP`, `GIF`, `SVG`, `AVIF`, plus **Looping Video** (`MP4`, `WebM`).
- **2 Coverage Modes:**
  - `Full Window (All Areas)` *(Default)* — Covers the entire app behind the Title Bar, Sidebar, Chat Canvas, and Editor/Terminal Pane.
  - `Chat Canvas Only` — Applies the wallpaper solely inside the main chat canvas.
- **Fine-Grained Visual Controls:** *Opacity*, *BG Blur*, *Brightness*, *Saturation*, *Image Fit* (`Cover`, `Contain`, `Stretch`, `Original Size`), 9 anchor positions, *Randomize on Startup*, and *Auto-Rotate* (`Off`, `5m`, `15m`, `30m`, `1h`).
- **Easy Import:** Native multi-file picker, direct drag-and-drop onto the Theme+ drawer, or dropping files into the media folder.

### 3. Inset Layout & Panel Boundaries
- **Floating Glass Title Bar:** Optional floating glass upperbar with automatic Windows caption control synchronization (`Minimize`, `Maximize/Restore`, `Close` color & height).
- **Precision Panel Alignment:** Keeps the left Sidebar, Chat Canvas, and right Side Panel evenly aligned with uniform gaps and rounded corners — both when sidebars are open and collapsed.
- **Boundary Controls:** Toggleable *Inset Panel Borders*, border contrast (*Subtle*, *Balanced*, *Crisp*), *Panel Gap* (`0–10px`), and *Corner Radius* (`0–14px`).
- **Native Artifact Cleanup:** Removes black hover boxes behind conversation *Pin/Delete* actions, stray scroll bleed fades, and duplicate outer wrappers around code blocks and the composer.

### 4. Realtime Usage Widget
- **Title Bar Usage Chip:** Displays live quota status in the top-right bar next to the **Theme+** button.
- **Instant Hover Peek:** Hover over the Usage chip (~170ms) to preview detailed quota buckets without clicking, or click to pin/unpin the popover.
- **Chip Display Filter:** Choose between `Both (Gemini & Claude)`, `Gemini Only`, or `Claude / GPT Only` in the **Usage** tab.
- **Auto-Refresh:** Configurable intervals (`10s (Realtime)`, `15s`, `30s`, `60s`, or `Manual Only`), plus automatic refresh when opening the popover or after an agent finishes running.

---

## Theme Presets

| Preset | Style | Mode | Description |
| :--- | :--- | :--- | :--- |
| **Glassmorphism Frost** | `Glass` | Dark | Frosted dark glass look with soft blue accents |
| **Glassmorphism Light** | `Glass` | Light | Clean daylight frost surface |
| **Studio Dark** | `Classic` | Dark | Neutral, distraction-free dark workspace palette |
| **Studio Light** | `Classic` | Light | Crisp light palette for bright environments |
| **Midnight Obsidian** | `Dark` | Dark | Deep high-contrast dark surface with cyan accents |
| **Twilight Indigo** | `Dark` | Dark | Comfortable indigo-tinted night theme |
| **Velvet Mocha** | `Dark` | Dark | Warm dark palette with soft lavender accents |

---

## Quick Start (Windows)

### Prerequisites
- **Node.js 18+** installed and available in `PATH` ([nodejs.org](https://nodejs.org/)).
- **Antigravity Desktop** installed on your machine.

### Option 1: Install via URL (Fastest — One-Liner)
Run in **PowerShell** (Windows):
```powershell
irm https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.ps1 | iex
```

To restore original Antigravity via URL:
```powershell
$env:AGY_TP_ACTION = 'restore'; irm https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.ps1 | iex
```

<details>
<summary>Linux / macOS (unsigned) URL Installer</summary>

```bash
curl -fsSL https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.sh | bash
```

Restore via URL:
```bash
curl -fsSL https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.sh | AGY_TP_ACTION=restore bash
```

</details>

### Option 2: All-in-One Control Manager (Recommended for Offline / Local Use)
Run **[`ThemePlus-Manager.bat`](ThemePlus-Manager.bat)** to manage everything from one interactive menu:
- Install / Update Theme+ (auto process check & dry-run verification before patching)
- Restore Original Antigravity (Standard or Clean Restore)
- Dry-Run Verify & Integrity Check
- System Doctor & Path Detection
- Open Wallpapers & Data Folder in Windows Explorer
- Reset Settings to Defaults (keeps your wallpapers safe)
- Run Self-Tests & Launch Antigravity

### Option 3: One-Click Install / Restore
- **Install / Update:** Run **[`install.bat`](install.bat)** — automatically checks if `Antigravity.exe` is still running (with an option to close it cleanly), runs dry-run integrity verification, patches `app.asar`, and offers to launch Antigravity.
- **Restore Original:** Run **[`restore.bat`](restore.bat)** and choose *Standard Restore*, *Clean Restore* (also removes `.theme-plus.backup` & receipt files), or *Restore + Reset Preferences*.

> **Custom / Portable Installs:** You can drag and drop a custom Antigravity folder or `app.asar` file onto `install.bat`, `restore.bat`, or `ThemePlus-Manager.bat` (or set it via option `[9] Set Custom Antigravity Path` in the Manager).

---

## CLI Commands & NPM Scripts

Cross-platform CLI lives in [`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs) (or run via `npm run <script>`):

| CLI Command | NPM Script | Description |
| :--- | :--- | :--- |
| `node cli/manage-theme-plus.cjs install [path]` | `npm run install-mod` | Install or update Theme+ into `app.asar` |
| `node cli/manage-theme-plus.cjs restore [path]` | `npm run restore` | Restore original `app.asar` from verified backup |
| `node cli/manage-theme-plus.cjs restore --clean` | `npm run restore:clean` | Restore original `app.asar` and delete backup/receipt files |
| `node cli/manage-theme-plus.cjs status [path]` | `npm run status` | Show current installation state & compatibility |
| `node cli/manage-theme-plus.cjs verify [path]` | `npm run verify` | Dry-run ASAR rebuild & SHA-256 verification (writes nothing) |
| `node cli/manage-theme-plus.cjs doctor [path]` | `npm run doctor` | Full diagnostics (Node, ASAR fuse, process, backup, media, dry-run) |
| `node cli/manage-theme-plus.cjs paths [--json\|--exe\|--data]` | `npm run paths` | Print detected paths (`app.asar`, executable, userData directory) |
| `node cli/manage-theme-plus.cjs reset-prefs` | `npm run reset-prefs` | Back up and reset `preferences.json` to defaults |
| `node tests/verify.test.cjs` | `npm test` | Run syntax & dry-run ASAR repack self-tests |

---

## Shortcuts & Slash Commands

Inside Antigravity, use keyboard shortcuts or type slash commands directly in the chat input:

| Action | Shortcut | Slash Command | UI Control |
| :--- | :--- | :--- | :--- |
| Toggle **Theme+** Drawer | `Ctrl+Alt+W` *(macOS: `⌥⌘W`)* | `/theme+`, `/themeplus`, `/wallpaper`, `/bg` | **Theme+** pill (top-right) |
| Toggle **Usage** Popover | `Ctrl+Alt+U` *(macOS: `⌥⌘U`)* | `/usage` | **Usage** chip (top-right) |
| Quick Wallpaper Controls | — | `/bg on`, `/bg off`, `/bg random` | **Wallpaper** tab |
| Close Active Drawer / Popover | `Esc` | — | **Close** button / click outside |

---

## Project Structure

```text
Antigravity-Theme-Plus/
├── README.md                 # Documentation (English - Default)
├── README.id.md              # Documentation (Bahasa Indonesia)
├── ThemePlus-Manager.bat     # All-in-one interactive manager (Windows)
├── install.bat               # Smart installer & updater (Windows)
├── restore.bat               # Smart restorer with mode selection (Windows)
├── cli/
│   └── manage-theme-plus.cjs # CLI engine, backup/receipt, fuse & SHA-256 verifier
├── scripts/
│   ├── install.ps1           # PowerShell URL web installer / restorer
│   └── install.sh            # Linux / macOS URL web installer
├── src/
│   ├── main.js               # Electron main IPC, media store, & window chrome sync
│   └── renderer.js           # Theme+, wallpaper stage, layout engine, & Usage widget UI
├── tests/
│   └── verify.test.cjs       # JS syntax & dry-run ASAR integrity repack tests
├── package.json              # Package metadata & npm scripts
├── LICENSE                   # Official GNU Affero General Public License v3.0 text
├── .gitignore
└── .gitattributes
```

---

## Security & Architecture

- **Zero External Dependencies:** Built strictly with Node.js built-in modules and standard Web/Electron APIs — zero third-party npm packages.
- **Strict Pre-Patch Verification:**
  1. Checks Electron's ASAR integrity fuse (`EnableEmbeddedAsarIntegrityValidation`) before modifying any archive.
  2. Syntax-validates all injected scripts via `vm.Script`.
  3. Recomputes SHA-256 block hashes for every packed entry in the new ASAR header.
  4. Writes to a temporary file and performs an *atomic swap* with automatic rollback on failure.
- **Automatic Backups:** Original `app.asar` bytes are preserved in `app.asar.theme-plus.backup` alongside a SHA-256 receipt in `app.asar.theme-plus.json`.
- **Isolated User Data:** Wallpapers and `preferences.json` are stored under Antigravity's `userData/theme-plus/` directory (`%APPDATA%\Antigravity\theme-plus\`), surviving app updates and mod reinstalls.
- **Validated Local IPC:** All handlers in [`src/main.js`](src/main.js) enforce local main-frame origin checks, MIME extension whitelists, `150 MB` file size limits, and path-traversal-safe filenames.

### Platform Support
- **Windows:** Full support (auto-detection, smart `.bat` runners, and Windows Title Bar Overlay chrome sync).
- **Linux:** Full support via CLI (`node cli/manage-theme-plus.cjs install`).
- **macOS (`*`):** Supported only for unsigned builds; signed `.app` bundles are automatically blocked from patching to avoid breaking macOS code signatures.

---

## Troubleshooting & FAQ

- **Installer fails with `EBUSY` / file locked?**
  Make sure Antigravity is completely closed, including the System Tray icon. Choose option `[1] Close Antigravity automatically` when prompted by [`install.bat`](install.bat) or [`ThemePlus-Manager.bat`](ThemePlus-Manager.bat).
- **Mod disappears after an Antigravity auto-update?**
  App updates replace `app.asar` with the newer version. Simply run [`install.bat`](install.bat) again — the installer backs up the updated archive while preserving all your wallpapers and settings.
- **How do I cleanly remove the mod and backup files?**
  Run [`restore.bat`](restore.bat) and pick `[2] Clean Restore` (or `node cli/manage-theme-plus.cjs restore --clean`).
- **How do I reset visual preferences without deleting my wallpapers?**
  Run `node cli/manage-theme-plus.cjs reset-prefs` or pick `[7] Reset Theme+ Settings` in `ThemePlus-Manager.bat`.

---

## Bug Reports, Feature Requests, & Contributing

### Reporting Bugs & Requesting Features
Found a bug, a version compatibility issue, or have an idea for a new feature? Please **open a new Issue** in this repository or reach out directly via email:
- **Email:** [mfsavana@gmail.com](mailto:mfsavana@gmail.com)

To help triage and track requests faster, please prefix your Issue title or email subject with an appropriate **tag**:

| Tag | When to Use | Example Title |
| :--- | :--- | :--- |
| `[BUG]` | Visual glitches, crashes, CLI errors, or broken behavior | `[BUG] Right panel misaligned in light mode` |
| `[FEATURE]` | Proposals for new features or theme presets | `[FEATURE] Add Nord dark theme preset` |
| `[ENHANCEMENT]` | UX, performance, or existing-feature improvements | `[ENHANCEMENT] Add video wallpaper pause shortcut` |
| `[DOCS]` | Documentation fixes or additions | `[DOCS] Add Linux desktop shortcut tips` |
| `[QUESTION]` | Usage or configuration questions | `[QUESTION] How to back up custom wallpapers` |

> **Tips for `[BUG]` reports:** Please include your Antigravity version (check with `node cli/manage-theme-plus.cjs doctor`), OS, brief steps to reproduce, and a screenshot if it is a UI issue.

### Contributing (Pull Requests Welcome)
Contributions are warmly welcomed! Whether you want to fix a bug, add a preset, or build a new feature:
1. **Fork** this repository and create a branch from `main` (e.g., `feat/your-feature` or `fix/issue-name`).
2. Verify your changes pass all checks cleanly:
   ```powershell
   node cli/manage-theme-plus.cjs verify
   node tests/verify.test.cjs
   ```
3. Open a **Pull Request** describing what you changed and your verification results *(all contributions remain subject to GNU AGPLv3)*.

---

## License (GNU Affero General Public License v3)

`Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors`

This project is licensed under the **GNU Affero General Public License Version 3 (AGPL-3.0-or-later)** — see the full text in [`LICENSE`](LICENSE).

In summary, under **GNU AGPLv3**:
- **Copyright & Attribution Preserved:** Anyone using, modifying, redistributing, or forking this project **must preserve the original copyright notices** and AGPLv3 license on all source files and derivative works.
- **Strong Copyleft + Network Use Provision:** Any modifications, forks, or derivative works distributed (or made available to users over a network) **must also be released under GNU AGPLv3** with full source code made available.
- **No Warranty:** Provided *"as is"* without warranty of any kind as stated in Sections 15 & 16 of GNU AGPLv3.
