/*
 * Antigravity Theme+ — Renderer Engine (Themes, Glassmorphism, Wallpapers, Layout, Usage Widget)
 * Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(() => {
  'use strict';

  if (window.self !== window.top) return;
  if (window.__agyThemePlusInstalled) return;
  window.__agyThemePlusInstalled = true;

  const ipc = typeof electron_1 !== 'undefined' ? electron_1.ipcRenderer : null;
  const windowAPI = typeof electronNativeAPI !== 'undefined' ? electronNativeAPI : window.electronNative;
  const isMac =
    typeof navigator !== 'undefined' &&
    (/(Mac|iPhone|iPad|iPod)/i.test(navigator.platform || '') || /Mac/i.test(navigator.userAgent || ''));

  const PRESETS = [
    {
      id: 'glass-dark',
      name: 'Glassmorphism Frost',
      tag: 'Glass',
      light: false,
      gutter: '#0e1118',
      sidebar: '#131722',
      surface: '#161b26',
      panel: '#141923',
      card: '#1d2333',
      fg: '#eef2f8',
      muted: '#9ba8be',
      accent: '#60a5fa',
      borderRgb: '255, 255, 255',
      ambient: 'radial-gradient(circle at 18% 20%, rgba(56, 189, 248, 0.16), transparent 45%), radial-gradient(circle at 82% 78%, rgba(139, 92, 246, 0.16), transparent 48%), linear-gradient(135deg, #0b0f17 0%, #111827 55%, #0d1320 100%)',
        },
    {
      id: 'vscode-dark',
      name: 'Studio Dark',
      tag: 'Classic',
      light: false,
      gutter: '#181818',
      sidebar: '#181818',
      surface: '#1f1f1f',
      panel: '#181818',
      card: '#242426',
      fg: '#cccccc',
      muted: '#969696',
      accent: '#0078d4',
      borderRgb: '255, 255, 255',
      ambient: 'linear-gradient(180deg, #181818 0%, #1f1f1f 100%)',
        },
    {
      id: 'midnight-oled',
      name: 'Midnight Obsidian',
      tag: 'Dark',
      light: false,
      gutter: '#07090e',
      sidebar: '#0b0e16',
      surface: '#0d111a',
      panel: '#0b0e16',
      card: '#141926',
      fg: '#e6edf7',
      muted: '#8b99b0',
      accent: '#38bdf8',
      borderRgb: '186, 210, 255',
      ambient: 'radial-gradient(circle at 75% 15%, rgba(56, 189, 248, 0.11), transparent 42%), linear-gradient(160deg, #07090e 0%, #0d111a 100%)',
        },
    {
      id: 'tokyo-night',
      name: 'Twilight Indigo',
      tag: 'Dark',
      light: false,
      gutter: '#13141c',
      sidebar: '#16161e',
      surface: '#1a1b26',
      panel: '#16161e',
      card: '#222436',
      fg: '#c0caf5',
      muted: '#7a88b8',
      accent: '#7aa2f7',
      borderRgb: '169, 177, 214',
      ambient: 'radial-gradient(circle at 20% 80%, rgba(122, 162, 247, 0.14), transparent 45%), linear-gradient(135deg, #13141c 0%, #1a1b26 100%)',
        },
    {
      id: 'catppuccin-mocha',
      name: 'Velvet Mocha',
      tag: 'Dark',
      light: false,
      gutter: '#11111b',
      sidebar: '#181825',
      surface: '#1e1e2e',
      panel: '#181825',
      card: '#262639',
      fg: '#cdd6f4',
      muted: '#9399b2',
      accent: '#cba6f7',
      borderRgb: '205, 214, 244',
      ambient: 'radial-gradient(circle at 80% 20%, rgba(203, 166, 247, 0.13), transparent 45%), linear-gradient(145deg, #11111b 0%, #1e1e2e 100%)',
        },
    {
      id: 'glass-light',
      name: 'Glassmorphism Light',
      tag: 'Glass',
      light: true,
      gutter: '#e2e8f0',
      sidebar: '#f1f5f9',
      surface: '#f8fafc',
      panel: '#f1f5f9',
      card: '#ffffff',
      fg: '#0f172a',
      muted: '#475569',
      accent: '#2563eb',
      borderRgb: '15, 23, 42',
      ambient: 'radial-gradient(circle at 15% 20%, rgba(59, 130, 246, 0.16), transparent 45%), radial-gradient(circle at 85% 80%, rgba(236, 72, 153, 0.12), transparent 45%), linear-gradient(135deg, #e2e8f0 0%, #f8fafc 100%)',
        },
    {
      id: 'vscode-light',
      name: 'Studio Light',
      tag: 'Classic',
      light: true,
      gutter: '#ebebeb',
      sidebar: '#f3f3f3',
      surface: '#ffffff',
      panel: '#f3f3f3',
      card: '#f8f8f8',
      fg: '#1f2328',
      muted: '#59636e',
      accent: '#0066b8',
      borderRgb: '15, 23, 42',
      ambient: 'linear-gradient(180deg, #ebebeb 0%, #f8f8f8 100%)',
        },
  ];

  const DEFAULT_PREFS = {
    themeEnabled: true,
    preset: 'glass-dark',
    customAccent: '',
    enabled: true,
    activeId: null,
    scope: 'full', // 'full' | 'main'
    opacity: 26,
    blur: 0,
    brightness: 95,
    saturate: 105,
    fit: 'cover',
    position: 'center',
    vsCodeBorders: true,
    borderStyle: 'vscode',
    panelGap: 4,
    panelRadius: 8,
    glassMode: true,
    sidebarOpacity: 68,
    panelOpacity: 62,
    glassBlur: 14,
    chatBarGlass: true,
    chatBarOpacity: 72,
    chatBarBlur: 16,
    frostSnowEnabled: true,
    frostSnowMode: 'original',
    floatingUpperbar: true,
    typingAnimation: true,
    showUsageButton: true,
    showStatsButton: true,
    usageChipFilter: 'both',
    usageRefreshSeconds: 15,
    autoRandomOnLaunch: false,
    rotateSeconds: 0,
    paused: false,
      };

  let prefs = { ...DEFAULT_PREFS };
  let items = [];
  let alive = true;
  let open = false;
  let usageOpen = false;
  let activeTab = 'theme';
  let host;
  let shadow;
  let styleEl;
  let stageEl;
  let mediaEl;
  let mediaScrimEl = null;
  let videoBlurTimer = 0;
  let videoWindowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
  let videoCapsPromise = null;
  let videoConvertJob = null;
  let convertingVideoId = '';
  let videoToastEl = null;
  let videoToastTimer = 0;
  let shell;
  let observer;
  let layoutTimer = 0;
  let rotateTimer = 0;
  let saveTimer = 0;
  let originalChrome = null;
  let unhookAgents = null;
  let chromeSignature = '';
  let usagePinned = false;
  let usageHoverTimer = 0;
  let usageCloseTimer = 0;
  let panelCloseTimer = 0;
  let lastTypedRowEl = null;
  let lastTypedTitle = '';
  let typingRaf = 0;
  let typingCleanup = null;
  let frostHost = null;
  let frostShadow = null;
  let frostSlots = [];
  let frostRaf = 0;
  let frostLastTick = 0;
  let frostLastRender = 0;
  let frostBusyUntil = 0;
  let frostOccluders = [];
  let frostOccludersDirty = true;
  let frostComposerObs = null;
  let portalObserver = null;

  const cleanups = [];
  const blobCache = new Map();
  const loadingMedia = new Map();
  const videoConvertTried = new Set();
  const modeNodes = new Map();
  let prevTagged = new Map();
  let lastCssText = '';
  let lastThemeFlags = '';
  let applyThemeRaf = 0;
  let lastStageSig = '';
  let lastMediaSig = '';
  let lastUsageChipHtml = '';
  let layoutRaf = 0;
  let resizeRaf = 0;

  // Usage state
  let quota = [];
  let quotaPlan = '';
  let quotaAt = 0;
  let quotaFailed = false;
  let quotaLoading = false;
  let quotaTimer = 0;
  let quotaRetryTimer = 0;
  let quotaSeq = 0;
  let quotaAbort = null;
  let csrf = '';
  let lastAgents = 0;
  let statsOpen = false;
  let statsLoading = false;
  let statsData = null;
  let statsMode = 'turns';
  let activeChatId = '';
  let activeChatTitle = '';
  let resolveInFlight = null;
  let lastResolveKey = '';
  let lastResolveFailAt = 0;
  let statsButtons = [];
  let statsAnchorBtn = null;
  let lastQuotaSnapshot = new Map();

  function listen(el, name, fn, options) {
    el.addEventListener(name, fn, options);
    cleanups.push(() => el.removeEventListener(name, fn, options));
      }

  function make(tag, attrs = {}, text = '') {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
        }
    if (text) el.textContent = text;
    return el;
      }

  function getPreset() {
    return PRESETS.find((p) => p.id === prefs.preset) || PRESETS[0];
      }

  function hostIsLight() {
    if (shell?.closest?.('.light') || (document.querySelector('#root .light') && !document.querySelector('#root .dark'))) {
      return true;
        }
    const bg = getComputedStyle(shell || document.body).getPropertyValue('--background').trim();
    const hex = bg.match(/^#([0-9a-f]{3,8})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3) h = h.replace(/./g, (c) => c + c);
      if (h.length >= 6) {
        const r = parseInt(h.slice(0, 2), 16);
        const g = parseInt(h.slice(2, 4), 16);
        const b = parseInt(h.slice(4, 6), 16);
        return 0.299 * r + 0.587 * g + 0.114 * b > 128;
          }
        }
    const rgb = bg.match(/rgb\w*\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
    if (rgb) return 0.299 * rgb[1] + 0.587 * rgb[2] + 0.114 * rgb[3] > 128;
    return false;
      }

  function palette() {
    const preset = getPreset();
    const light = prefs.themeEnabled ? preset.light : hostIsLight();
    const accent = prefs.themeEnabled && prefs.customAccent ? prefs.customAccent : preset.accent;
    const borderRgb = preset.borderRgb || (light ? '15, 23, 42' : '255, 255, 255');
    const borderAlpha =
      prefs.borderStyle === 'subtle' ? (light ? 0.08 : 0.07) : prefs.borderStyle === 'crisp' ? (light ? 0.24 : 0.22) : light ? 0.14 : 0.12;
    const strongBorderAlpha = Math.min(0.4, borderAlpha + 0.08);

    return {
      ...preset,
      light,
      accent,
      border: `rgba(${borderRgb}, ${borderAlpha})`,
      borderStrong: `rgba(${borderRgb}, ${strongBorderAlpha})`,
      borderSubtle: `rgba(${borderRgb}, ${Math.max(0.04, borderAlpha * 0.65).toFixed(3)})`,
      glassHighlight: light ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.08)',
      shadow: light ? '0 10px 30px rgba(15, 23, 42, 0.09)' : '0 12px 36px rgba(0, 0, 0, 0.48)',
        };
      }

  function queueSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!ipc) return;
      ipc
        .invoke('theme-plus:save-prefs', prefs)
        .then((saved) => {
          if (saved) prefs = { ...DEFAULT_PREFS, ...saved };
            })
        .catch((err) => showError(err?.message || 'Could not save preferences'));
        }, 120);
      }

  function showError(msg) {
    const err = shadow?.querySelector('.error-banner');
    if (!err) return;
    err.textContent = msg || '';
    err.hidden = !msg;
      }

  async function ensureMediaUrl(id) {
    if (!id || !ipc) return null;
    if (blobCache.has(id)) return blobCache.get(id);
    if (loadingMedia.has(id)) return loadingMedia.get(id);

    const p = ipc
      .invoke('theme-plus:read-media', id)
      .then((res) => {
        const bytes = res.bytes instanceof Uint8Array ? res.bytes : new Uint8Array(res.bytes);
        const blob = new Blob([bytes], { type: res.mime });
        const url = URL.createObjectURL(blob);
        const entry = {
          url,
          mime: res.mime,
          kind: res.mime.startsWith('video/') ? 'video' : 'image',
          optimized: Boolean(res.optimized),
          codec: String(res.codec || ''),
          fps: Number(res.fps) || 0,
          width: Number(res.width) || 0,
          height: Number(res.height) || 0,
        };
        blobCache.set(id, entry);
        loadingMedia.delete(id);
        return entry;
          })
      .catch((err) => {
        loadingMedia.delete(id);
        throw err;
          });

    loadingMedia.set(id, p);
    return p;
      }

  function revokeUnusedUrls() {
    const valid = new Set(items.map((x) => x.id));
    for (const [id, entry] of blobCache.entries()) {
      if (!valid.has(id)) {
        try {
          URL.revokeObjectURL(entry.url);
            } catch {}
        blobCache.delete(id);
          }
        }
      }

  function getActiveItem() {
    if (!prefs.enabled || !prefs.activeId) return null;
    return items.find((i) => i.id === prefs.activeId) || null;
      }

  function pickRandomItem(excludeCurrent = true) {
    if (!items.length) return null;
    const pool = excludeCurrent && items.length > 1 ? items.filter((i) => i.id !== prefs.activeId) : items;
    return pool[Math.floor(Math.random() * pool.length)] || items[0];
      }

  function resetRotationTimer() {
    clearInterval(rotateTimer);
    rotateTimer = 0;
    if (!alive || !prefs.enabled || !prefs.rotateSeconds || items.length < 2) return;
    rotateTimer = setInterval(() => {
      if (document.hidden || !prefs.enabled || items.length < 2) return;
      const next = pickRandomItem(true);
      if (next) {
        prefs.activeId = next.id;
        syncAll();
        queueSave();
          }
        }, prefs.rotateSeconds * 1000);
      }

  function setModeClasses(light, restoreOriginal) {
    for (const e of modeNodes.keys()) {
      if (!e.isConnected) modeNodes.delete(e);
    }
    const names = ['dark', 'light', 'dark-theme', 'light-theme', 'theme-dark', 'theme-light'];
    if (restoreOriginal) {
      for (const [e, old] of modeNodes) {
        if (e.isConnected) {
          const oldSet = new Set(old);
          for (const n of names) {
            if (oldSet.has(n) && !e.classList.contains(n)) e.classList.add(n);
            else if (!oldSet.has(n) && e.classList.contains(n)) e.classList.remove(n);
          }
        }
      }
      modeNodes.clear();
      return;
    }
    const desiredMode = light ? 'light' : 'dark';
    const root = document.getElementById('root');
    const nodes = root ? [document.body, ...root.querySelectorAll('.dark, .light')] : [document.body];
    for (const e of nodes) {
      if (!modeNodes.has(e)) {
        modeNodes.set(
          e,
          names.filter((c) => e.classList.contains(c))
        );
      }
      const wanted =
        e === document.body
          ? new Set([desiredMode, light ? 'light-theme' : 'dark-theme', light ? 'theme-light' : 'theme-dark'])
          : new Set([desiredMode]);
      for (const n of names) {
        const has = e.classList.contains(n);
        const want = wanted.has(n);
        if (want && !has) e.classList.add(n);
        else if (!want && has) e.classList.remove(n);
      }
    }
  }

  /**
   * Dynamically identifies Upperbar, Sidebar, Main Chat Sheet, Aux/Editor Pane,
   * floating header toggle controls, inner inset boxes, code blocks, and resize sashes.
   */
  /**
   * Dynamically identifies Upperbar, Sidebar, Main Chat Sheet, Aux/Editor Pane,
   * multi-pane chat splits, inner inset boxes, code blocks, and resize sashes.
   * Uses a two-phase READ -> diff-WRITE pass so steady-state updates cause zero DOM thrashing.
   */
  function tagPanels() {
    const nextTags = new Map();
    const mark = (el, attr, val = '1') => {
      if (!el || el.nodeType !== 1) return;
      let m = nextTags.get(el);
      if (!m) {
        m = new Map();
        nextTags.set(el, m);
      }
      m.set(attr, val);
    };

    // === PHASE 1: READ & CLASSIFY (zero DOM attribute writes) ===
    const vw = window.innerWidth || 1200;
    const insetShell = document.querySelector('.agy-inset-shell');
    const shellEl = document.querySelector('.agy-shell');
    let upperBar = null;
    const upperCandidates = [
      shellEl?.querySelector(':scope > .shrink-0'),
      insetShell?.previousElementSibling,
      document.querySelector('#root > div > div:first-child'),
    ].filter(Boolean);
    for (const cand of upperCandidates) {
      if (cand === insetShell || cand.contains(insetShell)) continue;
      const r = cand.getBoundingClientRect();
      if (r.top >= -2 && r.top <= 16 && r.height >= 24 && r.height <= 56 && r.width > vw * 0.6) {
        upperBar = cand;
        mark(cand, 'data-tp-upperbar', '1');
        break;
      }
    }

    // 1b. Detect custom top-right window controls (rendered via React portal on document.body as [data-testid="custom-window-controls"] or inside header)
    for (const grp of document.querySelectorAll('[data-testid="custom-window-controls"], [data-window-controls]')) {
      mark(grp, 'data-tp-win-controls', '1');
      for (const b of grp.querySelectorAll('button, [role="button"]')) {
        mark(b, 'data-tp-win-btn', '1');
      }
    }
    const winControlRe = /\b(minimize|maximize|unmaximize|restore|close(\s+window)?)\b/i;
    const topScopes = new Set(
      [upperBar, document.querySelector('#root > div > div:first-child')].filter(Boolean)
    );
    const btnPool = new Set();
    for (const sc of topScopes) {
      for (const b of sc.querySelectorAll('button, [role="button"]')) btnPool.add(b);
    }
    const rootShell = document.querySelector('#root > div');
    if (rootShell) {
      for (const ch of rootShell.children) {
        if (ch === insetShell || ch.contains(insetShell) || ch === upperBar) continue;
        for (const b of ch.querySelectorAll('button, [role="button"]')) btnPool.add(b);
      }
    }
    const winBtns = [];
    for (const btn of btnPool) {
      if (btn.closest('#agy-tp-controls, #agy-tp-frost-host, [data-testid="custom-window-controls"]')) continue;
      const label = `${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''} ${btn.getAttribute('data-testid') || ''}`;
      if (!winControlRe.test(label)) continue;
      const r = btn.getBoundingClientRect();
      if (r.width < 12 || r.height < 12 || r.width > 72 || r.height > 48) continue;
      if (r.top > 56 || r.right < vw - 260) continue;
      mark(btn, 'data-tp-win-btn', '1');
      winBtns.push(btn);
    }
    if (winBtns.length > 0) {
      const parentCounts = new Map();
      for (const b of winBtns) {
        const p = b.parentElement;
        if (p) parentCounts.set(p, (parentCounts.get(p) || 0) + 1);
      }
      for (const [grp, count] of parentCounts.entries()) {
        const grpBtns = grp.querySelectorAll('button, [role="button"]');
        if (count >= 2 && grpBtns.length <= 5) {
          mark(grp, 'data-tp-win-controls', '1');
          for (const b of grpBtns) mark(b, 'data-tp-win-btn', '1');
        }
      }
    }

    if (insetShell) {
      mark(insetShell, 'data-tp-group', 'root');

      const sheetEl = insetShell.querySelector('.agy-sheet');
      const sidebarSplit = insetShell.querySelector('[data-testid="sidebar-split"]');
      const auxSplit = insetShell.querySelector('[data-testid="aux-pane-split"]');
      const auxBodyEl = insetShell.querySelector('[data-side-panel-body]');
      if (auxBodyEl) mark(auxBodyEl, 'data-tp-aux-body', '1');
      const hasHole = Boolean(document.querySelector('[data-browser-hole]'));
      const nextHole = hasHole ? '1' : '0';
      if (document.body && document.body.dataset.tpHole !== nextHole) {
        document.body.dataset.tpHole = nextHole;
      }

      const sidebarClosed = sheetEl?.hasAttribute('data-sidebar-closed')
        ? sheetEl.getAttribute('data-sidebar-closed') === 'true'
        : false;

      if (sidebarSplit) {
        mark(sidebarSplit, 'data-tp-split', 'sidebar');
        for (const child of sidebarSplit.children) {
          if (child.hasAttribute('data-split-sash') || child.getAttribute('role') === 'separator') {
            mark(child, 'data-tp-sash', '1');
          } else if (sheetEl && child.contains(sheetEl)) {
            mark(child, 'data-tp-main-wrap', '1');
            let cur = sheetEl.parentElement;
            while (cur && cur !== child) {
              mark(cur, 'data-tp-main-wrap', '1');
              cur = cur.parentElement;
            }
          } else {
            const isCollapsed = sidebarClosed || child.getBoundingClientRect().width < 20;
            mark(child, isCollapsed ? 'data-tp-collapsed' : 'data-tp-pane', isCollapsed ? '1' : 'sidebar');
          }
        }
      } else {
        const sidebarEl =
          insetShell.querySelector('[aria-label="Sidebar"]') ||
          insetShell.querySelector('nav.bg-sidebar') ||
          insetShell.querySelector('.bg-sidebar');
        if (sidebarEl && !sidebarClosed && sidebarEl.getBoundingClientRect().width >= 20) {
          let cur = sidebarEl;
          while (cur.parentElement && cur.parentElement !== insetShell && !(sheetEl && cur.parentElement.contains(sheetEl))) {
            cur = cur.parentElement;
          }
          mark(cur, 'data-tp-pane', 'sidebar');
        }
      }

      const isVisibleEl = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 20 && r.height >= 20;
      };
      const tilingPanes = [...insetShell.querySelectorAll('[data-tiling-pane]')].filter(isVisibleEl);
      const hasTilingSplit = tilingPanes.length >= 2;
      const tilingWrap = hasTilingSplit ? tilingPanes[0].parentElement : null;
      const mainLeafPanes = new Set();

      if (hasTilingSplit && tilingWrap) {
        mark(tilingWrap, 'data-tp-tiling-wrap', '1');
        mark(tilingWrap, 'data-tp-main-wrap', '1');
        for (const tp of tilingPanes) {
          mark(tp, 'data-tp-tiling-pane', '1');
          if (!tp.hasAttribute('data-edge-left')) mark(tp, 'data-tp-pad-l', '1');
          if (!tp.hasAttribute('data-edge-right')) mark(tp, 'data-tp-pad-r', '1');
          if (tp.getAttribute('data-tiling-pane') !== 'top') mark(tp, 'data-tp-pad-t', '1');
          if (!tp.hasAttribute('data-edge-bottom')) mark(tp, 'data-tp-pad-b', '1');
          const card = tp.querySelector(':scope > [data-pane-id]') || tp.firstElementChild;
          if (card) {
            mark(card, 'data-tp-tiling-card', '1');
            mainLeafPanes.add(card);
          }
          for (const ph of tp.querySelectorAll('[data-testid="pane-title-bar"]')) {
            mark(ph, 'data-tp-chat-header', '1');
          }
        }
        for (const sp of tilingWrap.querySelectorAll(':scope > [data-testid="tiling-splitter"]')) {
          mark(sp, 'data-tp-tiling-sash', '1');
        }
      }

      const countVisibleChats = (rootNode) => {
        if (!rootNode) return 0;
        const bodies = [...rootNode.querySelectorAll('[data-main-content-body]')].filter(isVisibleEl);
        const headers = [...rootNode.querySelectorAll('[data-main-content-header="true"]')].filter(isVisibleEl);
        return Math.max(bodies.length, headers.length);
      };
      const tagChatTree = (node) => {
        if (!node) return;
        if (hasTilingSplit && tilingWrap && node.contains(tilingWrap)) {
          let cur = tilingWrap.parentElement;
          mark(node, 'data-tp-main-wrap', '1');
          while (cur && cur !== node) {
            mark(cur, 'data-tp-main-wrap', '1');
            cur = cur.parentElement;
          }
          return;
        }
        const chatCount = countVisibleChats(node);
        if (chatCount <= 1) {
          mark(node, 'data-tp-pane', 'main');
          mainLeafPanes.add(node);
          return;
        }
        const activeChildren = [];
        for (const ch of node.children) {
          if (countVisibleChats(ch) > 0 && isVisibleEl(ch)) activeChildren.push(ch);
        }
        if (activeChildren.length < 2) {
          mark(node, 'data-tp-main-wrap', '1');
          if (activeChildren.length === 1) tagChatTree(activeChildren[0]);
          else {
            mark(node, 'data-tp-pane', 'main');
            mainLeafPanes.add(node);
          }
          return;
        }
        const r0 = activeChildren[0].getBoundingClientRect();
        const r1 = activeChildren[1].getBoundingClientRect();
        const dir = Math.abs(r1.left - r0.left) >= Math.abs(r1.top - r0.top) ? 'row' : 'col';
        mark(node, 'data-tp-split', 'chat');
        mark(node, 'data-tp-split-dir', dir);
        mark(node, 'data-tp-main-wrap', '1');

        let followIdx = 0;
        for (const ch of node.children) {
          const cr = ch.getBoundingClientRect();
          const isExplicitSash = ch.hasAttribute('data-split-sash') || ch.getAttribute('role') === 'separator';
          const isThinDivider =
            !ch.querySelector('[data-main-content-body], [data-main-content-header], button, textarea, [contenteditable="true"]') &&
            ((dir === 'row' && cr.width > 0 && cr.width <= 14 && cr.height >= 40) ||
              (dir === 'col' && cr.height > 0 && cr.height <= 14 && cr.width >= 40));
          if (isExplicitSash || isThinDivider) {
            mark(ch, 'data-tp-sash', '1');
            mark(ch, 'data-tp-sash-dir', dir === 'col' ? 'h' : 'v');
          } else if (activeChildren.includes(ch)) {
            if (followIdx > 0) mark(ch, 'data-tp-chat-follow', dir);
            followIdx++;
            tagChatTree(ch);
          } else if (cr.width < 14 || cr.height < 14) {
            mark(ch, 'data-tp-collapsed', '1');
          }
        }
      };

      if (auxSplit && sheetEl) {
        mark(sheetEl, 'data-tp-sheet-host', '1');
        mark(auxSplit, 'data-tp-split', 'aux');
        for (const child of auxSplit.children) {
          if (child.hasAttribute('data-split-sash') || child.getAttribute('role') === 'separator') {
            mark(child, 'data-tp-sash', '1');
          } else if (child.querySelector('[data-main-content-body], [data-main-content-header]')) {
            tagChatTree(child);
          } else if (
            child.matches('[data-aux-pane-open], [data-side-panel-open]') ||
            child.querySelector('[data-aux-pane-open], [data-side-panel-open], [data-side-panel-body], [data-side-panel-strip]')
          ) {
            const stateEl = child.matches('[data-aux-pane-open], [data-side-panel-open]')
              ? child
              : child.querySelector('[data-aux-pane-open], [data-side-panel-open]');
            const auxOpen = stateEl
              ? stateEl.getAttribute('data-aux-pane-open') === 'true' ||
                stateEl.getAttribute('data-side-panel-open') === 'true'
              : child.getBoundingClientRect().width >= 20 && child.getBoundingClientRect().left < vw - 20;
            mark(child, auxOpen ? 'data-tp-pane' : 'data-tp-collapsed', auxOpen ? 'aux' : '1');
          }
        }
      } else if (sheetEl) {
        tagChatTree(sheetEl);
      }

      for (const mainBody of insetShell.querySelectorAll('[data-main-content-body]')) {
        let cur = mainBody;
        while (cur && cur !== insetShell) {
          if (mainLeafPanes.has(cur) || cur === tilingWrap) break;
          mark(cur, 'data-tp-sheet-inner', '1');
          cur = cur.parentElement;
        }
      }

      for (const child of insetShell.children) {
        if (child === sidebarSplit || child.contains(sheetEl)) continue;
        if (child.querySelector('[data-testid="toggle-aux-sidebar"]')) {
          mark(child, 'data-tp-right-cluster', '1');
        } else if (
          child.querySelector('[data-testid="sidebar-toggle"], [data-testid="app-icon-new-conversation-button"]')
        ) {
          mark(child, 'data-tp-left-cluster', '1');
        }
      }

      for (const chatHeader of insetShell.querySelectorAll('[data-main-content-header="true"], [data-testid="pane-title-bar"]')) {
        mark(chatHeader, 'data-tp-chat-header', '1');
      }
      for (const auxHeader of insetShell.querySelectorAll('[data-side-panel-strip="true"]')) {
        mark(auxHeader, 'data-tp-aux-header', '1');
      }

      if (sheetEl) {
        const handledSurfaces = new Set();
        for (const pre of sheetEl.querySelectorAll('pre')) {
          const surface = pre.querySelector('.md-code-surface');
          if (surface) {
            mark(pre, 'data-tp-code-pre-host', '1');
            mark(surface, 'data-tp-code-surface', '1');
            handledSurfaces.add(surface);
          } else {
            mark(pre, 'data-tp-standalone-pre', '1');
          }
        }
        for (const surface of sheetEl.querySelectorAll('.md-code-surface')) {
          if (!handledSurfaces.has(surface)) mark(surface, 'data-tp-code-surface', '1');
        }

        const hideNativeFrost = !prefs.frostSnowEnabled || prefs.frostSnowMode !== 'original';
        if (hideNativeFrost) {
          const isComposerContent = (node, rootZone, compEl) =>
            !node ||
            node === sheetEl ||
            node === rootZone ||
            node === compEl ||
            Boolean(node.querySelector?.('textarea, [contenteditable="true"], form, .surface-composer'));
          for (const composer of sheetEl.querySelectorAll('.surface-composer')) {
            const composerZone = composer.parentElement || sheetEl;
            for (const el of composerZone.querySelectorAll(
              '[data-testid="holiday-frost-overlay"], [data-testid="holiday-snow-overlay"], [data-testid="holiday-frost-dismiss-button"]'
            )) {
              if (!isComposerContent(el, composerZone, composer)) mark(el, 'data-tp-native-snow', '1');
            }
            for (const btn of composerZone.querySelectorAll('button')) {
              if (/^hide\s+snow$/i.test((btn.textContent || '').trim())) {
                let target = btn;
                while (target.parentElement && target.parentElement !== composerZone && !isComposerContent(target.parentElement, composerZone, composer)) {
                  target = target.parentElement;
                }
                mark(!isComposerContent(target, composerZone, composer) ? target : btn, 'data-tp-native-snow', '1');
              }
            }
            for (const cv of composer.querySelectorAll('canvas')) {
              if (!isComposerContent(cv.parentElement, composerZone, composer) && getComputedStyle(cv).pointerEvents === 'none') {
                mark(cv.parentElement, 'data-tp-native-snow', '1');
              } else {
                mark(cv, 'data-tp-native-snow', '1');
              }
            }
            for (const el of composer.querySelectorAll('[class*="snow"], [class*="frost"], [data-testid*="snow"], [data-testid*="frost"]')) {
              if (!isComposerContent(el, composerZone, composer)) mark(el, 'data-tp-native-snow', '1');
            }
          }
        }
      }
    }

    // === PHASE 2: DIFF-ONLY WRITE ===
    for (const [el, prevMap] of prevTagged) {
      if (!el.isConnected) continue;
      const nextMap = nextTags.get(el);
      for (const attr of prevMap.keys()) {
        if (!nextMap || !nextMap.has(attr)) {
          el.removeAttribute(attr);
        }
      }
    }
    for (const [el, nextMap] of nextTags) {
      const prevMap = prevTagged.get(el);
      for (const [attr, val] of nextMap) {
        if (!prevMap || prevMap.get(attr) !== val || el.getAttribute(attr) !== val) {
          el.setAttribute(attr, val);
        }
      }
    }
    prevTagged = nextTags;
  }

  /**
   * Aligns top-right custom window controls with the floating/docked upperbar using diff-checked writes.
   */
  function alignHeaderButtons() {
    for (const el of document.querySelectorAll('[data-tp-aligned-btn="1"]')) {
      el.style.removeProperty('transform');
      el.removeAttribute('data-tp-aligned-btn');
    }
    const active = Boolean(document.body.dataset.tpActive);
    const upper =
      document.querySelector('[data-tp-upperbar="1"]') ||
      document.querySelector('.agy-shell > .shrink-0');
    const upperRect = upper?.getBoundingClientRect();
    for (const grp of document.querySelectorAll('[data-tp-aligned-win="1"]')) {
      if (!active || !upper) {
        grp.style.removeProperty('top');
        grp.style.removeProperty('height');
        grp.style.removeProperty('right');
        grp.style.removeProperty('padding-top');
        grp.style.removeProperty('padding-bottom');
        grp.removeAttribute('data-tp-aligned-win');
      }
    }
    if (!active || !upper || !upperRect || upperRect.height < 20) return;
    const vw = window.innerWidth || 1200;
    const targetTop = `${Math.round(upperRect.top)}px`;
    const targetHeight = `${Math.round(upperRect.height)}px`;
    const targetRight = `${Math.max(4, Math.round(vw - upperRect.right + 4))}px`;

    for (const grp of document.querySelectorAll('[data-tp-win-controls="1"]')) {
      if (upper.contains(grp)) continue;
      let anchor = grp;
      while (
        anchor &&
        anchor.parentElement &&
        anchor.parentElement !== document.body &&
        anchor.parentElement.id !== 'root' &&
        getComputedStyle(anchor).position === 'static'
      ) {
        anchor = anchor.parentElement;
      }
      const cs = getComputedStyle(anchor);
      if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      if (
        anchor.dataset.tpAlignedWin !== '1' ||
        anchor.style.getPropertyValue('top') !== targetTop ||
        anchor.style.getPropertyValue('height') !== targetHeight ||
        anchor.style.getPropertyValue('right') !== targetRight ||
        anchor.style.getPropertyValue('padding-top') !== '0px'
      ) {
        anchor.style.setProperty('top', targetTop, 'important');
        anchor.style.setProperty('height', targetHeight, 'important');
        anchor.style.setProperty('right', targetRight, 'important');
        anchor.style.setProperty('padding-top', '0px', 'important');
        anchor.style.setProperty('padding-bottom', '0px', 'important');
        anchor.setAttribute('data-tp-aligned-win', '1');
      }
    }
  }

  /**
   * Captures exact live DOM geometry & computed styles for layout/codeblock/header-button debugging.
   */
  async function captureDomDiagnostics() {
    const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10;
    const rectOf = (el) => {
      if (!el || typeof el.getBoundingClientRect !== 'function') return null;
      const r = el.getBoundingClientRect();
      return {
        left: round1(r.left),
        top: round1(r.top),
        right: round1(r.right),
        bottom: round1(r.bottom),
        width: round1(r.width),
        height: round1(r.height),
      };
    };
    const attrsOf = (el) => {
      const out = {};
      if (!el?.attributes) return out;
      for (const a of el.attributes) {
        if (
          a.name.startsWith('data-') ||
          a.name === 'role' ||
          a.name === 'aria-label' ||
          a.name === 'title' ||
          a.name === 'style'
        ) {
          out[a.name] = String(a.value || '').slice(0, 140);
        }
      }
      return out;
    };
    const csOf = (el) => {
      if (!el || el.nodeType !== 1) return null;
      const cs = getComputedStyle(el);
      return {
        display: cs.display,
        position: cs.position,
        top: cs.top,
        right: cs.right,
        bottom: cs.bottom,
        left: cs.left,
        width: cs.width,
        minWidth: cs.minWidth,
        height: cs.height,
        minHeight: cs.minHeight,
        padding: cs.padding,
        margin: cs.margin,
        gap: cs.gap,
        flex: cs.flex,
        flexDirection: cs.flexDirection,
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        border: cs.border,
        borderRadius: cs.borderRadius,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage !== 'none' ? cs.backgroundImage.slice(0, 80) : 'none',
        boxShadow: cs.boxShadow !== 'none' ? cs.boxShadow.slice(0, 80) : 'none',
        outline: cs.outline,
        transform: cs.transform,
        overflow: cs.overflow,
        visibility: cs.visibility,
        opacity: cs.opacity,
        zIndex: cs.zIndex,
        boxSizing: cs.boxSizing,
      };
    };
    const desc = (el) => {
      if (!el || el.nodeType !== 1) return null;
      return {
        tag: el.tagName,
        id: el.id || '',
        cls: typeof el.className === 'string' ? el.className.slice(0, 180) : '',
        attrs: attrsOf(el),
        rect: rectOf(el),
        cs: csOf(el),
      };
    };
    const ancestorsOf = (el, maxDepth = 6, stopAt = null) => {
      const list = [];
      let cur = el?.parentElement;
      for (let i = 0; i < maxDepth && cur && cur !== document.documentElement; i++) {
        list.push({
          ...desc(cur),
          childCount: cur.children.length,
          childTags: [...cur.children].slice(0, 8).map((c) => c.tagName + (c.id ? '#' + c.id : '')),
        });
        if (stopAt && cur === stopAt) break;
        cur = cur.parentElement;
      }
      return list;
    };
    const treeOf = (el, depth = 0, maxDepth = 5) => {
      if (!el || el.nodeType !== 1) return null;
      const directTxt = [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .filter(Boolean)
        .join(' ')
        .slice(0, 32);
      const node = {
        ...desc(el),
        text: directTxt || undefined,
      };
      if (depth < maxDepth && el.children.length) {
        node.children = [...el.children].slice(0, 8).map((c) => treeOf(c, depth + 1, maxDepth));
      } else if (el.children.length) {
        node.childCount = el.children.length;
      }
      return node;
    };

    const shellEl = document.querySelector('.agy-shell');
    const insetShell = document.querySelector('.agy-inset-shell');
    const sheetEl = document.querySelector('.agy-sheet');
    const upperbar = document.querySelector('[data-tp-upperbar="1"]') || shellEl?.querySelector(':scope > .shrink-0');
    const auxPane = document.querySelector('[data-tp-pane="aux"]');
    const sidebarPane = document.querySelector('[data-tp-pane="sidebar"]');

    // Bug 1: Layout & left alignment
    const sidebarNodes = [...document.querySelectorAll('[aria-label="Sidebar"], nav.bg-sidebar, .bg-sidebar')].map(
      (n) => ({ el: desc(n), ancestors: ancestorsOf(n, 4, insetShell) })
    );
    const bug1_layout = {
      window: { innerWidth: window.innerWidth, innerHeight: window.innerHeight },
      prefsSubset: {
        preset: prefs.preset,
        panelGap: prefs.panelGap,
        panelRadius: prefs.panelRadius,
        floatingUpperbar: prefs.floatingUpperbar,
        glassMode: prefs.glassMode,
        vsCodeBorders: prefs.vsCodeBorders,
      },
      upperbar: desc(upperbar),
      upperbarParent: desc(upperbar?.parentElement),
      shell: desc(shellEl),
      shellChildren: shellEl ? [...shellEl.children].map((c) => ({ ...desc(c), childCount: c.children.length })) : [],
      insetShell: desc(insetShell),
      insetChildren: insetShell
        ? [...insetShell.children].map((c) => ({
            ...desc(c),
            childCount: c.children.length,
            containsSheet: Boolean(sheetEl && c.contains(sheetEl)),
            containsAux: Boolean(auxPane && c.contains(auxPane)),
            containsSidebar: Boolean(sidebarPane && c.contains(sidebarPane)),
          }))
        : [],
      nestedGroups: [...document.querySelectorAll('[data-tp-group="nested"]')].map((g) => ({
        group: desc(g),
        children: [...g.children].map((c) => ({
          ...desc(c),
          childCount: c.children.length,
          containsSheet: Boolean(sheetEl && c.contains(sheetEl)),
          containsAux: Boolean(auxPane && c.contains(auxPane)),
        })),
      })),
      sheetToInsetChain: sheetEl ? [desc(sheetEl), ...ancestorsOf(sheetEl, 8, insetShell)] : [],
      sidebarNodes,
    };

    // Bug 2: Code blocks
    const codeTargets = [];
    const seenCode = new Set();
    if (sheetEl) {
      const pres = [...sheetEl.querySelectorAll('pre')];
      for (const pre of pres.slice(0, 3)) {
        seenCode.add(pre);
        const rootTree = pre.parentElement && pre.parentElement !== sheetEl ? pre.parentElement : pre;
        codeTargets.push({
          kind: 'pre',
          target: desc(pre),
          ancestors: ancestorsOf(pre, 5, sheetEl),
          subtreeFromParent: treeOf(rootTree, 0, 5),
        });
      }
      // Also detect language label elements (e.g. "powershell") in case code block does not use <pre>
      for (const el of sheetEl.querySelectorAll('div, span, p')) {
        if (codeTargets.length >= 5) break;
        if (el.children.length > 0) continue;
        const t = (el.textContent || '').trim().toLowerCase();
        if (!['powershell', 'bash', 'sh', 'json', 'javascript', 'typescript'].includes(t)) continue;
        if (el.closest('pre') && seenCode.has(el.closest('pre'))) continue;
        const rootTree = el.parentElement?.parentElement || el.parentElement || el;
        codeTargets.push({
          kind: 'lang-label:' + t,
          target: desc(el),
          ancestors: ancestorsOf(el, 6, sheetEl),
          subtreeFromGrandparent: treeOf(rootTree, 0, 5),
        });
      }
    }

    // Bug 3: Header & sidebar toggle buttons across entire document.body
    const sheetRect = rectOf(sheetEl);
    const auxRect = rectOf(auxPane);
    const headerButtons = [];
    for (const btn of document.body.querySelectorAll('button, [role="button"], a')) {
      if (btn.closest('#agy-tp-controls, [data-tp-upperbar="1"]')) continue;
      const r = btn.getBoundingClientRect();
      if (r.width < 8 || r.width > 90 || r.height < 8 || r.height > 90) continue;
      if (r.top < 16 || r.top > 115) continue;
      const svg = btn.querySelector('svg');
      headerButtons.push({
        el: desc(btn),
        text: (btn.textContent || '').trim().slice(0, 24),
        svg: svg
          ? {
              rect: rectOf(svg),
              viewBox: svg.getAttribute('viewBox') || '',
              cls: typeof svg.className === 'string' ? svg.className : svg.getAttribute('class') || '',
            }
          : null,
        insideShell: Boolean(shellEl?.contains(btn)),
        insideInset: Boolean(insetShell?.contains(btn)),
        insideSheet: Boolean(sheetEl?.contains(btn)),
        insideAux: Boolean(auxPane?.contains(btn)),
        insideSidebar: Boolean(sidebarPane?.contains(btn)),
        ancestors: ancestorsOf(btn, 6, shellEl || document.body),
      });
    }

    const payload = {
      capturedAt: new Date().toISOString(),
      bug1_layout,
      bug2_codeblocks: codeTargets,
      bug3_headerButtons: {
        sheetRect,
        auxRect,
        count: headerButtons.length,
        buttons: headerButtons,
      },
    };

    if (!ipc) return null;
    const res = await ipc.invoke('theme-plus:save-diagnostics', payload);
    const statusEl = shadow?.querySelector('#tp-diag-status');
    if (statusEl) {
      statusEl.textContent = `Saved snapshot #${res?.count || 1} to dom-diagnostics.json`;
    }
    const toast = make('div', {
      style:
        'position:fixed;bottom:18px;right:18px;z-index:2147483647;padding:8px 12px;border-radius:8px;background:rgba(15,23,42,0.92);color:#eef2f8;border:1px solid rgba(96,165,250,0.6);font:12px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,0.45);pointer-events:none;',
    });
    toast.textContent = `Theme+ DOM Debug saved (#${res?.count || 1})`;
    shadow?.append(toast);
    setTimeout(() => toast.remove(), 2600);
    return res;
  }

  /**
   * Non-destructive typewriter reveal rendered inside Shadow DOM overlay (outside #root)
   * so it never triggers MutationObserver or loops.
   */
  function runConversationTyping() {
    if (!shadow) return;
    const activeRow = document.querySelector(
      '.agy-sidebar-row[data-selected="true"], .agy-sidebar-row[aria-current="page"], .agy-sidebar-row.bg-sidebar-secondary, .agy-sidebar-row.bg-background, .agy-sidebar-row[data-active="true"]'
    );
    if (!prefs.typingAnimation || !activeRow) {
      if (typingCleanup) {
        typingCleanup();
        typingCleanup = null;
          }
      return;
        }

    const rawHost =
      activeRow.querySelector(':scope > div:nth-child(2)') ||
      [...activeRow.querySelectorAll('span, div')].find((el) => {
        const txt = (el.textContent || '').trim();
        return (
          txt.length > 2 &&
          !/^\d+[smhdw]$|^now$/i.test(txt) &&
          !el.closest('.agy-row-actions, .agy-row-shortcut-badge, .agy-shortcut-keycap, .agy-row-status')
        );
      });
    if (!rawHost) return;

    // Pick innermost single-line title text holder if wrapped
    const titleHost =
      [...rawHost.querySelectorAll('span, div')].find((el) => {
        if (el.children.length > 0) return false;
        if (el.closest('.agy-row-actions, .agy-row-shortcut-badge, .agy-shortcut-keycap, .agy-row-status')) return false;
        const txt = (el.textContent || '').trim();
        return txt.length > 1 && !/^\d+[smhdw]$|^now$/i.test(txt);
      }) || rawHost;

    const fullText = (titleHost.textContent || '').trim();
    if (!fullText) return;

    // Prevent re-running/looping for the same selected conversation row
    if (activeRow === lastTypedRowEl && fullText === lastTypedTitle) return;
    lastTypedRowEl = activeRow;
    lastTypedTitle = fullText;

    if (typingCleanup) {
      typingCleanup();
      typingCleanup = null;
        }

    const rect = titleHost.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 10) return;

    const cs = getComputedStyle(titleHost);
    const prevOpacity = titleHost.style.opacity;
    titleHost.style.opacity = '0';

    const overlay = make('div', { class: 'tp-type-float', 'aria-hidden': 'true' });
    Object.assign(overlay.style, {
      position: 'fixed',
      left: `${Math.round(rect.left)}px`,
      top: `${Math.round(rect.top)}px`,
      width: `${Math.round(rect.width)}px`,
      height: `${Math.round(rect.height)}px`,
      display: 'flex',
      alignItems: 'center',
      color: cs.color === 'rgba(0, 0, 0, 0)' ? 'var(--tp-fg, #eef2f8)' : cs.color,
      font: cs.font,
      letterSpacing: cs.letterSpacing,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: '1',
        });
    const textSpan = make('span');
    Object.assign(textSpan.style, {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
        });
    const caret = make('span', { class: 'tp-type-caret' });
    overlay.append(textSpan, caret);
    shadow.prepend(overlay);

    const len = fullText.length;
    const duration = Math.min(540, Math.max(220, len * 16));
    const startAt = performance.now();
    let endTimer = 0;

    const finish = () => {
      cancelAnimationFrame(typingRaf);
      clearTimeout(endTimer);
      typingRaf = 0;
      overlay.remove();
      titleHost.style.opacity = prevOpacity;
      typingCleanup = null;
        };
    typingCleanup = finish;

    const step = (now) => {
      if (!alive || !prefs.typingAnimation || !titleHost.isConnected) {
        finish();
        return;
          }
      const p = Math.min(1, (now - startAt) / duration);
      const shown = Math.max(1, Math.floor(p * len));
      textSpan.textContent = fullText.slice(0, shown);
      if (p < 1) {
        typingRaf = requestAnimationFrame(step);
          } else {
        endTimer = setTimeout(() => {
          if (typingCleanup === finish) finish();
            }, 180);
          }
        };
    typingRaf = requestAnimationFrame(step);
      }

  function updateStageTarget() {
    const shellEl = document.querySelector('.agy-shell');
    const sheetEl = document.querySelector('.agy-sheet');
    shell = shellEl || sheetEl || shell;
    if (!shellEl && !sheetEl && !document.body) return;

    if (!stageEl) {
      stageEl = make('div', { id: 'agy-tp-stage', 'aria-hidden': 'true' });
        }

    // In 'full' mode, mount fixed stage at document.body behind #root so Upperbar + Sidebar + Chat + Aux ALL get wallpaper
    if (prefs.scope === 'full') {
      if (stageEl.parentElement !== document.body) {
        document.body.prepend(stageEl);
          }
      return;
        }

    const mainPanes = document.querySelectorAll('[data-tp-pane="main"]');
    const target =
      document.querySelector('[data-tp-tiling-wrap="1"]') ||
      (mainPanes.length > 1 ? document.querySelector('[data-tp-split="chat"]') : mainPanes[0]) ||
      sheetEl ||
      shellEl;
    if (target && stageEl.parentElement !== target) {
      target.prepend(stageEl);
        }
      }

  function probeVideoHardwareCaps() {
    if (videoCapsPromise) return videoCapsPromise;
    videoCapsPromise = (async () => {
      const scrW = Math.max(1920, Math.round((window.screen?.width || 1920) * (window.devicePixelRatio || 1)));
      const scrH = Math.max(1080, Math.round((window.screen?.height || 1080) * (window.devicePixelRatio || 1)));
      const mc = navigator.mediaCapabilities;
      const checkHw = async (contentType, width, height) => {
        if (!mc?.decodingInfo) return false;
        try {
          const r = await mc.decodingInfo({
            type: 'file',
            video: { contentType, width, height, bitrate: 6000000, framerate: 60 },
          });
          return Boolean(r?.supported && r?.powerEfficient);
        } catch {
          return false;
        }
      };
      const [hwAv1, hwVp9, hwHevc, hwAvc1080, hwAvc1440, hwAvc4k] = await Promise.all([
        checkHw('video/mp4; codecs="av01.0.08M.08"', 1920, 1080),
        checkHw('video/webm; codecs="vp09.00.41.08"', 1920, 1080),
        checkHw('video/mp4; codecs="hvc1.1.6.L123.B0"', 1920, 1080),
        checkHw('video/mp4; codecs="avc1.64002a"', 1920, 1080),
        checkHw('video/mp4; codecs="avc1.640032"', 2560, 1440),
        checkHw('video/mp4; codecs="avc1.640033"', 3840, 2160),
      ]);
      let maxW = 1920;
      let maxH = 1080;
      if (hwAvc4k) {
        maxW = Math.min(3840, scrW);
        maxH = Math.min(2160, scrH);
      } else if (hwAvc1440) {
        maxW = Math.min(2560, scrW);
        maxH = Math.min(1440, scrH);
      } else {
        maxW = 1920;
        maxH = 1080;
      }
      return { hwAv1, hwVp9, hwHevc, hwAvc: hwAvc1080 || hwAvc1440 || hwAvc4k, maxW, maxH };
    })();
    return videoCapsPromise;
  }

  function showVideoConvertToast(text, opts = {}) {
    if (!shadow) return;
    clearTimeout(videoToastTimer);
    videoToastTimer = 0;
    if (!text) {
      if (videoToastEl) {
        videoToastEl.remove();
        videoToastEl = null;
      }
      return;
    }
    if (!videoToastEl || !videoToastEl.isConnected) {
      videoToastEl = make('div', { class: 'tp-conv-toast', role: 'status' });
      shadow.append(videoToastEl);
    }
    const labelEl = make('span', { class: 'tp-conv-txt' }, text);
    const nodes = [labelEl];
    if (typeof opts.onCancel === 'function') {
      const cBtn = make('button', { class: 'tp-conv-cancel', type: 'button' }, 'Cancel');
      cBtn.onclick = opts.onCancel;
      nodes.push(cBtn);
    }
    videoToastEl.replaceChildren(...nodes);
    if (opts.autoHideMs > 0) {
      videoToastTimer = setTimeout(() => {
        if (videoToastEl) {
          videoToastEl.remove();
          videoToastEl = null;
        }
      }, opts.autoHideMs);
    }
  }

  function cancelVideoConversion() {
    convertingVideoId = '';
    if (videoConvertJob) {
      const job = videoConvertJob;
      videoConvertJob = null;
      try {
        job.cancel();
      } catch {}
    }
    showVideoConvertToast('');
  }

  function shouldPlayVideo() {
    if (convertingVideoId && convertingVideoId === mediaEl?.dataset?.tpId) return false;
    return Boolean(alive && mediaEl?.tagName === 'VIDEO' && !prefs.paused && !document.hidden && videoWindowFocused);
  }

  function stopVideoLoops() {
    clearTimeout(videoBlurTimer);
    videoBlurTimer = 0;
  }

  function syncVideoPlayback() {
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') return;
    if (shouldPlayVideo()) {
      mediaEl.play().catch(() => {});
    } else {
      mediaEl.pause();
    }
  }

  function maybeAutoConvertVideo(videoEl, entry) {
    if (!alive || !ipc || !videoEl || !entry || entry.optimized || videoConvertTried.has(entry.id) || videoConvertJob) {
      return;
    }

    const runCheck = async () => {
      if (!alive || mediaEl !== videoEl || entry.optimized || videoConvertTried.has(entry.id) || videoConvertJob) return;
      const vw = videoEl.videoWidth;
      const vh = videoEl.videoHeight;
      const dur = videoEl.duration;
      if (!vw || !vh || !Number.isFinite(dur) || dur < 0.3 || dur > 120) {
        if (Number.isFinite(dur) && (dur < 0.3 || dur > 120)) videoConvertTried.add(entry.id);
        return;
      }

      const caps = await probeVideoHardwareCaps();
      if (!alive || mediaEl !== videoEl || getActiveItem()?.id !== entry.id || videoConvertJob) return;

      const c = String(entry.codec || '').toLowerCase();
      const unsupportedCodec =
        ((c === 'av01' || c === 'v_av1') && !caps.hwAv1) ||
        ((c === 'vp09' || c === 'v_vp9') && !caps.hwVp9) ||
        ((c === 'hev1' || c === 'hvc1') && !caps.hwHevc);
      const exceedsRes = vw > caps.maxW || vh > caps.maxH;
      if (!unsupportedCodec && !exceedsRes) {
        videoConvertTried.add(entry.id);
        return;
      }

      const scale = Math.min(1, caps.maxW / vw, caps.maxH / vh);
      const tw = Math.max(2, Math.round(vw * scale) & ~1);
      const th = Math.max(2, Math.round(vh * scale) & ~1);
      const targetFps = Math.min(60, Math.max(30, entry.fps || 60));

      let cancelled = false;
      let offVideo = null;
      let recorder = null;
      let stream = null;
      let frameHandle = 0;
      let useVfc = false;
      let safetyTimer = 0;
      let lastPctAt = 0;

      const finishCleanup = (resumeBg) => {
        if (frameHandle) {
          if (useVfc && offVideo?.cancelVideoFrameCallback) {
            try { offVideo.cancelVideoFrameCallback(frameHandle); } catch {}
          } else {
            cancelAnimationFrame(frameHandle);
          }
          frameHandle = 0;
        }
        clearTimeout(safetyTimer);
        safetyTimer = 0;
        if (stream) {
          try { stream.getTracks().forEach((t) => t.stop()); } catch {}
          stream = null;
        }
        if (offVideo) {
          try { offVideo.pause(); } catch {}
          offVideo.remove();
          offVideo = null;
        }
        if (convertingVideoId === entry.id) convertingVideoId = '';
        if (videoConvertJob?.id === entry.id) videoConvertJob = null;
        if (resumeBg) syncVideoPlayback();
      };

      const job = {
        id: entry.id,
        cancel: () => {
          if (cancelled) return;
          cancelled = true;
          videoConvertTried.add(entry.id);
          if (recorder && recorder.state === 'recording') {
            try { recorder.stop(); } catch {}
          }
          finishCleanup(true);
        },
      };
      videoConvertJob = job;
      convertingVideoId = entry.id;
      syncVideoPlayback();

      const applyOptimizedBlob = (optBlob, mimeStr) => {
        const optUrl = URL.createObjectURL(optBlob);
        const nextEntry = {
          url: optUrl,
          mime: mimeStr,
          kind: 'video',
          optimized: true,
          codec: mimeStr.includes('mp4') ? 'avc1' : 'vp8',
          fps: targetFps,
          width: tw,
          height: th,
        };
        blobCache.set(entry.id, nextEntry);
        finishCleanup(false);
        if (alive && getActiveItem()?.id === entry.id && mediaEl === videoEl) {
          lastMediaSig = '';
          videoEl.src = optUrl;
          syncVideoPlayback();
          showVideoConvertToast(`Optimized -> ${tw}×${th} ${targetFps}fps H.264`, { autoHideMs: 2600 });
        } else {
          showVideoConvertToast('');
        }
      };

      showVideoConvertToast(`Optimizing wallpaper -> ${tw}×${th} ${targetFps}fps H.264...`, {
        onCancel: () => {
          job.cancel();
          showVideoConvertToast('');
        },
      });

      try {
        const ff = await ipc.invoke('theme-plus:transcode-video-ffmpeg', {
          id: entry.id,
          width: tw,
          height: th,
          fps: targetFps,
        });
        if (cancelled || !alive) return;
        if (ff?.ok && ff.bytes) {
          const ffBytes = ff.bytes instanceof Uint8Array ? ff.bytes : new Uint8Array(ff.bytes);
          applyOptimizedBlob(new Blob([ffBytes], { type: ff.mime || 'video/mp4' }), ff.mime || 'video/mp4');
          return;
        }
      } catch {}

      if (cancelled || !alive || mediaEl !== videoEl || getActiveItem()?.id !== entry.id) {
        finishCleanup(true);
        return;
      }

      const mimeType =
        typeof MediaRecorder === 'function'
          ? [
              'video/mp4;codecs=avc1.64002a',
              'video/mp4;codecs=avc1.4d002a',
              'video/mp4;codecs=avc1.42E01E',
              'video/mp4;codecs=avc1',
              'video/webm;codecs=h264',
              'video/webm;codecs=vp8',
            ].find((m) => MediaRecorder.isTypeSupported(m))
          : '';
      if (!mimeType || !stageEl) {
        videoConvertTried.add(entry.id);
        finishCleanup(true);
        showVideoConvertToast('');
        return;
      }

      try {
        offVideo = make('video', {
          muted: '',
          playsinline: '',
          disablepictureinpicture: '',
          preload: 'auto',
        });
        offVideo.defaultMuted = true;
        offVideo.muted = true;
        offVideo.volume = 0;
        offVideo.loop = false;
        offVideo.playsInline = true;
        offVideo.disableRemotePlayback = true;
        Object.assign(offVideo.style, {
          position: 'absolute',
          left: '0',
          top: '0',
          width: '2px',
          height: '2px',
          opacity: '0.002',
          pointerEvents: 'none',
          zIndex: '0',
        });
        offVideo.src = entry.url;
        stageEl.append(offVideo);

        const canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx || typeof canvas.captureStream !== 'function') {
          throw Error('Canvas capture unavailable');
        }

        stream = canvas.captureStream(targetFps);
        const bitrate = Math.round(Math.min(10000000, Math.max(4500000, tw * th * 4)));
        recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: bitrate });
        const chunks = [];
        let stopped = false;

        const stopCapture = () => {
          if (stopped) return;
          stopped = true;
          if (frameHandle) {
            if (useVfc && offVideo?.cancelVideoFrameCallback) {
              try { offVideo.cancelVideoFrameCallback(frameHandle); } catch {}
            } else {
              cancelAnimationFrame(frameHandle);
            }
            frameHandle = 0;
          }
          clearTimeout(safetyTimer);
          try { offVideo?.pause(); } catch {}
          if (recorder && recorder.state === 'recording') {
            try { recorder.stop(); } catch {}
          }
          if (stream) {
            try { stream.getTracks().forEach((t) => t.stop()); } catch {}
          }
        };

        recorder.ondataavailable = (ev) => {
          if (!cancelled && ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = async () => {
          if (cancelled || !alive || !chunks.length) {
            finishCleanup(true);
            return;
          }
          videoConvertTried.add(entry.id);
          try {
            const outMime = mimeType.split(';')[0];
            const outBlob = new Blob(chunks, { type: outMime });
            if (outBlob.size <= 1024 || outBlob.size > 150 * 1024 * 1024) {
              finishCleanup(true);
              showVideoConvertToast('');
              return;
            }
            const bytes = new Uint8Array(await outBlob.arrayBuffer());
            await ipc.invoke('theme-plus:save-media-cache', {
              id: entry.id,
              mime: outMime,
              bytes,
              width: tw,
              height: th,
              fps: targetFps,
            });
            if (cancelled || !alive) {
              finishCleanup(false);
              return;
            }
            applyOptimizedBlob(outBlob, outMime);
          } catch {
            finishCleanup(true);
            showVideoConvertToast('');
          }
        };

        const pumpFrame = () => {
          if (cancelled || stopped || !alive || !offVideo) return;
          if (offVideo.readyState >= 2) {
            ctx.drawImage(offVideo, 0, 0, tw, th);
          }
          const now = performance.now();
          if (now - lastPctAt >= 250) {
            lastPctAt = now;
            const pct = Math.min(99, Math.max(0, Math.round(((offVideo.currentTime || 0) / dur) * 100)));
            showVideoConvertToast(`Converting wallpaper -> ${tw}×${th} ${targetFps}fps H.264 · ${pct}%`, {
              onCancel: () => {
                job.cancel();
                showVideoConvertToast('');
              },
            });
          }
          if (offVideo.ended || offVideo.currentTime >= dur - 0.05) {
            stopCapture();
            return;
          }
          if (typeof offVideo.requestVideoFrameCallback === 'function') {
            useVfc = true;
            frameHandle = offVideo.requestVideoFrameCallback(pumpFrame);
          } else {
            useVfc = false;
            frameHandle = requestAnimationFrame(pumpFrame);
          }
        };

        offVideo.addEventListener('ended', stopCapture, { once: true });
        safetyTimer = setTimeout(stopCapture, Math.round(dur * 1000) + 8000);
        recorder.start(500);
        if (typeof offVideo.requestVideoFrameCallback === 'function') {
          useVfc = true;
          frameHandle = offVideo.requestVideoFrameCallback(pumpFrame);
        } else {
          useVfc = false;
          frameHandle = requestAnimationFrame(pumpFrame);
        }
        offVideo.play().catch(() => {
          job.cancel();
          showVideoConvertToast('');
        });
      } catch {
        videoConvertTried.add(entry.id);
        finishCleanup(true);
        showVideoConvertToast('');
      }
    };

    if (videoEl.readyState >= 1) runCheck();
    else videoEl.addEventListener('loadedmetadata', () => runCheck(), { once: true });
  }

  function applyMediaStage() {
    if (!stageEl) return;
    const p = palette();
    const active = getActiveItem();
    const showAmbient = !active && prefs.themeEnabled && prefs.glassMode;
    const isHidden = !active && !showAmbient;

    stageEl.hidden = isHidden;
    if (isHidden) {
      lastStageSig = 'hidden';
      lastMediaSig = '';
      cancelVideoConversion();
      stopVideoLoops();
      if (mediaEl) {
        if (mediaEl.tagName === 'VIDEO') mediaEl.pause();
        mediaEl.remove();
        mediaEl = null;
      }
      if (mediaScrimEl) {
        mediaScrimEl.remove();
        mediaScrimEl = null;
      }
      return;
    }

    const isFull = prefs.scope === 'full';
    const stageSig = `${isFull}:${showAmbient}:${showAmbient ? p.ambient : p.gutter}:${prefs.vsCodeBorders ? prefs.panelRadius : 0}`;
    if (stageSig !== lastStageSig) {
      lastStageSig = stageSig;
      Object.assign(stageEl.style, {
        position: isFull ? 'fixed' : 'absolute',
        inset: '0',
        overflow: 'hidden',
        pointerEvents: 'none',
        contain: 'strict',
        isolation: 'isolate',
        transform: 'translateZ(0)',
        zIndex: '0',
        background: showAmbient ? p.ambient : p.gutter,
        borderRadius: !isFull && prefs.vsCodeBorders ? `${prefs.panelRadius}px` : '0px',
      });
    }

    if (!active) {
      lastMediaSig = '';
      cancelVideoConversion();
      stopVideoLoops();
      if (mediaEl) {
        if (mediaEl.tagName === 'VIDEO') mediaEl.pause();
        mediaEl.remove();
        mediaEl = null;
      }
      if (mediaScrimEl) {
        mediaScrimEl.remove();
        mediaScrimEl = null;
      }
      return;
    }

    const mediaSig = `${active.id}|${prefs.fit}|${prefs.position}|${prefs.opacity}|${prefs.blur}|${prefs.brightness}|${prefs.saturate}|${prefs.paused}`;
    if (mediaEl && mediaEl.dataset.tpId === active.id && mediaSig === lastMediaSig) {
      if (mediaEl.tagName === 'VIDEO') syncVideoPlayback();
      return;
    }

    ensureMediaUrl(active.id)
      .then((entry) => {
        if (!alive || !entry || getActiveItem()?.id !== active.id) return;
        const needTag = entry.kind === 'video' ? 'VIDEO' : 'IMG';
        const curSig = `${active.id}|${prefs.fit}|${prefs.position}|${prefs.opacity}|${prefs.blur}|${prefs.brightness}|${prefs.saturate}|${prefs.paused}|${entry.url}`;

        if (!mediaEl || mediaEl.tagName !== needTag || mediaEl.dataset.tpId !== active.id) {
          lastMediaSig = '';
          if (videoConvertJob && videoConvertJob.id !== active.id) cancelVideoConversion();
          stopVideoLoops();
          if (mediaEl) {
            if (mediaEl.tagName === 'VIDEO') mediaEl.pause();
            mediaEl.remove();
          }
          if (needTag === 'VIDEO') {
            mediaEl = make('video', {
              'data-tp-id': active.id,
              muted: '',
              loop: '',
              playsinline: '',
              autoplay: '',
              disablepictureinpicture: '',
              preload: 'auto',
            });
            mediaEl.defaultMuted = true;
            mediaEl.muted = true;
            mediaEl.volume = 0;
            mediaEl.loop = true;
            mediaEl.playsInline = true;
            mediaEl.disableRemotePlayback = true;
            mediaEl.src = entry.url;
          } else {
            mediaEl = make('img', {
              'data-tp-id': active.id,
              alt: '',
              decoding: 'async',
            });
            mediaEl.src = entry.url;
          }
          stageEl.replaceChildren(mediaEl);
        } else if (mediaEl.src !== entry.url) {
          mediaEl.src = entry.url;
        }

        if (curSig !== lastMediaSig) {
          lastMediaSig = curSig;
          const isAutoSize = prefs.fit === 'auto';
          const isVideo = needTag === 'VIDEO';
          const useScrimOnly = isVideo && prefs.blur === 0 && prefs.saturate === 100 && prefs.brightness <= 100;
          const needFilter = !useScrimOnly && (prefs.blur > 0 || prefs.brightness !== 100 || prefs.saturate !== 100);
          const filterParts = [];
          if (prefs.blur > 0) filterParts.push(`blur(${prefs.blur}px)`);
          if (prefs.brightness !== 100) filterParts.push(`brightness(${prefs.brightness}%)`);
          if (prefs.saturate !== 100) filterParts.push(`saturate(${prefs.saturate}%)`);
          const scaleWrap = prefs.blur > 0 ? `scale(${(1 + prefs.blur * 0.008).toFixed(3)})` : '';

          Object.assign(mediaEl.style, {
            position: 'absolute',
            inset: isAutoSize ? 'auto' : '0',
            width: isAutoSize ? 'auto' : '100%',
            height: isAutoSize ? 'auto' : '100%',
            minWidth: isAutoSize ? '0' : '100%',
            minHeight: isAutoSize ? '0' : '100%',
            maxWidth: isAutoSize ? 'none' : '100%',
            maxHeight: isAutoSize ? 'none' : '100%',
            objectFit: isAutoSize ? 'none' : prefs.fit,
            objectPosition: prefs.position,
            opacity: String(prefs.opacity / 100),
            filter: needFilter ? filterParts.join(' ') : 'none',
            transform: scaleWrap ? `${scaleWrap} translateZ(0)` : 'translateZ(0)',
            transition: isVideo ? 'opacity 180ms ease' : 'opacity 180ms ease, filter 180ms ease',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: '1',
          });

          if (isAutoSize) {
            mediaEl.style.top = prefs.position.includes('top') ? '0' : prefs.position.includes('bottom') ? 'auto' : '50%';
            mediaEl.style.bottom = prefs.position.includes('bottom') ? '0' : 'auto';
            mediaEl.style.left = prefs.position.includes('left') ? '0' : prefs.position.includes('right') ? 'auto' : '50%';
            mediaEl.style.right = prefs.position.includes('right') ? '0' : 'auto';
            const tx = prefs.position.includes('left') || prefs.position.includes('right') ? '0' : '-50%';
            const ty = prefs.position.includes('top') || prefs.position.includes('bottom') ? '0' : '-50%';
            mediaEl.style.transform = scaleWrap ? `translate(${tx}, ${ty}) ${scaleWrap}` : `translate(${tx}, ${ty}) translateZ(0)`;
          }

          if (useScrimOnly && prefs.brightness < 100) {
            if (!mediaScrimEl) {
              mediaScrimEl = make('div', { 'data-tp-video-scrim': '1' });
              Object.assign(mediaScrimEl.style, {
                position: 'absolute',
                inset: '0',
                background: '#000',
                pointerEvents: 'none',
                zIndex: '2',
              });
            }
            mediaScrimEl.style.opacity = (((100 - prefs.brightness) / 100) * (prefs.opacity / 100)).toFixed(3);
            if (mediaScrimEl.parentElement !== stageEl) stageEl.append(mediaScrimEl);
          } else if (mediaScrimEl) {
            mediaScrimEl.remove();
            mediaScrimEl = null;
          }

          if (isVideo) {
            syncVideoPlayback();
            if (!entry.optimized) maybeAutoConvertVideo(mediaEl, entry);
          }
        }
      })
      .catch((err) => showError(err?.message || 'Failed to load wallpaper media'));
  }

  function syncWindowChrome(p, active) {
    const hasCustomControls = Boolean(windowAPI?.customWindowControls);
    if (!active) {
      if (originalChrome) {
        const sig = `orig:${originalChrome.color}:${originalChrome.symbolColor}:${hasCustomControls}`;
        if (sig !== chromeSignature) {
          chromeSignature = sig;
          ipc?.invoke('theme-plus:sync-window-chrome', {
            backgroundColor: originalChrome.color,
            overlayColor: originalChrome.color,
            symbolColor: originalChrome.symbolColor,
            height: 34,
          }).catch(() => {});
          if (!isMac && !hasCustomControls) {
            windowAPI?.setTitleBarOverlay?.(originalChrome)?.catch?.(() => {});
          }
        }
      }
      return;
    }

    const topBar =
      document.querySelector('[data-tp-upperbar="1"]') ||
      document.querySelector('.agy-shell > .shrink-0');
    const topRect = topBar?.getBoundingClientRect();
    const overlayHeight =
      prefs.floatingUpperbar && topRect
        ? Math.min(54, Math.max(36, Math.round(topRect.top * 2 + topRect.height)))
        : topRect
          ? Math.max(30, Math.round(topRect.height))
          : 40;

    const sig = `tp:${p.gutter}:${p.fg}:${overlayHeight}:${hasCustomControls}`;
    if (sig !== chromeSignature) {
      chromeSignature = sig;
      ipc?.invoke('theme-plus:sync-window-chrome', {
        backgroundColor: p.gutter,
        overlayColor: 'transparent',
        symbolColor: p.fg,
        height: overlayHeight,
      }).catch(() => {});
      if (!isMac && !hasCustomControls) {
        windowAPI?.setTitleBarOverlay?.({ color: '#00000000', symbolColor: p.fg, height: overlayHeight })?.catch?.(() => {});
      }
    }
  }

  function applyThemeCss() {
    if (!styleEl) return;
    const p = palette();
    const hasBg = Boolean(getActiveItem()) || (prefs.themeEnabled && prefs.glassMode);
    const active = prefs.themeEnabled || hasBg || prefs.vsCodeBorders;

    if (!originalChrome && shell) {
      const cs = getComputedStyle(shell);
      const light = hostIsLight();
      originalChrome = {
        color: cs.getPropertyValue('--background').trim() || (light ? '#FAFAFA' : '#131313'),
        symbolColor: cs.getPropertyValue('--foreground').trim() || (light ? '#383A42' : '#FAFAFA'),
          };
        }

    if (!active) {
      setModeClasses(false, true);
      if (document.body.dataset.tpActive) delete document.body.dataset.tpActive;
      if (document.body.dataset.tpMode) delete document.body.dataset.tpMode;
      if (lastCssText !== '') {
        lastCssText = '';
        styleEl.textContent = '';
      }
      lastThemeFlags = '';
      syncWindowChrome(p, false);
      return;
    }

    const flagsSig = `${p.light ? 'light' : 'dark'}|${prefs.showStatsButton ? '1' : '0'}|${!prefs.themeEnabled}`;
    if (flagsSig !== lastThemeFlags) {
      lastThemeFlags = flagsSig;
      if (document.body.dataset.tpActive !== '1') document.body.dataset.tpActive = '1';
      const nextMode = p.light ? 'light' : 'dark';
      if (document.body.dataset.tpMode !== nextMode) document.body.dataset.tpMode = nextMode;
      const nextStats = prefs.showStatsButton ? '1' : '0';
      if (document.body.dataset.tpStatsBtn !== nextStats) document.body.dataset.tpStatsBtn = nextStats;
    }
    setModeClasses(p.light, !prefs.themeEnabled);

    const activeItem = getActiveItem();
    const hasLiveVideo = Boolean(activeItem?.kind === 'video' && !prefs.paused);
    const hasBorders = prefs.vsCodeBorders;
    const gap = hasBorders ? prefs.panelGap : 0;
    const radius = hasBorders ? prefs.panelRadius : 0;
    const isFull = prefs.scope === 'full';
    const isGlass = prefs.glassMode;
    const blurPx = isGlass && !hasLiveVideo ? prefs.glassBlur : 0;
    const glassSat = isGlass ? 'saturate(155%)' : '';
    const paneBlur =
      hasBg && blurPx > 0
        ? `backdrop-filter: blur(${blurPx}px) ${glassSat} !important; -webkit-backdrop-filter: blur(${blurPx}px) ${glassSat} !important;`
        : '';
    const glassHighlight = isGlass ? `box-shadow: inset 0 1px 0 ${p.glassHighlight} !important;` : 'box-shadow: none !important;';

    if (host) {
      const menuOpacity = isGlass ? Math.max(72, Math.min(94, prefs.panelOpacity + 16)) : 98;
      const menuBlur = isGlass && !hasLiveVideo ? `${Math.max(14, prefs.glassBlur)}px` : '0px';
      host.style.colorScheme = p.light ? 'light' : 'dark';
      host.style.setProperty('--tp-panel', p.panel);
      host.style.setProperty('--tp-card', p.card);
      host.style.setProperty('--tp-fg', p.fg);
      host.style.setProperty('--tp-muted', p.muted);
      host.style.setProperty('--tp-border', p.borderStrong);
      host.style.setProperty('--tp-border-soft', p.border);
      host.style.setProperty('--tp-accent', p.accent);
      host.style.setProperty('--tp-menu-radius', `${Math.max(8, prefs.panelRadius + 2)}px`);
      host.style.setProperty('--tp-menu-bg', `color-mix(in srgb, ${p.panel} ${menuOpacity}%, transparent)`);
      host.style.setProperty('--tp-menu-card', `color-mix(in srgb, ${p.card} ${isGlass ? '62' : '94'}%, transparent)`);
      host.style.setProperty('--tp-menu-blur', menuBlur);
      host.style.setProperty('--tp-menu-sat', isGlass && !hasLiveVideo ? 'saturate(168%)' : 'none');
      host.style.setProperty(
        '--tp-menu-filter',
        isGlass && !hasLiveVideo ? `blur(${Math.max(14, prefs.glassBlur)}px) saturate(168%)` : 'none'
      );
      host.style.setProperty('--tp-pill-filter', hasLiveVideo ? 'none' : 'blur(10px)');
      host.style.setProperty('--tp-menu-highlight', isGlass ? p.glassHighlight : 'transparent');
      host.style.setProperty('--tp-upperbar-float', prefs.floatingUpperbar ? '1' : '0');
      host.style.setProperty('--tp-u-high', p.light ? '#0284c7' : '#38bdf8');
      host.style.setProperty('--tp-u-high-g1', p.light ? '#0369a1' : '#3b82f6');
      host.style.setProperty('--tp-u-high-g2', p.light ? '#0ea5e9' : '#38bdf8');
      host.style.setProperty('--tp-u-ok', p.light ? '#16a34a' : '#4ade80');
      host.style.setProperty('--tp-u-ok-g1', p.light ? '#15803d' : '#22c55e');
      host.style.setProperty('--tp-u-ok-g2', p.light ? '#22c55e' : '#4ade80');
      host.style.setProperty('--tp-u-warn', p.light ? '#b45309' : '#facc15');
      host.style.setProperty('--tp-u-warn-g1', p.light ? '#d97706' : '#eab308');
      host.style.setProperty('--tp-u-warn-g2', p.light ? '#f59e0b' : '#fde047');
      host.style.setProperty('--tp-u-low', p.light ? '#dc2626' : '#f87171');
      host.style.setProperty('--tp-u-low-g1', p.light ? '#b91c1c' : '#ef4444');
      host.style.setProperty('--tp-u-low-g2', p.light ? '#ef4444' : '#fca5a5');
    }

    syncWindowChrome(p, true);

    const videoAlphaBump = hasLiveVideo ? 6 : 0;
    const sideAlpha = hasBg ? Math.min(96, (isFull ? prefs.sidebarOpacity : Math.max(prefs.sidebarOpacity, 88)) + videoAlphaBump) : 100;
    const mainAlpha = hasBg ? Math.min(96, (isFull ? prefs.panelOpacity : Math.min(prefs.panelOpacity, 45)) + videoAlphaBump) : 100;
    const auxAlpha = hasBg ? Math.min(96, (isFull ? prefs.panelOpacity : 92) + videoAlphaBump) : 100;
    const titleAlpha = hasBg && isFull ? Math.min(96, Math.max(prefs.sidebarOpacity, 52) + videoAlphaBump) : 100;
    const upperFloat = prefs.floatingUpperbar;
    const edgePad = upperFloat ? Math.max(4, gap) : gap;
    const clusterInset = edgePad + (hasBorders ? 1 : 0);
    const upperBg =
      hasBg && isFull
        ? `color-mix(in srgb, ${p.sidebar} ${Math.min(titleAlpha, upperFloat ? 62 : 74)}%, transparent)`
        : upperFloat
          ? `color-mix(in srgb, ${p.sidebar} 86%, transparent)`
          : p.sidebar;

    const chatGlass = prefs.chatBarGlass;
    const chatBlur =
      chatGlass && prefs.chatBarBlur > 0 && !hasLiveVideo
        ? `backdrop-filter: blur(${prefs.chatBarBlur}px) saturate(165%) !important; -webkit-backdrop-filter: blur(${prefs.chatBarBlur}px) saturate(165%) !important;`
        : 'backdrop-filter: none !important; -webkit-backdrop-filter: none !important;';
    const chatBg = chatGlass
      ? `color-mix(in srgb, ${p.card} ${Math.min(96, prefs.chatBarOpacity + (hasLiveVideo ? 8 : 0))}%, transparent)`
      : p.card;
    const chatShadow = chatGlass
      ? `0 12px 32px rgba(0, 0, 0, ${p.light ? '0.12' : '0.36'}), inset 0 1px 0 ${p.glassHighlight}`
      : '0 4px 16px rgba(0, 0, 0, 0.22)';

    const themeVars = prefs.themeEnabled
      ? `
        --background: ${p.surface};
        --foreground: ${p.fg};
        --card: ${p.card};
        --card-foreground: ${p.fg};
        --card-border: ${p.border};
        --popover: ${p.panel};
        --popover-foreground: ${p.fg};
        --primary: ${p.accent};
        --primary-foreground: ${p.light ? '#ffffff' : p.gutter};
        --secondary: color-mix(in srgb, ${p.accent} ${p.light ? '14' : '18'}%, ${p.panel});
        --secondary-foreground: ${p.fg};
        --muted: ${p.card};
        --muted-foreground: ${p.muted};
        --accent: ${p.card};
        --accent-foreground: ${p.fg};
        --border: ${p.border};
        --input: ${p.borderStrong};
        --ring: ${p.accent};
        --sidebar: ${p.sidebar};
        --sidebar-foreground: ${p.fg};
        --sidebar-muted: ${p.card};
        --sidebar-secondary: color-mix(in srgb, ${p.accent} 18%, ${p.panel});
        --shell: ${p.gutter};
        --color-background: ${p.surface};
        --color-foreground: ${p.fg};
        --color-card: ${p.card};
        --color-border: ${p.border};
        --color-sidebar: ${p.sidebar};
        --color-primary: ${p.accent};
        --color-muted-foreground: ${p.muted};
        --editor-code-block-background: color-mix(in srgb, ${p.card} ${hasBg ? '56' : '100'}%, transparent);
        --color-editor-code-block-background: color-mix(in srgb, ${p.card} ${hasBg ? '56' : '100'}%, transparent);
        --editor-background: transparent;
        --glass-border: ${p.borderStrong};
        --glass: color-mix(in srgb, ${p.card} ${prefs.chatBarOpacity}%, transparent);
        --glass-highlight: ${p.glassHighlight};
        --focus-ring-color: ${p.accent};
      `
      : '';

    const cssText = `
      body[data-tp-active],
      body[data-tp-active] #root .dark,
      body[data-tp-active] #root .light,
      body[data-tp-active] .agy-shell {
        ${themeVars}
        --tp-gap: ${gap}px;
        --tp-radius: ${radius}px;
        --tp-border: ${p.border};
        --tp-border-strong: ${p.borderStrong};
        --tp-border-subtle: ${p.borderSubtle};
        color-scheme: ${p.light ? 'light' : 'dark'};
        color: ${p.fg};
          }

      /* Root & Outer shell (keep body opaque when no browser-hole exists so Electron hubWcv stays off alpha blend path) */
      body[data-tp-active]:not([data-tp-hole="1"]) {
        background: ${p.gutter} !important;
        background-color: ${p.gutter} !important;
          }
      body[data-tp-active][data-tp-hole="1"],
      body[data-tp-active] #root,
      body[data-tp-active] #root > div {
        background: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
        background-color: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
          }
      body[data-tp-active] #root {
        position: relative !important;
        z-index: 1 !important;
        ${hasLiveVideo ? 'will-change: opacity !important; contain: layout style !important;' : ''}
          }
      body[data-tp-active] .agy-shell {
        position: relative !important;
        isolation: isolate !important;
        background: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
        background-color: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
          }
      ${
        hasLiveVideo
          ? `body[data-tp-active] :is([data-tp-upperbar="1"], [data-tp-pane], [data-tp-tiling-card="1"], .backdrop-blur, [class*="backdrop-blur"]) {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      body[data-tp-active] :is([data-tp-upperbar="1"], [data-tp-pane], [data-tp-tiling-card="1"]) {
        contain: layout style !important;
      }`
          : ''
      }
      body[data-tp-active] .agy-shell > *:not(#agy-tp-stage) {
        position: relative;
        z-index: 1;
          }

      /* Upperbar / Titlebar: floating glass bar (photo 10) or docked cleanly */
      body[data-tp-active] [data-tp-upperbar="1"],
      body[data-tp-active] .agy-shell > .shrink-0 {
        z-index: 30 !important;
        display: flex !important;
        align-items: center !important;
        background: ${upperBg} !important;
        background-color: ${upperBg} !important;
        ${isFull || upperFloat ? paneBlur : ''}
        ${
          upperFloat
            ? `
          margin: ${Math.max(4, gap)}px ${Math.max(4, gap)}px 0 ${Math.max(4, gap)}px !important;
          width: calc(100% - ${Math.max(4, gap) * 2}px) !important;
          height: 34px !important;
          min-height: 34px !important;
          padding-left: 10px !important;
          padding-right: 8px !important;
          border: 1px solid ${p.border} !important;
          border-radius: ${Math.max(8, radius)}px !important;
          box-shadow: 0 6px 20px rgba(0, 0, 0, ${p.light ? '0.07' : '0.26'})${isGlass ? `, inset 0 1px 0 ${p.glassHighlight}` : ''} !important;
        `
            : `
          margin: 0 !important;
          border-bottom: ${hasBorders ? `1px solid ${p.borderSubtle}` : '0'} !important;
        `
            }
          }
      body[data-tp-active] [data-tp-upperbar="1"] > div,
      body[data-tp-active] [data-tp-upperbar="1"] .bg-background,
      body[data-tp-active] [data-tp-upperbar="1"] .bg-sidebar,
      body[data-tp-active] .agy-shell > .shrink-0 > div {
        background: transparent !important;
        background-color: transparent !important;
      }
      body[data-tp-active] [data-tp-upperbar="1"] > div,
      body[data-tp-active] .agy-shell > .shrink-0 > div {
        height: 100% !important;
        display: flex !important;
        align-items: center !important;
      }
      body[data-tp-active] [data-tp-upperbar="1"] button {
        color: ${p.fg} !important;
      }
      body[data-tp-active] [data-tp-win-controls="1"] {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: flex-end !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
      }
      body[data-tp-active] [data-tp-upperbar="1"] [data-tp-win-controls="1"] {
        height: 100% !important;
        align-self: center !important;
      }
      body[data-tp-active] [data-tp-win-btn="1"] {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        align-self: center !important;
        height: 28px !important;
        min-height: 28px !important;
        margin: 0 !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        line-height: 1 !important;
        vertical-align: middle !important;
      }
      body[data-tp-active] [data-tp-win-btn="1"] > :is(svg, span, i) {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        margin: auto 0 !important;
        vertical-align: middle !important;
        transform: none !important;
      }

      /* Normalized inset panel groups & splits (zero double-gap when sidebar/aux collapsed) */
      body[data-tp-active] .agy-inset-shell[data-tp-group="root"] {
        background: transparent !important;
        background-color: transparent !important;
        padding: ${edgePad}px !important;
        gap: 0 !important;
        align-items: stretch !important;
      }
      body[data-tp-active] [data-tp-split="sidebar"],
      body[data-tp-active] [data-tp-split="aux"],
      body[data-tp-active] [data-tp-split="chat"] {
        background: transparent !important;
        background-color: transparent !important;
        padding: 0 !important;
        margin: 0 !important;
        gap: 0 !important;
        border: 0 !important;
        align-items: stretch !important;
      }
      body[data-tp-active] [data-tp-split="chat"] {
        position: relative !important;
        isolation: isolate !important;
      }
      body[data-tp-active] [data-tp-split="chat"] > *:not(#agy-tp-stage):not(.absolute) {
        position: relative;
        z-index: 1;
      }
      body[data-tp-active] [data-tp-chat-follow="row"] {
        margin-left: ${gap}px !important;
      }
      body[data-tp-active] [data-tp-chat-follow="col"] {
        margin-top: ${gap}px !important;
      }
      body[data-tp-active] [data-tp-sheet-host="1"],
      body[data-tp-active] [data-tp-main-wrap="1"]:not([data-tp-pane]) {
        background: transparent !important;
        background-color: transparent !important;
        padding: 0 !important;
        margin: 0 !important;
        inset: auto !important;
        border: 0 !important;
        border-radius: 0 !important;
        outline: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] [data-tp-collapsed="1"] {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        outline: 0 !important;
        box-shadow: none !important;
      }

      /* Uniform VS Code inset panes */
      body[data-tp-active] [data-tp-pane] {
        position: relative !important;
        margin: 0 !important;
        padding: 0 !important;
        inset: auto !important;
        align-self: stretch !important;
        height: 100% !important;
        min-height: 0 !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        ${
          hasBorders
            ? `border: 1px solid ${p.border} !important; border-radius: ${radius}px !important;`
            : `border: 0 !important; border-radius: 0 !important;`
        }
        ${glassHighlight}
      }

      /* Exact single-gap spacing only between visible adjacent panes */
      body[data-tp-active] [data-tp-pane="sidebar"] {
        margin-right: ${gap}px !important;
        background-color: ${hasBg ? `color-mix(in srgb, ${p.sidebar} ${sideAlpha}%, transparent)` : p.sidebar} !important;
        ${isFull ? paneBlur : ''}
      }
      body[data-tp-active] [data-tp-pane="sidebar"] .bg-sidebar,
      body[data-tp-active] [data-tp-pane="sidebar"] [aria-label="Sidebar"],
      body[data-tp-active] [data-tp-pane="sidebar"] nav.bg-sidebar {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
      }

      /* Multi-pane tiling split layout ([data-tiling-pane] inside absolute grid): preserve percentages while giving full glass & inset Panel Boundaries */
      body[data-tp-active] [data-tp-tiling-wrap="1"] {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        overflow: visible !important;
      }
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-tiling-pane],
      body[data-tp-active] [data-tp-tiling-pane="1"] {
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
      }
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-tiling-pane]::before,
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-tiling-pane]::after,
      body[data-tp-active] [data-tp-tiling-pane="1"]::before,
      body[data-tp-active] [data-tp-tiling-pane="1"]::after {
        content: none !important;
        display: none !important;
        border: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] [data-tp-tiling-pane="1"][data-tp-pad-l="1"] { padding-left: ${Math.ceil(gap / 2)}px !important; }
      body[data-tp-active] [data-tp-tiling-pane="1"][data-tp-pad-r="1"] { padding-right: ${Math.floor(gap / 2)}px !important; }
      body[data-tp-active] [data-tp-tiling-pane="1"][data-tp-pad-t="1"] { padding-top: ${Math.ceil(gap / 2)}px !important; }
      body[data-tp-active] [data-tp-tiling-pane="1"][data-tp-pad-b="1"] { padding-bottom: ${Math.floor(gap / 2)}px !important; }
      body[data-tp-active] [data-tp-tiling-card="1"] {
        position: relative !important;
        isolation: isolate !important;
        height: 100% !important;
        min-height: 0 !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        background-color: ${
          hasBg
            ? `color-mix(in srgb, ${p.surface} ${mainAlpha}%, transparent)`
            : p.surface
        } !important;
        background-image: none !important;
        ${isFull ? paneBlur : ''}
        ${
          hasBorders
            ? `border: 1px solid ${p.border} !important; border-radius: ${radius}px !important;`
            : `border: 0 !important; border-radius: 0 !important;`
        }
        ${glassHighlight}
      }
      body[data-tp-active] [data-tp-tiling-card="1"] > div:not([data-tp-chat-header="1"]):not(.surface-composer),
      body[data-tp-active] [data-tp-tiling-card="1"] :is([data-tp-sheet-inner="1"], [data-main-content-body], .browser-hole-opaque, .bg-background, [class*="bg-[var(--background)]"], [class*="bg-[var(--shell-canvas)]"]):not(.surface-composer):not(.surface-composer *) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] [data-tp-tiling-card="1"] [data-testid="pane-titlebar-toolbar"] {
        --background: transparent !important;
        --color-background: transparent !important;
        --shell-canvas: transparent !important;
        background: transparent !important;
        background-color: transparent !important;
      }
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-testid="tiling-splitter"],
      body[data-tp-active] [data-tp-tiling-sash="1"] {
        background: transparent !important;
        background-color: transparent !important;
      }
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-testid="tiling-splitter"]::before,
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-testid="tiling-splitter"] > * {
        display: none !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      body[data-tp-active] [data-tp-tiling-sash="1"]::after {
        content: "";
        position: absolute;
        inset: 0;
        background: transparent;
        transition: background-color 140ms ease;
      }
      body[data-tp-active] [data-tp-tiling-sash="1"][data-axis="horizontal"]::after {
        left: 50%;
        width: 3px;
        transform: translateX(-50%);
      }
      body[data-tp-active] [data-tp-tiling-sash="1"][data-axis="vertical"]::after {
        top: 50%;
        height: 3px;
        transform: translateY(-50%);
      }
      body[data-tp-active] [data-tp-tiling-sash="1"]:is(:hover, [data-dragging])::after {
        background: ${p.accent} !important;
      }

      /* Main chat pane & inner transparency (never mutate .absolute pointer-events-none overlays) */
      body[data-tp-active] [data-tp-pane="main"] {
        position: relative !important;
        isolation: isolate !important;
        background-color: ${
          hasBg
            ? isFull
              ? `color-mix(in srgb, ${p.surface} ${mainAlpha}%, transparent)`
              : p.surface
            : p.surface
        } !important;
        ${isFull ? paneBlur : ''}
      }
      body[data-tp-active] [data-tp-pane="main"] > *:not(#agy-tp-stage):not(.absolute) {
        position: relative;
        z-index: 1;
      }
      body[data-tp-active] [data-tp-pane="main"] [data-tp-sheet-inner="1"]:not([data-tp-pane]),
      body[data-tp-active] [data-tp-pane="main"] [data-main-content-body],
      body[data-tp-active] [data-tp-pane="main"] .browser-hole-opaque:not([data-tp-pane]),
      body[data-tp-active] [data-tp-pane="main"] .bg-background,
      body[data-tp-active] [data-tp-pane="main"] [class*="bg-[var(--background)]"]:not(.surface-composer):not(.surface-composer *),
      body[data-tp-active] [data-tp-pane="main"] [class*="bg-[var(--shell-canvas)]"]:not(.surface-composer):not(.surface-composer *) {
        margin: 0 !important;
        border: 0 !important;
        border-radius: 0 !important;
        outline: 0 !important;
        box-shadow: none !important;
        background: transparent !important;
        background-color: transparent !important;
      }
      body[data-tp-active] [data-tp-pane="main"] > div:has(> [data-tp-sheet-inner="1"]),
      body[data-tp-active] [data-tp-pane="main"] [data-tp-sheet-inner="1"] > div:has(> [data-tp-sheet-inner="1"]) {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] .agy-sheet[data-sheet-inset]::before,
      body[data-tp-active] .agy-sheet[data-sheet-inset]::after,
      body[data-tp-active] [data-main-content-body]::before,
      body[data-tp-active] [data-main-content-body]::after,
      body[data-tp-active] [data-side-panel-body]::before,
      body[data-tp-active] [data-side-panel-body]::after,
      body[data-tp-active] [data-split-panes] .agy-sheet[data-sheet-inset] [data-main-content-body] > [data-testid="bottom-terminal-panel"]::after {
        content: none !important;
        border: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] [data-tp-pane="main"] [data-main-content-body] {
        background-color: ${
          hasBg && !isFull
            ? `color-mix(in srgb, ${p.surface} ${mainAlpha}%, transparent)`
            : 'transparent'
        } !important;
      }

      /* Aux / Editor / Terminal pane (make internal editor & terminal transparent so wallpaper covers all!) */
      body[data-tp-active] [data-tp-pane="aux"] {
        margin-left: ${gap}px !important;
        background-color: ${hasBg ? `color-mix(in srgb, ${p.panel} ${auxAlpha}%, transparent)` : p.panel} !important;
        ${isFull ? paneBlur : ''}
      }
      body[data-tp-active] [data-tp-pane="aux"] [data-tp-aux-body],
      body[data-tp-active] [data-tp-pane="aux"] [data-tp-aux-body] > div,
      body[data-tp-active] [data-tp-pane="aux"] .bg-background,
      body[data-tp-active] [data-tp-pane="aux"] .bg-card,
      body[data-tp-active] [data-tp-pane="aux"] .bg-sidebar,
      body[data-tp-active] [data-tp-pane="aux"] .monaco-editor,
      body[data-tp-active] [data-tp-pane="aux"] .monaco-editor-background,
      body[data-tp-active] [data-tp-pane="aux"] .monaco-editor .margin,
      body[data-tp-active] [data-tp-pane="aux"] .xterm,
      body[data-tp-active] [data-tp-pane="aux"] .xterm-viewport,
      body[data-tp-active] [data-tp-pane="aux"] .xterm-screen {
        background: transparent !important;
        background-color: transparent !important;
      }

      /* Internal pane headers / tab-bars & exact pixel-aligned floating left/right clusters */
      body[data-tp-active] [data-tp-chat-header="1"],
      body[data-tp-active] [data-tp-aux-header="1"] {
        min-height: 40px !important;
        border-bottom: ${hasBorders ? `1px solid ${p.borderSubtle}` : '0'} !important;
        background: transparent !important;
        background-color: transparent !important;
      }
      body[data-tp-active] [data-tp-chat-header="1"] *,
      body[data-tp-active] [data-tp-right-cluster="1"],
      body[data-tp-active] [data-tp-right-cluster="1"] *,
      body[data-tp-active] [data-tp-left-cluster="1"],
      body[data-tp-active] [data-tp-left-cluster="1"] *,
      body[data-tp-active] [data-tp-aux-header="1"] [class*="bg-gradient"],
      body[data-tp-active] [data-tp-aux-header="1"] > .pointer-events-none {
        --shell-canvas: transparent !important;
        --tw-gradient-from: transparent !important;
        --tw-gradient-via: transparent !important;
        --tw-gradient-to: transparent !important;
      }
      body[data-tp-active] [data-tp-chat-header="1"] > div,
      body[data-tp-active] [data-tp-right-cluster="1"],
      body[data-tp-active] [data-tp-right-cluster="1"] div,
      body[data-tp-active] [data-tp-right-cluster="1"] *::before,
      body[data-tp-active] [data-tp-right-cluster="1"] *::after,
      body[data-tp-active] [data-tp-left-cluster="1"],
      body[data-tp-active] [data-tp-left-cluster="1"] div,
      body[data-tp-active] [data-tp-left-cluster="1"] *::before,
      body[data-tp-active] [data-tp-left-cluster="1"] *::after,
      body[data-tp-active] [data-tp-aux-header="1"] [class*="bg-gradient"],
      body[data-tp-active] [data-tp-aux-header="1"] > .pointer-events-none {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
      }
      /* Align absolute overlay clusters directly with inset pane top (${clusterInset}px = edgePad + border) */
      body[data-tp-active] [data-tp-right-cluster="1"] {
        top: ${clusterInset}px !important;
        right: ${clusterInset}px !important;
        height: 40px !important;
        display: inline-flex !important;
        align-items: center !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      body[data-tp-active] [data-tp-left-cluster="1"] {
        top: ${clusterInset}px !important;
        left: ${clusterInset}px !important;
        height: 40px !important;
        display: inline-flex !important;
        align-items: center !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      body[data-tp-active] [data-tp-chat-header="1"] button,
      body[data-tp-active] [data-tp-right-cluster="1"] button,
      body[data-tp-active] [data-tp-left-cluster="1"] button {
        border-radius: 6px !important;
        background-color: transparent !important;
        margin: 0 !important;
        vertical-align: middle !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      body[data-tp-active] [data-tp-chat-header="1"] button:hover,
      body[data-tp-active] [data-tp-right-cluster="1"] button:hover,
      body[data-tp-active] [data-tp-left-cluster="1"] button:hover {
        background-color: color-mix(in srgb, ${p.fg} 12%, transparent) !important;
      }
      body[data-tp-active][data-tp-stats-btn="1"] [data-tp-chat-header="1"] [data-testid="pane-titlebar-toolbar"] > div {
        padding-left: 34px !important;
      }

      /* Typewriter cursor for selected conversation animation */
      .tp-type-caret {
        display: inline-block;
        width: 1.5px;
        height: 1.05em;
        margin-left: 1px;
        vertical-align: -0.15em;
        background: ${p.accent};
        box-shadow: 0 0 6px ${p.accent};
        animation: tp-caret-blink 550ms step-end infinite;
      }
      @keyframes tp-caret-blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
      }

      /* Zero-width VS Code sash / resize handles (zero layout shift when collapsed, accent line on hover when split active) */
      body[data-tp-active] [data-tp-sash="1"] {
        background: transparent !important;
        background-color: transparent !important;
        width: 0 !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: visible !important;
        position: relative !important;
        z-index: 25 !important;
      }
      body[data-tp-active] [data-tp-sash="1"][data-tp-sash-dir="h"] {
        width: auto !important;
        height: 0 !important;
        min-height: 0 !important;
      }
      body[data-tp-active] [data-tp-pane="sidebar"] + [data-tp-sash="1"]::after,
      body[data-tp-active] [data-tp-sash="1"]:has(+ [data-tp-pane="aux"])::after,
      body[data-tp-active] [data-tp-split="chat"] > [data-tp-sash="1"]:not([data-tp-sash-dir="h"])::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: -3px;
        width: 6px;
        background: transparent;
        transition: background-color 140ms ease;
        pointer-events: auto;
      }
      body[data-tp-active] [data-tp-split="chat"] > [data-tp-sash="1"][data-tp-sash-dir="h"]::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: -3px;
        height: 6px;
        background: transparent;
        transition: background-color 140ms ease;
        pointer-events: auto;
      }
      body[data-tp-active] [data-tp-pane="sidebar"] + [data-tp-sash="1"]:hover::after,
      body[data-tp-active] [data-tp-pane="sidebar"] + [data-tp-sash="1"]:active::after,
      body[data-tp-active] [data-tp-sash="1"]:has(+ [data-tp-pane="aux"]):hover::after,
      body[data-tp-active] [data-tp-sash="1"]:has(+ [data-tp-pane="aux"]):active::after,
      body[data-tp-active] [data-tp-split="chat"] > [data-tp-sash="1"]:hover::after,
      body[data-tp-active] [data-tp-split="chat"] > [data-tp-sash="1"]:active::after {
        background: ${p.accent};
      }

      /* Fix sidebar rows, v2.38 selected state (bg-background / data-selected), & Ctrl-hold shortcut badges */
      body[data-tp-active] .agy-sidebar-row,
      body[data-tp-active] [data-testid="conversation-row-history"],
      body[data-tp-active] [data-testid="subagent-node"] {
        --row-bg: transparent !important;
        border-radius: 7px !important;
        border: 1px solid transparent !important;
        box-shadow: none !important;
        --tw-ring-color: transparent !important;
        --tw-ring-shadow: 0 0 #0000 !important;
          }
      body[data-tp-active] .agy-sidebar-row:hover:not(.bg-sidebar-secondary):not([data-selected="true"]):not([aria-current="page"]):not(.bg-background),
      body[data-tp-active] [data-testid="conversation-row-history"]:hover:not([data-selected="true"]),
      body[data-tp-active] [data-testid="subagent-node"]:hover:not(.bg-secondary) {
        background-color: color-mix(in srgb, ${p.fg} 7%, transparent) !important;
          }
      body[data-tp-active] .agy-sidebar-row:is(.bg-sidebar-secondary, .bg-background, [data-active="true"], [data-selected="true"], [aria-current="page"]),
      body[data-tp-active] [data-testid="conversation-row-history"]:is([data-selected="true"], .bg-muted),
      body[data-tp-active] [data-testid="subagent-node"].bg-secondary {
        --row-bg: color-mix(in srgb, ${p.accent} 18%, ${p.sidebar}) !important;
        background-color: color-mix(in srgb, ${p.accent} 18%, transparent) !important;
        border-color: color-mix(in srgb, ${p.accent} 36%, transparent) !important;
        color: ${p.fg} !important;
        box-shadow: none !important;
        --tw-ring-color: transparent !important;
        --tw-ring-shadow: 0 0 #0000 !important;
          }
      body[data-tp-active] [data-testid="sidebar-navigation-items"] :is(button, a) {
        border-radius: 7px !important;
        border: 1px solid transparent !important;
        box-shadow: none !important;
        --tw-ring-color: transparent !important;
        --tw-ring-shadow: 0 0 #0000 !important;
      }
      body[data-tp-active] [data-testid="sidebar-navigation-items"] :is(button, a):is(.bg-background, .bg-sidebar-secondary, [data-selected="true"], [aria-current="page"]) {
        background-color: color-mix(in srgb, ${p.accent} 14%, transparent) !important;
        border-color: color-mix(in srgb, ${p.accent} 28%, transparent) !important;
      }
      body[data-tp-active] [data-testid="sidebar-navigation-items"] :is(button, a):hover {
        background-color: color-mix(in srgb, ${p.fg} 8%, transparent) !important;
      }
      body[data-tp-active] .agy-sidebar-row .agy-row-shortcut-badge {
        background: transparent !important;
        background-image: none !important;
        z-index: 22 !important;
        pointer-events: none !important;
      }
      body[data-tp-active] .agy-sidebar-row .agy-row-shortcut-badge::before {
        background: linear-gradient(to right, transparent 0%, color-mix(in srgb, ${p.sidebar} 92%, transparent) 26%) !important;
        -webkit-mask-image: none !important;
        mask-image: none !important;
      }
      body[data-tp-active] [data-sidebar-modifier-held="true"] .agy-row-shortcut-badge {
        opacity: 1 !important;
        visibility: visible !important;
      }
      body[data-tp-active] [data-sidebar-modifier-held="true"] .agy-sidebar-shortcut-hint {
        display: inline-flex !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
      body[data-tp-active] .agy-shortcut-keycap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background-color: color-mix(in srgb, ${p.fg} 12%, ${p.card}) !important;
        color: ${p.fg} !important;
        border: 1px solid ${p.borderStrong} !important;
        border-radius: 9999px !important;
        padding: 0 6px !important;
        min-height: 18px !important;
        font-size: 11px !important;
        line-height: 1 !important;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22) !important;
      }
      body[data-tp-active] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions,
      body[data-tp-active] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions::before,
      body[data-tp-active] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions::after {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
          }
      body[data-tp-active] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions::before {
        display: none !important;
          }
      body[data-tp-active] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions {
        right: 6px !important;
        gap: 2px !important;
          }
      body[data-tp-active] .agy-row-actions button {
        border-radius: 5px !important;
        background: transparent !important;
          }
      body[data-tp-active] .agy-row-actions button:hover {
        background: color-mix(in srgb, ${p.fg} 14%, transparent) !important;
        color: ${p.fg} !important;
          }
      body[data-tp-active] .agy-sidebar-row:is(:hover, :focus-within) > div:nth-child(2) {
        padding-right: 72px !important;
        transition: padding-right 140ms ease-out;
          }

      /* Chat Bar / Composer: overflow:visible preserves "/" & "@" bottom-full popups above composer */
      body[data-tp-active] .surface-composer {
        position: relative !important;
        background: ${chatBg} !important;
        border: 1px solid ${prefs.frostSnowEnabled && prefs.frostSnowMode === 'custom' ? `color-mix(in srgb, #bae6fd 38%, ${p.borderStrong})` : p.borderStrong} !important;
        border-radius: ${Math.max(12, radius + 4)}px !important;
        overflow: visible !important;
        ${chatBlur}
        box-shadow: ${
          prefs.frostSnowEnabled && prefs.frostSnowMode === 'custom'
            ? `${chatShadow}, inset 0 1px 0 rgba(224, 242, 254, 0.34), 0 0 22px rgba(125, 211, 252, ${p.light ? '0.14' : '0.12'})`
            : chatShadow
        } !important;
      }
      body[data-tp-active] .surface-composer > form,
      body[data-tp-active] .surface-composer-card,
      body[data-tp-active] .surface-composer > div:has(textarea, [contenteditable="true"], form) {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        border-radius: ${Math.max(11, radius + 3)}px !important;
        box-shadow: none !important;
      }
      body[data-tp-active] :is([data-chat-mention-menu], [data-testid="chat-mention-menu"], .typeahead-popover, #typeahead-menu) {
        background-color: color-mix(in srgb, ${p.panel} ${isGlass ? '94' : '98'}%, transparent) !important;
        border: 1px solid ${p.borderStrong} !important;
        border-radius: ${Math.max(10, radius + 2)}px !important;
        box-shadow: ${p.shadow} !important;
        z-index: 6000 !important;
      }
      body[data-tp-active] [data-tp-native-snow="1"] {
        display: none !important;
      }

      /* Remove ugly bottom scroll fades & bleed overlays */
      body[data-tp-active] .md-sticky-message-bleed,
      body[data-tp-active] .md-sticky-message-bleed::before,
      body[data-tp-active] .md-sticky-message-bleed::after,
      body[data-tp-active] .agy-sheet [class*="bottom-0"][class*="pointer-events-none"] {
        background: transparent !important;
        background-image: none !important;
          }

      /* Unified Theme+ & Glassmorphism code blocks (zero outer <pre> box around .md-code-surface) */
      body[data-tp-active] [data-tp-code-pre-host="1"] {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        outline: 0 !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        overflow: visible !important;
      }
      body[data-tp-active] [data-tp-code-surface="1"],
      body[data-tp-active] [data-tp-standalone-pre="1"] {
        background: color-mix(in srgb, ${p.card} ${hasBg ? (isGlass ? '68' : '82') : '100'}%, transparent) !important;
        background-color: color-mix(in srgb, ${p.card} ${hasBg ? (isGlass ? '68' : '82') : '100'}%, transparent) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border: 1px solid ${p.border} !important;
        border-radius: ${Math.max(8, radius)}px !important;
        overflow: hidden !important;
        box-shadow: ${isGlass ? `inset 0 1px 0 ${p.glassHighlight}` : 'none'} !important;
      }
      body[data-tp-active] [data-tp-code-surface="1"] > div:first-child:not(:only-child) {
        background: color-mix(in srgb, ${p.panel} ${hasBg ? '44' : '90'}%, transparent) !important;
        background-color: color-mix(in srgb, ${p.panel} ${hasBg ? '44' : '90'}%, transparent) !important;
        border: 0 !important;
        border-bottom: 1px solid ${p.borderSubtle} !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] [data-tp-code-surface="1"] > div:not(:first-child),
      body[data-tp-active] [data-tp-code-surface="1"] .code-block,
      body[data-tp-active] [data-tp-code-surface="1"] code,
      body[data-tp-active] [data-tp-standalone-pre="1"] code {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        outline: 0 !important;
        box-shadow: none !important;
      }
      body[data-tp-active] :is([data-radix-popper-content-wrapper], [data-base-ui-portal], [data-floating-ui-portal], [role="menu"], [role="listbox"], [role="dialog"], .surface-opaque, .border-menu-border) {
        z-index: 80 !important;
      }
      body[data-tp-active] :is(.surface-opaque, .border-menu-border, [role="menu"], [role="listbox"], [data-radix-menu-content]) {
        background-color: color-mix(in srgb, ${p.panel} ${isGlass ? '94' : '98'}%, transparent) !important;
        ${isGlass && !hasLiveVideo ? `backdrop-filter: blur(22px) saturate(160%) !important; -webkit-backdrop-filter: blur(22px) saturate(160%) !important;` : ''}
        border: 1px solid ${p.borderStrong} !important;
        border-radius: ${Math.max(8, radius)}px !important;
        box-shadow: ${p.shadow} !important;
          }
      body[data-tp-active] ::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, ${p.muted} 40%, transparent);
        border-radius: 8px;
      }
    `;
    if (cssText !== lastCssText) {
      lastCssText = cssText;
      styleEl.textContent = cssText;
    }
    if (applyThemeRaf) cancelAnimationFrame(applyThemeRaf);
    applyThemeRaf = requestAnimationFrame(() => {
      applyThemeRaf = 0;
      if (alive) {
        syncWindowChrome(p, true);
        alignHeaderButtons();
      }
    });
  }

  /* ======================== Evergreen Frost & Snow Dust ======================== */
  const ORIG_FROST_DARK = {
    hazeRgb: '196,224,255',
    hazeAlpha0: 0.13,
    hazeAlpha1: 0.05,
    speckRgb: '230,242,255',
    speckAlphaScale: 1,
    fernRgb: '226,240,255',
    fernAlphaScale: 1,
    rimRgb: '235,246,255',
    rimAlpha: 0.42,
  };
  const ORIG_FROST_LIGHT = {
    hazeRgb: '110,162,218',
    hazeAlpha0: 0.14,
    hazeAlpha1: 0.055,
    speckRgb: '74,128,188',
    speckAlphaScale: 0.85,
    fernRgb: '62,118,182',
    fernAlphaScale: 1.05,
    rimRgb: '92,152,216',
    rimAlpha: 0.42,
  };
  const ORIG_SPAN_CAP = 175 * 1.36;
  const origSpecksCache = new Map();
  const origFernsCache = new Map();

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  function origRng(seed) {
    let s = seed | 0;
    return () => {
      s = (s + 1831565813) | 0;
      let c = Math.imul(s ^ (s >>> 15), 1 | s);
      c ^= c + Math.imul(c ^ (c >>> 7), 61 | c);
      return ((c ^ (c >>> 14)) >>> 0) / 4294967296;
    };
  }
  function getOrigLru(cache, key) {
    const hit = cache.get(key);
    if (hit !== undefined) {
      cache.delete(key);
      cache.set(key, hit);
    }
    return hit;
  }
  function setOrigLru(cache, key, val) {
    if (cache.size >= 16) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    cache.set(key, val);
  }
  function getOrigFrostAssets(seed, scale, cornerR) {
    const baseKey = `${seed}:${scale.toFixed(3)}`;
    let specks = getOrigLru(origSpecksCache, baseKey);
    if (!specks) {
      const maxDist = 175 * scale;
      const rnd = origRng(seed);
      const count = Math.round(1300 * scale);
      specks = [];
      for (let i = 0; i < count; i++) {
        const dist = Math.pow(rnd(), 1.7) * maxDist;
        const ang = (rnd() * Math.PI) / 2;
        const p = rnd();
        const big = rnd() < 0.08;
        specks.push({
          x: Math.cos(ang) * dist,
          y: Math.sin(ang) * dist,
          d: dist,
          baseAlpha: 0.05 + p * 0.3,
          size: big ? 1.4 : 0.8,
        });
      }
      setOrigLru(origSpecksCache, baseKey, specks);
    }
    const fernKey = `${baseKey}:${cornerR.toFixed(1)}`;
    let ferns = getOrigLru(origFernsCache, fernKey);
    if (!ferns) {
      const rnd = origRng(seed + 99);
      const raw = [];
      for (let x = cornerR - 2; x < 150 * scale; x += 9 + rnd() * 7) {
        raw.push({ x, y: 0, a: Math.PI / 2 + (rnd() - 0.5) * 0.9, d: x });
      }
      for (let y = cornerR - 2; y < 84 * scale + 12; y += 9 + rnd() * 7) {
        raw.push({ x: 0, y, a: (rnd() - 0.5) * 0.9, d: y * 1.7 });
      }
      for (let k = 0; k < 2; k++) {
        const arcA = Math.PI + ((k + 0.5) / 2) * (Math.PI / 2);
        raw.push({
          x: cornerR + Math.cos(arcA) * cornerR,
          y: cornerR + Math.sin(arcA) * cornerR,
          a: arcA + Math.PI + (rnd() - 0.5) * 0.4,
          d: 30 * scale,
        });
      }
      ferns = raw.map((item, idx) => {
        const near = 1 - clamp01(item.d / (150 * scale));
        const len = (5 + 24 * Math.pow(near, 1.3)) * Math.pow(scale, 0.5) * (0.6 + rnd() * 0.7);
        return {
          seed: seed * 13 + idx * 101,
          x: item.x,
          y: item.y,
          a: item.a,
          len,
          near,
          baseAlpha: 0.1 + 0.3 * near,
        };
      });
      setOrigLru(origFernsCache, fernKey, ferns);
    }
    return { specks, ferns };
  }
  function drawOrigBranch(ctx, seed, x, y, angle, len, depth, alpha, grow) {
    if (grow <= 0 || len < 2.5) return;
    const rnd = origRng(seed);
    const steps = Math.max(3, Math.round(len / 4.5));
    const stepLen = len / steps;
    for (let i = 1; i <= steps; i++) {
      angle += (rnd() - 0.5) * 0.16;
      const t = i / steps;
      const tPrev = (i - 1) / steps;
      const r1 = rnd();
      const r2 = rnd();
      const nx = x + Math.cos(angle) * stepLen;
      const ny = y + Math.sin(angle) * stepLen;
      if (tPrev < grow) {
        const seg = clamp01((grow - tPrev) * steps);
        ctx.globalAlpha = clamp01(alpha * (1 - t * 0.7));
        ctx.lineWidth = Math.max(0.45, (1.05 - depth * 0.28) * (1 - t * 0.45));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (nx - x) * seg, y + (ny - y) * seg);
        ctx.stroke();
        if ((depth < 1 || (depth < 2 && len > 13)) && i < steps && seg >= 1) {
          const subLen = len * 0.36 * (1 - t * 0.8) * (0.7 + r1 * 0.6);
          const subGrow = clamp01(((grow - t) / (1 - t + 0.001)) * 1.15);
          const nextSeed = (seed * 31 + i * 7) % 2147483647;
          drawOrigBranch(ctx, nextSeed + 1, nx, ny, angle + 0.95, subLen, depth + 1, alpha * 0.8, subGrow);
          drawOrigBranch(
            ctx,
            nextSeed + 2,
            nx,
            ny,
            angle - 0.95,
            subLen * (0.6 + r2 * 0.6),
            depth + 1,
            alpha * 0.8,
            subGrow
          );
        }
      }
      x = nx;
      y = ny;
    }
  }
  function drawOrigCorner(ctx, cx, cy, sx, sy, scale, seed, grow, cornerR, pal) {
    const span = 175 * scale * (0.25 + 0.75 * grow);
    if (span <= 1) return;
    cornerR = Math.max(1, Math.min(cornerR, span));
    const assets = getOrigFrostAssets(seed, scale, cornerR);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);

    const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, span);
    haze.addColorStop(0, `rgba(${pal.hazeRgb},${pal.hazeAlpha0 * grow})`);
    haze.addColorStop(0.45, `rgba(${pal.hazeRgb},${pal.hazeAlpha1 * grow})`);
    haze.addColorStop(1, `rgba(${pal.hazeRgb},0)`);
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, span, span);

    const maxBucketAlpha = 0.35 * pal.speckAlphaScale * grow;
    if (maxBucketAlpha > 0.002) {
      const buckets = Array.from({ length: 8 }, () => []);
      for (const sp of assets.specks) {
        if (sp.d > span) continue;
        const bIdx = Math.min(
          7,
          Math.floor((((1 - sp.d / span) * sp.baseAlpha * pal.speckAlphaScale * grow) / maxBucketAlpha) * 8)
        );
        buckets[bIdx].push(sp);
      }
      ctx.fillStyle = `rgb(${pal.speckRgb})`;
      for (let b = 0; b < 8; b++) {
        const list = buckets[b];
        if (!list.length) continue;
        ctx.globalAlpha = clamp01(((b + 0.5) / 8) * maxBucketAlpha);
        for (const sp of list) ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
      }
    }

    ctx.strokeStyle = `rgb(${pal.fernRgb})`;
    for (const fn of assets.ferns) {
      drawOrigBranch(
        ctx,
        fn.seed,
        fn.x,
        fn.y,
        fn.a,
        fn.len,
        0,
        fn.baseAlpha * pal.fernAlphaScale,
        clamp01(grow * 1.7 - (1 - fn.near) * 0.7)
      );
    }

    ctx.globalAlpha = 1;
    const rim = ctx.createRadialGradient(0, 0, 0, 0, 0, span * 0.9);
    rim.addColorStop(0, `rgba(${pal.rimRgb},${pal.rimAlpha * grow})`);
    rim.addColorStop(1, `rgba(${pal.rimRgb},0)`);
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(span, 0.5);
    ctx.lineTo(cornerR, 0.5);
    ctx.arc(cornerR, cornerR, Math.max(0.5, cornerR - 0.5), -Math.PI / 2, Math.PI, true);
    ctx.lineTo(0.5, span);
    ctx.stroke();
    ctx.restore();
  }
  function drawOrigFrost(ctx, width, height, grow, radiusTR, radiusBL, light) {
    if (grow < 0.01 || width <= 0 || height <= 0) return;
    const scale = Math.min(1, (width * 0.92) / ORIG_SPAN_CAP);
    if (scale <= 0) return;
    const pal = light ? ORIG_FROST_LIGHT : ORIG_FROST_DARK;
    drawOrigCorner(ctx, width, 0, -1, 1, scale, 7, grow, radiusTR, pal);
    drawOrigCorner(ctx, 0, height, 1, -1, 0.36 * scale, 23, grow, radiusBL, pal);
  }

  function createFrostSlot(shadowRoot, targetEl, rect) {
    const overlay = make('div', { class: 'tp-frost-overlay', 'aria-hidden': 'true' });
    const canvas = make('canvas', { class: 'tp-frost-canvas' });
    overlay.append(canvas);
    shadowRoot.append(overlay);
    return {
      overlay,
      canvas,
      ctx: canvas.getContext('2d'),
      targetEl,
      rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },
      lastBoxSig: '',
      lastDrawSig: '',
      gradKey: '',
      grad: null,
      origGrow: 1,
      particles: Array.from({ length: 28 }, (_, idx) => ({
        x: Math.random(),
        y: (idx / 28 + Math.random() * 0.08) % 1,
        r: 0.7 + Math.random() * 1.45,
        vy: 0.09 + Math.random() * 0.16,
        vx: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
      })),
    };
  }

  function stopFrostSnow() {
    if (frostRaf) {
      cancelAnimationFrame(frostRaf);
      frostRaf = 0;
    }
    if (frostComposerObs) {
      frostComposerObs.disconnect();
      frostComposerObs = null;
    }
    frostLastTick = 0;
    frostLastRender = 0;
    frostOccluders = [];
    frostOccludersDirty = true;
    for (const slot of frostSlots) {
      slot.overlay.remove();
    }
    frostSlots = [];
    frostShadow = null;
    if (frostHost) {
      frostHost.remove();
      frostHost = null;
    }
  }

  function scanAllFrostOccluders() {
    const rects = [];
    const sel =
      '[role="menu"], [role="listbox"], [role="dialog"], [data-radix-popper-content-wrapper], [data-base-ui-portal] > *, [data-floating-ui-portal] > *, .surface-opaque, .border-menu-border';
    const candidates = document.querySelectorAll(sel);
    if (candidates.length > 0) {
      const composers = frostSlots.map((s) => s.targetEl).filter(Boolean);
      for (const el of candidates) {
        if (composers.some((c) => el === c || el.contains(c))) continue;
        if (
          composers.some((c) => c.contains(el)) &&
          !el.matches('[role="menu"], [role="listbox"], [role="dialog"]')
        ) {
          continue;
        }
        const r = el.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
        rects.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
      }
    }
    if (shadow) {
      for (const pop of shadow.querySelectorAll('.usage-popover, .stats-popover, .panel')) {
        if (pop.hidden) continue;
        const r = pop.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) continue;
        rects.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
      }
    }
    return rects;
  }

  function hasVisibleNativeFrost(composer) {
    const nat = composer.querySelector('[data-testid="holiday-frost-overlay"]');
    if (!nat) return false;
    return getComputedStyle(nat).display !== 'none' && nat.offsetWidth > 10 && nat.offsetHeight > 10;
  }

  function getComposerTextLen(composer) {
    const ed = composer.querySelector('textarea, [contenteditable="true"]');
    if (!ed) return 0;
    const txt = ed.matches('textarea') ? ed.value : ed.textContent;
    return String(txt || '').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').length;
  }

  function refreshFrostSlotRects() {
    if (!frostShadow) return;
    const rawComposers = document.querySelectorAll('.surface-composer');
    const visible = [];
    for (const c of rawComposers) {
      const r = c.getBoundingClientRect();
      if (r.width >= 40 && r.height >= 24) visible.push({ el: c, rect: r });
    }
    if (!visible.length) {
      stopFrostSnow();
      return;
    }

    if (!frostComposerObs && typeof ResizeObserver !== 'undefined') {
      frostComposerObs = new ResizeObserver((entries) => {
        for (const ent of entries) {
          const slot = frostSlots.find((s) => s.targetEl === ent.target);
          if (slot) {
            const r = ent.target.getBoundingClientRect();
            slot.rect = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
            slot.lastBoxSig = '';
            slot.lastDrawSig = '';
          }
        }
      });
    }

    const oldObsTargets = new Set(frostSlots.map((s) => s.targetEl));
    while (frostSlots.length < visible.length) {
      const idx = frostSlots.length;
      const slot = createFrostSlot(frostShadow, visible[idx].el, visible[idx].rect);
      frostSlots.push(slot);
    }
    while (frostSlots.length > visible.length) {
      const removed = frostSlots.pop();
      if (removed?.targetEl && frostComposerObs) {
        try { frostComposerObs.unobserve(removed.targetEl); } catch {}
      }
      removed?.overlay.remove();
    }

    const radius = Math.max(12, (prefs.vsCodeBorders ? prefs.panelRadius : 0) + 4);
    for (let i = 0; i < visible.length; i++) {
      const slot = frostSlots[i];
      const { el, rect } = visible[i];
      if (slot.targetEl !== el) {
        if (slot.targetEl && frostComposerObs) {
          try { frostComposerObs.unobserve(slot.targetEl); } catch {}
        }
        slot.targetEl = el;
        slot.lastBoxSig = '';
        slot.lastDrawSig = '';
      }
      if (frostComposerObs && !oldObsTargets.has(el)) {
        frostComposerObs.observe(el);
      }
      slot.rect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
      const boxSig = `${Math.round(rect.left)}:${Math.round(rect.top)}:${Math.round(rect.width)}:${Math.round(rect.height)}:${radius}`;
      if (boxSig !== slot.lastBoxSig) {
        slot.lastBoxSig = boxSig;
        Object.assign(slot.overlay.style, {
          left: `${Math.round(rect.left)}px`,
          top: `${Math.round(rect.top)}px`,
          width: `${Math.round(rect.width)}px`,
          height: `${Math.round(rect.height)}px`,
          borderRadius: `${radius}px`,
        });
      }
    }
  }

  function syncFrostSnow() {
    if (!alive || !shadow || !prefs.frostSnowEnabled || document.hidden) {
      stopFrostSnow();
      return;
    }
    const composers = document.querySelectorAll('.surface-composer');
    let hasAnyVisible = false;
    for (const c of composers) {
      const r = c.getBoundingClientRect();
      if (r.width >= 40 && r.height >= 24) {
        hasAnyVisible = true;
        break;
      }
    }
    if (!hasAnyVisible) {
      stopFrostSnow();
      return;
    }

    if (!frostHost || !frostShadow) {
      frostHost = document.createElement('div');
      frostHost.id = 'agy-tp-frost-host';
      frostHost.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden;';
      frostShadow = frostHost.attachShadow({ mode: 'open' });
      const fStyle = document.createElement('style');
      fStyle.textContent = `
        .tp-frost-overlay { position: fixed; pointer-events: none; overflow: hidden; }
        .tp-frost-canvas { width: 100%; height: 100%; display: block; }
      `;
      frostShadow.append(fStyle);
      document.body.append(frostHost);
    }

    refreshFrostSlotRects();
    for (const slot of frostSlots) slot.lastDrawSig = '';
    frostOccludersDirty = true;

    if (frostRaf) return;

    const FRAME_MS = 40; // ~25 FPS cap to keep GPU/main thread light during typing & streaming
    const tick = (now) => {
      if (!alive || !prefs.frostSnowEnabled || document.hidden || !frostShadow || !frostSlots.length) {
        frostRaf = 0;
        return;
      }
      if (now - frostLastRender < FRAME_MS || now < frostBusyUntil) {
        frostRaf = requestAnimationFrame(tick);
        return;
      }
      frostLastRender = now;
      const dt = frostLastTick ? Math.min(0.1, (now - frostLastTick) / 1000) : 0.04;
      frostLastTick = now;

      if (frostOccludersDirty) {
        frostOccludersDirty = false;
        frostOccluders = scanAllFrostOccluders();
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const curRadius = Math.max(12, (prefs.vsCodeBorders ? prefs.panelRadius : 0) + 4);
      const light = palette().light;
      const isOrig = prefs.frostSnowMode === 'original';

      for (let i = 0; i < frostSlots.length; i++) {
        const slot = frostSlots[i];
        const target = slot.targetEl;
        const ctx = slot.ctx;
        if (!ctx || !target || !target.isConnected) continue;

        if (isOrig && hasVisibleNativeFrost(target)) {
          if (!slot.overlay.hidden) slot.overlay.hidden = true;
          continue;
        }
        if (slot.overlay.hidden) {
          slot.overlay.hidden = false;
          slot.lastDrawSig = '';
        }

        const rect = slot.rect;
        const w = Math.max(1, Math.round(rect.width));
        const h = Math.max(1, Math.round(rect.height));
        const cw = Math.round(w * dpr);
        const ch = Math.round(h * dpr);
        if (slot.canvas.width !== cw || slot.canvas.height !== ch) {
          slot.canvas.width = cw;
          slot.canvas.height = ch;
          slot.lastDrawSig = '';
        }

        const boxSig = `${Math.round(rect.left)}:${Math.round(rect.top)}:${w}:${h}:${curRadius}`;
        if (boxSig !== slot.lastBoxSig) {
          slot.lastBoxSig = boxSig;
          Object.assign(slot.overlay.style, {
            left: `${Math.round(rect.left)}px`,
            top: `${Math.round(rect.top)}px`,
            width: `${w}px`,
            height: `${h}px`,
            borderRadius: `${curRadius}px`,
          });
          slot.lastDrawSig = '';
        }

        let occlKey = '';
        for (const pr of frostOccluders) {
          if (pr.right <= rect.left || pr.left >= rect.right || pr.bottom <= rect.top || pr.top >= rect.bottom) continue;
          occlKey += `${Math.round(pr.left)},${Math.round(pr.top)},${Math.round(pr.width)},${Math.round(pr.height)};`;
        }

        if (isOrig) {
          const tLen = getComposerTextLen(target);
          const targetGrow = 1 - Math.min(1, Math.max(0, tLen) / 24) * 0.94;
          const diff = targetGrow - slot.origGrow;
          if (Math.abs(diff) > 0.003) {
            slot.origGrow += diff * Math.min(1, dt * (diff > 0 ? 1.1 : 3.4));
          } else {
            slot.origGrow = targetGrow;
          }
          const drawSig = `orig:${w}x${h}:${curRadius}:${light}:${slot.origGrow.toFixed(3)}:${occlKey}`;
          if (drawSig === slot.lastDrawSig) continue;
          slot.lastDrawSig = drawSig;

          ctx.globalCompositeOperation = 'source-over';
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          drawOrigFrost(ctx, w, h, slot.origGrow, curRadius, curRadius, light);
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          const gKey = `${w}x${h}:${light}`;
          if (slot.gradKey !== gKey || !slot.grad) {
            slot.gradKey = gKey;
            const g = ctx.createRadialGradient(w * 0.5, 0, 0, w * 0.5, 0, Math.max(w, h) * 0.65);
            g.addColorStop(0, light ? 'rgba(14, 116, 144, 0.11)' : 'rgba(186, 230, 253, 0.13)');
            g.addColorStop(1, 'rgba(186, 230, 253, 0)');
            slot.grad = g;
          }
          ctx.fillStyle = slot.grad;
          ctx.fillRect(0, 0, w, h);

          for (const f of slot.particles) {
            f.y += f.vy * dt;
            f.x += (f.vx + Math.sin(now * 0.0014 + f.phase) * 0.016) * dt;
            if (f.y > 1.04) {
              f.y = -0.04;
              f.x = Math.random();
            }
            if (f.x < -0.02) f.x = 1.02;
            if (f.x > 1.02) f.x = -0.02;

            const px = f.x * w;
            const py = f.y * h;
            const fade = Math.min(1, Math.max(0.15, 1 - f.y * 0.35));
            ctx.fillStyle = light
              ? `rgba(14, 116, 144, ${(f.alpha * 0.45 * fade).toFixed(3)})`
              : `rgba(224, 242, 254, ${(f.alpha * fade).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (occlKey) {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = '#000';
          for (const pr of frostOccluders) {
            if (pr.right <= rect.left || pr.left >= rect.right || pr.bottom <= rect.top || pr.top >= rect.bottom) {
              continue;
            }
            const rx = pr.left - rect.left - 1;
            const ry = pr.top - rect.top - 1;
            const rw = pr.width + 2;
            const rh = pr.height + 2;
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
              ctx.roundRect(rx, ry, rw, rh, 8);
            } else {
              ctx.rect(rx, ry, rw, rh);
            }
            ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      frostRaf = requestAnimationFrame(tick);
    };

    frostRaf = requestAnimationFrame(tick);
  }

  /* ======================== Realtime View Usage RPC ======================== */
  const hasQuota = (q) => q && (q.resetTime || 'remainingFraction' in q);
  const clampFrac = (v) => Math.min(1, Math.max(0, Number(v) || 0));

  function quotaSummary(groups) {
    const windows = { weekly: 'Weekly limit', '5h': '5h limit' };
    return (groups || [])
      .map((g) => {
        const buckets = (g?.buckets || [])
          .filter(hasQuota)
          .map((b) => {
            const rawWin = String(b.window || '').toLowerCase();
            const rawDisp = String(b.displayName || '').toLowerCase();
            const windowKey =
              rawWin === 'weekly' || /week/i.test(rawDisp)
                ? 'weekly'
                : rawWin === '5h' || /5\s*h/i.test(rawDisp)
                  ? '5h'
                  : '';
            return {
              windowKey,
              label: windows[b.window] || String(b.displayName || 'Limit'),
              left: clampFrac(b.remainingFraction),
              reset: Date.parse(b.resetTime) || 0,
            };
          });
        return {
          name: String(g?.displayName || 'Models'),
          info: String(g?.description || ''),
          buckets,
          left: buckets.length ? Math.min(...buckets.map((b) => b.left)) : 1,
        };
      })
      .filter((g) => g.buckets.length);
  }

  function quotaGroups(configs) {
    const groups = new Map();
    for (const m of configs || []) {
      const q = m?.quotaInfo;
      if (!hasQuota(q)) continue;
      const name = String(m.label || 'Model').replace(/\s*\((?:low|medium|high|extra\s*high)\)$/i, '');
      const left = clampFrac(q.remainingFraction);
      const g = groups.get(name);
      if (!g || left < g.left) {
        groups.set(name, {
          name,
          info: '',
          left,
          buckets: [{ windowKey: '', label: 'Limit', left, reset: Date.parse(q.resetTime) || 0 }],
        });
      }
    }
    return [...groups.values()].sort((a, b) => a.left - b.left || a.name.localeCompare(b.name));
  }

  async function resolveCsrfToken(force = false, signal) {
    const prev = force ? csrf : '';
    const clean = (v) => {
      const s = String(v || '').trim();
      return s && s !== '[REDACTED]' ? s : '';
        };
    const extract = (s) => clean(String(s || '').match(/"?csrfToken"?\s*:\s*"([^"]+)"/)?.[1]);
    const fromStore = (skip = '') => {
      const out = [];
      try {
        out.push(clean(localStorage.getItem('agy_session_csrf_token')));
          } catch {}
      if (typeof document.cookie === 'string') {
        try {
          const hit = document.cookie.split('; ').find((x) => x.startsWith('csrfToken='));
          if (hit) out.push(clean(hit.slice(10)));
            } catch {}
          }
      return out.find((v) => v && v !== skip) || '';
        };

    if (force) csrf = '';
    if (!csrf && !force) {
      csrf = fromStore() || [...document.scripts].map((s) => extract(s.textContent)).find(Boolean) || '';
        }
    if (!csrf) {
      try {
        const r = await fetch('/', { cache: 'no-store', signal });
        if (r.ok) csrf = extract(await r.text());
          } catch (err) {
        if (!force) throw err;
          }
        }
    if (!csrf && force) csrf = fromStore(prev);
    if (!csrf) throw Error('missing csrf token');
    return csrf;
      }

  async function loadQuota() {
    if (!alive || !prefs.showUsageButton || document.hidden || !/^https:\/\/127\.0\.0\.1:\d+$/.test(location.origin)) {
      return;
        }
    const seq = ++quotaSeq;
    quotaAbort?.abort();
    const ctrl = new AbortController();
    quotaAbort = ctrl;
    quotaLoading = true;
    const tmo = setTimeout(() => ctrl.abort(), 8000);
    renderUsageUi();

    try {
      const rpcOnce = async (force) => {
        const token = await resolveCsrfToken(force, ctrl.signal);
        const headers = {
          'Content-Type': 'application/json',
          'Connect-Protocol-Version': '1',
          'x-codeium-csrf-token': token,
            };
        let authErr = false;
        const rpc = (name, payload = {}) =>
          fetch('/exa.language_server_pb.LanguageServerService/' + name, {
            method: 'POST',
            cache: 'no-store',
            signal: ctrl.signal,
            headers,
            body: JSON.stringify(payload),
              }).then(
            (r) => {
              if (r.status === 401 || r.status === 403) {
                csrf = '';
                authErr = true;
                  }
              return r.ok ? r.json() : null;
                },
            () => null
          );
        const [summary, user] = await Promise.all([
          rpc('RetrieveUserQuotaSummary', { forceRefresh: true }),
          rpc('GetUserStatus', {}),
        ]);
        return { summary, user, authErr };
          };

      let res = await rpcOnce(false);
      if (res.authErr && seq === quotaSeq && alive) res = await rpcOnce(true);
      if (seq !== quotaSeq || !alive) return;

      const status = res.user?.userStatus;
      const groups = quotaSummary(res.summary?.response?.groups);
      const configs = status?.cascadeModelConfigData?.clientModelConfigs;
      if ((!res.summary && !status) || (!groups.length && !Array.isArray(configs))) {
        throw Error('quota unavailable');
          }
      quota = groups.length ? groups : quotaGroups(configs);
      quotaPlan = String(status?.userTier?.name || status?.planStatus?.planInfo?.planName || quotaPlan || '');
      quotaAt = Date.now();
      quotaFailed = false;
      trackChatQuotaDelta(quota);
        } catch {
      if (seq !== quotaSeq || !alive) return;
      quotaFailed = true;
        } finally {
      clearTimeout(tmo);
      if (seq === quotaSeq) {
        quotaLoading = false;
        if (quotaAbort === ctrl) quotaAbort = null;
        if (alive) renderUsageUi();
          }
        }
      }

  function resetUsageTimer() {
    clearInterval(quotaTimer);
    quotaTimer = 0;
    if (!alive || !prefs.showUsageButton || !prefs.usageRefreshSeconds) return;
    quotaTimer = setInterval(loadQuota, prefs.usageRefreshSeconds * 1000);
      }

  function hookAgentActivity() {
    if (!ipc || typeof ipc.invoke !== 'function') return;
    const original = ipc.invoke;
    const wrapped = function (channel, ...args) {
      if (alive && channel === 'agent:update-active-count') {
        const count = Number(args[0]);
        if (Number.isFinite(count) && count >= 0) {
          if (count < lastAgents) {
            clearTimeout(quotaRetryTimer);
            quotaRetryTimer = setTimeout(() => {
              quotaRetryTimer = 0;
              loadQuota();
              if (statsOpen) loadChatStats();
                }, 2200);
              }
          lastAgents = count;
            }
          }
      return original.call(this, channel, ...args);
        };
    try {
      ipc.invoke = wrapped;
      if (ipc.invoke === wrapped) {
        unhookAgents = () => {
          if (ipc.invoke === wrapped) ipc.invoke = original;
            };
          }
        } catch {}
      }

  const fmtReset = (ms) => {
    const m = Math.max(0, Math.round((ms - Date.now()) / 60000));
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}m` : `${m}m`;
      };
  const fmtTime = (ms) => (ms ? new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—');
  const healthOf = (f) => (f <= 0.2 ? 'low' : f < 0.5 ? 'warn' : f < 0.75 ? 'ok' : 'high');

  function renderUsageUi() {
    if (!shadow) return;
    const chip = shadow.querySelector('.usage-trigger');
    const pop = shadow.querySelector('.usage-popover');
    if (!chip || !pop) return;

    chip.hidden = !prefs.showUsageButton;
    if (chip.hidden) {
      usageOpen = false;
      usagePinned = false;
      pop.hidden = true;
      positionTopControls();
      return;
    }

    const lowest = quota.reduce((a, g) => (!a || g.left < a.left ? g : a), null);
    const shortName = (n) =>
      n
        .replace(/\s+models?$/i, '')
        .replace(/\s+and\s+/i, '/')
        .replace(/^Gemini.*/i, 'Gemini')
        .replace(/^Claude.*/i, 'Claude');

    const chevron = `<span class="u-chevron" aria-hidden="true"><svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 2.4L3.6 6l3.6 3.6"/></svg></span>`;
    const weeklyIcon = `<span class="u-win-ico" title="Weekly limit" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3.2" width="12" height="10.8" rx="2"/><path d="M5.5 1.8v2.4M10.5 1.8v2.4M2 6.8h12"/></svg></span>`;
    const fiveHourIcon = `<span class="u-win-ico" title="5h limit" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8l2.2 1.4"/></svg></span>`;

    const matchesFilter = (g) => {
      if (prefs.usageChipFilter === 'gemini') return /gemini/i.test(g.name);
      if (prefs.usageChipFilter === 'claude') return /claude|gpt/i.test(g.name);
      return true;
    };
    const filteredGroups = quota.filter(matchesFilter);
    const chipGroups = filteredGroups.length ? filteredGroups : quota.slice(0, 2);

    if (lowest) {
      const itemsHtml = chipGroups.slice(0, 2).map((g) => {
        const minPct = Math.round(g.left * 100);
        const h = healthOf(g.left);
        const wBucket = g.buckets.find((b) => b.windowKey === 'weekly');
        const hBucket = g.buckets.find((b) => b.windowKey === '5h');

        let pctHtml = '';
        if (wBucket && hBucket) {
          const wPct = Math.round(wBucket.left * 100);
          const hPct = Math.round(hBucket.left * 100);
          pctHtml = `<span class="u-split"><span class="u-seg" data-health="${healthOf(wBucket.left)}" title="Weekly limit: ${wPct}% left">${weeklyIcon}<span class="u-num">${wPct}%</span></span><span class="u-sep" aria-hidden="true"></span><span class="u-seg" data-health="${healthOf(hBucket.left)}" title="5h limit: ${hPct}% left">${fiveHourIcon}<span class="u-num">${hPct}%</span></span></span>`;
        } else if (g.buckets.length >= 2) {
          const a = g.buckets[0];
          const b = g.buckets[1];
          pctHtml = `<span class="u-split"><span class="u-seg" data-health="${healthOf(a.left)}">${weeklyIcon}<span class="u-num">${Math.round(a.left * 100)}%</span></span><span class="u-sep" aria-hidden="true"></span><span class="u-seg" data-health="${healthOf(b.left)}">${fiveHourIcon}<span class="u-num">${Math.round(b.left * 100)}%</span></span></span>`;
        } else {
          const one = wBucket || hBucket || g.buckets[0];
          const pct = Math.round((one ? one.left : g.left) * 100);
          const winIco = wBucket ? weeklyIcon : hBucket ? fiveHourIcon : '';
          pctHtml = `<span class="u-seg" data-health="${h}">${winIco}<span class="u-num">${pct}%</span></span>`;
        }
        return `<span class="u-chip-item" data-health="${h}"><span class="u-ring" style="--p:${minPct}%"></span><span class="u-lbl">${shortName(g.name)}</span>${pctHtml}</span>`;
      });
      const chipHtml = chevron + itemsHtml.join('');
      if (chipHtml !== lastUsageChipHtml) {
        lastUsageChipHtml = chipHtml;
        chip.innerHTML = chipHtml;
      }
      if (chip.hasAttribute('data-stale') !== quotaFailed) chip.toggleAttribute('data-stale', quotaFailed);
    } else {
      const chipHtml = `${chevron}<span class="u-chip-item" data-health="high"><span class="u-ring" style="--p:100%"></span><span class="u-num">Usage</span></span>`;
      if (chipHtml !== lastUsageChipHtml) {
        lastUsageChipHtml = chipHtml;
        chip.innerHTML = chipHtml;
      }
    }

    if (!usageOpen || pop.hidden) {
      positionTopControls();
      return;
    }

    const header = make('div', { class: 'u-head' });
    const titleWrap = make('div', { class: 'u-title-wrap' });
    titleWrap.append(
      make('strong', {}, 'Model Usage'),
      quotaPlan ? make('span', { class: 'u-badge' }, quotaPlan) : make('span'),
      prefs.usageRefreshSeconds
        ? make('span', { class: 'u-live-pill' }, `LIVE ${prefs.usageRefreshSeconds}s`)
        : make('span', { class: 'u-muted' }, 'Manual')
    );

    const headBtns = make('div', { class: 'u-head-btns' });
    const pinBtn = make(
      'button',
      {
        class: 'btn-xs u-pin-btn',
        type: 'button',
        'aria-pressed': String(usagePinned),
        title: usagePinned ? 'Unpin (close when mouse leaves)' : 'Pin popup open',
          },
      usagePinned ? 'Pinned' : 'Pin'
    );
    pinBtn.onclick = () => {
      usagePinned = !usagePinned;
      renderUsageUi();
        };
    const refreshBtn = make(
      'button',
      {
        class: `btn-xs u-refresh${quotaLoading ? ' spinning' : ''}`,
        type: 'button',
        title: 'Refresh now',
          },
      '↻'
    );
    refreshBtn.onclick = () => loadQuota();
    headBtns.append(pinBtn, refreshBtn);
    header.append(titleWrap, headBtns);

    const nodes = [header];

    const filterBar = make('div', { class: 'u-filter-bar', role: 'group', 'aria-label': 'Button display filter' });
    for (const [id, lbl] of [
      ['both', 'All'],
      ['gemini', 'Gemini'],
      ['claude', 'Claude'],
    ]) {
      const fb = make(
        'button',
        { class: 'u-filter-pill', type: 'button', 'aria-pressed': String(prefs.usageChipFilter === id) },
        lbl
      );
      fb.onclick = () => {
        prefs.usageChipFilter = id;
        renderUsageUi();
        syncControls();
        queueSave();
          };
      filterBar.append(fb);
        }
    nodes.push(filterBar);

    if (quota.length) {
      const cardsWrap = make('div', { class: 'u-cards' });
      for (const g of quota) {
        const card = make('div', { class: 'u-card' });
        const gHead = make('div', { class: 'u-card-head' });
        const minPct = Math.round(g.left * 100);
        const gHealth = healthOf(g.left);
        const gPill = make('span', { class: 'u-card-summary', 'data-health': gHealth });
        gPill.innerHTML = `<span class="u-ring" style="--p:${minPct}%"></span><span>${minPct}%</span>`;
        gHead.append(make('span', { class: 'u-group-name' }, g.name), gPill);
        card.append(gHead);

        for (const b of g.buckets) {
          const pct = Math.round(b.left * 100);
          const bh = healthOf(b.left);
          const row = make('div', { class: 'u-row' });
          const top = make('div', { class: 'u-row-top' });
          const metaRight = make('div', { class: 'u-row-right' });
          if (b.reset || b.left >= 1) {
            metaRight.append(
              make('span', { class: 'u-reset-pill' }, b.left >= 1 ? 'Full' : fmtReset(b.reset))
            );
              }
          metaRight.append(make('span', { class: 'u-pct', 'data-health': bh }, `${pct}%`));
          top.append(make('span', { class: 'u-bucket-name' }, b.label), metaRight);

          const bar = make('div', { class: 'u-bar' });
          const fill = make('div', { class: 'u-fill', 'data-health': bh });
          fill.style.width = `${pct}%`;
          bar.append(fill);
          row.append(top, bar);
          card.append(row);
            }
        cardsWrap.append(card);
          }
      nodes.push(cardsWrap);
      nodes.push(
        make(
          'div',
          { class: 'u-foot' },
          quotaLoading
            ? 'Refreshing live data...'
            : `${quotaFailed ? 'Offline · ' : ''}Updated ${fmtTime(quotaAt)}`
        )
      );
        } else {
      nodes.push(
        make(
          'div',
          { class: 'u-empty' },
          quotaLoading
            ? 'Fetching realtime model usage...'
            : 'Usage RPC unavailable on this origin or offline. Click ↻ to retry.'
        )
      );
        }

    pop.replaceChildren(...nodes);
    positionTopControls();
      }

  /* ======================== Chat Statistics & Quota Delta ======================== */
  const CHAT_HEADER_SEL = '[data-testid="pane-title-bar"], [data-main-content-header="true"]';

  function extractHeaderTitle(headerEl) {
    if (!headerEl) return '';
    const segs = headerEl.querySelectorAll('[data-testid="breadcrumb-segment"]');
    if (segs.length > 0) {
      const currentSeg = headerEl.querySelector('[data-testid="breadcrumb-segment"][aria-current="page"]') || segs[segs.length - 1];
      const segTitle = (currentSeg?.textContent || '').replace(/\s+/g, ' ').trim();
      if (segTitle) return segTitle;
    }
    const leftHost = headerEl.firstElementChild || headerEl;
    const walker = document.createTreeWalker(leftHost, NodeFilter.SHOW_TEXT);
    const parts = [];
    let node;
    while ((node = walker.nextNode())) {
      const val = String(node.nodeValue || '').trim();
      if (!val) continue;
      const pe = node.parentElement;
      if (pe?.closest('button, [role="button"]:not([data-testid="breadcrumb-segment"]), [role="tooltip"], svg, [data-testid*="search"], [data-testid*="badge"]')) {
        continue;
      }
      parts.push(val);
    }
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  function getChatHintFromHeader(headerEl) {
    if (!headerEl) return null;
    const uuidRe = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
    let id = '';
    const paneScope = headerEl.closest('[data-tp-tiling-card="1"], [data-tp-tiling-pane="1"], [data-tp-pane="main"]');
    let cur = headerEl;
    while (cur && cur !== document.body) {
      for (const attrName of ['data-cascade-id', 'data-conversation-id', 'href']) {
        const val = cur.getAttribute?.(attrName);
        if (val) {
          const m = String(val).match(uuidRe);
          if (m) {
            id = m[1];
            break;
          }
        }
      }
      if (id || cur === paneScope) break;
      cur = cur.parentElement;
    }
    const title = extractHeaderTitle(headerEl);
    if (id || title) {
      return { conversationId: id, title };
    }
    return null;
  }

  function getActiveChatHint() {
    if (statsOpen && statsAnchorBtn?._tpMoreBtn?.isConnected) {
      const hEl =
        statsAnchorBtn._tpMoreBtn.closest(CHAT_HEADER_SEL) ||
        statsAnchorBtn._tpMoreBtn.closest('[data-tp-tiling-card="1"], [data-tp-pane="main"], .agy-sheet')?.querySelector(CHAT_HEADER_SEL);
      const h = getChatHintFromHeader(hEl);
      if (h) return h;
    }
    const activePane =
      document.activeElement?.closest?.('[data-tp-tiling-card="1"], [data-tp-tiling-pane="1"], [data-tp-pane="main"]') ||
      document.querySelector('.surface-composer:focus-within')?.closest?.('[data-tp-tiling-card="1"], [data-tp-tiling-pane="1"], [data-tp-pane="main"]');
    if (activePane) {
      const fh = getChatHintFromHeader(activePane.querySelector(CHAT_HEADER_SEL));
      if (fh) return fh;
    }
    const uuidRe = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
    let id = (location.href || '').match(uuidRe)?.[1] || '';
    const firstHeader = document.querySelector(CHAT_HEADER_SEL);
    const firstHint = getChatHintFromHeader(firstHeader);
    let title = firstHint?.title || '';
    if (!id && firstHint?.conversationId) id = firstHint.conversationId;
    if (!title) {
      const activeRow = document.querySelector(
        '.agy-sidebar-row[data-selected="true"], .agy-sidebar-row[aria-current="page"], .agy-sidebar-row.bg-sidebar-secondary, .agy-sidebar-row.bg-background, .agy-sidebar-row[data-active="true"]'
      );
      if (activeRow) {
        if (!id) {
          for (const a of activeRow.attributes) {
            const m = String(a.value || '').match(uuidRe);
            if (m) {
              id = m[1];
              break;
            }
          }
        }
        const rawHost = activeRow.querySelector(':scope > div:nth-child(2)');
        const txt = (rawHost?.textContent || '').trim();
        if (txt) title = txt;
      }
    }
    return { conversationId: id, title };
  }

  async function resolveActiveChatId(force = false) {
    const hint = getActiveChatHint();
    if (!hint.conversationId && !hint.title) {
      activeChatId = '';
      activeChatTitle = '';
      lastResolveKey = '';
      return null;
    }
    if (hint.conversationId) {
      activeChatId = hint.conversationId;
      if (hint.title) activeChatTitle = hint.title;
      lastResolveKey = `${activeChatId}|${activeChatTitle}`;
      return activeChatId;
    }
    if (!hint.title || /^new\s+conversation$/i.test(hint.title)) {
      activeChatId = '';
      activeChatTitle = hint.title || '';
      lastResolveKey = '';
      return null;
    }
    const key = `|${hint.title}`;
    if (!force && key === lastResolveKey) {
      if (resolveInFlight) return resolveInFlight;
      if (activeChatId) return activeChatId;
      if (Date.now() - lastResolveFailAt < 8000) return null;
    }
    if (key !== lastResolveKey) {
      activeChatId = '';
    }
    lastResolveKey = key;
    activeChatTitle = hint.title;
    if (!ipc) return null;
    const reqKey = key;
    resolveInFlight = ipc
      .invoke('theme-plus:resolve-chat-id', hint)
      .then((res) => {
        if (lastResolveKey !== reqKey) return null;
        if (res?.conversationId) {
          activeChatId = res.conversationId;
          lastResolveFailAt = 0;
          return activeChatId;
        }
        activeChatId = '';
        lastResolveFailAt = Date.now();
        return null;
      })
      .catch(() => {
        if (lastResolveKey === reqKey) lastResolveFailAt = Date.now();
        return null;
      })
      .finally(() => {
        resolveInFlight = null;
      });
    return resolveInFlight;
  }

  async function trackChatQuotaDelta(currGroups) {
    const cid = await resolveActiveChatId(false);
    for (const g of currGroups || []) {
      const wB = g.buckets.find((b) => b.windowKey === 'weekly');
      const hB = g.buckets.find((b) => b.windowKey === '5h');
      const prev = lastQuotaSnapshot.get(g.name);
      const nextSnap = {
        wLeft: wB ? wB.left : null,
        wReset: wB ? wB.reset : 0,
        hLeft: hB ? hB.left : null,
        hReset: hB ? hB.reset : 0,
      };
      if (prev && cid && ipc) {
        let wDelta = 0;
        let hDelta = 0;
        if (
          prev.wLeft !== null &&
          nextSnap.wLeft !== null &&
          prev.wLeft > nextSnap.wLeft &&
          (!nextSnap.wReset || !prev.wReset || nextSnap.wReset <= prev.wReset + 60000)
        ) {
          wDelta = Number(((prev.wLeft - nextSnap.wLeft) * 100).toFixed(2));
        }
        if (
          prev.hLeft !== null &&
          nextSnap.hLeft !== null &&
          prev.hLeft > nextSnap.hLeft &&
          (!nextSnap.hReset || !prev.hReset || nextSnap.hReset <= prev.hReset + 60000)
        ) {
          hDelta = Number(((prev.hLeft - nextSnap.hLeft) * 100).toFixed(2));
        }
        if (wDelta > 0 || hDelta > 0) {
          ipc
            .invoke('theme-plus:record-chat-quota', {
              conversationId: cid,
              family: g.name,
              weeklyDelta: wDelta,
              fiveHourDelta: hDelta,
            })
            .catch(() => {});
        }
      }
      lastQuotaSnapshot.set(g.name, nextSnap);
    }
  }

  const fmtTok = (n) => {
    const v = Number(n) || 0;
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return String(Math.round(v));
  };

  async function loadChatStats(triggerBtn = statsAnchorBtn) {
    if (!alive || !ipc) return;
    const switchedBtn = Boolean(triggerBtn && triggerBtn !== statsAnchorBtn);
    if (triggerBtn && triggerBtn.isConnected) statsAnchorBtn = triggerBtn;
    const targetMore = statsAnchorBtn?._tpMoreBtn?.isConnected ? statsAnchorBtn._tpMoreBtn : null;
    const targetHeader = targetMore
      ? targetMore.closest(CHAT_HEADER_SEL) ||
        targetMore.closest('[data-tp-tiling-card="1"], [data-tp-pane="main"], .agy-sheet')?.querySelector(CHAT_HEADER_SEL)
      : null;
    const hint = (targetHeader ? getChatHintFromHeader(targetHeader) : null) || getActiveChatHint();
    if (
      switchedBtn ||
      (statsData && ((hint.title && statsData.title !== hint.title) || (hint.conversationId && statsData.conversationId !== hint.conversationId)))
    ) {
      statsData = null;
    }
    statsLoading = true;
    renderStatsUi();
    try {
      const res = await ipc.invoke('theme-plus:get-chat-stats', hint);
      if (!alive) return;
      statsData = res || { ok: false, error: 'Unavailable' };
      if (res?.ok && res.conversationId) {
        activeChatId = res.conversationId;
        activeChatTitle = res.title || hint.title;
      }
    } catch (err) {
      if (alive) statsData = { ok: false, error: err?.message || 'Failed to load chat stats' };
    } finally {
      if (alive) {
        statsLoading = false;
        renderStatsUi();
      }
    }
  }

  function renderStatsChart(series, isTurnMode) {
    if (!series || !series.length) {
      return '<div class="s-empty">No generation requests recorded yet in this conversation.</div>';
    }
    const W = 328;
    const H = 96;
    const padX = 6;
    const padTop = 10;
    const padBot = 16;
    const plotW = W - padX * 2;
    const plotH = H - padTop - padBot;
    const maxVal = Math.max(1, ...series.map((d) => d.totalTokens || 0));
    const n = series.length;
    const slotW = plotW / n;
    const barW = Math.max(3, Math.min(14, slotW * 0.68));

    const pts = [];
    const bars = [];
    for (let i = 0; i < n; i++) {
      const d = series[i];
      const cx = padX + i * slotW + slotW / 2;
      const totH = Math.max(2, ((d.totalTokens || 0) / maxVal) * plotH);
      const outH = Math.max(d.outputTokens ? 2 : 0, ((d.outputTokens || 0) / maxVal) * plotH);
      const inH = Math.max(1, totH - outH);
      const yTop = padTop + (plotH - totH);
      const yOut = padTop + (plotH - outH);
      pts.push(`${cx.toFixed(1)},${yTop.toFixed(1)}`);

      const lbl = isTurnMode ? `Turn #${d.turn}` : `Req #${d.req} (T${d.turn})`;
      const tip = `${lbl}: In ${fmtTok(d.inputTokens)} | Cache ${fmtTok(d.cachedTokens)} | Out ${fmtTok(d.outputTokens)} | Total ${fmtTok(d.totalTokens)}`;
      bars.push(
        `<g class="s-bar-g" data-tip="${tip.replace(/"/g, '&quot;')}">
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${inH.toFixed(1)}" rx="2" class="s-bar-in"/>
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${yOut.toFixed(1)}" width="${barW.toFixed(1)}" height="${outH.toFixed(1)}" rx="1.5" class="s-bar-out"/>
        </g>`
      );
    }

    const last = series[n - 1];
    const prev = n >= 2 ? series[n - 2] : null;
    let deltaHtml = '<span class="s-delta-flat">First step</span>';
    if (prev && prev.totalTokens > 0) {
      const pct = ((last.totalTokens - prev.totalTokens) / prev.totalTokens) * 100;
      const up = pct >= 0;
      deltaHtml = `<span class="${up ? 's-delta-up' : 's-delta-down'}">${up ? '▲' : '▼'} ${up ? '+' : ''}${pct.toFixed(1)}% vs prev</span>`;
    }

    return `
      <div class="s-chart-head">
        <span>${isTurnMode ? `Per Turn (${n})` : `Last ${n} Requests`}</span>
        ${deltaHtml}
      </div>
      <div class="s-chart-wrap">
        <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="s-svg" aria-hidden="true">
          <line x1="${padX}" y1="${padTop}" x2="${W - padX}" y2="${padTop}" class="s-grid"/>
          <line x1="${padX}" y1="${padTop + plotH / 2}" x2="${W - padX}" y2="${padTop + plotH / 2}" class="s-grid"/>
          <line x1="${padX}" y1="${padTop + plotH}" x2="${W - padX}" y2="${padTop + plotH}" class="s-grid"/>
          ${bars.join('')}
          ${pts.length > 1 ? `<polyline fill="none" points="${pts.join(' ')}" class="s-line"/>` : ''}
        </svg>
        <div class="s-chart-tip">Hover bar untuk detail token per ${isTurnMode ? 'turn' : 'request'}</div>
      </div>
      <div class="s-legend">
        <span><i class="s-leg-dot s-leg-in"></i>Input + Cache</span>
        <span><i class="s-leg-dot s-leg-out"></i>Output</span>
        <span class="spacer"></span>
        <span>Peak: ${fmtTok(maxVal)}</span>
      </div>
    `;
  }

  function renderStatsUi() {
    if (!shadow) return;
    const pop = shadow.querySelector('.stats-popover');
    if (!pop) return;
    if (!statsOpen || pop.hidden) return;

    const vw = window.innerWidth || 1200;
    const moreBtns = [...document.querySelectorAll('[data-testid="titlebar-more-actions"]')].filter((b) => {
      const r = b.getBoundingClientRect();
      return r.width >= 14 && r.height >= 14 && r.right <= vw && r.left >= 0;
    });
    if (!prefs.showStatsButton || !moreBtns.length) {
      for (const b of statsButtons) b.hidden = true;
      statsOpen = false;
      pop.hidden = true;
      return;
    }

    const head = make('div', { class: 'u-head' });
    const titleWrap = make('div', { class: 'u-title-wrap' });
    titleWrap.append(
      make('strong', {}, 'Chat Statistics'),
      statsData?.turns ? make('span', { class: 'u-badge' }, `${statsData.turns} Turns`) : make('span')
    );
    const btns = make('div', { class: 'u-head-btns' });
    const refreshBtn = make(
      'button',
      { class: `btn-xs u-refresh${statsLoading ? ' spinning' : ''}`, type: 'button', title: 'Refresh stats' },
      '↻'
    );
    refreshBtn.onclick = () => loadChatStats();
    const closeBtn = make('button', { class: 'btn-xs', type: 'button', title: 'Close' }, '×');
    closeBtn.onclick = () => toggleStats(false);
    btns.append(refreshBtn, closeBtn);
    head.append(titleWrap, btns);

    const nodes = [head];

    if (statsLoading && !statsData?.ok) {
      nodes.push(make('div', { class: 'u-empty' }, 'Reading conversation token & request statistics...'));
      pop.replaceChildren(...nodes);
      return;
    }

    if (!statsData?.ok) {
      nodes.push(make('div', { class: 'u-empty' }, statsData?.error || 'Open a conversation to view statistics.'));
      pop.replaceChildren(...nodes);
      return;
    }

    const d = statsData;
    const avgPerTurn = d.turns ? Math.round(d.totalTokens / d.turns) : d.totalTokens;
    const avgReqTurn = d.turns ? (d.requests / d.turns).toFixed(1) : String(d.requests);
    if (d.title) {
      nodes.push(make('div', { class: 'u-muted', style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-4px' }, d.title));
    }
    const kpi = make('div', { class: 's-kpi-grid' });
    kpi.innerHTML = `
      <div class="s-kpi">
        <div class="s-kpi-lbl">Input Tokens</div>
        <div class="s-kpi-val">${fmtTok(d.inputTokens)}</div>
        <div class="s-kpi-sub">+${fmtTok(d.cachedTokens)} cached</div>
      </div>
      <div class="s-kpi">
        <div class="s-kpi-lbl">Output Tokens</div>
        <div class="s-kpi-val">${fmtTok(d.outputTokens)}</div>
        <div class="s-kpi-sub">${fmtTok(d.responseTokens)} resp · ${fmtTok(d.thinkingTokens)} think</div>
      </div>
      <div class="s-kpi">
        <div class="s-kpi-lbl">Requests / Turns</div>
        <div class="s-kpi-val">${d.requests} <span class="u-muted" style="font-weight:400">/ ${d.turns}</span></div>
        <div class="s-kpi-sub">${avgReqTurn} req per turn</div>
      </div>
      <div class="s-kpi">
        <div class="s-kpi-lbl">Total Processed</div>
        <div class="s-kpi-val">${fmtTok(d.totalTokens)}</div>
        <div class="s-kpi-sub">~${fmtTok(avgPerTurn)} / turn${d.medianTps ? ` · ${Math.round(d.medianTps)} t/s` : ''}</div>
      </div>
    `;
    nodes.push(kpi);

    // Quota & Context Limit Used in this 1 Chat
    const isClaude = /claude|sonnet|opus|haiku/i.test(d.lastModel || '');
    const ctxMax = isClaude ? 200000 : 1000000;
    const ctxUsedFrac = Math.min(1, Math.max(0, (d.lastContextTokens || 0) / ctxMax));
    const ctxPct = (ctxUsedFrac * 100).toFixed(1);
    const ctxHealth = healthOf(1 - ctxUsedFrac);
    const tq = d.trackedQuota;
    const wUsed = tq ? Number(tq.weeklyUsed || 0).toFixed(2) : '0.00';
    const hUsed = tq ? Number(tq.fiveHourUsed || 0).toFixed(2) : '0.00';
    const quotaCard = make('div', { class: 'u-card' });
    quotaCard.innerHTML = `
      <div class="u-card-head">
        <span class="u-group-name">Limit &amp; Context Used (This Chat)</span>
        <span class="u-card-summary" data-health="${ctxHealth}">${ctxPct}% ctx</span>
      </div>
      <div class="u-row">
        <div class="u-row-top">
          <span class="u-bucket-name">Last Request Context (${isClaude ? '200K' : '1M'})</span>
          <span class="u-pct" data-health="${ctxHealth}">${fmtTok(d.lastContextTokens)} / ${fmtTok(ctxMax)}</span>
        </div>
        <div class="u-bar"><div class="u-fill" data-health="${ctxHealth}" style="width:${Math.min(100, ctxUsedFrac * 100).toFixed(1)}%"></div></div>
      </div>
      <div class="u-row-top" style="margin-top:2px">
        <span class="u-bucket-name">Tracked Quota Δ Used</span>
        <span class="s-quota-pills">
          <span class="u-reset-pill">5h: -${hUsed}%</span>
          <span class="u-reset-pill">Weekly: -${wUsed}%</span>
        </span>
      </div>
    `;
    nodes.push(quotaCard);

    // Trend chart card (Statistik Naik / Turun)
    const chartCard = make('div', { class: 'u-card' });
    const modeBar = make('div', { class: 'u-filter-bar', style: 'grid-template-columns:1fr 1fr' });
    for (const [id, lbl] of [
      ['turns', 'Naik/Turun Per Turn'],
      ['requests', 'Naik/Turun Per Request'],
    ]) {
      const mb = make('button', { class: 'u-filter-pill', type: 'button', 'aria-pressed': String(statsMode === id) }, lbl);
      mb.onclick = () => {
        statsMode = id;
        renderStatsUi();
      };
      modeBar.append(mb);
    }
    chartCard.append(modeBar);

    const chartBody = make('div');
    const isTurnMode = statsMode === 'turns';
    chartBody.innerHTML = renderStatsChart(isTurnMode ? d.turnSeries : d.reqSeries, isTurnMode);
    for (const bg of chartBody.querySelectorAll('.s-bar-g')) {
      bg.addEventListener('pointerenter', () => {
        const tip = chartBody.querySelector('.s-chart-tip');
        if (tip) tip.textContent = bg.getAttribute('data-tip') || '';
      });
    }
    chartCard.append(chartBody);
    nodes.push(chartCard);

    // Models used in this chat
    if (d.models?.length) {
      const mCard = make('div', { class: 'u-card' });
      mCard.append(make('div', { class: 'u-group-name' }, 'Models Used in This Chat'));
      for (const m of d.models.slice(0, 4)) {
        const mRow = make('div', { class: 'u-row-top' });
        mRow.append(
          make('span', { class: 'u-bucket-name', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px' }, m.model),
          make('span', { class: 'u-reset-pill' }, `${m.requests} req · ${fmtTok(m.totalTokens)}`)
        );
        mCard.append(mRow);
      }
      nodes.push(mCard);
    }

    pop.replaceChildren(...nodes);
    positionTopControls();
  }

  function toggleStats(val, triggerBtn = null) {
    clearTimeout(usageHoverTimer);
    clearTimeout(usageCloseTimer);
    clearTimeout(panelCloseTimer);
    if (triggerBtn) statsAnchorBtn = triggerBtn;
    else if (val && (!statsAnchorBtn || !statsAnchorBtn.isConnected || statsAnchorBtn.hidden)) {
      const focusedPane = document.activeElement?.closest?.('[data-tp-tiling-card="1"], [data-tp-tiling-pane="1"], [data-tp-pane="main"]');
      const focusedMore = focusedPane?.querySelector('[data-testid="titlebar-more-actions"]');
      statsAnchorBtn =
        (focusedMore && statsButtons.find((b) => b._tpMoreBtn === focusedMore)) ||
        statsButtons.find((b) => !b.hidden) ||
        statsButtons[0] ||
        null;
    }
    statsOpen = val;
    if (statsOpen) {
      open = false;
      usageOpen = false;
      usagePinned = false;
    }
    if (!shadow) return;
    const panel = shadow.querySelector('.panel');
    panel.setAttribute('data-open', 'false');
    panel.hidden = true;
    shadow.querySelector('.usage-popover').hidden = true;
    shadow.querySelector('.usage-trigger').setAttribute('aria-expanded', 'false');
    shadow.querySelector('.theme-trigger').setAttribute('aria-expanded', 'false');
    const pop = shadow.querySelector('.stats-popover');
    pop.hidden = !statsOpen;
    for (const b of statsButtons) {
      b.setAttribute('aria-expanded', String(statsOpen && b === statsAnchorBtn));
    }
    frostOccludersDirty = true;
    positionTopControls();
    if (statsOpen) loadChatStats(statsAnchorBtn);
  }

  function createStatsButton() {
    const b = make('button', {
      class: 'stats-trigger',
      type: 'button',
      'aria-expanded': 'false',
      'aria-label': 'Chat Statistics',
      title: `Chat Statistics (${isMac ? '⌥⌘S' : 'Ctrl+Alt+S'})`,
      hidden: '',
    });
    b.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><path d="M7 15v-4"/><path d="M12 15V7"/><path d="M17 15v-7"/></svg>';
    listen(b, 'click', () => {
      if (statsOpen && statsAnchorBtn === b) toggleStats(false);
      else toggleStats(true, b);
    });
    return b;
  }

  /* ======================== Top Title Bar Controls ======================== */
  function positionTopControls() {
    if (!shadow) return;
    const themeTrigger = shadow.querySelector('.theme-trigger');
    const usageTrigger = shadow.querySelector('.usage-trigger');
    const usagePop = shadow.querySelector('.usage-popover');
    const statsPop = shadow.querySelector('.stats-popover');
    const panel = shadow.querySelector('.panel');
    if (!themeTrigger || !usageTrigger) return;

    const topBar =
      document.querySelector('[data-tp-upperbar="1"]') ||
      document.querySelector('.agy-shell > .shrink-0');
    const topRect = topBar?.getBoundingClientRect();
    const topHeight = Math.round(topRect?.height || 34);
    const topOffset = Math.round(topRect?.top || 0);
    const vw = window.innerWidth || 1200;
    const barRightInset = topRect ? Math.max(0, Math.round(vw - topRect.right)) : 0;
    const hasCustomControls = Boolean(windowAPI?.customWindowControls);

    // Measure right-side controls inside upperbar dynamically (handles Open IDE + v2.38.0 custom DOM _ [] X buttons)
    let rightBase = (isMac ? 204 : hasCustomControls ? 142 : 154) + Math.min(8, barRightInset);
    if (topBar) {
      let minRightLeft = Infinity;
      for (const el of topBar.querySelectorAll('button, a, [role="button"]')) {
        const er = el.getBoundingClientRect();
        if (er.width < 10 || er.height < 10 || er.width > 260 || er.height > topHeight + 6) continue;
        if (er.left > vw * 0.45) {
          minRightLeft = Math.min(minRightLeft, er.left);
        }
      }
      if (Number.isFinite(minRightLeft)) {
        rightBase = Math.max(hasCustomControls ? 20 : rightBase, Math.round(vw - minRightLeft + 10));
      }
    }
    const pillH = 22;
    const targetTop = Math.max(4, Math.round(topOffset + (topHeight - pillH) / 2));
    const popTop = Math.round(topOffset + topHeight + 6);

    const targetTopPx = `${targetTop}px`;
    const rightBasePx = `${rightBase}px`;
    if (themeTrigger.style.top !== targetTopPx) themeTrigger.style.top = targetTopPx;
    if (themeTrigger.style.right !== rightBasePx) themeTrigger.style.right = rightBasePx;

    if (!usageTrigger.hidden) {
      const trRect = themeTrigger.getBoundingClientRect();
      const uRightPx = `${Math.round(vw - trRect.left + 8)}px`;
      if (usageTrigger.style.top !== targetTopPx) usageTrigger.style.top = targetTopPx;
      if (usageTrigger.style.right !== uRightPx) usageTrigger.style.right = uRightPx;

      if (usagePop && !usagePop.hidden) {
        const uRect = usageTrigger.getBoundingClientRect();
        const upTopPx = `${popTop}px`;
        const upRightPx = `${Math.max(8, Math.round(vw - uRect.right))}px`;
        if (usagePop.style.top !== upTopPx) usagePop.style.top = upTopPx;
        if (usagePop.style.right !== upRightPx) usagePop.style.right = upRightPx;
      }
    }

    const popTopPx = `${popTop}px`;
    if (panel && !panel.hidden && panel.style.top !== popTopPx) panel.style.top = popTopPx;

    const moreBtns = prefs.showStatsButton
      ? [...document.querySelectorAll('[data-testid="titlebar-more-actions"]')].filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width >= 14 && r.height >= 14 && r.right <= vw && r.left >= 0;
        })
      : [];

    while (statsButtons.length < moreBtns.length) {
      const sb = createStatsButton();
      statsButtons.push(sb);
      shadow.insertBefore(sb, usagePop || panel || null);
    }

    for (let i = 0; i < statsButtons.length; i++) {
      const sb = statsButtons[i];
      if (i >= moreBtns.length) {
        if (!sb.hidden) sb.hidden = true;
        sb._tpMoreBtn = null;
        if (sb.getAttribute('aria-expanded') !== 'false') sb.setAttribute('aria-expanded', 'false');
        continue;
      }
      const moreBtn = moreBtns[i];
      const mr = moreBtn.getBoundingClientRect();
      sb._tpMoreBtn = moreBtn;
      if (sb.hidden) sb.hidden = false;
      const sbTopPx = `${Math.round(mr.top)}px`;
      const sbLeftPx = `${Math.round(mr.left - 30)}px`;
      if (sb.style.top !== sbTopPx) sb.style.top = sbTopPx;
      if (sb.style.left !== sbLeftPx) sb.style.left = sbLeftPx;
      const exp = String(statsOpen && statsAnchorBtn === sb);
      if (sb.getAttribute('aria-expanded') !== exp) sb.setAttribute('aria-expanded', exp);
    }

    if (!moreBtns.length) {
      if (statsOpen) statsOpen = false;
      if (statsPop && !statsPop.hidden) statsPop.hidden = true;
    } else if (statsPop && !statsPop.hidden) {
      if (!statsAnchorBtn || statsAnchorBtn.hidden || !statsAnchorBtn._tpMoreBtn?.isConnected) {
        statsAnchorBtn = statsButtons[0];
      }
      const anchorMore = statsAnchorBtn?._tpMoreBtn || moreBtns[0];
      const ar = anchorMore.getBoundingClientRect();
      const popW = Math.min(356, vw - 16);
      const spTopPx = `${Math.round(ar.bottom + 8)}px`;
      const spLeftPx = `${Math.max(8, Math.min(vw - popW - 8, Math.round(ar.left - popW + 2)))}px`;
      if (statsPop.style.top !== spTopPx) statsPop.style.top = spTopPx;
      if (statsPop.style.left !== spLeftPx) statsPop.style.left = spLeftPx;
      if (statsPop.style.right !== 'auto') statsPop.style.right = 'auto';
    }
  }

  /* ======================== Theme+ Control Panel UI ======================== */
  function renderPresetsGrid() {
    const grid = shadow?.querySelector('.preset-grid');
    if (!grid) return;
    const frag = document.createDocumentFragment();
    for (const pr of PRESETS) {
      const btn = make('button', {
        class: 'preset-card',
        type: 'button',
        'data-active': String(prefs.themeEnabled && prefs.preset === pr.id),
          });
      const swatch = make('div', { class: 'preset-swatch' });
      swatch.style.background = pr.ambient;
      swatch.innerHTML = `
        <span class="sw-side" style="background:${pr.sidebar}; border-color:rgba(${pr.borderRgb},0.22)"></span>
        <span class="sw-main" style="background:${pr.surface}; border-color:rgba(${pr.borderRgb},0.22)">
          <span class="sw-bar" style="background:${pr.accent}"></span>
        </span>
      `;
      const meta = make('div', { class: 'preset-meta' });
      meta.append(make('span', { class: 'preset-name' }, pr.name), make('span', { class: 'preset-tag' }, pr.tag));
      btn.append(swatch, meta);
      btn.onclick = () => {
        prefs.themeEnabled = true;
        prefs.preset = pr.id;
        prefs.glassMode = pr.id.startsWith('glass');
        if (pr.id === 'glass-dark' || pr.id === 'glass-light') {
          prefs.chatBarGlass = true;
          prefs.sidebarOpacity = 64;
          prefs.panelOpacity = 58;
          prefs.glassBlur = 16;
            } else if (pr.id.startsWith('vscode')) {
          prefs.vsCodeBorders = true;
          prefs.panelGap = 4;
          prefs.panelRadius = 8;
            }
        syncAll();
        queueSave();
          };
      frag.append(btn);
        }
    grid.replaceChildren(frag);
      }

  function renderGallery() {
    if (!shadow) return;
    const grid = shadow.querySelector('.gallery');
    const empty = shadow.querySelector('.empty');
    if (!grid || !empty) return;

    const existing = new Map();
    for (const card of grid.querySelectorAll('.card')) {
      existing.set(card.dataset.id, card);
        }

    const frag = document.createDocumentFragment();
    for (const item of items) {
      let card = existing.get(item.id);
      if (!card) {
        card = make('div', { class: 'card', 'data-id': item.id });
        const thumbBtn = make('button', {
          class: 'thumb-btn',
          type: 'button',
          title: item.name,
            });
        const badge = make(
          'span',
          { class: 'badge' },
          item.kind === 'video' ? 'VIDEO' : item.ext.replace('.', '').toUpperCase()
        );
        const thumbBox = make('div', { class: 'thumb-box' });
        thumbBox.append(badge);

        ensureMediaUrl(item.id)
          .then((entry) => {
            if (!alive || !entry) return;
            const el =
              entry.kind === 'video'
                ? make('video', { class: 'thumb', muted: '', playsinline: '', preload: 'metadata', disablepictureinpicture: '' })
                : make('img', { class: 'thumb', alt: item.name, loading: 'lazy' });
            el.src = entry.url;
            if (entry.kind === 'video') {
              el.defaultMuted = true;
              el.muted = true;
              el.disableRemotePlayback = true;
            }
            thumbBox.prepend(el);
              })
          .catch(() => {});

        const meta = make('div', { class: 'card-meta' });
        const nameEl = make('span', { class: 'card-name', title: item.name }, item.name);
        const delBtn = make('button', { class: 'del-btn', type: 'button', title: 'Delete' }, '×');

        listen(thumbBtn, 'click', () => {
          prefs.enabled = true;
          prefs.activeId = item.id;
          syncAll();
          queueSave();
            });
        listen(delBtn, 'click', async (e) => {
          e.stopPropagation();
          if (!ipc) return;
          try {
            const res = await ipc.invoke('theme-plus:delete-media', item.id);
            items = res.items || [];
            if (prefs.activeId === item.id) prefs.activeId = items[0]?.id || null;
            revokeUnusedUrls();
            syncAll();
            queueSave();
              } catch (err) {
            showError(err?.message || 'Delete failed');
              }
            });

        thumbBtn.append(thumbBox);
        meta.append(nameEl, delBtn);
        card.append(thumbBtn, meta);
          }
      card.setAttribute('data-active', String(prefs.enabled && prefs.activeId === item.id));
      frag.append(card);
        }

    grid.replaceChildren(frag);
    empty.hidden = items.length > 0;
      }

  function syncControls() {
    if (!shadow) return;
    const setVal = (sel, v) => {
      const el = shadow.querySelector(sel);
      if (el) el.value = String(v);
        };
    const setCheck = (sel, v) => {
      const el = shadow.querySelector(sel);
      if (el) el.checked = Boolean(v);
        };
    const setText = (sel, v) => {
      const el = shadow.querySelector(sel);
      if (el) el.textContent = String(v);
        };

    setCheck('#tp-theme-enabled', prefs.themeEnabled);
    setCheck('#tp-glass-mode', prefs.glassMode);
    setCheck('#tp-chat-glass', prefs.chatBarGlass);
    setCheck('#tp-frost-snow', prefs.frostSnowEnabled);
    setVal('#tp-frost-mode', prefs.frostSnowMode);
    const frostModeRow = shadow.querySelector('#tp-frost-mode-row');
    if (frostModeRow) frostModeRow.style.opacity = prefs.frostSnowEnabled ? '1' : '0.48';
    setVal('#tp-chat-op', prefs.chatBarOpacity);
    setText('#tp-chat-op-val', `${prefs.chatBarOpacity}%`);
    setVal('#tp-chat-blur', prefs.chatBarBlur);
    setText('#tp-chat-blur-val', `${prefs.chatBarBlur}px`);
    setVal('#tp-accent', prefs.customAccent || getPreset().accent);

    setCheck('#tp-wp-enabled', prefs.enabled);
    setVal('#tp-scope', prefs.scope);
    setVal('#tp-opacity', prefs.opacity);
    setText('#tp-opacity-val', `${prefs.opacity}%`);
    setVal('#tp-blur', prefs.blur);
    setText('#tp-blur-val', `${prefs.blur}px`);
    setVal('#tp-bright', prefs.brightness);
    setText('#tp-bright-val', `${prefs.brightness}%`);
    setVal('#tp-sat', prefs.saturate);
    setText('#tp-sat-val', `${prefs.saturate}%`);
    setVal('#tp-fit', prefs.fit);
    setVal('#tp-pos', prefs.position);
    setCheck('#tp-random-launch', prefs.autoRandomOnLaunch);
    setVal('#tp-rotate', prefs.rotateSeconds);

    setCheck('#tp-borders', prefs.vsCodeBorders);
    setCheck('#tp-floating-upper', prefs.floatingUpperbar);
    setCheck('#tp-typing-anim', prefs.typingAnimation);
    setVal('#tp-border-style', prefs.borderStyle);
    setVal('#tp-gap', prefs.panelGap);
    setText('#tp-gap-val', `${prefs.panelGap}px`);
    setVal('#tp-radius', prefs.panelRadius);
    setText('#tp-radius-val', `${prefs.panelRadius}px`);
    setVal('#tp-sidebar-op', prefs.sidebarOpacity);
    setText('#tp-sidebar-op-val', `${prefs.sidebarOpacity}%`);
    setVal('#tp-panel-op', prefs.panelOpacity);
    setText('#tp-panel-op-val', `${prefs.panelOpacity}%`);
    setVal('#tp-glass-blur', prefs.glassBlur);
    setText('#tp-glass-blur-val', `${prefs.glassBlur}px`);

    setCheck('#tp-show-usage', prefs.showUsageButton);
    setCheck('#tp-show-stats', prefs.showStatsButton);
    setVal('#tp-usage-filter', prefs.usageChipFilter);
    setVal('#tp-usage-refresh', prefs.usageRefreshSeconds);
    setText('.tp-active-badge', `${getPreset().name}${prefs.glassMode ? ' · Glass' : ''}`);

    const active = getActiveItem();
    const pauseBtn = shadow.querySelector('.pause-btn');
    if (pauseBtn) {
      pauseBtn.disabled = !active || active.kind !== 'video';
      pauseBtn.textContent = prefs.paused ? 'Play' : 'Pause';
        }
    setText('.wp-count', items.length);

    if (open) renderPresetsGrid();
      }

  function switchTab(tab) {
    activeTab = tab;
    if (!shadow) return;
    for (const btn of shadow.querySelectorAll('.tab-btn')) {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tab));
        }
    for (const pane of shadow.querySelectorAll('.tab-pane')) {
      pane.hidden = pane.dataset.tab !== tab;
        }
    if (tab === 'wallpaper') renderGallery();
    if (tab === 'theme') renderPresetsGrid();
      }

  function togglePanel(val) {
    clearTimeout(panelCloseTimer);
    open = val;
    if (open) {
      usageOpen = false;
      usagePinned = false;
      statsOpen = false;
    }
    if (!shadow) return;
    const panel = shadow.querySelector('.panel');
    shadow.querySelector('.usage-popover').hidden = true;
    shadow.querySelector('.stats-popover').hidden = true;
    for (const b of statsButtons) b.setAttribute('aria-expanded', 'false');
    shadow.querySelector('.theme-trigger').setAttribute('aria-expanded', String(open));
    shadow.querySelector('.usage-trigger').setAttribute('aria-expanded', 'false');
    frostOccludersDirty = true;
    positionTopControls();

    if (open) {
      panel.hidden = false;
      switchTab(activeTab);
      syncControls();
      requestAnimationFrame(() => {
        if (open) panel.setAttribute('data-open', 'true');
          });
        } else {
      panel.setAttribute('data-open', 'false');
      panelCloseTimer = setTimeout(() => {
        if (!open) panel.hidden = true;
          }, 290);
        }
      }

  function toggleUsage(val, pin = true) {
    clearTimeout(usageHoverTimer);
    clearTimeout(usageCloseTimer);
    clearTimeout(panelCloseTimer);
    usageOpen = val;
    usagePinned = val ? pin : false;
    if (usageOpen) {
      open = false;
      statsOpen = false;
    }
    if (!shadow) return;
    const panel = shadow.querySelector('.panel');
    panel.setAttribute('data-open', 'false');
    panel.hidden = true;
    shadow.querySelector('.stats-popover').hidden = true;
    for (const b of statsButtons) b.setAttribute('aria-expanded', 'false');
    shadow.querySelector('.usage-popover').hidden = !usageOpen;
    shadow.querySelector('.usage-trigger').setAttribute('aria-expanded', String(usageOpen));
    shadow.querySelector('.theme-trigger').setAttribute('aria-expanded', 'false');
    frostOccludersDirty = true;
    if (usageOpen) {
      renderUsageUi();
      loadQuota();
    } else {
      positionTopControls();
    }
      }

  async function importFileList(fileList) {
    if (!ipc || !fileList?.length) return;
    showError('');
    let lastAdded = null;
    for (const file of fileList) {
      try {
        const buf = new Uint8Array(await file.arrayBuffer());
        const res = await ipc.invoke('theme-plus:import-buffer', { name: file.name, bytes: buf });
        items = res.items || items;
        if (res.addedId) lastAdded = res.addedId;
          } catch (err) {
        showError(err?.message || 'Failed to import ' + file.name);
          }
        }
    if (lastAdded) {
      prefs.enabled = true;
      prefs.activeId = lastAdded;
      queueSave();
        }
    syncAll();
      }

  function buildUi() {
    host = make('div', { id: 'agy-tp-controls' });
    document.body.append(host);
    shadow = host.attachShadow({ mode: 'open' });

    const css = make('style');
    css.textContent = `
      :host {
        all: initial;
        position: fixed;
        top: 0;
        left: 0;
        width: 0;
        height: 0;
        z-index: 2147483000;
        pointer-events: none;
        font-family: system-ui, -apple-system, Segoe UI, sans-serif;
        color: var(--tp-fg, #e4e4e7);
        --tp-panel: #161b26;
        --tp-card: #1d2333;
        --tp-fg: #eef2f8;
        --tp-muted: #9ba8be;
        --tp-border: rgba(255, 255, 255, 0.12);
        --tp-accent: #60a5fa;
          }
      * { box-sizing: border-box; }
      [hidden] { display: none !important; }
      button, input, select { font: inherit; color: inherit; }
      button { cursor: pointer; }
      .tp-type-caret {
        display: inline-block;
        width: 1.5px;
        height: 1.05em;
        margin-left: 1px;
        background: var(--tp-accent, #60a5fa);
        box-shadow: 0 0 6px var(--tp-accent, #60a5fa);
        animation: tp-caret-blink 550ms step-end infinite;
      }
      @keyframes tp-caret-blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
      }

      .top-pill {
        position: fixed;
        top: 5px;
        pointer-events: auto;
        -webkit-app-region: no-drag;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 22px;
        padding: 0 9px;
        border: 1px solid color-mix(in srgb, var(--tp-border) 80%, transparent);
        border-radius: 6px;
        background: color-mix(in srgb, var(--tp-card) 48%, transparent);
        backdrop-filter: var(--tp-pill-filter, blur(10px));
        -webkit-backdrop-filter: var(--tp-pill-filter, blur(10px));
        color: var(--tp-fg);
        font-size: 11px;
        line-height: 1;
        white-space: nowrap;
        transition: background 140ms ease, border-color 140ms ease, transform 140ms ease;
          }
      .usage-trigger::after {
        content: "";
        position: absolute;
        inset: -5px -2px -5px -12px;
          }
      .top-pill:hover, .top-pill[aria-expanded="true"] {
        background: color-mix(in srgb, var(--tp-fg) 12%, transparent);
        border-color: color-mix(in srgb, var(--tp-accent) 70%, var(--tp-border));
          }

      .usage-trigger { gap: 5px; font-variant-numeric: tabular-nums; padding-left: 6px; padding-right: 8px; }
      .usage-trigger[data-stale] { opacity: 0.65; }
      .u-chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 10px;
        height: 10px;
        margin-right: -1px;
        flex-shrink: 0;
        color: var(--tp-muted);
        opacity: 0.78;
        transition: transform 180ms ease, color 180ms ease, opacity 180ms ease;
          }
      .u-chevron svg { display: block; }
      .usage-trigger[aria-expanded="true"] .u-chevron {
        transform: rotate(-90deg);
        color: var(--tp-accent);
        opacity: 1;
          }
      .u-chip-item { display: inline-flex; align-items: center; gap: 5px; }
      .u-chip-item + .u-chip-item {
        padding-left: 7px;
        margin-left: 2px;
        border-left: 1px solid color-mix(in srgb, var(--tp-border) 80%, transparent);
      }
      .u-lbl { color: var(--tp-muted); font-weight: 500; margin-right: 1px; }
      .u-split { display: inline-flex; align-items: center; gap: 5px; }
      .u-seg { display: inline-flex; align-items: center; gap: 3px; color: var(--c); }
      .u-win-ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 10px;
        height: 10px;
        flex-shrink: 0;
        opacity: 0.88;
      }
      .u-win-ico svg { display: block; }
      .u-num { font-weight: 600; color: var(--tp-fg); }
      .u-seg .u-num { color: var(--c); }
      .u-sep {
        display: inline-block;
        width: 1px;
        height: 10px;
        background: color-mix(in srgb, var(--tp-border) 95%, transparent);
        flex-shrink: 0;
      }
      .u-ring {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        flex-shrink: 0;
        --c: var(--tp-accent);
        background: conic-gradient(var(--c) var(--p), color-mix(in srgb, var(--tp-fg) 18%, transparent) 0);
        -webkit-mask: radial-gradient(circle, transparent 2.8px, #000 3.2px);
        mask: radial-gradient(circle, transparent 2.8px, #000 3.2px);
          }
      [data-health="high"] {
        --c: var(--tp-u-high, #38bdf8);
        --g1: var(--tp-u-high-g1, #3b82f6);
        --g2: var(--tp-u-high-g2, #38bdf8);
      }
      [data-health="ok"] {
        --c: var(--tp-u-ok, #4ade80);
        --g1: var(--tp-u-ok-g1, #22c55e);
        --g2: var(--tp-u-ok-g2, #4ade80);
      }
      [data-health="warn"] {
        --c: var(--tp-u-warn, #facc15);
        --g1: var(--tp-u-warn-g1, #eab308);
        --g2: var(--tp-u-warn-g2, #fde047);
      }
      [data-health="low"] {
        --c: var(--tp-u-low, #f87171);
        --g1: var(--tp-u-low-g1, #ef4444);
        --g2: var(--tp-u-low-g2, #fca5a5);
      }
      .u-live-dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: #4ade80;
        box-shadow: 0 0 6px #4ade80;
        transition: transform 200ms ease, opacity 200ms ease;
          }
      .u-live-dot.is-loading {
        animation: tp-pulse 850ms ease-in-out infinite;
          }
      @keyframes tp-pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.35; transform: scale(0.75); }
          }
      @keyframes tp-spin {
        to { transform: rotate(360deg); }
          }
      @media (max-width: 900px) { .u-lbl { display: none; } }

      .usage-popover {
        position: fixed;
        width: 326px;
        max-width: calc(100vw - 16px);
        padding: 13px;
        display: flex;
        flex-direction: column;
        gap: 9px;
        pointer-events: auto;
        -webkit-app-region: no-drag;
        background: var(--tp-menu-bg, color-mix(in srgb, var(--tp-panel) 90%, transparent));
        backdrop-filter: var(--tp-menu-filter, blur(22px) saturate(165%));
        -webkit-backdrop-filter: var(--tp-menu-filter, blur(22px) saturate(165%));
        border: 1px solid var(--tp-border);
        border-radius: var(--tp-menu-radius, 12px);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.5), inset 0 1px 0 var(--tp-menu-highlight, rgba(255, 255, 255, 0.08));
        font-size: 11px;
        animation: tp-pop-in 150ms cubic-bezier(0.22, 1, 0.36, 1);
          }
      .u-filter-bar {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 3px;
        padding: 2px;
        border-radius: 7px;
        background: color-mix(in srgb, var(--tp-fg) 6%, transparent);
        border: 1px solid var(--tp-border-soft, var(--tp-border));
          }
      .u-filter-pill {
        height: 21px;
        border: 0;
        border-radius: 5px;
        background: transparent;
        color: var(--tp-muted);
        font-size: 10px;
        font-weight: 500;
        transition: background 120ms ease, color 120ms ease;
          }
      .u-filter-pill[aria-pressed="true"] {
        background: var(--tp-menu-card, var(--tp-card));
        color: var(--tp-fg);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
          }
      @keyframes tp-pop-in {
        from { opacity: 0; transform: translateY(-4px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
          }
      .u-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .u-title-wrap { display: flex; align-items: center; gap: 6px; font-size: 12px; }
      .u-head-btns { display: flex; align-items: center; gap: 5px; }
      .btn-xs {
        height: 21px;
        padding: 0 7px;
        border: 1px solid var(--tp-border);
        border-radius: 5px;
        background: color-mix(in srgb, var(--tp-card) 75%, transparent);
        font-size: 10px;
        color: var(--tp-muted);
          }
      .btn-xs:hover { border-color: var(--tp-accent); color: var(--tp-fg); }
      .u-pin-btn[aria-pressed="true"] {
        background: color-mix(in srgb, var(--tp-accent) 22%, transparent);
        border-color: color-mix(in srgb, var(--tp-accent) 55%, var(--tp-border));
        color: var(--tp-accent);
          }
      .u-refresh { width: 22px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; }
      .u-refresh.spinning { animation: tp-spin 700ms linear infinite; color: var(--tp-accent); }
      .u-badge {
        padding: 1px 6px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--tp-accent) 20%, transparent);
        color: var(--tp-accent);
        font-size: 10px;
        font-weight: 500;
          }
      .u-live-pill {
        padding: 1px 6px;
        border-radius: 99px;
        background: rgba(74, 222, 128, 0.14);
        color: #4ade80;
        font-size: 9px;
        font-weight: 700;
          }
      .u-cards { display: flex; flex-direction: column; gap: 8px; }
      .u-card {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 9px 10px;
        border-radius: 8px;
        border: 1px solid var(--tp-border);
        background: color-mix(in srgb, var(--tp-card) 62%, transparent);
          }
      .u-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .u-group-name { font-weight: 600; color: var(--tp-fg); font-size: 11px; }
      .u-card-summary {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 10px;
        font-weight: 600;
        color: var(--c);
        font-variant-numeric: tabular-nums;
          }
      .u-row { display: flex; flex-direction: column; gap: 4px; }
      .u-row-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .u-bucket-name { color: var(--tp-muted); font-size: 10.5px; }
      .u-row-right { display: flex; align-items: center; gap: 6px; }
      .u-reset-pill {
        padding: 1px 5px;
        border-radius: 4px;
        background: color-mix(in srgb, var(--tp-fg) 8%, transparent);
        color: var(--tp-muted);
        font-size: 9.5px;
        font-variant-numeric: tabular-nums;
          }
      .u-pct { font-variant-numeric: tabular-nums; font-weight: 600; color: var(--c); font-size: 11px; }
      .u-bar {
        height: 5px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--tp-fg) 10%, transparent);
        overflow: hidden;
          }
      .u-fill {
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, var(--g1, var(--c)), var(--g2, var(--c)));
        transition: width 260ms ease;
          }
      .u-foot, .u-muted { font-size: 10px; color: var(--tp-muted); }
      .u-foot { text-align: right; opacity: 0.85; }
      .u-empty { color: var(--tp-muted); padding: 10px 2px; line-height: 1.45; }

      .stats-trigger {
        position: fixed;
        pointer-events: auto;
        -webkit-app-region: no-drag;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: 6px;
        background: transparent;
        color: var(--tp-fg);
        opacity: 0.78;
        transition: background 140ms ease, border-color 140ms ease, opacity 140ms ease;
      }
      .stats-trigger:hover, .stats-trigger[aria-expanded="true"] {
        opacity: 1;
        background: color-mix(in srgb, var(--tp-fg) 12%, transparent);
        border-color: color-mix(in srgb, var(--tp-accent) 45%, var(--tp-border));
      }
      .stats-trigger[aria-expanded="true"] {
        color: var(--tp-accent);
      }
      .stats-popover {
        position: fixed;
        width: 368px;
        max-width: calc(100vw - 20px);
        max-height: calc(100vh - 96px);
        overflow-y: auto;
        padding: 13px;
        display: flex;
        flex-direction: column;
        gap: 9px;
        pointer-events: auto;
        -webkit-app-region: no-drag;
        background: var(--tp-menu-bg, color-mix(in srgb, var(--tp-panel) 92%, transparent));
        backdrop-filter: var(--tp-menu-filter, blur(22px) saturate(165%));
        -webkit-backdrop-filter: var(--tp-menu-filter, blur(22px) saturate(165%));
        border: 1px solid var(--tp-border);
        border-radius: var(--tp-menu-radius, 12px);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.52), inset 0 1px 0 var(--tp-menu-highlight, rgba(255, 255, 255, 0.08));
        font-size: 11px;
        scrollbar-width: thin;
        animation: tp-pop-in 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .s-kpi-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
      .s-kpi {
        padding: 8px 9px;
        border-radius: 8px;
        border: 1px solid var(--tp-border);
        background: color-mix(in srgb, var(--tp-card) 62%, transparent);
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .s-kpi-lbl { font-size: 9.5px; color: var(--tp-muted); text-transform: uppercase; letter-spacing: 0.04em; }
      .s-kpi-val { font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--tp-fg); }
      .s-kpi-sub { font-size: 9.5px; color: var(--tp-muted); font-variant-numeric: tabular-nums; }
      .s-quota-pills { display: inline-flex; gap: 4px; flex-wrap: wrap; }
      .s-chart-head { display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: var(--tp-muted); margin-top: 2px; }
      .s-delta-up { color: var(--tp-u-high, #38bdf8); font-weight: 600; font-variant-numeric: tabular-nums; }
      .s-delta-down { color: var(--tp-u-warn, #facc15); font-weight: 600; font-variant-numeric: tabular-nums; }
      .s-delta-flat { color: var(--tp-muted); }
      .s-chart-wrap { position: relative; margin-top: 2px; }
      .s-svg { display: block; overflow: visible; }
      .s-grid { stroke: color-mix(in srgb, var(--tp-fg) 10%, transparent); stroke-width: 1; stroke-dasharray: 2 3; }
      .s-bar-in { fill: color-mix(in srgb, var(--tp-accent) 46%, transparent); transition: opacity 120ms ease; }
      .s-bar-out { fill: var(--tp-u-ok, #4ade80); }
      .s-bar-g:hover .s-bar-in, .s-bar-g:hover .s-bar-out { opacity: 0.85; filter: brightness(1.2); }
      .s-line { stroke: var(--tp-accent); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; opacity: 0.9; pointer-events: none; }
      .s-chart-tip { font-size: 9.5px; color: var(--tp-muted); min-height: 14px; margin-top: 3px; font-variant-numeric: tabular-nums; }
      .s-legend { display: flex; align-items: center; gap: 10px; font-size: 9.5px; color: var(--tp-muted); margin-top: 3px; }
      .s-legend span { display: inline-flex; align-items: center; gap: 4px; }
      .s-leg-dot { width: 7px; height: 7px; border-radius: 2px; display: inline-block; }
      .s-leg-in { background: color-mix(in srgb, var(--tp-accent) 55%, transparent); }
      .s-leg-out { background: var(--tp-u-ok, #4ade80); }
      .s-empty { padding: 12px 4px; text-align: center; color: var(--tp-muted); }

      .panel {
        position: fixed;
        top: 44px;
        right: 8px;
        bottom: 8px;
        width: min(396px, calc(100vw - 24px));
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 14px;
        pointer-events: none;
        -webkit-app-region: no-drag;
        background: var(--tp-menu-bg, color-mix(in srgb, var(--tp-panel) 92%, transparent));
        backdrop-filter: var(--tp-menu-filter, blur(22px) saturate(165%));
        -webkit-backdrop-filter: var(--tp-menu-filter, blur(22px) saturate(165%));
        border: 1px solid var(--tp-border);
        border-radius: var(--tp-menu-radius, 12px);
        box-shadow: 0 22px 56px rgba(0, 0, 0, 0.54), inset 0 1px 0 var(--tp-menu-highlight, rgba(255, 255, 255, 0.08));
        overflow: hidden;
        transform: translateX(calc(100% + 28px)) scale(0.985);
        opacity: 0;
        visibility: hidden;
        transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 210ms ease, visibility 0s linear 280ms, border-radius 180ms ease, background 180ms ease;
          }
      .panel[data-open="true"] {
        pointer-events: auto;
        transform: translateX(0) scale(1);
        opacity: 1;
        visibility: visible;
        transition: transform 310ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, visibility 0s linear 0s, border-radius 180ms ease, background 180ms ease;
          }
      .panel.drag-over { outline: 2px dashed var(--tp-accent); outline-offset: -4px; }
      .header { display: flex; align-items: center; gap: 7px; font-size: 13px; padding-bottom: 2px; }
      .header strong { font-weight: 700; letter-spacing: -0.01em; }
      .tp-active-badge {
        max-width: 138px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 2px 7px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--tp-accent) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--tp-accent) 32%, transparent);
        color: var(--tp-accent);
        font-size: 9.5px;
        font-weight: 600;
          }
      .spacer { flex: 1; }

      .tabs {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 4px;
        padding: 3px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--tp-fg) 6%, transparent);
        border: 1px solid var(--tp-border);
          }
      .tab-btn {
        height: 26px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--tp-muted);
        font-size: 11px;
        font-weight: 500;
          }
      .tab-btn[aria-selected="true"] {
        background: var(--tp-card);
        color: var(--tp-fg);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.24);
          }

      .scroll-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-right: 4px;
        scrollbar-width: thin;
          }
      .tab-pane { display: flex; flex-direction: column; gap: 10px; }

      .btn-sm {
        height: 24px;
        padding: 0 8px;
        border: 1px solid var(--tp-border);
        border-radius: 6px;
        background: var(--tp-card);
        font-size: 11px;
          }
      .btn-sm:hover:not(:disabled) { border-color: var(--tp-accent); }
      .btn-sm:disabled { opacity: 0.45; cursor: default; }
      .btn-primary {
        background: color-mix(in srgb, var(--tp-accent) 24%, var(--tp-card));
        border-color: color-mix(in srgb, var(--tp-accent) 55%, var(--tp-border));
          }
      .actions-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }

      .preset-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      .preset-card {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 6px;
        border: 1px solid var(--tp-border);
        border-radius: 8px;
        background: color-mix(in srgb, var(--tp-card) 65%, transparent);
        text-align: left;
          }
      .preset-card[data-active="true"] {
        border-color: var(--tp-accent);
        box-shadow: 0 0 0 1px var(--tp-accent);
          }
      .preset-swatch {
        position: relative;
        height: 46px;
        border-radius: 5px;
        padding: 5px;
        display: flex;
        gap: 4px;
        overflow: hidden;
          }
      .sw-side { width: 26%; border-radius: 3px; border: 1px solid; }
      .sw-main { flex: 1; border-radius: 3px; border: 1px solid; position: relative; }
      .sw-bar { position: absolute; left: 6px; right: 6px; bottom: 5px; height: 5px; border-radius: 3px; opacity: 0.9; }
      .preset-meta { display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 11px; }
      .preset-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .preset-tag { font-size: 9px; color: var(--tp-muted); }

      .gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      .card { display: flex; flex-direction: column; gap: 4px; }
      .thumb-btn {
        padding: 0;
        border: 2px solid transparent;
        border-radius: 7px;
        background: var(--tp-card);
        overflow: hidden;
          }
      .card[data-active="true"] .thumb-btn { border-color: var(--tp-accent); }
      .thumb-box { position: relative; width: 100%; aspect-ratio: 16/10; background: var(--tp-card); }
      .thumb { width: 100%; height: 100%; object-fit: cover; display: block; }
      .badge {
        position: absolute;
        top: 4px;
        left: 4px;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(0, 0, 0, 0.7);
        color: #fff;
        font-size: 9px;
        font-weight: 600;
          }
      .card-meta { display: flex; align-items: center; gap: 4px; font-size: 11px; }
      .card-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--tp-muted); }
      .del-btn { border: 0; background: transparent; color: var(--tp-muted); padding: 0 4px; font-size: 14px; }
      .del-btn:hover { color: #ef4444; }
      .empty {
        padding: 16px 10px;
        border: 1px dashed var(--tp-border);
        border-radius: 8px;
        text-align: center;
        color: var(--tp-muted);
        font-size: 11px;
        line-height: 1.5;
          }

      .controls {
        display: flex;
        flex-direction: column;
        gap: 9px;
        padding: 11px;
        border: 1px solid var(--tp-border-soft, var(--tp-border));
        border-radius: calc(var(--tp-menu-radius, 12px) - 2px);
        background: var(--tp-menu-card, color-mix(in srgb, var(--tp-card) 58%, transparent));
        box-shadow: inset 0 1px 0 var(--tp-menu-highlight, transparent);
        font-size: 11px;
          }
      .section-title {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--tp-muted);
          }
      .row { display: grid; grid-template-columns: 118px 1fr auto; align-items: center; gap: 8px; }
      .row label { color: var(--tp-muted); }
      .row input[type="range"] {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 4px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--tp-fg) 16%, transparent);
        outline: none;
          }
      .row input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 13px;
        height: 13px;
        border-radius: 50%;
        background: var(--tp-accent);
        border: 2px solid var(--tp-panel);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--tp-accent) 45%, transparent);
        cursor: pointer;
        transition: transform 120ms ease;
          }
      .row input[type="range"]::-webkit-slider-thumb:hover { transform: scale(1.15); }
      .row input[type="color"] { width: 32px; height: 22px; padding: 0; border: 1px solid var(--tp-border); border-radius: 5px; background: none; cursor: pointer; }
      .row select {
        grid-column: 2 / -1;
        height: 25px;
        padding: 0 8px;
        border: 1px solid var(--tp-border-soft, var(--tp-border));
        border-radius: 6px;
        background: color-mix(in srgb, var(--tp-panel) 84%, transparent);
          }
      .val { min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; color: var(--tp-fg); font-weight: 500; }
      .check-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        color: var(--tp-fg);
        cursor: pointer;
        padding: 2px 0;
          }
      .check-row input[type="checkbox"] {
        -webkit-appearance: none;
        appearance: none;
        order: 2;
        width: 30px;
        height: 17px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--tp-fg) 18%, transparent);
        border: 1px solid var(--tp-border-soft, var(--tp-border));
        position: relative;
        flex-shrink: 0;
        cursor: pointer;
        transition: background 160ms ease, border-color 160ms ease;
          }
      .check-row input[type="checkbox"]::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: var(--tp-fg);
        transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease;
          }
      .check-row input[type="checkbox"]:checked {
        background: color-mix(in srgb, var(--tp-accent) 85%, transparent);
        border-color: var(--tp-accent);
          }
      .check-row input[type="checkbox"]:checked::after {
        transform: translateX(13px);
        background: #ffffff;
          }
      .error-banner {
        padding: 6px 8px;
        border: 1px solid rgba(239, 68, 68, 0.45);
        border-radius: 6px;
        background: rgba(239, 68, 68, 0.14);
        font-size: 11px;
          }
      .tp-conv-toast {
        position: fixed;
        right: 14px;
        bottom: 14px;
        z-index: 90;
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        border-radius: 8px;
        border: 1px solid var(--tp-border);
        background: var(--tp-menu-bg, color-mix(in srgb, var(--tp-panel) 90%, transparent));
        color: var(--tp-fg);
        font-size: 11px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.38);
      }
      .tp-conv-cancel {
        padding: 2px 7px;
        border-radius: 5px;
        border: 1px solid var(--tp-border);
        background: color-mix(in srgb, var(--tp-card) 80%, transparent);
        color: var(--tp-muted);
        font-size: 10px;
        cursor: pointer;
      }
      .tp-conv-cancel:hover {
        color: var(--tp-fg);
        border-color: var(--tp-accent);
      }
    `;
    shadow.append(css);

    const icon =
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2z"/><circle cx="18.5" cy="18.5" r="2"/></svg>';
    const themeTrigger = make('button', {
      class: 'top-pill theme-trigger',
      type: 'button',
      'aria-expanded': 'false',
      title: `Antigravity Theme+ (${isMac ? '⌥⌘W' : 'Ctrl+Alt+W'})`,
        });
    themeTrigger.innerHTML = icon + '<span>Theme+</span>';

    const usageTrigger = make('button', {
      class: 'top-pill usage-trigger',
      type: 'button',
      'aria-expanded': 'false',
      'aria-label': 'Model Usage',
        });
    const usagePop = make('section', { class: 'usage-popover', hidden: '' });

    const statsPop = make('section', { class: 'stats-popover', hidden: '' });

    const panel = make('aside', { class: 'panel', hidden: '', 'data-open': 'false' });
    const header = make('div', { class: 'header' });
    header.append(
      make('strong', {}, 'Theme+'),
      make('span', { class: 'tp-active-badge' }, 'Glass'),
      make('span', { class: 'spacer' })
    );
    const resetBtn = make('button', { class: 'btn-sm', type: 'button' }, 'Reset');
    const closeBtn = make('button', { class: 'btn-sm', type: 'button' }, 'Close');
    header.append(resetBtn, closeBtn);

    const tabs = make('div', { class: 'tabs', role: 'tablist' });
    for (const [id, lbl] of [
      ['theme', 'Theme+'],
      ['wallpaper', 'Wallpaper'],
      ['layout', 'Layout'],
      ['usage', 'Usage'],
    ]) {
      const b = make('button', { class: 'tab-btn', type: 'button', role: 'tab', 'data-tab': id, 'aria-selected': String(id === 'theme') }, lbl);
      listen(b, 'click', () => switchTab(id));
      tabs.append(b);
        }

    const body = make('div', { class: 'scroll-body' });

    // Tab 1: Theme+ & Glassmorphism
    const tabTheme = make('div', { class: 'tab-pane', 'data-tab': 'theme' });
    tabTheme.innerHTML = `
      <div class="controls">
        <div class="section-title">Theme Presets</div>
        <label class="check-row"><span>Enable Theme+ colors & styling</span><input id="tp-theme-enabled" type="checkbox"></label>
        <div class="preset-grid"></div>
        <div class="row"><label for="tp-accent">Custom Accent</label><input id="tp-accent" type="color"><button id="tp-accent-clear" class="btn-sm" type="button">Auto</button></div>
      </div>
      <div class="controls">
        <div class="section-title">Glassmorphism, Chat Bar & Effects</div>
        <label class="check-row"><span>Enable Glassmorphism frost effect</span><input id="tp-glass-mode" type="checkbox"></label>
        <label class="check-row"><span>Apply Glassmorphism on Chat Bar</span><input id="tp-chat-glass" type="checkbox"></label>
        <label class="check-row"><span>Frost &amp; Snow Dust on Chat Bar</span><input id="tp-frost-snow" type="checkbox"></label>
        <div class="row" id="tp-frost-mode-row"><label for="tp-frost-mode">Frost Style</label><select id="tp-frost-mode"><option value="original">Original (Antigravity)</option><option value="custom">Custom (Theme+)</option></select></div>
        <label class="check-row"><span>Typing animation on selected chat</span><input id="tp-typing-anim" type="checkbox"></label>
        <div class="row"><label for="tp-chat-op">Chat Bar Opacity</label><input id="tp-chat-op" type="range" min="15" max="100"><span id="tp-chat-op-val" class="val"></span></div>
        <div class="row"><label for="tp-chat-blur">Chat Bar Blur</label><input id="tp-chat-blur" type="range" min="0" max="28"><span id="tp-chat-blur-val" class="val"></span></div>
      </div>
    `;

    // Tab 2: Wallpaper (background-cover)
    const tabWallpaper = make('div', { class: 'tab-pane', 'data-tab': 'wallpaper', hidden: '' });
    const wpHeader = make('div', { class: 'actions-row' });
    const addBtn = make('button', { class: 'btn-sm btn-primary', type: 'button' }, '+ Add Image / Video');
    const randBtn = make('button', { class: 'btn-sm', type: 'button' }, 'Random');
    const pauseBtn = make('button', { class: 'btn-sm pause-btn', type: 'button' }, 'Pause');
    const folderBtn = make('button', { class: 'btn-sm', type: 'button' }, 'Folder');
    const countSpan = make('span', { class: 'wp-count u-muted' }, '0');
    const fileInput = make('input', {
      type: 'file',
      multiple: '',
      accept: '.png,.jpg,.jpeg,.webp,.gif,.svg,.avif,.mp4,.webm',
      hidden: '',
        });
    wpHeader.append(addBtn, randBtn, pauseBtn, folderBtn, make('span', { class: 'spacer' }), countSpan, fileInput);

    const gallery = make('div', { class: 'gallery' });
    const empty = make(
      'div',
      { class: 'empty' },
      'No wallpaper yet. Click "+ Add Image / Video" or drag & drop PNG, JPG, GIF, WebP, MP4, WebM here.'
    );
    const wpControls = make('div', { class: 'controls' });
    wpControls.innerHTML = `
      <div class="section-title">Wallpaper Settings</div>
      <label class="check-row"><span>Enable background wallpaper</span><input id="tp-wp-enabled" type="checkbox"></label>
      <div class="row"><label for="tp-scope">Coverage Area</label><select id="tp-scope"><option value="full">Full Window (All Areas)</option><option value="main">Chat Canvas Only</option></select></div>
      <div class="row"><label for="tp-opacity">Opacity</label><input id="tp-opacity" type="range" min="5" max="100"><span id="tp-opacity-val" class="val"></span></div>
      <div class="row"><label for="tp-blur">BG Blur</label><input id="tp-blur" type="range" min="0" max="24"><span id="tp-blur-val" class="val"></span></div>
      <div class="row"><label for="tp-bright">Brightness</label><input id="tp-bright" type="range" min="30" max="150"><span id="tp-bright-val" class="val"></span></div>
      <div class="row"><label for="tp-sat">Saturation</label><input id="tp-sat" type="range" min="0" max="200"><span id="tp-sat-val" class="val"></span></div>
      <div class="row"><label for="tp-fit">Image Fit</label><select id="tp-fit"><option value="cover">Cover</option><option value="contain">Contain</option><option value="fill">Stretch</option><option value="auto">Original Size</option></select></div>
      <div class="row"><label for="tp-pos">Position</label><select id="tp-pos"><option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option><option value="left">Left</option><option value="right">Right</option><option value="top left">Top Left</option><option value="top right">Top Right</option><option value="bottom left">Bottom Left</option><option value="bottom right">Bottom Right</option></select></div>
      <label class="check-row"><span>Randomize on startup</span><input id="tp-random-launch" type="checkbox"></label>
      <div class="row"><label for="tp-rotate">Auto-Rotate</label><select id="tp-rotate"><option value="0">Off</option><option value="300">Every 5 min</option><option value="900">Every 15 min</option><option value="1800">Every 30 min</option><option value="3600">Every 1 hour</option></select></div>
      <div style="font-size:10.5px;color:var(--tp-muted);line-height:1.4;margin-top:2px">Experimental: Video wallpapers (MP4/WebM) may cause higher CPU usage than static images, especially during first-time optimization or on older GPUs.</div>
    `;
    tabWallpaper.append(wpHeader, gallery, empty, wpControls);

    // Tab 3: Workspace Layout & Borders
    const tabLayout = make('div', { class: 'tab-pane', 'data-tab': 'layout', hidden: '' });
    tabLayout.innerHTML = `
      <div class="controls">
        <div class="section-title">Panel Boundaries</div>
        <label class="check-row"><span>Inset panel borders</span><input id="tp-borders" type="checkbox"></label>
        <label class="check-row"><span>Floating glass title bar</span><input id="tp-floating-upper" type="checkbox"></label>
        <div class="row"><label for="tp-border-style">Border Contrast</label><select id="tp-border-style"><option value="subtle">Subtle</option><option value="vscode">Balanced</option><option value="crisp">Crisp</option></select></div>
        <div class="row"><label for="tp-gap">Panel Gap</label><input id="tp-gap" type="range" min="0" max="10"><span id="tp-gap-val" class="val"></span></div>
        <div class="row"><label for="tp-radius">Corner Radius</label><input id="tp-radius" type="range" min="0" max="14"><span id="tp-radius-val" class="val"></span></div>
      </div>
      <div class="controls">
        <div class="section-title">Surface Transparency</div>
        <div class="row"><label for="tp-sidebar-op">Sidebar Opacity</label><input id="tp-sidebar-op" type="range" min="10" max="100"><span id="tp-sidebar-op-val" class="val"></span></div>
        <div class="row"><label for="tp-panel-op">Workspace & Side Opacity</label><input id="tp-panel-op" type="range" min="10" max="100"><span id="tp-panel-op-val" class="val"></span></div>
        <div class="row"><label for="tp-glass-blur">Surface Blur</label><input id="tp-glass-blur" type="range" min="0" max="28"><span id="tp-glass-blur-val" class="val"></span></div>
      </div>
    `;

    // Tab 4: Usage Widget
    const tabUsage = make('div', { class: 'tab-pane', 'data-tab': 'usage', hidden: '' });
    tabUsage.innerHTML = `
      <div class="controls">
        <div class="section-title">Realtime View Usage &amp; Chat Stats</div>
        <label class="check-row"><span>Show Usage button in top-right bar</span><input id="tp-show-usage" type="checkbox"></label>
        <label class="check-row"><span>Show Chat Stats button beside ⋮</span><input id="tp-show-stats" type="checkbox"></label>
        <div class="row"><label for="tp-usage-filter">Show on Button</label><select id="tp-usage-filter"><option value="both">Both (Gemini & Claude)</option><option value="gemini">Gemini Only</option><option value="claude">Claude / GPT Only</option></select></div>
        <div class="row"><label for="tp-usage-refresh">Auto Refresh</label><select id="tp-usage-refresh"><option value="10">Every 10s (Realtime)</option><option value="15">Every 15s</option><option value="30">Every 30s</option><option value="60">Every 60s</option><option value="0">Manual Only</option></select></div>
        <div class="actions-row" style="margin-top:4px">
          <button id="tp-usage-now" class="btn-sm btn-primary" type="button">Refresh Usage Now</button>
          <button id="tp-usage-open" class="btn-sm" type="button">Open Usage Popup</button>
        </div>
      </div>
    `;

    body.append(tabTheme, tabWallpaper, tabLayout, tabUsage);
    const errorBanner = make('div', { class: 'error-banner', hidden: '' });
    panel.append(header, tabs, errorBanner, body);
    shadow.append(usageTrigger, themeTrigger, usagePop, statsPop, panel);

    listen(themeTrigger, 'click', () => togglePanel(!open));
    listen(usageTrigger, 'click', () => {
      if (!usageOpen) toggleUsage(true, true);
      else if (!usagePinned) {
        usagePinned = true;
        renderUsageUi();
          } else {
        toggleUsage(false);
          }
        });
    const scheduleHoverClose = () => {
      clearTimeout(usageHoverTimer);
      clearTimeout(usageCloseTimer);
      if (usagePinned) return;
      usageCloseTimer = setTimeout(() => {
        if (!usagePinned && usageOpen) toggleUsage(false);
          }, 260);
        };
    listen(usageTrigger, 'pointerenter', () => {
      clearTimeout(usageCloseTimer);
      if (usageOpen || open) return;
      clearTimeout(usageHoverTimer);
      usageHoverTimer = setTimeout(() => {
        if (!usageOpen && !open) toggleUsage(true, false);
          }, 170);
        });
    listen(usageTrigger, 'pointerleave', scheduleHoverClose);
    listen(usagePop, 'pointerenter', () => {
      clearTimeout(usageCloseTimer);
        });
    listen(usagePop, 'pointerleave', scheduleHoverClose);
    listen(closeBtn, 'click', () => togglePanel(false));
    listen(resetBtn, 'click', () => {
      const keepActive = prefs.activeId;
      prefs = { ...DEFAULT_PREFS, activeId: keepActive };
      syncAll();
      queueSave();
        });

    listen(pauseBtn, 'click', () => {
      prefs.paused = !prefs.paused;
      syncAll();
      queueSave();
        });
    listen(addBtn, 'click', async () => {
      showError('');
      if (ipc) {
        try {
          const res = await ipc.invoke('theme-plus:pick-files');
          items = res.items || items;
          if (res.addedIds?.length) {
            prefs.enabled = true;
            prefs.activeId = res.addedIds[0];
            queueSave();
              }
          syncAll();
          return;
            } catch {}
          }
      fileInput.click();
        });
    listen(fileInput, 'change', () => {
      importFileList(fileInput.files);
      fileInput.value = '';
        });
    listen(randBtn, 'click', () => {
      const next = pickRandomItem(true);
      if (!next) return;
      prefs.enabled = true;
      prefs.activeId = next.id;
      syncAll();
      queueSave();
        });
    listen(folderBtn, 'click', () => {
      ipc?.invoke('theme-plus:open-folder').catch((err) => showError(err?.message || 'Could not open folder'));
        });

    listen(panel, 'dragover', (e) => {
      e.preventDefault();
      panel.classList.add('drag-over');
        });
    listen(panel, 'dragleave', () => panel.classList.remove('drag-over'));
    listen(panel, 'drop', (e) => {
      e.preventDefault();
      panel.classList.remove('drag-over');
      importFileList(e.dataTransfer?.files);
        });

    const bindRange = (id, key) => {
      const el = shadow.querySelector(id);
      listen(el, 'input', () => {
        prefs[key] = Number(el.value);
        syncAll();
          });
      listen(el, 'change', queueSave);
        };
    const bindSelect = (id, key, numeric = false) => {
      const el = shadow.querySelector(id);
      listen(el, 'change', () => {
        prefs[key] = numeric ? Number(el.value) : el.value;
        syncAll();
        queueSave();
          });
        };
    const bindCheck = (id, key) => {
      const el = shadow.querySelector(id);
      listen(el, 'change', () => {
        prefs[key] = el.checked;
        syncAll();
        queueSave();
          });
        };

    bindCheck('#tp-theme-enabled', 'themeEnabled');
    bindCheck('#tp-glass-mode', 'glassMode');
    bindCheck('#tp-chat-glass', 'chatBarGlass');
    bindCheck('#tp-frost-snow', 'frostSnowEnabled');
    bindSelect('#tp-frost-mode', 'frostSnowMode');
    bindCheck('#tp-typing-anim', 'typingAnimation');
    bindRange('#tp-chat-op', 'chatBarOpacity');
    bindRange('#tp-chat-blur', 'chatBarBlur');
    const accentInput = shadow.querySelector('#tp-accent');
    listen(accentInput, 'input', () => {
      prefs.customAccent = accentInput.value;
      syncAll();
        });
    listen(accentInput, 'change', queueSave);
    listen(shadow.querySelector('#tp-accent-clear'), 'click', () => {
      prefs.customAccent = '';
      syncAll();
      queueSave();
        });

    bindCheck('#tp-wp-enabled', 'enabled');
    bindSelect('#tp-scope', 'scope');
    bindRange('#tp-opacity', 'opacity');
    bindRange('#tp-blur', 'blur');
    bindRange('#tp-bright', 'brightness');
    bindRange('#tp-sat', 'saturate');
    bindSelect('#tp-fit', 'fit');
    bindSelect('#tp-pos', 'position');
    bindCheck('#tp-random-launch', 'autoRandomOnLaunch');
    bindSelect('#tp-rotate', 'rotateSeconds', true);

    bindCheck('#tp-borders', 'vsCodeBorders');
    bindCheck('#tp-floating-upper', 'floatingUpperbar');
    bindSelect('#tp-border-style', 'borderStyle');
    bindRange('#tp-gap', 'panelGap');
    bindRange('#tp-radius', 'panelRadius');
    bindRange('#tp-sidebar-op', 'sidebarOpacity');
    bindRange('#tp-panel-op', 'panelOpacity');
    bindRange('#tp-glass-blur', 'glassBlur');

    bindCheck('#tp-show-usage', 'showUsageButton');
    bindCheck('#tp-show-stats', 'showStatsButton');
    listen(shadow.querySelector('#tp-usage-filter'), 'change', (e) => {
      prefs.usageChipFilter = e.target.value;
      renderUsageUi();
      queueSave();
        });
    listen(shadow.querySelector('#tp-usage-refresh'), 'change', (e) => {
      prefs.usageRefreshSeconds = Number(e.target.value);
      resetUsageTimer();
      renderUsageUi();
      queueSave();
        });
    listen(shadow.querySelector('#tp-usage-now'), 'click', () => loadQuota());
    listen(shadow.querySelector('#tp-usage-open'), 'click', () => toggleUsage(true));

    listen(document, 'pointerdown', (e) => {
      if ((open || usageOpen || statsOpen) && !e.composedPath().includes(host)) {
        if (open) togglePanel(false);
        if (usageOpen) toggleUsage(false);
        if (statsOpen) toggleStats(false);
      }
    });

    listen(
      document,
      'keydown',
      (e) => {
        if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'KeyW') {
          e.preventDefault();
          e.stopPropagation();
          togglePanel(!open);
          return;
            }
        if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'KeyU') {
          e.preventDefault();
          e.stopPropagation();
          toggleUsage(!usageOpen);
          return;
            }
        if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'KeyS') {
          e.preventDefault();
          e.stopPropagation();
          toggleStats(!statsOpen);
          return;
            }
        if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'KeyD') {
          e.preventDefault();
          e.stopPropagation();
          captureDomDiagnostics().catch((err) => showError(err?.message || 'Could not save diagnostics'));
          return;
            }
        if (e.key === 'Escape' && (open || usageOpen || statsOpen)) {
          e.preventDefault();
          e.stopPropagation();
          if (open) togglePanel(false);
          if (usageOpen) toggleUsage(false);
          if (statsOpen) toggleStats(false);
          return;
            }
        const editor = e.target?.closest?.('[contenteditable=true],[contenteditable=""],textarea');
        if (e.key === 'Enter' && !e.shiftKey && editor) {
          const text = (editor.value ?? editor.textContent ?? '').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
          const match = text.match(/^\/(?:theme\+|themeplus|wallpaper|bg|usage|stats)(?:\s+(.+))?$/i);
          if (match) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (editor.matches('textarea')) {
              const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
              setter.call(editor, '');
              editor.dispatchEvent(new Event('input', { bubbles: true }));
                } else {
              const range = document.createRange?.();
              const sel = getSelection?.();
              if (range && sel) {
                range.selectNodeContents(editor);
                sel.removeAllRanges();
                sel.addRange(range);
                  }
              document.execCommand?.('delete');
                }
            if (/^\/usage/i.test(text)) {
              toggleUsage(true);
              return;
                }
            if (/^\/stats/i.test(text)) {
              toggleStats(true);
              return;
                }
            const arg = match[1]?.trim().toLowerCase();
            if (!arg) togglePanel(true);
            else if (['off', 'disable'].includes(arg)) {
              prefs.enabled = false;
              syncAll();
              queueSave();
                } else if (['on', 'enable'].includes(arg)) {
              prefs.enabled = true;
              syncAll();
              queueSave();
                } else if (['random', 'next'].includes(arg)) {
              const next = pickRandomItem(true);
              if (next) {
                prefs.enabled = true;
                prefs.activeId = next.id;
                syncAll();
                queueSave();
                  }
                } else {
              togglePanel(true);
                }
              }
            }
          },
      true
    );
      }

  function syncAll() {
    tagPanels();
    updateStageTarget();
    applyThemeCss();
    applyMediaStage();
    alignHeaderButtons();
    runConversationTyping();
    syncFrostSnow();
    positionTopControls();
    syncControls();
    renderUsageUi();
    renderStatsUi();
    resolveActiveChatId();
    if (open && activeTab === 'wallpaper') renderGallery();
    resetRotationTimer();
    resetUsageTimer();
      }

  function dispose() {
    alive = false;
    clearTimeout(layoutTimer);
    clearTimeout(saveTimer);
    clearTimeout(quotaRetryTimer);
    clearTimeout(usageHoverTimer);
    clearTimeout(usageCloseTimer);
    clearTimeout(panelCloseTimer);
    if (layoutRaf) cancelAnimationFrame(layoutRaf);
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    if (applyThemeRaf) cancelAnimationFrame(applyThemeRaf);
    layoutRaf = resizeRaf = applyThemeRaf = 0;
    if (typingCleanup) {
      typingCleanup();
      typingCleanup = null;
        }
    stopFrostSnow();
    cancelVideoConversion();
    stopVideoLoops();
    clearTimeout(videoToastTimer);
    videoToastEl?.remove();
    videoToastEl = null;
    prevTagged.clear();
    lastCssText = '';
    lastThemeFlags = '';
    lastStageSig = '';
    lastMediaSig = '';
    lastUsageChipHtml = '';
    statsButtons = [];
    statsAnchorBtn = null;
    clearInterval(rotateTimer);
    clearInterval(quotaTimer);
    quotaAbort?.abort();
    unhookAgents?.();
    observer?.disconnect();
    portalObserver?.disconnect();
    portalObserver = null;
    cleanups.forEach((fn) => fn());
    setModeClasses(false, true);
    delete document.body.dataset.tpActive;
    delete document.body.dataset.tpMode;
    delete document.body.dataset.tpStatsBtn;
    delete document.body.dataset.tpHole;
    if (mediaEl?.tagName === 'VIDEO') mediaEl.pause();
    mediaScrimEl?.remove();
    mediaScrimEl = null;
    stageEl?.remove();
    host?.remove();
    styleEl?.remove();
    if (originalChrome) {
      ipc?.invoke('theme-plus:sync-window-chrome', {
        backgroundColor: originalChrome.color,
        overlayColor: originalChrome.color,
        symbolColor: originalChrome.symbolColor,
      }).catch(() => {});
      if (!isMac && !windowAPI?.customWindowControls) {
        windowAPI?.setTitleBarOverlay?.(originalChrome)?.catch?.(() => {});
      }
    }
    for (const entry of blobCache.values()) {
      try {
        URL.revokeObjectURL(entry.url);
          } catch {}
        }
    blobCache.clear();
    window.__agyThemePlusInstalled = false;
      }

  async function start() {
    window.__agyThemePlusDispose = dispose;
    listen(window, 'pagehide', () => dispose());
    hookAgentActivity();

    if (ipc) {
      try {
        const state = await ipc.invoke('theme-plus:get-state');
        if (state?.prefs) prefs = { ...DEFAULT_PREFS, ...state.prefs };
        if (Array.isArray(state?.items)) items = state.items;
          } catch {}
        }

    if (!alive) return;

    if (prefs.autoRandomOnLaunch && items.length > 0) {
      const next = pickRandomItem(false);
      if (next) prefs.activeId = next.id;
        }

    styleEl = make('style', { id: 'agy-tp-style' });
    document.head.append(styleEl);
    buildUi();
    syncAll();
    loadQuota();
    setTimeout(() => {
      if (!alive) return;
      chromeSignature = '';
      syncWindowChrome(palette(), prefs.themeEnabled || Boolean(getActiveItem()) || prefs.vsCodeBorders);
      alignHeaderButtons();
    }, 900);

    const syncLayoutFromObserver = () => {
      if (!alive) return;
      tagPanels();
      updateStageTarget();
      alignHeaderButtons();
      runConversationTyping();
      syncFrostSnow();
      positionTopControls();
      if (statsOpen) renderStatsUi();
      resolveActiveChatId();
    };

    const scheduleObserverSync = (delayMs) => {
      if (layoutTimer) clearTimeout(layoutTimer);
      layoutTimer = setTimeout(() => {
        layoutTimer = 0;
        if (!alive) return;
        if (layoutRaf) cancelAnimationFrame(layoutRaf);
        layoutRaf = requestAnimationFrame(() => {
          layoutRaf = 0;
          syncLayoutFromObserver();
        });
      }, delayMs);
    };

    observer = new MutationObserver((mutations) => {
      let hasAttrChange = false;
      let hasStructuralChange = false;
      for (const m of mutations) {
        if (m.type === 'attributes') {
          hasAttrChange = true;
        } else if (m.addedNodes?.length || m.removedNodes?.length) {
          for (const n of m.addedNodes || []) {
            if (n.nodeType === 1) { hasStructuralChange = true; break; }
          }
          if (!hasStructuralChange) {
            for (const n of m.removedNodes || []) {
              if (n.nodeType === 1) { hasStructuralChange = true; break; }
            }
          }
        }
        if (hasAttrChange && hasStructuralChange) break;
      }
      if (!hasAttrChange && !hasStructuralChange) return;
      frostOccludersDirty = true;
      scheduleObserverSync(hasAttrChange ? 40 : 120);
    });
    observer.observe(document.getElementById('root') || document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-sidebar-closed', 'data-aux-pane-open', 'data-side-panel-open'],
    });
    if (document.getElementById('root')) {
      portalObserver = new MutationObserver(() => {
        frostOccludersDirty = true;
      });
      portalObserver.observe(document.body, { childList: true });
    }

    listen(document, 'input', () => {
      frostBusyUntil = performance.now() + 220;
    }, { passive: true, capture: true });
    listen(document, 'scroll', () => {
      frostBusyUntil = performance.now() + 240;
    }, { passive: true, capture: true });
    listen(document, 'pointerdown', () => {
      frostOccludersDirty = true;
    }, { passive: true, capture: true });

    listen(window, 'resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        if (!alive) return;
        frostOccludersDirty = true;
        positionTopControls();
        alignHeaderButtons();
        syncFrostSnow();
      });
    });
    if (ipc) {
      const onHostWindowFocus = (_ev, focused) => {
        clearTimeout(videoBlurTimer);
        if (focused) {
          videoBlurTimer = 0;
          if (!alive) return;
          videoWindowFocused = true;
          syncVideoPlayback();
          syncFrostSnow();
        } else {
          videoBlurTimer = setTimeout(() => {
            if (!alive) return;
            videoWindowFocused = false;
            syncVideoPlayback();
          }, 350);
        }
      };
      ipc.on?.('theme-plus:window-focus', onHostWindowFocus);
      cleanups.push(() => ipc.removeListener?.('theme-plus:window-focus', onHostWindowFocus));
      ipc
        .invoke('theme-plus:get-window-focused')
        .then((focused) => {
          if (!alive || typeof focused !== 'boolean') return;
          videoWindowFocused = focused;
          syncVideoPlayback();
        })
        .catch(() => {});
    }

    listen(document, 'visibilitychange', () => {
      syncVideoPlayback();
      syncFrostSnow();
      if (!document.hidden && prefs.showUsageButton) loadQuota();
    });
    listen(window, 'blur', () => {
      clearTimeout(videoBlurTimer);
      videoBlurTimer = setTimeout(() => {
        if (!alive) return;
        if (!document.hasFocus()) {
          videoWindowFocused = false;
          syncVideoPlayback();
        }
      }, 450);
    });
    listen(window, 'focus', () => {
      clearTimeout(videoBlurTimer);
      videoBlurTimer = 0;
      if (!alive) return;
      videoWindowFocused = true;
      syncVideoPlayback();
      syncFrostSnow();
    });
      }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
