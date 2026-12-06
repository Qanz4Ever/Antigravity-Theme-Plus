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
  const os = require('os');
  const { spawn } = require('child_process');
  let Worker = null;
  try {
    ({ Worker } = require('worker_threads'));
  } catch {}
  let DatabaseSync = null;
  try {
    ({ DatabaseSync } = require('node:sqlite'));
  } catch {}
  const agyUtils = (() => {
    try {
      return require('./utils');
    } catch {
      return null;
    }
  })();

  function resolveSenderWindow(event) {
    return (
      agyUtils?.resolveHubWindowFromWebContents?.(event?.sender) ||
      BrowserWindow.fromWebContents?.(event?.sender) ||
      BrowserWindow.getFocusedWindow?.() ||
      null
    );
  }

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
  const VALID_FROST_MODES = new Set(['original', 'custom']);

  const rootDir = () => path.join(app.getPath('userData'), 'theme-plus');
  const mediaDir = () => path.join(rootDir(), 'media');
  const mediaCacheDir = () => path.join(rootDir(), 'media-cache');
  const prefsFile = () => path.join(rootDir(), 'preferences.json');
  const legacyDir = () => path.join(app.getPath('userData'), 'custom-wallpapers');

  let migratedOnce = false;
  let dirsReady = false;

  function ensureDirs() {
    if (!dirsReady) {
      fs.mkdirSync(mediaDir(), { recursive: true });
      fs.mkdirSync(mediaCacheDir(), { recursive: true });
      dirsReady = true;
    }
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

  async function writeAtomicAsync(target, data) {
    ensureDirs();
    const tmp = `${target}.${process.pid}.${Date.now()}.${crypto.randomBytes(3).toString('hex')}.tmp`;
    try {
      await fs.promises.writeFile(tmp, data);
      await fs.promises.rename(tmp, target);
    } catch (err) {
      try {
        await fs.promises.unlink(tmp);
      } catch {}
      throw err;
    }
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
      frostSnowEnabled: p.frostSnowEnabled !== false,
      frostSnowMode: VALID_FROST_MODES.has(p.frostSnowMode) ? p.frostSnowMode : 'original',
      floatingUpperbar: p.floatingUpperbar !== false,
      typingAnimation: p.typingAnimation !== false,
      showUsageButton: p.showUsageButton !== false,
      showStatsButton: p.showStatsButton !== false,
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

  ipcMain.handle('theme-plus:save-prefs', async (event, rawPrefs) => {
    assertOrigin(event);
    const clean = validatePrefs(rawPrefs);
    await writeAtomicAsync(prefsFile(), JSON.stringify(clean, null, 2));
    return clean;
  });

  ipcMain.handle('theme-plus:pick-files', async (event) => {
    assertOrigin(event);
    const win = resolveSenderWindow(event);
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

  ipcMain.handle('theme-plus:import-buffer', async (event, payload) => {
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
    await writeAtomicAsync(path.join(mediaDir(), id), buf);
    return { addedId: id, items: listMedia() };
  });

  function detectVideoMeta(buf, ext) {
    if (!VIDEO_EXTS.has(ext) || !Buffer.isBuffer(buf) || buf.length < 32) return { codec: '', fps: 0 };
    let codec = '';
    let fps = 0;
    const head = buf.subarray(0, Math.min(buf.length, 262144));
    const tail = buf.length > 262144 ? buf.subarray(Math.max(262144, buf.length - 524288)) : null;
    const needles = ext === '.webm' ? ['V_AV1', 'V_VP9', 'V_VP8'] : ['av01', 'vp09', 'hev1', 'hvc1', 'avc1'];
    for (const tag of needles) {
      if (head.includes(tag) || (tail && tail.includes(tag))) {
        codec = tag.toLowerCase();
        break;
      }
    }
    if (ext === '.mp4') {
      try {
        const walk = (start, end, ctx) => {
          let pos = start;
          while (pos + 8 <= end) {
            let size = buf.readUInt32BE(pos);
            const type = buf.toString('latin1', pos + 4, pos + 8);
            let hdr = 8;
            if (size === 1 && pos + 16 <= end) {
              size = Number(buf.readBigUInt64BE(pos + 8));
              hdr = 16;
            } else if (size === 0) {
              size = end - pos;
            }
            if (size < hdr || pos + size > end) break;
            if (type === 'trak') {
              const tCtx = { ts: 0, delta: 0, isVideo: false };
              walk(pos + hdr, pos + size, tCtx);
              if (tCtx.isVideo && tCtx.ts > 0 && tCtx.delta > 0) {
                const est = Math.round(tCtx.ts / tCtx.delta);
                if (est >= 15 && est <= 120) fps = est;
              }
            } else if (type === 'moov' || type === 'mdia' || type === 'minf' || type === 'stbl') {
              walk(pos + hdr, pos + size, ctx);
            } else if (ctx && type === 'mdhd' && pos + hdr + 24 <= end) {
              const ver = buf[pos + hdr];
              ctx.ts = buf.readUInt32BE(pos + hdr + (ver === 1 ? 20 : 12));
            } else if (ctx && type === 'stsd' && pos + hdr + 16 <= end) {
              const cTag = buf.toString('latin1', pos + hdr + 12, pos + hdr + 16).toLowerCase();
              if (['av01', 'vp09', 'hev1', 'hvc1', 'avc1', 'mp4v'].includes(cTag)) {
                ctx.isVideo = true;
                codec = cTag;
              }
            } else if (ctx && type === 'stts' && pos + hdr + 16 <= end) {
              const count = buf.readUInt32BE(pos + hdr + 4);
              if (count > 0) ctx.delta = buf.readUInt32BE(pos + hdr + 12);
            }
            pos += size;
          }
        };
        walk(0, buf.length, null);
      } catch {}
    }
    return { codec, fps };
  }

  let ffmpegBinary = undefined;
  function resolveFfmpeg() {
    if (ffmpegBinary !== undefined) return Promise.resolve(ffmpegBinary);
    return new Promise((resolve) => {
      try {
        const p = spawn('ffmpeg', ['-version'], { windowsHide: true, stdio: 'ignore' });
        p.on('error', () => {
          ffmpegBinary = null;
          resolve(null);
        });
        p.on('close', (code) => {
          ffmpegBinary = code === 0 ? 'ffmpeg' : null;
          resolve(ffmpegBinary);
        });
      } catch {
        ffmpegBinary = null;
        resolve(null);
      }
    });
  }

  async function findOptimizedMedia(id, origStat) {
    ensureDirs();
    let meta = null;
    try {
      meta = JSON.parse(await fs.promises.readFile(path.join(mediaCacheDir(), id + '.meta.json'), 'utf8'));
    } catch {}
    if (meta && origStat && (meta.origSize !== origStat.size || Math.abs((meta.origMtime || 0) - origStat.mtimeMs) > 2000)) {
      return null;
    }
    for (const ext of ['.opt.mp4', '.opt.webm']) {
      const p = path.join(mediaCacheDir(), id + ext);
      try {
        const st = await fs.promises.stat(p);
        if (st.isFile() && st.size > 1024 && st.size <= MAX_FILE_BYTES) {
          const bytes = await fs.promises.readFile(p);
          return {
            id,
            mime: ext.endsWith('.mp4') ? 'video/mp4' : 'video/webm',
            bytes: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength),
            optimized: true,
            codec: meta?.codec || (ext.endsWith('.mp4') ? 'avc1' : 'vp8'),
            fps: meta?.fps || 60,
            width: meta?.width || 0,
            height: meta?.height || 0,
          };
        }
      } catch {}
    }
    return null;
  }

  async function removeOptimizedMedia(id) {
    for (const suffix of ['.opt.mp4', '.opt.webm', '.meta.json']) {
      try {
        await fs.promises.unlink(path.join(mediaCacheDir(), id + suffix));
      } catch {}
    }
  }

  ipcMain.handle('theme-plus:read-media', async (event, rawReq) => {
    assertOrigin(event);
    const reqObj = rawReq && typeof rawReq === 'object' ? rawReq : { id: rawReq };
    const id = safeId(reqObj.id);
    if (!id) throw Error('Invalid media identifier');
    const target = path.join(mediaDir(), id);
    const ext = path.extname(id).toLowerCase();
    let origStat = null;
    try {
      origStat = await fs.promises.stat(target);
    } catch {
      throw Error('Media file not found');
    }
    if (!reqObj.original && VIDEO_EXTS.has(ext)) {
      const opt = await findOptimizedMedia(id, origStat);
      if (opt) return opt;
    }
    let bytes;
    try {
      bytes = await fs.promises.readFile(target);
    } catch {
      throw Error('Media file not found');
    }
    const meta = detectVideoMeta(bytes, ext);
    return {
      id,
      mime: MIME_BY_EXT[ext],
      bytes: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength),
      optimized: false,
      codec: meta.codec,
      fps: meta.fps,
    };
  });

  ipcMain.handle('theme-plus:transcode-video-ffmpeg', async (event, payload) => {
    assertOrigin(event);
    const id = safeId(payload?.id);
    if (!id || !VIDEO_EXTS.has(path.extname(id).toLowerCase())) {
      throw Error('Invalid video identifier');
    }
    const bin = await resolveFfmpeg();
    if (!bin) return { available: false };

    const tw = Math.max(2, Math.min(3840, Math.round(Number(payload?.width) || 1920) & ~1));
    const th = Math.max(2, Math.min(2160, Math.round(Number(payload?.height) || 1080) & ~1));
    const fps = Math.max(24, Math.min(60, Math.round(Number(payload?.fps) || 60)));
    const src = path.join(mediaDir(), id);
    let origStat;
    try {
      origStat = await fs.promises.stat(src);
    } catch {
      throw Error('Source video not found');
    }

    ensureDirs();
    const tmpOut = path.join(mediaCacheDir(), `${id}.${process.pid}.${Date.now()}.tmp.mp4`);
    const finalOut = path.join(mediaCacheDir(), id + '.opt.mp4');
    const args = [
      '-y',
      '-i',
      src,
      '-an',
      '-vf',
      `scale=${tw}:${th}:flags=lanczos`,
      '-r',
      String(fps),
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-level:v',
      '4.2',
      '-preset',
      'veryfast',
      '-crf',
      '19',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      tmpOut,
    ];
    const ok = await new Promise((resolve) => {
      const p = spawn(bin, args, { windowsHide: true, stdio: 'ignore' });
      const killer = setTimeout(() => {
        try { p.kill(); } catch {}
        resolve(false);
      }, 120000);
      p.on('error', () => {
        clearTimeout(killer);
        resolve(false);
      });
      p.on('close', (code) => {
        clearTimeout(killer);
        resolve(code === 0);
      });
    });
    if (!ok) {
      try { await fs.promises.unlink(tmpOut); } catch {}
      return { available: true, ok: false };
    }
    await removeOptimizedMedia(id);
    await fs.promises.rename(tmpOut, finalOut);
    await writeAtomicAsync(
      path.join(mediaCacheDir(), id + '.meta.json'),
      JSON.stringify({ codec: 'avc1', width: tw, height: th, fps, origSize: origStat.size, origMtime: origStat.mtimeMs })
    );
    const bytes = await fs.promises.readFile(finalOut);
    return {
      available: true,
      ok: true,
      id,
      mime: 'video/mp4',
      bytes: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength),
      optimized: true,
      codec: 'avc1',
      width: tw,
      height: th,
      fps,
    };
  });

  ipcMain.handle('theme-plus:save-media-cache', async (event, payload) => {
    assertOrigin(event);
    const id = safeId(payload?.id);
    if (!id || !VIDEO_EXTS.has(path.extname(id).toLowerCase())) {
      throw Error('Invalid video identifier');
    }
    const rawMime = String(payload?.mime || '').toLowerCase();
    const outExt = rawMime.includes('mp4') ? '.opt.mp4' : rawMime.includes('webm') ? '.opt.webm' : '';
    if (!outExt) throw Error('Unsupported cache mime type');
    const data = payload?.bytes;
    const buf = Buffer.isBuffer(data)
      ? data
      : data instanceof Uint8Array || ArrayBuffer.isView(data)
        ? Buffer.from(data.buffer, data.byteOffset, data.byteLength)
        : null;
    if (!buf || buf.length <= 1024 || buf.length > MAX_FILE_BYTES) {
      throw Error('Invalid cache buffer size');
    }
    let origStat = null;
    try {
      origStat = await fs.promises.stat(path.join(mediaDir(), id));
    } catch {}
    ensureDirs();
    await removeOptimizedMedia(id);
    await writeAtomicAsync(path.join(mediaCacheDir(), id + outExt), buf);
    await writeAtomicAsync(
      path.join(mediaCacheDir(), id + '.meta.json'),
      JSON.stringify({
        codec: outExt.endsWith('.mp4') ? 'avc1' : 'vp8',
        width: Number(payload?.width) || 0,
        height: Number(payload?.height) || 0,
        fps: Number(payload?.fps) || 60,
        origSize: origStat?.size || 0,
        origMtime: origStat?.mtimeMs || 0,
      })
    );
    return { ok: true, id, mime: outExt.endsWith('.mp4') ? 'video/mp4' : 'video/webm', size: buf.length };
  });

  ipcMain.handle('theme-plus:delete-media', async (event, rawId) => {
    assertOrigin(event);
    const id = safeId(rawId);
    if (!id) throw Error('Invalid media identifier');
    const target = path.join(mediaDir(), id);
    try {
      await fs.promises.unlink(target);
    } catch (e) {
      if (e?.code !== 'ENOENT') throw e;
    }
    await removeOptimizedMedia(id);
    return { items: listMedia() };
  });

  ipcMain.handle('theme-plus:open-folder', async (event) => {
    assertOrigin(event);
    ensureDirs();
    await shell.openPath(mediaDir());
    return mediaDir();
  });

  ipcMain.handle('theme-plus:save-diagnostics', async (event, snapshot) => {
    assertOrigin(event);
    ensureDirs();
    const outPath = path.join(rootDir(), 'dom-diagnostics.json');
    let list = [];
    try {
      const prev = JSON.parse(await fs.promises.readFile(outPath, 'utf8'));
      if (Array.isArray(prev?.snapshots)) list = prev.snapshots.slice(-4);
    } catch {}
    list.push(snapshot);
    const json = JSON.stringify({ updatedAt: new Date().toISOString(), snapshots: list }, null, 2);
    if (Buffer.byteLength(json, 'utf8') > 512 * 1024) {
      throw Error('Diagnostics payload too large');
    }
    await writeAtomicAsync(outPath, json);
    return { path: outPath, count: list.length };
  });

  const agyConvDir = () => path.join(os.homedir(), '.gemini', 'antigravity', 'conversations');
  const agySummaryDbPath = () => path.join(os.homedir(), '.gemini', 'antigravity', 'conversation_summaries.db');
  const quotaLedgerFile = () => path.join(rootDir(), 'chat-quota-ledger.json');

  function safeConvId(raw) {
    const s = String(raw || '').trim();
    return /^[a-zA-Z0-9_-]{8,80}$/.test(s) ? s : null;
  }

  let quotaLedgerCache = null;
  let quotaFlushTimer = 0;
  let quotaFlushChain = Promise.resolve();

  function readQuotaLedger() {
    if (quotaLedgerCache) return quotaLedgerCache;
    ensureDirs();
    try {
      const data = JSON.parse(fs.readFileSync(quotaLedgerFile(), 'utf8'));
      quotaLedgerCache = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch {
      quotaLedgerCache = {};
    }
    return quotaLedgerCache;
  }

  function scheduleQuotaLedgerFlush() {
    if (quotaFlushTimer) return;
    quotaFlushTimer = setTimeout(() => {
      quotaFlushTimer = 0;
      const snapshot = JSON.stringify(readQuotaLedger(), null, 2);
      quotaFlushChain = quotaFlushChain
        .then(() => writeAtomicAsync(quotaLedgerFile(), snapshot))
        .catch(() => {});
    }, 350);
    quotaFlushTimer.unref?.();
  }

  const SQLITE_WORKER_SOURCE = `
    'use strict';
    const { parentPort } = require('worker_threads');
    const fs = require('fs');
    const path = require('path');
    let DatabaseSync = null;
    try { ({ DatabaseSync } = require('node:sqlite')); } catch {}

    const safeConvId = (raw) => {
      const s = String(raw || '').trim();
      return /^[a-zA-Z0-9_-]{8,80}$/.test(s) ? s : null;
    };

    function decodeVarint(buf, off) {
      let val = 0n;
      let shift = 0n;
      for (let i = 0; i < 10 && off + i < buf.length; i++) {
        const b = BigInt(buf[off + i]);
        val |= (b & 0x7fn) << shift;
        if ((b & 0x80n) === 0n) return [Number(val), off + i + 1];
        shift += 7n;
      }
      return null;
    }

    function readProtoFields(buf) {
      const fields = [];
      if (!buf || !buf.length) return fields;
      let off = 0;
      while (off < buf.length) {
        const t = decodeVarint(buf, off);
        if (!t) break;
        const [tag, next] = t;
        const num = tag >>> 3;
        const wire = tag & 7;
        if (num === 0) break;
        if (wire === 0) {
          const v = decodeVarint(buf, next);
          if (!v) break;
          fields.push({ num, wire, val: v[0] });
          off = v[1];
        } else if (wire === 1) {
          off = next + 8;
        } else if (wire === 5) {
          off = next + 4;
        } else if (wire === 2) {
          const l = decodeVarint(buf, next);
          if (!l) break;
          const [len, start] = l;
          if (start + len > buf.length) break;
          fields.push({ num, wire, buf: buf.subarray(start, start + len) });
          off = start + len;
        } else {
          break;
        }
      }
      return fields;
    }

    const protoBuf = (fields, n) => fields.find((x) => x.num === n && x.buf)?.buf;
    const protoVal = (fields, n) => fields.find((x) => x.num === n && x.val !== undefined)?.val;
    const protoStr = (fields, n) => {
      const b = protoBuf(fields, n);
      return b ? Buffer.from(b.buffer, b.byteOffset, b.byteLength).toString('utf8').trim() : '';
    };
    const protoDur = (buf) => {
      if (!buf) return 0;
      const f = readProtoFields(buf);
      const sec = protoVal(f, 1) || 0;
      const nanos = protoVal(f, 2) || 0;
      if (sec > 86400 || nanos >= 1e9) return 0;
      const v = sec + nanos / 1e9;
      return Number.isFinite(v) && v > 0 ? v : 0;
    };

    function resolveTarget(convDir, summaryDbPath, req) {
      const directId = safeConvId(req?.conversationId);
      if (directId && fs.existsSync(path.join(convDir, directId + '.db'))) {
        return { conversationId: directId, title: String(req?.title || '').trim() };
      }
      const rawTitle = String(req?.title || '').trim();
      if (!DatabaseSync || !rawTitle || !fs.existsSync(summaryDbPath)) return null;
      let sdb;
      try {
        sdb = new DatabaseSync(summaryDbPath, { readOnly: true, timeout: 1500 });
        const cleanPrefix = rawTitle.endsWith('...') ? rawTitle.slice(0, -3).trim() : '';
        let rows = sdb
          .prepare('SELECT conversation_id, title, last_modified_time FROM conversation_summaries WHERE title = ? ORDER BY last_modified_time DESC LIMIT 8')
          .all(rawTitle);
        if (!rows.length) {
          rows = sdb
            .prepare('SELECT conversation_id, title, last_modified_time FROM conversation_summaries WHERE LOWER(TRIM(title)) = LOWER(TRIM(?)) ORDER BY last_modified_time DESC LIMIT 8')
            .all(rawTitle);
        }
        if (!rows.length && (cleanPrefix.length >= 4 || rawTitle.length >= 6)) {
          const pfx = cleanPrefix.length >= 4 ? cleanPrefix : rawTitle;
          rows = sdb
            .prepare('SELECT conversation_id, title, last_modified_time FROM conversation_summaries WHERE title LIKE ? ORDER BY last_modified_time DESC LIMIT 8')
            .all(pfx + '%');
        }
        let best = null;
        let bestMtime = -1;
        for (const r of rows) {
          const id = safeConvId(r.conversation_id);
          if (!id) continue;
          const dbFile = path.join(convDir, id + '.db');
          try {
            const st = fs.statSync(dbFile);
            if (st.mtimeMs > bestMtime) {
              bestMtime = st.mtimeMs;
              best = { conversationId: id, title: r.title || rawTitle };
            }
          } catch {}
        }
        return best;
      } catch {
        return null;
      } finally {
        try { sdb?.close(); } catch {}
      }
    }

    function readStats(convDir, summaryDbPath, req) {
      if (!DatabaseSync) {
        return { ok: false, error: 'SQLite runtime unavailable in this Electron build' };
      }
      const resolved = resolveTarget(convDir, summaryDbPath, req);
      if (!resolved) {
        return { ok: false, error: 'Active conversation not matched locally yet' };
      }
      const dbPath = path.join(convDir, resolved.conversationId + '.db');
      let st;
      try {
        st = fs.statSync(dbPath);
      } catch {
        return { ok: false, error: 'Conversation database not found' };
      }

      let db;
      try {
        db = new DatabaseSync(dbPath, { readOnly: true, timeout: 1500 });
        const steps = db.prepare('SELECT idx, step_type FROM steps WHERE step_type IN (14, 15) ORDER BY idx').all();
        const stepTurnIds = [];
        let turns = 0;
        for (const s of steps) {
          if (s.step_type === 14) turns++;
          else if (s.step_type === 15) stepTurnIds.push(Math.max(1, turns));
        }

        const gens = db.prepare('SELECT idx, data FROM gen_metadata ORDER BY idx').all();
        let inputTokens = 0, outputTokens = 0, cachedTokens = 0, thinkingTokens = 0, responseTokens = 0, totalTokens = 0;
        let requests = 0, lastContextTokens = 0, lastModel = '';
        const byModel = new Map(), byTurn = new Map(), reqSeries = [], firstTexts = [], tpsSamples = [];

        for (const row of gens) {
          const outer = readProtoFields(row.data);
          const f1 = protoBuf(outer, 1);
          if (!f1) continue;
          const w = readProtoFields(f1);
          const m19 = protoStr(w, 19);
          const l21 = protoStr(w, 21);
          const uBuf = protoBuf(w, 4);
          if (!uBuf) continue;
          const u = readProtoFields(uBuf);

          const sys = protoVal(u, 1) || 0;
          const rawIn = protoVal(u, 2) || 0;
          const out = protoVal(u, 3) || 0;
          const cached = protoVal(u, 5) || 0;
          const think = protoVal(u, 9) || 0;
          const resp = protoVal(u, 10) || 0;
          const generated = rawIn !== 0 || out !== 0 || cached !== 0;
          if ((!m19 && !l21 && !generated) || (!generated && sys + rawIn === 0)) continue;

          const gIdx = requests;
          requests++;
          const turnNo = stepTurnIds[gIdx] || Math.max(1, turns);
          const modelName = l21 || m19 || 'Unknown Model';
          const reqIn = sys + rawIn;
          const reqCtx = reqIn + cached;
          const reqTotal = reqCtx + out;

          inputTokens += reqIn;
          outputTokens += out;
          cachedTokens += cached;
          thinkingTokens += think;
          responseTokens += resp;
          totalTokens += reqTotal;
          lastContextTokens = reqCtx;
          lastModel = modelName;

          const mEntry = byModel.get(modelName) || { model: modelName, requests: 0, inputTokens: 0, outputTokens: 0, cachedTokens: 0, totalTokens: 0 };
          mEntry.requests++; mEntry.inputTokens += reqIn; mEntry.outputTokens += out; mEntry.cachedTokens += cached; mEntry.totalTokens += reqTotal;
          byModel.set(modelName, mEntry);

          const tEntry = byTurn.get(turnNo) || { turn: turnNo, requests: 0, inputTokens: 0, outputTokens: 0, cachedTokens: 0, totalTokens: 0 };
          tEntry.requests++; tEntry.inputTokens += reqIn; tEntry.outputTokens += out; tEntry.cachedTokens += cached; tEntry.totalTokens += reqTotal;
          byTurn.set(turnNo, tEntry);

          reqSeries.push({ req: requests, turn: turnNo, inputTokens: reqIn, outputTokens: out, cachedTokens: cached, totalTokens: reqTotal, contextTokens: reqCtx });
          const ttft = protoDur(protoBuf(w, 11));
          const streamSec = protoDur(protoBuf(w, 12));
          if (ttft > 0) firstTexts.push(ttft);
          if (resp >= 100 && streamSec >= 1) tpsSamples.push(resp / streamSec);
        }

        const median = (arr) => {
          if (!arr.length) return 0;
          const s = [...arr].sort((a, b) => a - b);
          const m = Math.floor(s.length / 2);
          return s.length % 2 === 0 ? (s[m - 1] + s[m]) / 2 : s[m];
        };

        const models = [...byModel.values()].sort((a, b) => b.totalTokens - a.totalTokens);
        const turnSeries = [...byTurn.values()].sort((a, b) => a.turn - b.turn);

        return {
          ok: true,
          conversationId: resolved.conversationId,
          title: resolved.title,
          mtimeMs: st.mtimeMs,
          size: st.size,
          turns: Math.max(turns, turnSeries.length),
          requests,
          inputTokens,
          outputTokens,
          cachedTokens,
          thinkingTokens,
          responseTokens,
          totalTokens,
          lastContextTokens,
          lastModel,
          medianTtftSec: median(firstTexts.slice(-10)),
          medianTps: median(tpsSamples.slice(-10)),
          models,
          turnSeries: turnSeries.slice(-28),
          reqSeries: reqSeries.slice(-28),
        };
      } catch (e) {
        return { ok: false, error: e?.message || 'Failed to read conversation stats' };
      } finally {
        try { db?.close(); } catch {}
      }
    }

    parentPort.on('message', (msg) => {
      try {
        const res = msg.op === 'resolve'
          ? resolveTarget(msg.convDir, msg.summaryDbPath, msg.req)
          : readStats(msg.convDir, msg.summaryDbPath, msg.req);
        parentPort.postMessage({ id: msg.id, ok: true, res });
      } catch (err) {
        parentPort.postMessage({ id: msg.id, ok: false, error: err?.message || 'Worker failure' });
      }
    });
  `;

  let statsWorker = null;
  let statsWorkerIdleTimer = 0;
  let statsWorkerSeq = 0;
  const statsWorkerPending = new Map();
  const statsCache = new Map();
  const resolveIdCache = new Map();
  const inFlightStats = new Map();
  const inFlightResolve = new Map();

  function terminateStatsWorker() {
    clearTimeout(statsWorkerIdleTimer);
    statsWorkerIdleTimer = 0;
    if (statsWorker) {
      try {
        statsWorker.terminate();
      } catch {}
      statsWorker = null;
    }
  }

  function bumpWorkerIdle() {
    clearTimeout(statsWorkerIdleTimer);
    if (!statsWorker) return;
    statsWorkerIdleTimer = setTimeout(() => {
      if (statsWorkerPending.size === 0) terminateStatsWorker();
    }, 30000);
    statsWorkerIdleTimer.unref?.();
  }

  function ensureStatsWorker() {
    if (!Worker) return null;
    if (statsWorker) {
      bumpWorkerIdle();
      return statsWorker;
    }
    const w = new Worker(SQLITE_WORKER_SOURCE, { eval: true });
    w.unref?.();
    w.on('message', (msg) => {
      const pending = statsWorkerPending.get(msg?.id);
      if (!pending) return;
      statsWorkerPending.delete(msg.id);
      bumpWorkerIdle();
      if (msg.ok) pending.resolve(msg.res);
      else pending.reject(new Error(msg.error || 'Worker failure'));
    });
    w.on('error', (err) => {
      for (const p of statsWorkerPending.values()) p.reject(err);
      statsWorkerPending.clear();
      if (statsWorker === w) statsWorker = null;
    });
    w.on('exit', () => {
      for (const p of statsWorkerPending.values()) p.reject(new Error('Stats worker exited'));
      statsWorkerPending.clear();
      if (statsWorker === w) statsWorker = null;
    });
    statsWorker = w;
    bumpWorkerIdle();
    return w;
  }

  function runSqliteWorkerOp(op, req) {
    const w = ensureStatsWorker();
    if (!w) return Promise.resolve(null);
    return new Promise((resolve, reject) => {
      const id = ++statsWorkerSeq;
      statsWorkerPending.set(id, { resolve, reject });
      w.postMessage({ id, op, convDir: agyConvDir(), summaryDbPath: agySummaryDbPath(), req });
    });
  }

  async function resolveConversationIdFast(req) {
    const directId = safeConvId(req?.conversationId);
    if (directId) {
      try {
        await fs.promises.access(path.join(agyConvDir(), directId + '.db'));
        return { conversationId: directId, title: String(req?.title || '').trim() };
      } catch {}
    }
    const rawTitle = String(req?.title || '').trim();
    if (!rawTitle) return null;
    const cached = resolveIdCache.get(rawTitle);
    if (cached && Date.now() - cached.at < 2500) return cached.val;

    if (inFlightResolve.has(rawTitle)) return inFlightResolve.get(rawTitle);
    const p = runSqliteWorkerOp('resolve', { title: rawTitle })
      .then((res) => {
        if (resolveIdCache.size > 48) {
          const oldest = resolveIdCache.keys().next().value;
          if (oldest) resolveIdCache.delete(oldest);
        }
        resolveIdCache.set(rawTitle, { at: Date.now(), val: res || null });
        return res || null;
      })
      .finally(() => inFlightResolve.delete(rawTitle));
    inFlightResolve.set(rawTitle, p);
    return p;
  }

  async function getConversationStatsAsync(req) {
    const resolved = await resolveConversationIdFast(req);
    if (!resolved?.conversationId) {
      return { ok: false, error: 'Active conversation not matched locally yet' };
    }
    const id = resolved.conversationId;
    const dbPath = path.join(agyConvDir(), id + '.db');
    let st;
    try {
      st = await fs.promises.stat(dbPath);
    } catch {
      return { ok: false, error: 'Conversation database not found' };
    }

    const cached = statsCache.get(id);
    const ledger = readQuotaLedger();
    if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
      return { ...cached.data, title: resolved.title || cached.data.title, trackedQuota: ledger[id] || null };
    }

    if (inFlightStats.has(id)) return inFlightStats.get(id);
    const job = runSqliteWorkerOp('stats', resolved)
      .then((res) => {
        if (!res) return { ok: false, error: 'SQLite worker unavailable' };
        if (res.ok) {
          const { mtimeMs, size, ...payload } = res;
          if (statsCache.size >= 24) {
            const oldest = statsCache.keys().next().value;
            if (oldest) statsCache.delete(oldest);
          }
          statsCache.set(id, { mtimeMs: mtimeMs || st.mtimeMs, size: size || st.size, data: payload });
          return { ...payload, trackedQuota: readQuotaLedger()[id] || null };
        }
        return res;
      })
      .finally(() => inFlightStats.delete(id));
    inFlightStats.set(id, job);
    return job;
  }

  ipcMain.handle('theme-plus:resolve-chat-id', async (event, req) => {
    assertOrigin(event);
    return resolveConversationIdFast(req);
  });

  ipcMain.handle('theme-plus:get-chat-stats', async (event, req) => {
    assertOrigin(event);
    return getConversationStatsAsync(req);
  });

  ipcMain.handle('theme-plus:record-chat-quota', (event, payload) => {
    assertOrigin(event);
    const id = safeConvId(payload?.conversationId);
    if (!id) return null;
    const weeklyDelta = Math.max(0, Math.min(100, Number(payload?.weeklyDelta) || 0));
    const fiveHourDelta = Math.max(0, Math.min(100, Number(payload?.fiveHourDelta) || 0));
    const ledger = readQuotaLedger();
    if (weeklyDelta <= 0 && fiveHourDelta <= 0) return ledger[id] || null;

    const cur = ledger[id] || { weeklyUsed: 0, fiveHourUsed: 0, byFamily: {}, updatedAt: 0 };
    cur.weeklyUsed = Number((Number(cur.weeklyUsed || 0) + weeklyDelta).toFixed(2));
    cur.fiveHourUsed = Number((Number(cur.fiveHourUsed || 0) + fiveHourDelta).toFixed(2));
    const fam = String(payload?.family || 'Model').slice(0, 32);
    const famEntry = cur.byFamily[fam] || { weekly: 0, fiveHour: 0 };
    famEntry.weekly = Number((Number(famEntry.weekly || 0) + weeklyDelta).toFixed(2));
    famEntry.fiveHour = Number((Number(famEntry.fiveHour || 0) + fiveHourDelta).toFixed(2));
    cur.byFamily[fam] = famEntry;
    cur.updatedAt = Date.now();
    ledger[id] = cur;

    // Keep ledger bounded to most recent 120 conversations
    const keys = Object.keys(ledger);
    if (keys.length > 120) {
      keys
        .sort((a, b) => (ledger[b]?.updatedAt || 0) - (ledger[a]?.updatedAt || 0))
        .slice(120)
        .forEach((k) => delete ledger[k]);
    }
    scheduleQuotaLedgerFlush();
    return cur;
  });

  const hubFocusListenersInstalled = { done: false };
  const trackedHubWins = new WeakSet();
  const hubFocusTargets = new Set();

  function isHubWindowActive(win) {
    if (!win || win.isDestroyed?.()) return false;
    const focused = typeof win.isFocused === 'function' ? win.isFocused() : true;
    const minimized = typeof win.isMinimized === 'function' ? win.isMinimized() : false;
    const visible = typeof win.isVisible === 'function' ? win.isVisible() : true;
    return Boolean(focused && !minimized && visible);
  }

  function broadcastHubFocus() {
    for (const entry of [...hubFocusTargets]) {
      if (!entry.wc || entry.wc.isDestroyed?.() || !entry.win || entry.win.isDestroyed?.()) {
        hubFocusTargets.delete(entry);
        continue;
      }
      const next = isHubWindowActive(entry.win);
      if (next !== entry.last) {
        entry.last = next;
        try {
          entry.wc.send('theme-plus:window-focus', next);
        } catch {}
      }
    }
  }

  function registerHubFocusWatch(win, webContents) {
    if (!win || win.isDestroyed?.() || !webContents || webContents.isDestroyed?.()) return;
    let existing = null;
    for (const e of hubFocusTargets) {
      if (e.wc === webContents) {
        existing = e;
        break;
      }
    }
    if (!existing) {
      hubFocusTargets.add({ win, wc: webContents, last: isHubWindowActive(win) });
    } else {
      existing.win = win;
    }
    if (!hubFocusListenersInstalled.done) {
      hubFocusListenersInstalled.done = true;
      try {
        agyUtils?.onHubWindowFocusChange?.(() => broadcastHubFocus());
      } catch {}
    }
    if (!trackedHubWins.has(win)) {
      trackedHubWins.add(win);
      for (const evName of ['focus', 'blur', 'minimize', 'restore', 'hide', 'show']) {
        try {
          win.on?.(evName, broadcastHubFocus);
        } catch {}
      }
    }
  }

  ipcMain.handle('theme-plus:get-window-focused', (event) => {
    assertOrigin(event);
    const win = resolveSenderWindow(event);
    registerHubFocusWatch(win, event?.sender);
    return isHubWindowActive(win);
  });

  ipcMain.handle('theme-plus:sync-window-chrome', (event, opts) => {
    assertOrigin(event);
    const win = resolveSenderWindow(event);
    if (!win || win.isDestroyed?.()) return false;
    registerHubFocusWatch(win, event?.sender);
    const bgHex = sanitizeHex(opts?.backgroundColor);
    const overlayColor = opts?.overlayColor === 'transparent' ? '#00000000' : sanitizeHex(opts?.overlayColor) || '#00000000';
    const symbolColor = sanitizeHex(opts?.symbolColor) || '#e4e4e7';
    const rawH = Number(opts?.height);
    const height = Number.isFinite(rawH) && rawH >= 28 && rawH <= 64 ? Math.round(rawH) : undefined;
    try {
      if (bgHex) {
        agyUtils?.setHubCurtainColor?.(win, bgHex);
        if (typeof win.setBackgroundColor === 'function') {
          win.setBackgroundColor(bgHex);
        }
      }
    } catch {}
    try {
      const hasCustomControls = Boolean(agyUtils?.hasCustomWindowControls?.(win));
      if (process.platform !== 'darwin' && !hasCustomControls && typeof win.setTitleBarOverlay === 'function') {
        const payload = height ? { color: overlayColor, symbolColor, height } : { color: overlayColor, symbolColor };
        win.setTitleBarOverlay(payload);
      }
    } catch {}
    return true;
  });
})();
