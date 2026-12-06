# Security Policy

**English** | **[Bahasa Indonesia](SECURITY.id.md)**

---

## Supported Versions

Security fixes and Antigravity compatibility updates are actively provided for the latest release branch:

| Version | Supported | Notes |
| :--- | :--- | :--- |
| `1.2.x` (`v1.2.0`+) | Yes | Active support, security fixes & Antigravity 2.38.0 alignment |
| `1.0.x` | No | Please upgrade to `1.2.x` |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub Issues, Pull Requests, or Discussions.**

If you discover a security issue in **Antigravity Theme+** (for example: IPC origin bypass, path traversal in media/cache handling, unsafe `app.asar` patching, XSS/HTML injection in Shadow DOM/stats rendering, or arbitrary command/file execution), report it privately to the maintainers:

- **Primary GitHub Maintainer:** [qyumassa@gmail.com](mailto:qyumassa@gmail.com)
- **Project Contact:** [mfsavana@gmail.com](mailto:mfsavana@gmail.com)
- **GitHub Private Vulnerability Reporting:** You may also use the **Security → Advisories → Report a vulnerability** button on this repository if enabled.

### What to Include in Your Report
1. **Affected version(s)** of Antigravity Theme+ and Antigravity Desktop (output of `node cli/manage-theme-plus.cjs doctor`, with any personal paths redacted).
2. **Operating System** and architecture.
3. **Clear reproduction steps** or a minimal Proof of Concept (PoC).
4. **Impact assessment** and affected file(s) / IPC channel(s).

### Response Expectations
- **Initial Acknowledgment:** Within **48 hours** of receiving your report.
- **Triage & Fix:** Confirmed vulnerabilities are prioritized for patching and SHA-256 verification before public disclosure.
- **Coordinated Disclosure:** Please allow time for a fix to be released before publishing technical details. With your permission, we are happy to credit your discovery in the release notes.

---

## Security Architecture & Boundaries

**Antigravity Theme+** operates locally on your machine with **zero third-party npm dependencies** and enforces the following boundaries:

1. **ASAR Integrity & Safe Patching ([`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs)):**
   - Verifies Electron's `EnableEmbeddedAsarIntegrityValidation` fuse before patching.
   - Syntax-validates all injected code with `vm.Script` and recomputes SHA-256 hashes for every ASAR entry.
   - Preserves original archives via `app.asar.theme-plus.backup`, records a SHA-256 receipt in `app.asar.theme-plus.json`, and performs atomic swaps with automatic rollback.
2. **Main-Process IPC Hardening ([`src/main.js`](src/main.js)):**
   - Every `theme-plus:*` handler calls `assertOrigin(event)` to accept requests strictly from the trusted local `127.0.0.1` / `localhost` main frame (rejecting subframes and `<webview>` callers).
   - Media identifiers and conversation IDs are validated with `safeId()` and `safeConvId()` to prevent path traversal (`..` / directory escapes).
   - Imports enforce a strict MIME/extension allowlist (`PNG`, `JPG`, `JPEG`, `WebP`, `GIF`, `SVG`, `AVIF`, `MP4`, `WebM`) and a `150 MB` file size ceiling.
3. **Local-Only Telemetry-Free Data:**
   - Wallpapers, optimized video cache (`media-cache`), `preferences.json`, and `chat-quota-ledger.json` remain strictly on disk under `%APPDATA%\Antigravity\theme-plus\` (or platform `userData`).
   - Chat Statistics reads local SQLite conversation `.db` files strictly in `readOnly: true` mode inside a bounded worker thread — nothing is uploaded externally.

---

## Out of Scope

- Vulnerabilities inside upstream **Antigravity Desktop** or **Electron** itself (please report those directly to Google / the upstream vendor).
- Issues caused by unofficial, modified, or redistributed third-party builds not matching this repository's source.
- Issues resulting from manually disabling Electron integrity checks or modifying files outside sanctioned CLI/UI flows.
