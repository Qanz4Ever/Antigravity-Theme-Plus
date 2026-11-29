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
    floatingUpperbar: true,
    typingAnimation: true,
    showUsageButton: true,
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

  const cleanups = [];
  const blobCache = new Map();
  const loadingMedia = new Map();
  const modeNodes = new Map();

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
        const entry = { url, mime: res.mime, kind: res.mime.startsWith('video/') ? 'video' : 'image' };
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
          e.classList.remove(...names);
          e.classList.add(...old);
            }
          }
      modeNodes.clear();
      return;
        }
    const nodes = [document.body, ...document.querySelectorAll('#root .dark, #root .light')];
    for (const e of nodes) {
      if (!modeNodes.has(e)) {
        modeNodes.set(
          e,
          names.filter((c) => e.classList.contains(c))
        );
          }
      e.classList.remove(...names);
      e.classList.add(light ? 'light' : 'dark');
      if (e === document.body) {
        e.classList.add(light ? 'light-theme' : 'dark-theme', light ? 'theme-light' : 'theme-dark');
          }
        }
      }

  /**
   * Dynamically identifies Upperbar, Sidebar, Main Chat Sheet, Aux/Editor Pane,
   * floating header toggle controls, inner inset boxes, code blocks, and resize sashes.
   */
  function tagPanels() {
    const cleanSel =
      '[data-tp-pane], [data-tp-group], [data-tp-split], [data-tp-collapsed], [data-tp-sash], [data-tp-aux-body], [data-tp-main-wrap], [data-tp-sheet-host], [data-tp-sheet-inner], [data-tp-upperbar], [data-tp-chat-header], [data-tp-aux-header], [data-tp-right-cluster], [data-tp-left-cluster], [data-tp-code-pre-host], [data-tp-code-surface], [data-tp-code-wrap], [data-tp-code-head], [data-tp-standalone-pre]';
    for (const el of document.querySelectorAll(cleanSel)) {
      el.removeAttribute('data-tp-pane');
      el.removeAttribute('data-tp-group');
      el.removeAttribute('data-tp-split');
      el.removeAttribute('data-tp-collapsed');
      el.removeAttribute('data-tp-sash');
      el.removeAttribute('data-tp-aux-body');
      el.removeAttribute('data-tp-main-wrap');
      el.removeAttribute('data-tp-sheet-host');
      el.removeAttribute('data-tp-sheet-inner');
      el.removeAttribute('data-tp-upperbar');
      el.removeAttribute('data-tp-chat-header');
      el.removeAttribute('data-tp-aux-header');
      el.removeAttribute('data-tp-right-cluster');
      el.removeAttribute('data-tp-left-cluster');
      el.removeAttribute('data-tp-code-pre-host');
      el.removeAttribute('data-tp-code-surface');
      el.removeAttribute('data-tp-code-wrap');
      el.removeAttribute('data-tp-code-head');
      el.removeAttribute('data-tp-standalone-pre');
    }

    // 1. Detect top menu/upperbar dynamically (even if placed outside .agy-shell)
    const insetShell = document.querySelector('.agy-inset-shell');
    const shellEl = document.querySelector('.agy-shell');
    const upperCandidates = [
      shellEl?.querySelector(':scope > .shrink-0'),
      insetShell?.previousElementSibling,
      document.querySelector('#root > div > div:first-child'),
    ].filter(Boolean);
    for (const cand of upperCandidates) {
      if (cand === insetShell || cand.contains(insetShell)) continue;
      const r = cand.getBoundingClientRect();
      if (r.top >= -2 && r.top <= 16 && r.height >= 24 && r.height <= 56 && r.width > window.innerWidth * 0.6) {
        cand.setAttribute('data-tp-upperbar', '1');
        break;
      }
    }

    if (!insetShell) return;
    insetShell.setAttribute('data-tp-group', 'root');

    const sheetEl = insetShell.querySelector('.agy-sheet');
    const sidebarSplit = insetShell.querySelector('[data-testid="sidebar-split"]');
    const auxSplit = insetShell.querySelector('[data-testid="aux-pane-split"]');
    const auxBodyEl = insetShell.querySelector('[data-side-panel-body]');
    if (auxBodyEl) auxBodyEl.setAttribute('data-tp-aux-body', '1');

    // 2. Tag Sidebar Split (direct children: sidebar slot, sash, main fill-edge)
    const sidebarClosed = sheetEl?.hasAttribute('data-sidebar-closed')
      ? sheetEl.getAttribute('data-sidebar-closed') === 'true'
      : false;

    if (sidebarSplit) {
      sidebarSplit.setAttribute('data-tp-split', 'sidebar');
      for (const child of sidebarSplit.children) {
        if (child.hasAttribute('data-split-sash') || child.getAttribute('role') === 'separator') {
          child.setAttribute('data-tp-sash', '1');
        } else if (sheetEl && child.contains(sheetEl)) {
          child.setAttribute('data-tp-main-wrap', '1');
          let cur = sheetEl.parentElement;
          while (cur && cur !== child) {
            cur.setAttribute('data-tp-main-wrap', '1');
            cur = cur.parentElement;
          }
        } else {
          const isCollapsed = sidebarClosed || child.getBoundingClientRect().width < 20;
          if (isCollapsed) {
            child.setAttribute('data-tp-collapsed', '1');
          } else {
            child.setAttribute('data-tp-pane', 'sidebar');
          }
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
        cur.setAttribute('data-tp-pane', 'sidebar');
      }
    }

    // 3. Tag Aux Pane Split inside .agy-sheet (direct children: main chat pane, sash, aux pane)
    if (auxSplit && sheetEl) {
      sheetEl.setAttribute('data-tp-sheet-host', '1');
      auxSplit.setAttribute('data-tp-split', 'aux');
      for (const child of auxSplit.children) {
        if (child.hasAttribute('data-split-sash') || child.getAttribute('role') === 'separator') {
          child.setAttribute('data-tp-sash', '1');
        } else if (child.querySelector('[data-main-content-body], [data-main-content-header]')) {
          child.setAttribute('data-tp-pane', 'main');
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
            : child.getBoundingClientRect().width >= 20 && child.getBoundingClientRect().left < window.innerWidth - 20;
          if (auxOpen) {
            child.setAttribute('data-tp-pane', 'aux');
          } else {
            child.setAttribute('data-tp-collapsed', '1');
          }
        }
      }
    } else if (sheetEl) {
      sheetEl.setAttribute('data-tp-pane', 'main');
    }

    // Strip native opaque backgrounds inside mainPane body wrappers
    const mainPane = insetShell.querySelector('[data-tp-pane="main"]');
    if (mainPane) {
      const mainBody = mainPane.querySelector('[data-main-content-body]');
      if (mainBody) {
        mainBody.setAttribute('data-tp-sheet-inner', '1');
        let cur = mainBody.parentElement;
        while (cur && cur !== mainPane) {
          cur.setAttribute('data-tp-sheet-inner', '1');
          cur = cur.parentElement;
        }
      }
    }

    // 4. Tag floating left & right overlay clusters directly under .agy-inset-shell
    for (const child of insetShell.children) {
      if (child === sidebarSplit || child.contains(sheetEl)) continue;
      if (child.querySelector('[data-testid="toggle-aux-sidebar"]')) {
        child.setAttribute('data-tp-right-cluster', '1');
      } else if (
        child.querySelector('[data-testid="sidebar-toggle"], [data-testid="app-icon-new-conversation-button"]')
      ) {
        child.setAttribute('data-tp-left-cluster', '1');
      }
    }

    // 5. Tag native chat header & aux tab strip
    const chatHeader = insetShell.querySelector('[data-main-content-header="true"]');
    if (chatHeader) chatHeader.setAttribute('data-tp-chat-header', '1');
    const auxHeader = insetShell.querySelector('[data-side-panel-strip="true"]');
    if (auxHeader) auxHeader.setAttribute('data-tp-aux-header', '1');

    // 6. Tag markdown code blocks cleanly without creating an outer frame around .md-code-surface
    if (sheetEl) {
      const handledSurfaces = new Set();
      for (const pre of sheetEl.querySelectorAll('pre')) {
        const surface = pre.querySelector('.md-code-surface');
        if (surface) {
          pre.setAttribute('data-tp-code-pre-host', '1');
          surface.setAttribute('data-tp-code-surface', '1');
          handledSurfaces.add(surface);
          continue;
        }
        // Fallback for standalone <pre> blocks without .md-code-surface
        pre.setAttribute('data-tp-standalone-pre', '1');
      }
      for (const surface of sheetEl.querySelectorAll('.md-code-surface')) {
        if (!handledSurfaces.has(surface)) {
          surface.setAttribute('data-tp-code-surface', '1');
        }
      }
    }
  }

  /**
   * Cleans any legacy inline transform on header buttons (alignment is now exact CSS on floating clusters).
   */
  function alignHeaderButtons() {
    for (const el of document.querySelectorAll('[data-tp-aligned-btn="1"]')) {
      el.style.removeProperty('transform');
      el.removeAttribute('data-tp-aligned-btn');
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
    const activeRow = document.querySelector('.agy-sidebar-row.bg-sidebar-secondary, .agy-sidebar-row[data-active="true"]');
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
        return txt.length > 2 && !/^\d+[smhdw]$|^now$/i.test(txt) && !el.closest('.agy-row-actions');
          });
    if (!rawHost) return;

    // Pick innermost single-line title text holder if wrapped
    const titleHost =
      [...rawHost.querySelectorAll('span, div')].find((el) => {
        if (el.children.length > 0) return false;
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

    const target = document.querySelector('[data-tp-pane="main"]') || sheetEl || shellEl;
    if (target && stageEl.parentElement !== target) {
      target.prepend(stageEl);
        }
      }

  function applyMediaStage() {
    if (!stageEl) return;
    const p = palette();
    const active = getActiveItem();
    const showAmbient = !active && prefs.themeEnabled && prefs.glassMode;

    stageEl.hidden = !active && !showAmbient;
    if (stageEl.hidden) {
      if (mediaEl) {
        if (mediaEl.tagName === 'VIDEO') mediaEl.pause();
        mediaEl.remove();
        mediaEl = null;
          }
      return;
        }

    const isFull = prefs.scope === 'full';
    Object.assign(stageEl.style, {
      position: isFull ? 'fixed' : 'absolute',
      inset: '0',
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: '0',
      background: showAmbient ? p.ambient : p.gutter,
      borderRadius: !isFull && prefs.vsCodeBorders ? `${prefs.panelRadius}px` : '0px',
        });

    if (!active) {
      if (mediaEl) {
        if (mediaEl.tagName === 'VIDEO') mediaEl.pause();
        mediaEl.remove();
        mediaEl = null;
          }
      return;
        }

    ensureMediaUrl(active.id)
      .then((entry) => {
        if (!alive || !entry || getActiveItem()?.id !== active.id) return;
        const needTag = entry.kind === 'video' ? 'VIDEO' : 'IMG';
        if (!mediaEl || mediaEl.tagName !== needTag || mediaEl.dataset.tpId !== active.id) {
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
                });
            mediaEl.muted = true;
            mediaEl.loop = true;
            mediaEl.playsInline = true;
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
            }

        const isAutoSize = prefs.fit === 'auto';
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
          filter: `blur(${prefs.blur}px) brightness(${prefs.brightness}%) saturate(${prefs.saturate}%)`,
          transform: prefs.blur > 0 ? `scale(${(1 + prefs.blur * 0.008).toFixed(3)})` : 'none',
          transition: 'opacity 180ms ease, filter 180ms ease',
          pointerEvents: 'none',
          userSelect: 'none',
            });

        if (isAutoSize) {
          mediaEl.style.top = prefs.position.includes('top') ? '0' : prefs.position.includes('bottom') ? 'auto' : '50%';
          mediaEl.style.bottom = prefs.position.includes('bottom') ? '0' : 'auto';
          mediaEl.style.left = prefs.position.includes('left') ? '0' : prefs.position.includes('right') ? 'auto' : '50%';
          mediaEl.style.right = prefs.position.includes('right') ? '0' : 'auto';
          const tx = prefs.position.includes('left') || prefs.position.includes('right') ? '0' : '-50%';
          const ty = prefs.position.includes('top') || prefs.position.includes('bottom') ? '0' : '-50%';
          mediaEl.style.transform = `translate(${tx}, ${ty})`;
            }

        if (mediaEl.tagName === 'VIDEO') {
          if (prefs.paused || document.hidden) mediaEl.pause();
          else mediaEl.play().catch(() => {});
            }
          })
      .catch((err) => showError(err?.message || 'Failed to load wallpaper media'));
      }

  function syncWindowChrome(p, active) {
    if (!active) {
      if (originalChrome) {
        const sig = `orig:${originalChrome.color}:${originalChrome.symbolColor}`;
        if (sig !== chromeSignature) {
          chromeSignature = sig;
          ipc?.invoke('theme-plus:sync-window-chrome', {
            backgroundColor: originalChrome.color,
            overlayColor: originalChrome.color,
            symbolColor: originalChrome.symbolColor,
            height: 34,
              }).catch(() => {});
          windowAPI?.setTitleBarOverlay?.(originalChrome)?.catch?.(() => {});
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

    const sig = `tp:${p.gutter}:${p.fg}:${overlayHeight}`;
    if (sig !== chromeSignature) {
      chromeSignature = sig;
      ipc?.invoke('theme-plus:sync-window-chrome', {
        backgroundColor: p.gutter,
        overlayColor: 'transparent',
        symbolColor: p.fg,
        height: overlayHeight,
          }).catch(() => {});
      windowAPI?.setTitleBarOverlay?.({ color: '#00000000', symbolColor: p.fg, height: overlayHeight })?.catch?.(() => {});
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
      delete document.body.dataset.tpActive;
      delete document.body.dataset.tpMode;
      styleEl.textContent = '';
      syncWindowChrome(p, false);
      return;
        }

    document.body.dataset.tpActive = '1';
    document.body.dataset.tpMode = p.light ? 'light' : 'dark';
    setModeClasses(p.light, !prefs.themeEnabled);

    const hasBorders = prefs.vsCodeBorders;
    const gap = hasBorders ? prefs.panelGap : 0;
    const radius = hasBorders ? prefs.panelRadius : 0;
    const isFull = prefs.scope === 'full';
    const isGlass = prefs.glassMode;
    const blurPx = isGlass ? prefs.glassBlur : 0;
    const glassSat = isGlass ? 'saturate(155%)' : '';
    const paneBlur =
      hasBg && blurPx > 0
        ? `backdrop-filter: blur(${blurPx}px) ${glassSat} !important; -webkit-backdrop-filter: blur(${blurPx}px) ${glassSat} !important;`
        : '';
    const glassHighlight = isGlass ? `box-shadow: inset 0 1px 0 ${p.glassHighlight} !important;` : 'box-shadow: none !important;';

    if (host) {
      const menuOpacity = isGlass ? Math.max(72, Math.min(94, prefs.panelOpacity + 16)) : 98;
      const menuBlur = isGlass ? `${Math.max(14, prefs.glassBlur)}px` : '0px';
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
      host.style.setProperty('--tp-menu-sat', isGlass ? 'saturate(168%)' : 'none');
      host.style.setProperty('--tp-menu-highlight', isGlass ? p.glassHighlight : 'transparent');
      host.style.setProperty('--tp-upperbar-float', prefs.floatingUpperbar ? '1' : '0');
        }

    syncWindowChrome(p, true);

    const sideAlpha = hasBg ? (isFull ? prefs.sidebarOpacity : Math.max(prefs.sidebarOpacity, 88)) : 100;
    const mainAlpha = hasBg ? (isFull ? prefs.panelOpacity : Math.min(prefs.panelOpacity, 45)) : 100;
    const auxAlpha = hasBg ? (isFull ? prefs.panelOpacity : 92) : 100;
    const titleAlpha = hasBg && isFull ? Math.max(prefs.sidebarOpacity, 52) : 100;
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
      chatGlass && prefs.chatBarBlur > 0
        ? `backdrop-filter: blur(${prefs.chatBarBlur}px) saturate(165%) !important; -webkit-backdrop-filter: blur(${prefs.chatBarBlur}px) saturate(165%) !important;`
        : 'backdrop-filter: none !important; -webkit-backdrop-filter: none !important;';
    const chatBg = chatGlass
      ? `color-mix(in srgb, ${p.card} ${prefs.chatBarOpacity}%, transparent)`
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
        --sidebar-muted: ${p.card};
        --sidebar-secondary: color-mix(in srgb, ${p.accent} 18%, ${p.panel});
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

    styleEl.textContent = `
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

      /* Root & Outer shell (renders behind everything in Full mode so Upperbar + all panes share wallpaper) */
      body[data-tp-active],
      body[data-tp-active] #root,
      body[data-tp-active] #root > div {
        background: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
        background-color: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
          }
      body[data-tp-active] #root {
        position: relative !important;
        z-index: 1 !important;
          }
      body[data-tp-active] .agy-shell {
        position: relative !important;
        isolation: isolate !important;
        background: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
        background-color: ${hasBg && isFull ? 'transparent' : p.gutter} !important;
          }
      body[data-tp-active] .agy-shell > *:not(#agy-tp-stage) {
        position: relative;
        z-index: 1;
          }

      /* Upperbar / Titlebar: floating glass bar (photo 10) or docked cleanly */
      body[data-tp-active] [data-tp-upperbar="1"],
      body[data-tp-active] .agy-shell > .shrink-0 {
        z-index: 30 !important;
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

      /* Normalized inset panel groups & splits (zero double-gap when sidebar/aux collapsed) */
      body[data-tp-active] .agy-inset-shell[data-tp-group="root"] {
        background: transparent !important;
        background-color: transparent !important;
        padding: ${edgePad}px !important;
        gap: 0 !important;
        align-items: stretch !important;
      }
      body[data-tp-active] [data-tp-split="sidebar"],
      body[data-tp-active] [data-tp-split="aux"] {
        background: transparent !important;
        background-color: transparent !important;
        padding: 0 !important;
        margin: 0 !important;
        gap: 0 !important;
        border: 0 !important;
        align-items: stretch !important;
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
      body[data-tp-active] [data-tp-pane="main"] .bg-background {
        margin: 0 !important;
        border: 0 !important;
        border-radius: 0 !important;
        outline: 0 !important;
        box-shadow: none !important;
        background: transparent !important;
        background-color: transparent !important;
      }
      body[data-tp-active] .agy-sheet[data-sheet-inset]::before,
      body[data-tp-active] .agy-sheet[data-sheet-inset]::after,
      body[data-tp-active] [data-main-content-body]::before,
      body[data-tp-active] [data-main-content-body]::after {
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
      body[data-tp-active] [data-tp-pane="sidebar"] + [data-tp-sash="1"]::after,
      body[data-tp-active] [data-tp-sash="1"]:has(+ [data-tp-pane="aux"])::after {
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
      body[data-tp-active] [data-tp-pane="sidebar"] + [data-tp-sash="1"]:hover::after,
      body[data-tp-active] [data-tp-pane="sidebar"] + [data-tp-sash="1"]:active::after,
      body[data-tp-active] [data-tp-sash="1"]:has(+ [data-tp-pane="aux"]):hover::after,
      body[data-tp-active] [data-tp-sash="1"]:has(+ [data-tp-pane="aux"]):active::after {
        background: ${p.accent};
      }

      /* Fix black box behind Pin / Delete / More icons on conversation rows */
      body[data-tp-active] .agy-sidebar-row {
        --row-bg: transparent !important;
        border-radius: 6px !important;
        border: 1px solid transparent !important;
          }
      body[data-tp-active] .agy-sidebar-row:hover:not(.bg-sidebar-secondary) {
        background-color: color-mix(in srgb, ${p.fg} 7%, transparent) !important;
          }
      body[data-tp-active] .agy-sidebar-row.bg-sidebar-secondary,
      body[data-tp-active] .agy-sidebar-row[data-active="true"] {
        background-color: color-mix(in srgb, ${p.accent} 18%, transparent) !important;
        border-color: color-mix(in srgb, ${p.accent} 34%, transparent) !important;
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

      /* Chat Bar / Composer: single clean outer radius, zero double-corner conflict (fixes photo 2) */
      body[data-tp-active] .surface-composer {
        background: ${chatBg} !important;
        border: 1px solid ${p.borderStrong} !important;
        border-radius: ${Math.max(12, radius + 4)}px !important;
        overflow: hidden !important;
        ${chatBlur}
        box-shadow: ${chatShadow} !important;
          }
      body[data-tp-active] .surface-composer > div,
      body[data-tp-active] .surface-composer > form,
      body[data-tp-active] .surface-composer-card {
        background: transparent !important;
        background-color: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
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
        background: color-mix(in srgb, ${p.card} ${hasBg ? (isGlass ? '58' : '78') : '100'}%, transparent) !important;
        background-color: color-mix(in srgb, ${p.card} ${hasBg ? (isGlass ? '58' : '78') : '100'}%, transparent) !important;
        ${hasBg && isGlass ? `backdrop-filter: blur(12px) saturate(145%) !important; -webkit-backdrop-filter: blur(12px) saturate(145%) !important;` : ''}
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
      body[data-tp-active] .surface-opaque,
      body[data-tp-active] .border-menu-border,
      body[data-tp-active] [role="menu"],
      body[data-tp-active] [data-radix-menu-content] {
        background-color: color-mix(in srgb, ${p.panel} ${isGlass ? '84' : '96'}%, transparent) !important;
        ${isGlass ? `backdrop-filter: blur(22px) saturate(160%) !important; -webkit-backdrop-filter: blur(22px) saturate(160%) !important;` : ''}
        border: 1px solid ${p.borderStrong} !important;
        border-radius: ${Math.max(8, radius)}px !important;
        box-shadow: ${p.shadow} !important;
          }
      body[data-tp-active] ::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, ${p.muted} 40%, transparent);
        border-radius: 8px;
      }
    `;
    requestAnimationFrame(() => {
      if (alive) {
        syncWindowChrome(p, true);
        alignHeaderButtons();
      }
    });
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
          .map((b) => ({
            label: windows[b.window] || String(b.displayName || 'Limit'),
            left: clampFrac(b.remainingFraction),
            reset: Date.parse(b.resetTime) || 0,
              }));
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
          buckets: [{ label: 'Limit', left, reset: Date.parse(q.resetTime) || 0 }],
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
        const rpc = (name) =>
          fetch('/exa.language_server_pb.LanguageServerService/' + name, {
            method: 'POST',
            cache: 'no-store',
            signal: ctrl.signal,
            headers,
            body: '{}',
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
        const [summary, user] = await Promise.all([rpc('RetrieveUserQuotaSummary'), rpc('GetUserStatus')]);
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
  const healthOf = (f) => (f < 0.2 ? 'low' : f < 0.5 ? 'warn' : 'ok');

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

    const chevron = `<span class="u-chevron" aria-hidden="true"><svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 2.5L4 6l3.5 3.5"/></svg></span>`;

    const matchesFilter = (g) => {
      if (prefs.usageChipFilter === 'gemini') return /gemini/i.test(g.name);
      if (prefs.usageChipFilter === 'claude') return /claude|gpt/i.test(g.name);
      return true;
        };
    const filteredGroups = quota.filter(matchesFilter);
    const chipGroups = filteredGroups.length ? filteredGroups : quota.slice(0, 2);

    if (lowest) {
      const itemsHtml = chipGroups.slice(0, 3).map((g) => {
        const pct = Math.round(g.left * 100);
        const h = healthOf(g.left);
        return `<span class="u-chip-item" data-health="${h}"><span class="u-ring" style="--p:${pct}%"></span><span class="u-lbl">${shortName(g.name)}</span><span class="u-num">${pct}%</span></span>`;
          });
      chip.innerHTML = chevron + itemsHtml.join('');
      chip.toggleAttribute('data-stale', quotaFailed);
        } else {
      chip.innerHTML = `${chevron}<span class="u-ring" style="--p:100%"></span><span>Usage</span>`;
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

  /* ======================== Top Title Bar Controls ======================== */
  function positionTopControls() {
    if (!shadow) return;
    const themeTrigger = shadow.querySelector('.theme-trigger');
    const usageTrigger = shadow.querySelector('.usage-trigger');
    const usagePop = shadow.querySelector('.usage-popover');
    const panel = shadow.querySelector('.panel');
    if (!themeTrigger || !usageTrigger) return;

    const topBar =
      document.querySelector('[data-tp-upperbar="1"]') ||
      document.querySelector('.agy-shell > .shrink-0');
    const topRect = topBar?.getBoundingClientRect();
    const topHeight = Math.round(topRect?.height || 34);
    const topOffset = Math.round(topRect?.top || 0);
    const barRightInset = topRect ? Math.max(0, Math.round((window.innerWidth || 1200) - topRect.right)) : 0;

    // Leave generous space from Windows _ [] X caption buttons and optional "Open IDE" button
    let rightBase = (isMac ? 204 : 154) + Math.min(8, barRightInset);
    if (topBar) {
      for (const el of topBar.querySelectorAll('button, a, [role="button"]')) {
        const txt = (el.textContent || '').trim();
        if (/Open\s+IDE/i.test(txt) && txt.length < 30) {
          const er = el.getBoundingClientRect();
          if (er.width > 10 && er.left > 50) {
            rightBase = Math.max(rightBase, Math.round(window.innerWidth - er.left + 10));
            break;
              }
            }
          }
        }
    const pillH = 22;
    const targetTop = Math.max(4, Math.round(topOffset + (topHeight - pillH) / 2));
    const popTop = Math.round(topOffset + topHeight + 6);

    themeTrigger.style.top = `${targetTop}px`;
    themeTrigger.style.right = `${rightBase}px`;

    if (!usageTrigger.hidden) {
      const trRect = themeTrigger.getBoundingClientRect();
      const vw = window.innerWidth || 1200;
      usageTrigger.style.top = `${targetTop}px`;
      usageTrigger.style.right = `${Math.round(vw - trRect.left + 10)}px`;

      if (usagePop && !usagePop.hidden) {
        const uRect = usageTrigger.getBoundingClientRect();
        usagePop.style.top = `${popTop}px`;
        usagePop.style.right = `${Math.max(8, Math.round(vw - uRect.right))}px`;
          }
        }

    if (panel) panel.style.top = `${popTop}px`;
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
                ? make('video', { class: 'thumb', muted: '', playsinline: '', preload: 'metadata' })
                : make('img', { class: 'thumb', alt: item.name, loading: 'lazy' });
            el.src = entry.url;
            if (entry.kind === 'video') el.muted = true;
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
        }
    if (!shadow) return;
    const panel = shadow.querySelector('.panel');
    shadow.querySelector('.usage-popover').hidden = true;
    shadow.querySelector('.theme-trigger').setAttribute('aria-expanded', String(open));
    shadow.querySelector('.usage-trigger').setAttribute('aria-expanded', 'false');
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
    if (usageOpen) open = false;
    if (!shadow) return;
    const panel = shadow.querySelector('.panel');
    panel.setAttribute('data-open', 'false');
    panel.hidden = true;
    shadow.querySelector('.usage-popover').hidden = !usageOpen;
    shadow.querySelector('.usage-trigger').setAttribute('aria-expanded', String(usageOpen));
    shadow.querySelector('.theme-trigger').setAttribute('aria-expanded', 'false');
    positionTopControls();
    if (usageOpen) {
      loadQuota();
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
        backdrop-filter: blur(10px);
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

      .usage-trigger { gap: 8px; font-variant-numeric: tabular-nums; padding-left: 7px; }
      .usage-trigger[data-stale] { opacity: 0.65; }
      .u-chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 12px;
        height: 12px;
        flex-shrink: 0;
        color: var(--tp-muted);
        transition: transform 180ms ease, color 180ms ease;
          }
      .u-chevron svg { display: block; }
      .usage-trigger[aria-expanded="true"] .u-chevron {
        transform: rotate(-90deg);
        color: var(--tp-accent);
          }
      .u-chip-item { display: inline-flex; align-items: center; gap: 4px; }
      .u-lbl { color: var(--tp-muted); }
      .u-num { font-weight: 500; }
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
      [data-health="ok"] { --c: #4ade80; --g1: #22c55e; --g2: #4ade80; }
      [data-health="warn"] { --c: #facc15; --g1: #eab308; --g2: #fde047; }
      [data-health="low"] { --c: #f87171; --g1: #ef4444; --g2: #fca5a5; }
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
        backdrop-filter: blur(var(--tp-menu-blur, 22px)) var(--tp-menu-sat, saturate(165%));
        -webkit-backdrop-filter: blur(var(--tp-menu-blur, 22px)) var(--tp-menu-sat, saturate(165%));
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
        backdrop-filter: blur(var(--tp-menu-blur, 22px)) var(--tp-menu-sat, saturate(165%));
        -webkit-backdrop-filter: blur(var(--tp-menu-blur, 22px)) var(--tp-menu-sat, saturate(165%));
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
        <div class="section-title">Realtime View Usage Button</div>
        <label class="check-row"><span>Show Usage button in top-right bar</span><input id="tp-show-usage" type="checkbox"></label>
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
    shadow.append(usageTrigger, themeTrigger, usagePop, panel);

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
      if ((open || usageOpen) && !e.composedPath().includes(host)) {
        if (open) togglePanel(false);
        if (usageOpen) toggleUsage(false);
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
        if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'KeyD') {
          e.preventDefault();
          e.stopPropagation();
          captureDomDiagnostics().catch((err) => showError(err?.message || 'Could not save diagnostics'));
          return;
            }
        if (e.key === 'Escape' && (open || usageOpen)) {
          e.preventDefault();
          e.stopPropagation();
          if (open) togglePanel(false);
          if (usageOpen) toggleUsage(false);
          return;
            }
        const editor = e.target?.closest?.('[contenteditable=true],[contenteditable=""],textarea');
        if (e.key === 'Enter' && !e.shiftKey && editor) {
          const text = (editor.value ?? editor.textContent ?? '').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
          const match = text.match(/^\/(?:theme\+|themeplus|wallpaper|bg|usage)(?:\s+(.+))?$/i);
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
    positionTopControls();
    syncControls();
    renderUsageUi();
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
    if (typingCleanup) {
      typingCleanup();
      typingCleanup = null;
        }
    clearInterval(rotateTimer);
    clearInterval(quotaTimer);
    quotaAbort?.abort();
    unhookAgents?.();
    observer?.disconnect();
    cleanups.forEach((fn) => fn());
    setModeClasses(false, true);
    delete document.body.dataset.tpActive;
    delete document.body.dataset.tpMode;
    if (mediaEl?.tagName === 'VIDEO') mediaEl.pause();
    stageEl?.remove();
    host?.remove();
    styleEl?.remove();
    if (originalChrome) {
      ipc?.invoke('theme-plus:sync-window-chrome', {
        backgroundColor: originalChrome.color,
        overlayColor: originalChrome.color,
        symbolColor: originalChrome.symbolColor,
          }).catch(() => {});
      windowAPI?.setTitleBarOverlay?.(originalChrome)?.catch?.(() => {});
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

    observer = new MutationObserver(() => {
      if (!layoutTimer) {
        layoutTimer = setTimeout(() => {
          layoutTimer = 0;
          if (!alive) return;
          tagPanels();
          updateStageTarget();
          applyThemeCss();
          applyMediaStage();
          alignHeaderButtons();
          runConversationTyping();
          positionTopControls();
        }, 60);
      }
    });
    observer.observe(document.getElementById('root') || document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-sidebar-closed', 'data-aux-pane-open', 'data-side-panel-open'],
    });

    listen(window, 'resize', () => {
      positionTopControls();
      alignHeaderButtons();
    });
    listen(document, 'visibilitychange', () => {
      if (mediaEl?.tagName === 'VIDEO') {
        if (document.hidden || prefs.paused) mediaEl.pause();
        else mediaEl.play().catch(() => {});
          }
      if (!document.hidden && prefs.showUsageButton) loadQuota();
        });
      }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
