# Contributing to Antigravity Theme+

**English** | **[Bahasa Indonesia](CONTRIBUTING.id.md)**

Thank you for helping improve **Antigravity Theme+**! Before opening an issue or Pull Request, please read our [**Code of Conduct**](CODE_OF_CONDUCT.md) and follow the technical guidelines below.

---

## Core Engineering Rules

1. **Zero External Dependencies:** Theme+ uses **only Node.js 18+ built-in modules** and standard **Web / Electron APIs**. Do not introduce npm packages or a `node_modules` dependency chain.
2. **Strict Security & ASAR Integrity:**
   - Never bypass or weaken Electron's ASAR integrity fuse checks (`EnableEmbeddedAsarIntegrityValidation`) in [`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs).
   - Never weaken `assertOrigin(event)`, `safeId()`, `safeConvId()`, MIME whitelists, or payload size limits in [`src/main.js`](src/main.js).
   - Never add obfuscated scripts, remote code execution, hidden telemetry, or credential/token exfiltration.
3. **Resilient Host Patches:** Any edits to [`src/host-perf-patches.cjs`](src/host-perf-patches.cjs) must remain anchor-verified, idempotent, gracefully skippable when upstream Antigravity updates, and covered by [`tests/host-perf.test.cjs`](tests/host-perf.test.cjs).
4. **UI & Theme Compatibility:** UI changes in [`src/renderer.js`](src/renderer.js) must work cleanly across dark/light presets, wallpaper `Full Window` & `Chat Canvas Only` modes, and multi-pane split layouts (`[data-tiling-pane]`).

---

## Project Architecture

- [`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs) — Non-destructive ASAR patcher, SHA-256 block re-hasher, fuse detector, backup/receipt manager, and `doctor` diagnostics.
- [`src/main.js`](src/main.js) — Electron main-process IPC handlers (`theme-plus:*`), local media store & metadata inspection, `BaseWindow` focus sync, window chrome overlay, and SQLite/protobuf worker thread.
- [`src/renderer.js`](src/renderer.js) — Shadow DOM control drawer, wallpaper stage & adaptive video handling, glassmorphism & layout CSS engine, Evergreen Frost & Snow Dust, Usage chip, and per-chat Statistics.
- [`src/host-perf-patches.cjs`](src/host-perf-patches.cjs) — Anchor-verified performance patches for upstream Antigravity Electron modules.
- [`tests/verify.test.cjs`](tests/verify.test.cjs) — Script syntax validation (`vm.Script`) and dry-run ASAR inspect/repack checks.
- [`tests/host-perf.test.cjs`](tests/host-perf.test.cjs) — Functional and idempotency tests for host performance patches.

---

## Local Development Setup

1. **Fork & Clone** from `main`:
   ```powershell
   git clone https://github.com/Qanz4Ever/Antigravity-Theme-Plus.git
   cd Antigravity-Theme-Plus
   git checkout -b feat/your-feature-name
   ```
2. **Check Local Environment:**
   ```powershell
   node cli/manage-theme-plus.cjs doctor
   ```
3. **Test Safely Without Touching Live `app.asar`:**
   Use dry-run verification first during development:
   ```powershell
   node cli/manage-theme-plus.cjs verify
   ```
4. **Test Live in Antigravity Desktop:**
   - Close **Antigravity Desktop** completely (including the System Tray icon).
   - Run `node cli/manage-theme-plus.cjs install` (or [`install.bat`](install.bat)).
   - To revert cleanly to the original `app.asar`: run `node cli/manage-theme-plus.cjs restore` (or [`restore.bat`](restore.bat)).

---

## Mandatory Verification Before Opening a PR

All of the following checks must pass with exit code `0` after your final edit:

```powershell
node tests/verify.test.cjs
node tests/host-perf.test.cjs
node cli/manage-theme-plus.cjs verify
```

If you added new UI controls, IPC channels, or host patches, add corresponding assertions in [`tests/verify.test.cjs`](tests/verify.test.cjs) or [`tests/host-perf.test.cjs`](tests/host-perf.test.cjs).

---

## Commit & Pull Request Guidelines

- **Commit Format:** Follow **Conventional Commits**:
  - `feat: ...` (new feature)
  - `fix: ...` (bug fix)
  - `perf: ...` (performance improvement)
  - `docs: ...` (documentation only)
  - `refactor: ...` (code cleanup without behavior change)
  - `test: ...` (adding or updating tests)
  - `chore: ...` (build, release, maintenance)
- **Focused PRs:** Keep diffs minimal and scoped to one feature or fix. Include before/after screenshots for UI or layout changes.
- **Privacy in Issues & PRs:** Never include personal auth tokens, raw conversation `.db` files, or private workspace paths in screenshots or logs.
- **Security Reports:** Report vulnerabilities or suspicious patches privately via email to [qyumassa@gmail.com](mailto:qyumassa@gmail.com) or [mfsavana@gmail.com](mailto:mfsavana@gmail.com) instead of opening a public issue.

---

## License

By contributing to **Antigravity Theme+**, you agree that your contributions will be licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)** — see [`LICENSE`](LICENSE).
