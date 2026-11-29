/*
 * Antigravity Theme+ — Main Process IPC, Storage & Window Chrome Sync
 * Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
;(() => {
  'use strict';

  const { app, ipcMain, dialog, BrowserWindow, shell } = require('electron');
  const fs = require('fs');
  const path = require('path');
  const crypto = require('crypto');

  const MIME_BY_EXT = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.avif': 'image/avif',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
  };
  const VIDEO_EXTS = new Set(['.mp4', '.webm']);
  const MAX_FILE_BYTES = 150 * 1024 * 1024;
  const VALID_PRESETS = new Set([
    'vscode-dark',
    'glass-dark',
    'glass-light',
    'midnight-oled',
    'tokyo-night',
    'catppuccin-mocha',
    'vscode-light',
  ]);
  const VALID_SCOPES = new Set(['full', 'main']);
  const VALID_FITS = new Set(['cover', 'contain', 'fill', 'auto']);
  const VALID_POSITIONS = new Set([
    'center',
    'top',
    'bottom',
    'left',
    'right',
    'top left',
    'top right',
    'bottom left',
    'bottom right',
  ]);
  const VALID_ROTATE = new Set([0, 300, 900, 1800, 3600]);
  const VALID_USAGE_REFRESH = new Set([0, 10, 15, 30, 60]);
  const VALID_USAGE_FILTER = new Set(['both', 'gemini', 'claude']);
  const VALID_BORDER_STYLES = new Set(['subtle', 'vscode', 'crisp']);

  const rootDir = () => path.join(app.getPath('userData'), 'theme-plus');
  const mediaDir = () => path.join(rootDir(), 'media');
  const prefsFile = () => path.join(rootDir(), 'preferences.json');
  const legacyDir = () => path.join(app.getPath('userData'), 'custom-wallpapers');

  let migratedOnce = false;

  function ensureDirs() {
    fs.mkdirSync(mediaDir(), { recursive: true });
    if (migratedOnce) return;
    migratedOnce = true;

    try {
      const legRoot = legacyDir();
      const legMedia = path.join(legRoot, 'media');
      const legPrefsPath = path.join(legRoot, 'preferences.json');
      if (fs.existsSync(legMedia) && fs.readdirSync(mediaDir()).length === 0) {
        for (const name of fs.readdirSync(legMedia)) {
          const ext = path.extname(name).toLowerCase();
          if (!MIME_BY_EXT[ext]) continue;
          const src = path.join(legMedia, name);
          const dst = path.join(mediaDir(), name);
          if (fs.statSync(src).isFile() && !fs.existsSync(dst)) {
            fs.copyFileSync(src, dst);
          }
        }
      }
      if (!fs.existsSync(prefsFile()) && fs.existsSync(legPrefsPath)) {
        const leg = JSON.parse(fs.readFileSync(legPrefsPath, 'utf8'));
        if (leg && typeof leg === 'object') {
          const merged = validatePrefs({
            ...leg,
            scope: 'full', // upgrade default to full app coverage
            preset: 'vscode-dark',
          });
          fs.writeFileSync(prefsFile(), JSON.stringify(merged, null, 2));
        }
      }
    } catch {}
  }

  function assertOrigin(event) {
    const sf = event?.senderFrame;
    const sender = event?.sender;
    if (
      !sf ||
      sf.parent ||
      (sender?.mainFrame && sf !== sender.mainFrame) ||
      sender?.getType?.() === 'webview' ||
      !/^https?:\/\/(?:127\.0\.0\.1|localhost):\d+\//i.test(sf.url || '')
    ) {
      throw Error('Unsupported Theme+ origin');
    }
  }

  function safeId(raw) {
    const base = path.basename(String(raw || ''));
    if (!base || base !== raw || base.includes('..')) return null;
    const ext = path.extname(base).toLowerCase();
    if (!MIME_BY_EXT[ext]) return null;
    return base;
  }

  function sanitizeFilename(name, ext) {
    const stem =
      path
        .basename(String(name || 'wallpaper'), path.extname(String(name || '')))
        .replace(/[^a-zA-Z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'wallpaper';
    const hash = crypto.randomBytes(4).toString('hex');
    return `${stem}-${hash}${ext}`;
  }

  function writeAtomic(target, data) {
    ensureDirs();
    const tmp = `${target}.${process.pid}.${Date.now()}.${crypto.randomBytes(3).toString('hex')}.tmp`;
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, target);
  }

  function listMedia() {
    ensureDirs();
    const items = [];
    for (const name of fs.readdirSync(mediaDir())) {
      const ext = path.extname(name).toLowerCase();
      const mime = MIME_BY_EXT[ext];
      if (!mime) continue;
      const full = path.join(mediaDir(), name);
      try {
        const st = fs.statSync(full);
        if (!st.isFile() || st.size > MAX_FILE_BYTES) continue;
        items.push({
          id: name,
          name: name.replace(/-[0-9a-f]{8}(\.[^.]+)$/i, '$1'),
          ext,
          mime,
          kind: VIDEO_EXTS.has(ext) ? 'video' : 'image',
          size: st.size,
          addedAt: st.mtimeMs,
        });
      } catch {}
    }
    items.sort((a, b) => b.addedAt - a.addedAt);
    return items;
  }

  function sanitizeHex(val) {
    const s = String(val || '').trim();
    return /^#[0-9a-f]{6}$/i.test(s) ? s : '';
  }

  function validatePrefs(input) {
    const p = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
    const num = (v, min, max, fallback) =>
      Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Math.round(Number(v)))) : fallback;

    const activeId = p.activeId === null || p.activeId === '' ? null : safeId(p.activeId);
    const rotateSeconds = VALID_ROTATE.has(Number(p.rotateSeconds)) ? Number(p.rotateSeconds) : 0;
    const usageRefreshSeconds = VALID_USAGE_REFRESH.has(Number(p.usageRefreshSeconds))
      ? Number(p.usageRefreshSeconds)
      : 15;

    return {
      themeEnabled: p.themeEnabled !== false,
      preset: VALID_PRESETS.has(p.preset) ? p.preset : 'glass-dark',
      customAccent: sanitizeHex(p.customAccent),
      enabled: p.enabled !== false,
      activeId,
      scope: VALID_SCOPES.has(p.scope) ? p.scope : 'full',
      opacity: num(p.opacity, 5, 100, 26),
      blur: num(p.blur, 0, 24, 0),
      brightness: num(p.brightness, 30, 150, 95),
      saturate: num(p.saturate, 0, 200, 105),
      fit: VALID_FITS.has(p.fit) ? p.fit : 'cover',
      position: VALID_POSITIONS.has(p.position) ? p.position : 'center',
      vsCodeBorders: p.vsCodeBorders !== false,
      borderStyle: VALID_BORDER_STYLES.has(p.borderStyle) ? p.borderStyle : 'vscode',
      panelGap: num(p.panelGap, 0, 10, 4),
      panelRadius: num(p.panelRadius, 0, 14, 8),
      glassMode: p.glassMode !== false,
      sidebarOpacity: num(p.sidebarOpacity, 10, 100, 68),
      panelOpacity: num(p.panelOpacity, 10, 100, 62),
      glassBlur: num(p.glassBlur, 0, 28, 14),
      chatBarGlass: p.chatBarGlass !== false,
      chatBarOpacity: num(p.chatBarOpacity, 15, 100, 72),
      chatBarBlur: num(p.chatBarBlur, 0, 28, 16),
      floatingUpperbar: p.floatingUpperbar !== false,
      typingAnimation: p.typingAnimation !== false,
      showUsageButton: p.showUsageButton !== false,
      usageChipFilter: VALID_USAGE_FILTER.has(p.usageChipFilter) ? p.usageChipFilter : 'both',
      usageRefreshSeconds,
      autoRandomOnLaunch: p.autoRandomOnLaunch === true,
      rotateSeconds,
      paused: p.paused === true,
    };
  }

  function readPrefs() {
    ensureDirs();
    try {
      return validatePrefs(JSON.parse(fs.readFileSync(prefsFile(), 'utf8')));
    } catch {
      return validatePrefs({});
    }
  }

  function importFromPath(srcPath) {
    const ext = path.extname(srcPath).toLowerCase();
    if (!MIME_BY_EXT[ext]) return null;
    const st = fs.statSync(srcPath);
    if (!st.isFile() || st.size <= 0 || st.size > MAX_FILE_BYTES) {
      throw Error('Selected file is empty or exceeds 150 MB limit');
    }
    ensureDirs();
    const id = sanitizeFilename(path.basename(srcPath), ext);
    const dest = path.join(mediaDir(), id);
    fs.copyFileSync(srcPath, dest);
    return id;
  }

  ipcMain.handle('theme-plus:get-state', (event) => {
    assertOrigin(event);
    return {
      prefs: readPrefs(),
      items: listMedia(),
      mediaFolder: mediaDir(),
    };
  });

  ipcMain.handle('theme-plus:save-prefs', (event, rawPrefs) => {
    assertOrigin(event);
    const clean = validatePrefs(rawPrefs);
    writeAtomic(prefsFile(), JSON.stringify(clean, null, 2));
    return clean;
  });

  ipcMain.handle('theme-plus:pick-files', async (event) => {
    assertOrigin(event);
    const win = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getFocusedWindow();
    const result = await dialog.showOpenDialog(win || undefined, {
      title: 'Select Wallpaper Image or Video',
      properties: ['openFile', 'multiSelections'],
      filters: [
        {
          name: 'Wallpapers (Images, GIF, Video)',
          extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif', 'mp4', 'webm'],
        },
      ],
    });
    if (result.canceled || !result.filePaths?.length) {
      return { addedIds: [], items: listMedia() };
    }
    const addedIds = [];
    for (const fp of result.filePaths) {
      const id = importFromPath(fp);
      if (id) addedIds.push(id);
    }
    return { addedIds, items: listMedia() };
  });

  ipcMain.handle('theme-plus:import-buffer', (event, payload) => {
    assertOrigin(event);
    const name = String(payload?.name || 'wallpaper.png');
    const ext = path.extname(name).toLowerCase();
    if (!MIME_BY_EXT[ext]) throw Error('Unsupported file format: ' + (ext || 'unknown'));
    const data = payload?.bytes;
    const buf = Buffer.isBuffer(data)
      ? data
      : data instanceof Uint8Array || ArrayBuffer.isView(data)
        ? Buffer.from(data.buffer, data.byteOffset, data.byteLength)
        : null;
    if (!buf || buf.length === 0 || buf.length > MAX_FILE_BYTES) {
      throw Error('Invalid file size (must be > 0 bytes and <= 150 MB)');
    }
    const id = sanitizeFilename(name, ext);
    writeAtomic(path.join(mediaDir(), id), buf);
    return { addedId: id, items: listMedia() };
  });

  ipcMain.handle('theme-plus:read-media', (event, rawId) => {
    assertOrigin(event);
    const id = safeId(rawId);
    if (!id) throw Error('Invalid media identifier');
    const target = path.join(mediaDir(), id);
    if (!fs.existsSync(target)) throw Error('Media file not found');
    const bytes = fs.readFileSync(target);
    const ext = path.extname(id).toLowerCase();
    return {
      id,
      mime: MIME_BY_EXT[ext],
      bytes: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength),
    };
  });

  ipcMain.handle('theme-plus:delete-media', (event, rawId) => {
    assertOrigin(event);
    const id = safeId(rawId);
    if (!id) throw Error('Invalid media identifier');
    const target = path.join(mediaDir(), id);
    try {
      fs.unlinkSync(target);
    } catch (e) {
      if (e?.code !== 'ENOENT') throw e;
    }
    return { items: listMedia() };
  });

  ipcMain.handle('theme-plus:open-folder', async (event) => {
    assertOrigin(event);
    ensureDirs();
    await shell.openPath(mediaDir());
    return mediaDir();
  });

  ipcMain.handle('theme-plus:save-diagnostics', (event, snapshot) => {
    assertOrigin(event);
    ensureDirs();
    const outPath = path.join(rootDir(), 'dom-diagnostics.json');
    let list = [];
    try {
      const prev = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      if (Array.isArray(prev?.snapshots)) list = prev.snapshots.slice(-4);
    } catch {}
    list.push(snapshot);
    const json = JSON.stringify({ updatedAt: new Date().toISOString(), snapshots: list }, null, 2);
    if (Buffer.byteLength(json, 'utf8') > 512 * 1024) {
      throw Error('Diagnostics payload too large');
    }
    writeAtomic(outPath, json);
    return { path: outPath, count: list.length };
  });

  ipcMain.handle('theme-plus:sync-window-chrome', (event, opts) => {
    assertOrigin(event);
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed?.()) return false;
    const bgHex = sanitizeHex(opts?.backgroundColor);
    const overlayColor = opts?.overlayColor === 'transparent' ? '#00000000' : sanitizeHex(opts?.overlayColor) || '#00000000';
    const symbolColor = sanitizeHex(opts?.symbolColor) || '#e4e4e7';
    const rawH = Number(opts?.height);
    const height = Number.isFinite(rawH) && rawH >= 28 && rawH <= 64 ? Math.round(rawH) : undefined;
    try {
      if (bgHex && typeof win.setBackgroundColor === 'function') {
        win.setBackgroundColor(bgHex);
      }
    } catch {}
    try {
      if (process.platform !== 'darwin' && typeof win.setTitleBarOverlay === 'function') {
        const payload = height ? { color: overlayColor, symbolColor, height } : { color: overlayColor, symbolColor };
        win.setTitleBarOverlay(payload);
      }
    } catch {}
    return true;
  });
})();
