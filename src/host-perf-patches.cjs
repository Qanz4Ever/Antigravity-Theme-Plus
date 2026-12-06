/*
 * Antigravity Theme+ — Host (Google Electron) Performance Patches
 * Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Resilient, anchor-verified ASAR patches for upstream Antigravity host bottlenecks:
 *  1. dist/preload.js : Two-mode WCV hole reporter (eliminates O(N) DOM scan & idle RAF/observer storm)
 *  2. dist/preload.js : RAF-coalesced Hub surface theme color auto-sync
 *  3. dist/storage.js : In-memory cache + compact JSON + coalesced disk flush + quit sync flush
 *  4. dist/wsl.js     : In-flight dedup + TTL result/negative cache for listWslDistros()
 */
'use strict';

const vm = require('vm');

const HOST_PERF_MARKER = '// BEGIN ANTIGRAVITY HOST PERF PATCH';

function replaceExactBlock(source, startAnchor, endAnchor, replacement) {
  const start = source.indexOf(startAnchor);
  if (start < 0) return { ok: false, reason: `start anchor not found: ${startAnchor}` };
  const end = source.indexOf(endAnchor, start + startAnchor.length);
  if (end < 0) return { ok: false, reason: `end anchor not found: ${endAnchor}` };
  return {
    ok: true,
    content: source.slice(0, start) + replacement + source.slice(end),
  };
}

function patchPreloadHoleReporter(source) {
  if (source.includes('__agyPerfHoleReporter')) {
    return { status: 'skipped', reason: 'already patched', content: source };
  }
  const startAnchor = 'function installWcvThreeLayerHoleReporter(deps) {';
  const endAnchor = '// Not SSH windows:';
  const startIdx = source.indexOf(startAnchor);
  const endIdx = startIdx >= 0 ? source.indexOf(endAnchor, startIdx) : -1;
  if (startIdx < 0 || endIdx < 0) {
    return { status: 'skipped', reason: 'upstream installWcvThreeLayerHoleReporter anchor changed', content: source };
  }
  const originalBlock = source.slice(startIdx, endIdx);
  if (
    !originalBlock.includes('WCV_THREE_LAYER_STACK_ARG') ||
    !originalBlock.includes('WCV_HUB_CURSOR_HOLE_STATE_CHANNEL') ||
    !originalBlock.includes('WCV_HUB_PROBE_POINT_CHANNEL') ||
    !originalBlock.includes('WCV_HUB_PROBE_POINT_RESPONSE_CHANNEL') ||
    !originalBlock.includes('isBareBrowserHoleAtDip')
  ) {
    return { status: 'skipped', reason: 'upstream hole reporter contract mismatch', content: source };
  }

  const replacement = `function installWcvThreeLayerHoleReporter(deps) {
    // __agyPerfHoleReporter: idle-filtered observer + zero-scan fast path when no [data-browser-hole] exists
    const glob = globalThis;
    const isMain = deps?.isMainFrame ?? process.isMainFrame;
    const argv = deps?.argv ?? process.argv;
    const g = deps && 'win' in deps ? deps.win : (glob.window ?? glob);
    const topOk = g && (g.top === undefined || g.top === (g.self ?? g));
    const hasArg = Array.isArray(argv) && argv.includes(exports.WCV_THREE_LAYER_STACK_ARG);
    const canListen = topOk && typeof g?.addEventListener === 'function';
    if (isMain === false || !hasArg || !canListen) {
        return () => { };
    }
    const ipc = deps?.ipc ?? electron_1.ipcRenderer;
    const readZoom = deps?.getZoomFactor ?? (() => electron_1.webFrame.getZoomFactor?.());
    const getZoom = () => normZoom(readZoom());
    const getDoc = () => (deps && 'doc' in deps ? deps.doc : g.document);
    const Obs = g.MutationObserver ?? glob.MutationObserver;
    const IDLE_OBS_OPTS = { childList: true, subtree: true, attributes: true, attributeFilter: ['data-browser-hole'] };
    const hitAt = (x, y) => isBareBrowserHoleAtDip(x, y, getDoc(), getZoom());
    const hasHoleInDoc = () => {
        const doc = getDoc();
        return typeof doc?.querySelector === 'function' ? Boolean(doc.querySelector(ACTIVE_HOLE_SEL)) : true;
    };
    const nodeHasHole = (node) => Boolean(node &&
        node.nodeType === 1 &&
        (node.matches?.(ACTIVE_HOLE_SEL) || node.querySelector?.(ACTIVE_HOLE_SEL)));
    let [disposed, lastSent, rafId] = [false, false, null];
    let hasClient = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let lastDip = null;
    let pending = null;
    let [obs, obsMode, domTarget] = [null, 'none', null];
    let hasActiveHole = hasHoleInDoc();
    const syncObserverMode = (active) => {
        if (!obs || disposed) {
            return;
        }
        const root = getDoc()?.documentElement;
        if (!root) {
            return;
        }
        const targetMode = active ? 'active' : 'idle';
        if (obsMode === targetMode) {
            return;
        }
        obs.disconnect();
        obs.observe(root, active ? OBS_OPTS : IDLE_OBS_OPTS);
        obsMode = targetMode;
    };
    const resolveDip = () => {
        if (hasClient) {
            const z = getZoom();
            const [dipX, dipY] = [lastClientX * z, lastClientY * z];
            if (isFin(dipX) && isFin(dipY)) {
                lastDip = { dipX, dipY };
            }
        }
        return lastDip;
    };
    const flush = () => {
        const reason = pending;
        rafId = pending = null;
        if (disposed || !reason) {
            return;
        }
        if (!hasActiveHole && !lastSent) {
            return;
        }
        const cur = resolveDip();
        if (!cur) {
            return;
        }
        const holePresent = hasHoleInDoc();
        if (!holePresent) {
            hasActiveHole = false;
            syncObserverMode(false);
        }
        const isHole = holePresent ? hitAt(cur.dipX, cur.dipY) : false;
        const changed = isHole !== lastSent;
        lastSent = isHole;
        if (changed || (reason !== 'stationary-overlay' && isHole)) {
            ipc.send(exports.WCV_HUB_CURSOR_HOLE_STATE_CHANNEL, { ...cur, isHole, reason });
        }
    };
    const schedule = (reason) => {
        if (disposed || (!hasActiveHole && !lastSent)) {
            return;
        }
        if (!hasClient && !lastDip) {
            return;
        }
        pending = reason !== 'stationary-overlay' ? reason : (pending ?? reason);
        const anim = g.requestAnimationFrame ? g : glob;
        if (rafId === null) {
            rafId = anim.requestAnimationFrame?.(flush) ?? null;
        }
    };
    const updateCursor = (ev, reason) => {
        if (!disposed && isFin(ev?.clientX) && isFin(ev?.clientY)) {
            hasClient = true;
            lastClientX = ev.clientX;
            lastClientY = ev.clientY;
            if (hasActiveHole || lastSent) {
                schedule(reason);
            }
        }
    };
    const onMove = (ev) => updateCursor(ev, 'pointermove');
    const onDrag = (ev) => {
        if (ev?.isTrusted !== false) {
            updateCursor(ev, 'dragover');
        }
    };
    const onStationary = () => schedule('stationary-overlay');
    const onMutations = (records) => {
        if (disposed) {
            return;
        }
        if (obsMode === 'active') {
            if (!hasHoleInDoc()) {
                hasActiveHole = false;
                syncObserverMode(false);
                if (lastSent) {
                    schedule('stationary-overlay');
                }
                return;
            }
            onStationary();
            return;
        }
        let sawCandidate = false;
        for (let i = 0; i < records.length; i++) {
            const m = records[i];
            if (m.type === 'attributes') {
                sawCandidate = true;
                break;
            }
            if (m.addedNodes && m.addedNodes.length > 0) {
                for (let j = 0; j < m.addedNodes.length; j++) {
                    if (nodeHasHole(m.addedNodes[j])) {
                        sawCandidate = true;
                        break;
                    }
                }
                if (sawCandidate) {
                    break;
                }
            }
        }
        if (sawCandidate && hasHoleInDoc()) {
            hasActiveHole = true;
            syncObserverMode(true);
            onStationary();
        }
    };
    const onProbe = (_ev, req) => {
        const r = !Array.isArray(req) && typeof req === 'object' ? req : null;
        const [id, x, y] = [r?.requestId, r?.dipX, r?.dipY];
        if (!disposed && isPosInt(id) && isFin(x) && isFin(y)) {
            const holePresent = hasHoleInDoc();
            hasActiveHole = holePresent;
            syncObserverMode(holePresent);
            const isHole = holePresent ? hitAt(x, y) : false;
            [lastDip, lastSent] = [{ dipX: x, dipY: y }, isHole];
            hasClient = false;
            ipc.send(exports.WCV_HUB_PROBE_POINT_RESPONSE_CHANNEL, { requestId: id, isHole });
        }
    };
    const attachObs = () => {
        const root = !disposed && !obs ? getDoc()?.documentElement : null;
        if (root && typeof Obs === 'function') {
            hasActiveHole = hasHoleInDoc();
            obs = new Obs(onMutations);
            obs.observe(root, hasActiveHole ? OBS_OPTS : IDLE_OBS_OPTS);
            obsMode = hasActiveHole ? 'active' : 'idle';
        }
        return Boolean(obs);
    };
    const onReady = () => {
        domTarget?.removeEventListener?.('DOMContentLoaded', onReady);
        domTarget = null;
        attachObs();
    };
    const passive = { passive: true };
    g.addEventListener?.('pointermove', onMove, CAP_PASSIVE);
    g.addEventListener?.('dragenter', onDrag, CAP_PASSIVE);
    g.addEventListener?.('dragover', onDrag, CAP_PASSIVE);
    g.addEventListener?.('resize', onStationary, passive);
    g.addEventListener?.('scroll', onStationary, CAP_PASSIVE);
    ipc.on?.(exports.WCV_HUB_PROBE_POINT_CHANNEL, onProbe);
    if (!attachObs() && typeof Obs === 'function') {
        const curDoc = getDoc();
        domTarget = typeof curDoc?.addEventListener === 'function' ? curDoc : g;
        domTarget.addEventListener?.('DOMContentLoaded', onReady);
    }
    return () => {
        if (!disposed) {
            disposed = true;
            domTarget?.removeEventListener?.('DOMContentLoaded', onReady);
            obs?.disconnect();
            if (rafId !== null) {
                (g.cancelAnimationFrame ? g : glob).cancelAnimationFrame?.(rafId);
            }
            domTarget = obs = rafId = pending = null;
            obsMode = 'none';
            g.removeEventListener?.('pointermove', onMove, CAP_PASSIVE);
            g.removeEventListener?.('dragenter', onDrag, CAP_PASSIVE);
            g.removeEventListener?.('dragover', onDrag, CAP_PASSIVE);
            g.removeEventListener?.('resize', onStationary, passive);
            g.removeEventListener?.('scroll', onStationary, CAP_PASSIVE);
            const off = ipc.removeListener ?? ipc.off;
            off?.call(ipc, exports.WCV_HUB_PROBE_POINT_CHANNEL, onProbe);
        }
    };
}
`;

  const next = source.slice(0, startIdx) + replacement + source.slice(endIdx);
  return { status: 'applied', content: next };
}

function patchPreloadThemeSync(source) {
  if (source.includes('__agyPerfThemeSync')) {
    return { status: 'skipped', reason: 'already patched', content: source };
  }
  const target = `        if (observedRoot !== rootEl && typeof g.MutationObserver === 'function') {
            observedRoot = rootEl;
            new g.MutationObserver(syncNow).observe(rootEl, {
                attributes: true,
                attributeFilter: ['style', 'class', 'data-theme'],
            });
        }`;
  if (!source.includes(target)) {
    return { status: 'skipped', reason: 'upstream installHubSurfaceThemeAutoSync observer anchor changed', content: source };
  }
  const replacement = `        if (observedRoot !== rootEl && typeof g.MutationObserver === 'function') {
            observedRoot = rootEl;
            let themeSyncRaf = 0; // __agyPerfThemeSync
            const scheduleThemeSync = () => {
                if (typeof g.requestAnimationFrame !== 'function') {
                    syncNow();
                    return;
                }
                if (!themeSyncRaf) {
                    themeSyncRaf = g.requestAnimationFrame(() => {
                        themeSyncRaf = 0;
                        syncNow();
                    });
                }
            };
            new g.MutationObserver(scheduleThemeSync).observe(rootEl, {
                attributes: true,
                attributeFilter: ['style', 'class', 'data-theme'],
            });
        }`;
  return { status: 'applied', content: source.replace(target, replacement) };
}

function patchStorageManager(source) {
  if (source.includes('__agyPerfStorage')) {
    return { status: 'skipped', reason: 'already patched', content: source };
  }
  const startAnchor = 'class StorageManager {';
  const endAnchor = 'exports.StorageManager = StorageManager;';
  const startIdx = source.indexOf(startAnchor);
  const endIdx = startIdx >= 0 ? source.indexOf(endAnchor, startIdx) : -1;
  if (startIdx < 0 || endIdx < 0) {
    return { status: 'skipped', reason: 'upstream StorageManager class anchor changed', content: source };
  }
  const originalClass = source.slice(startIdx, endIdx);
  if (
    !originalClass.includes('readRawItems(') ||
    !originalClass.includes('getItemsSync(') ||
    !originalClass.includes('updateItems(') ||
    !originalClass.includes('applyChanges(') ||
    !originalClass.includes('renameOver(')
  ) {
    return { status: 'skipped', reason: 'upstream StorageManager method contract mismatch', content: source };
  }

  const replacement = `// __agyPerfStorage: in-memory cache + compact JSON + debounced disk flush + quit flush
const __agyActiveStores = new Set();
let __agyQuitHooked = false;
function __agyFlushAllStoresSync() {
    for (const store of __agyActiveStores) {
        try {
            store.flushSync();
        }
        catch {}
    }
}
function __agyEnsureQuitFlushHook() {
    if (__agyQuitHooked) return;
    __agyQuitHooked = true;
    try {
        const electronMod = require('electron');
        electronMod?.app?.once?.('will-quit', __agyFlushAllStoresSync);
        electronMod?.app?.once?.('before-quit', __agyFlushAllStoresSync);
    }
    catch {}
}
class StorageManager {
    /**
     * @param scope The changes each window hears (default: all of them).
     * @param maxBytes Size cap: a larger update fails, but its deletions apply
     *   (so a full store can shrink).
     */
    constructor(storagePath, defaults, scope = (_win, changes) => changes, maxBytes = Infinity) {
        this.storagePath = storagePath;
        this.defaults = defaults;
        this.scope = scope;
        this.maxBytes = maxBytes;
        this.emitter = new events_1.EventEmitter();
        this.writeChain = Promise.resolve();
        this.diskWriteChain = Promise.resolve();
        this.writeSeq = 0;
        /** The last rename stayed refused through its retries. */
        this.renameRefused = false;
        this.cachedItems = null;
        this.cacheLoaded = false;
        this.dirty = false;
        this.pendingSnapshot = null;
        this.flushTimer = null;
        this.onDidChange = (listener) => {
            this.emitter.on('changed', listener);
            return {
                dispose: () => this.emitter.off('changed', listener),
            };
        };
        __agyActiveStores.add(this);
        __agyEnsureQuitFlushHook();
    }
    /**
     * Gets raw items from the storage file. \`corrupt\` is true when the file
     * was read but is not a JSON object (unparseable, \`null\`, an array, ...).
     * Throws when the file exists but can't be read.
     */
    async readRawItems() {
        if (!(0, fs_1.existsSync)(this.storagePath)) {
            return { items: {}, corrupt: false };
        }
        let content;
        try {
            content = await fs.readFile(this.storagePath, 'utf-8');
        }
        catch (e) {
            if (errnoCode(e) === 'ENOENT') {
                return { items: {}, corrupt: false };
            }
            throw e;
        }
        try {
            if (!content || content.trim() === '') {
                return { items: {}, corrupt: false };
            }
            const parsed = JSON.parse(content);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                return { items: parsed, corrupt: false };
            }
            console.error('Storage file is not a JSON object:', this.storagePath);
        }
        catch (e) {
            console.error('Error parsing storage items:', e);
        }
        return { items: {}, corrupt: true };
    }
    async ensureCacheLoaded() {
        if (this.cacheLoaded && this.cachedItems) {
            return;
        }
        const { items, corrupt } = await this.readRawItems();
        if (corrupt) {
            const backup = \`\${this.storagePath}.corrupt-\${Date.now()}.bak\`;
            try {
                await fs.copyFile(this.storagePath, backup);
                console.error('Backed up corrupt storage file to', backup);
            }
            catch (e) {
                console.error(\`Error copying \${this.storagePath} to \${backup}:\`, e);
            }
        }
        this.cachedItems = { ...items };
        this.cacheLoaded = true;
    }
    async getRawItems() {
        try {
            await this.ensureCacheLoaded();
            return { ...this.cachedItems };
        }
        catch (e) {
            console.error('Error reading storage items:', e);
            return {};
        }
    }
    withDefaults(items) {
        const merged = { ...items };
        this.defaults?.forEach((v, k) => (merged[k] ?? (merged[k] = String(v))));
        return merged;
    }
    async getItems() {
        return this.withDefaults(await this.getRawItems());
    }
    getItemsSync() {
        if (this.cacheLoaded && this.cachedItems) {
            return this.withDefaults(this.cachedItems);
        }
        try {
            const s = (0, fs_1.existsSync)(this.storagePath)
                ? (0, fs_1.readFileSync)(this.storagePath, 'utf-8').trim()
                : '';
            const p = s ? JSON.parse(s) : null;
            if (p && typeof p === 'object' && !Array.isArray(p)) {
                this.cachedItems = { ...p };
                this.cacheLoaded = true;
                return this.withDefaults(this.cachedItems);
            }
            if (!s) {
                this.cachedItems = {};
                this.cacheLoaded = true;
            }
            return this.withDefaults({});
        }
        catch (e) {
            console.error('Error reading storage items synchronously:', e);
            return this.withDefaults({});
        }
    }
    async updateItems(changes) {
        const prev = this.writeChain;
        let done;
        this.writeChain = new Promise((r) => (done = r));
        await prev;
        try {
            await this.applyChanges(changes);
        }
        finally {
            done();
        }
    }
    scheduleDiskFlush() {
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
        }
        this.flushTimer = setTimeout(() => {
            this.flushTimer = null;
            void this.enqueueDiskFlush().catch((err) => {
                console.error('Error flushing storage items:', err);
            });
        }, 400);
        this.flushTimer.unref?.();
    }
    enqueueDiskFlush() {
        const prev = this.diskWriteChain;
        let done;
        this.diskWriteChain = new Promise((r) => (done = r));
        return prev.then(async () => {
            try {
                await this.writeCachedToDisk();
            }
            finally {
                done();
            }
        });
    }
    async flush() {
        await this.writeChain;
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }
        await this.enqueueDiskFlush();
    }
    flushSync() {
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }
        const hasPending = this.dirty && this.cacheLoaded && this.cachedItems;
        if (!hasPending && !this.pendingSnapshot) {
            return;
        }
        const data = hasPending ? JSON.stringify(this.cachedItems) : this.pendingSnapshot;
        const dir = path.dirname(this.storagePath);
        if (!(0, fs_1.existsSync)(dir)) {
            (0, fs_1.mkdirSync)(dir, { recursive: true });
        }
        const tmp = \`\${this.storagePath}.\${process.pid}.\${++this.writeSeq}.tmp\`;
        try {
            (0, fs_1.writeFileSync)(tmp, data, 'utf-8');
            try {
                (0, fs_1.renameSync)(tmp, this.storagePath);
            }
            catch {
                (0, fs_1.writeFileSync)(this.storagePath, data, 'utf-8');
                try { (0, fs_1.unlinkSync)(tmp); } catch {}
            }
            this.dirty = false;
            this.pendingSnapshot = null;
        }
        catch (e) {
            try { (0, fs_1.unlinkSync)(tmp); } catch {}
            console.error('Error flushing storage items synchronously:', e);
        }
    }
    async writeCachedToDisk() {
        if (!this.dirty || !this.cacheLoaded || !this.cachedItems) {
            return;
        }
        this.dirty = false;
        const data = JSON.stringify(this.cachedItems);
        this.pendingSnapshot = data;
        const dir = path.dirname(this.storagePath);
        if (!(0, fs_1.existsSync)(dir)) {
            await fs.mkdir(dir, { recursive: true });
        }
        const tmp = \`\${this.storagePath}.\${process.pid}.\${++this.writeSeq}.tmp\`;
        let replaced;
        try {
            await fs.writeFile(tmp, data, 'utf-8');
            replaced = await this.renameOver(tmp);
        }
        catch (e) {
            this.dirty = true;
            this.pendingSnapshot = null;
            await fs.unlink(tmp).catch(() => undefined);
            throw e;
        }
        if (!replaced) {
            try {
                await fs.writeFile(this.storagePath, data, 'utf-8');
            }
            catch (e) {
                this.dirty = true;
                this.pendingSnapshot = null;
                console.error(\`The new \${this.storagePath} stays in \${tmp}\`);
                throw e;
            }
            await fs.unlink(tmp).catch(() => undefined);
        }
        this.pendingSnapshot = null;
    }
    async applyChanges(changes) {
        try {
            await this.ensureCacheLoaded();
            const nextItems = { ...this.cachedItems };
            for (const [key, value] of Object.entries(changes)) {
                if (value === null) {
                    delete nextItems[key];
                }
                else {
                    nextItems[key] = value;
                }
            }
            const data = JSON.stringify(nextItems);
            if (Buffer.byteLength(data) > this.maxBytes &&
                Object.values(changes).some((value) => value !== null)) {
                const deletions = Object.entries(changes).filter(([, v]) => v === null);
                if (deletions.length > 0) {
                    await this.applyChanges(Object.fromEntries(deletions));
                }
                throw new StorageFullError();
            }
            this.cachedItems = nextItems;
            this.dirty = true;
            this.scheduleDiskFlush();
            for (const win of (0, utils_1.getHubWindows)()) {
                const hubContents = (0, utils_1.getHubWebContents)(win);
                if (hubContents && !hubContents.isDestroyed?.()) {
                    try {
                        const scoped = this.scope(win, changes);
                        if (scoped && Object.keys(scoped).length > 0) {
                            hubContents.send('storage:changed', scoped);
                        }
                    }
                    catch (e) {
                        console.error('Error sending storage changes to a window:', e);
                    }
                }
            }
            this.emitter.emit('changed', changes);
        }
        catch (e) {
            if (!(e instanceof StorageFullError)) {
                console.error('Error updating storage items:', e);
            }
            throw e;
        }
    }
    async renameOver(tmp) {
        const delays = this.renameRefused ? [] : RENAME_RETRY_DELAYS_MS;
        for (const delayMs of [0, ...delays]) {
            if (delayMs > 0) {
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
            try {
                await fs.rename(tmp, this.storagePath);
                this.renameRefused = false;
                return true;
            }
            catch (e) {
                const code = errnoCode(e);
                if (code === undefined || !REPLACE_REFUSED_CODES.has(code)) {
                    throw e;
                }
            }
        }
        this.renameRefused = true;
        return false;
    }
}
`;

  return {
    status: 'applied',
    content: source.slice(0, startIdx) + replacement + source.slice(endIdx),
  };
}

function patchWslListCache(source) {
  if (source.includes('__agyPerfWslCache')) {
    return { status: 'skipped', reason: 'already patched', content: source };
  }
  const target = `async function listWslDistros() {
    const output = await execWsl(['--list', '--verbose']);
    return parseWslListOutput(output).filter(isSupportedDevDistro);
}`;
  if (!source.includes(target)) {
    return { status: 'skipped', reason: 'upstream listWslDistros anchor changed', content: source };
  }
  const replacement = `let __agyPerfWslCache = null;
let __agyPerfWslPending = null;
async function listWslDistros() {
    const now = Date.now();
    if (__agyPerfWslCache && now < __agyPerfWslCache.expiresAt) {
        if (__agyPerfWslCache.error) {
            throw __agyPerfWslCache.error;
        }
        return __agyPerfWslCache.value;
    }
    if (__agyPerfWslPending) {
        return __agyPerfWslPending;
    }
    __agyPerfWslPending = (async () => {
        try {
            const output = await execWsl(['--list', '--verbose']);
            const distros = parseWslListOutput(output).filter(isSupportedDevDistro);
            __agyPerfWslCache = { value: distros, expiresAt: Date.now() + 10000 };
            return distros;
        }
        catch (err) {
            __agyPerfWslCache = { error: err, expiresAt: Date.now() + 60000 };
            throw err;
        }
        finally {
            __agyPerfWslPending = null;
        }
    })();
    return __agyPerfWslPending;
}`;
  return { status: 'applied', content: source.replace(target, replacement) };
}

function verifySyntax(source, filename) {
  new vm.Script('(function (exports, require, module, __filename, __dirname) {' + source + '\n})', { filename });
}

/**
 * Applies all host performance patches to a given ASAR entry (`dist/preload.js`, `dist/storage.js`, `dist/wsl.js`).
 * Gracefully skips any patch whose upstream anchor changed instead of throwing.
 */
function applyHostPerfPatches(entryPath, sourceText) {
  const results = [];
  let text = sourceText;

  const tryStep = (id, fn) => {
    const res = fn(text);
    if (res.status === 'applied') {
      try {
        verifySyntax(res.content, entryPath);
        text = res.content;
        results.push({ id, entry: entryPath, status: 'applied' });
      } catch (err) {
        results.push({ id, entry: entryPath, status: 'skipped', reason: 'syntax check failed: ' + err.message });
      }
    } else {
      results.push({ id, entry: entryPath, status: 'skipped', reason: res.reason });
    }
  };

  if (entryPath === 'dist/preload.js') {
    tryStep('preload:hole-reporter', patchPreloadHoleReporter);
    tryStep('preload:theme-sync-raf', patchPreloadThemeSync);
  } else if (entryPath === 'dist/storage.js') {
    tryStep('storage:memory-cache-debounce', patchStorageManager);
  } else if (entryPath === 'dist/wsl.js') {
    tryStep('wsl:list-distros-cache', patchWslListCache);
  }

  return {
    content: text,
    changed: text !== sourceText,
    results,
  };
}

module.exports = {
  HOST_PERF_MARKER,
  HOST_PATCH_TARGETS: new Set(['dist/preload.js', 'dist/storage.js', 'dist/wsl.js']),
  applyHostPerfPatches,
  patchPreloadHoleReporter,
  patchPreloadThemeSync,
  patchStorageManager,
  patchWslListCache,
};
