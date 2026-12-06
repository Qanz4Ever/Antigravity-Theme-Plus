'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const {
  resolveArchive,
  resolveCleanOriginal,
  inspectArchive,
  repackArchive,
  packedText,
  loadPatchScripts,
} = require('../cli/manage-theme-plus.cjs');
const {
  applyHostPerfPatches,
  patchPreloadHoleReporter,
  patchPreloadThemeSync,
  patchStorageManager,
  patchWslListCache,
} = require('../src/host-perf-patches.cjs');

function loadCjsModule(source, filename, customRequire) {
  const mod = { exports: {} };
  const fn = vm.runInThisContext(
    '(function (exports, require, module, __filename, __dirname) {' + source + '\n})',
    { filename }
  );
  fn(mod.exports, customRequire, mod, filename, path.dirname(filename));
  return mod.exports;
}

async function run() {
  // 0. Graceful skip behavior when upstream anchor changes
  for (const fn of [patchPreloadHoleReporter, patchPreloadThemeSync, patchStorageManager, patchWslListCache]) {
    const res = fn('/* unrelated upstream code */');
    assert.strictEqual(res.status, 'skipped', 'Expected skipped status for non-matching source');
  }

  // 1. Live ASAR repack & host perf application
  const archive = resolveArchive();
  assert(archive && fs.existsSync(archive), 'Antigravity app.asar missing');
  const current = fs.readFileSync(archive);
  const digest = crypto.createHash('sha256').update(current).digest('hex');
  const resolved = resolveCleanOriginal(
    archive,
    current,
    digest,
    archive + '.theme-plus.backup',
    archive + '.theme-plus.json'
  );
  const { preloadScript, mainScript } = loadPatchScripts(path.resolve(__dirname, '..'));
  const report = inspectArchive(resolved.original, preloadScript, mainScript, path.dirname(path.dirname(archive)));
  assert.strictEqual(report.errors.length, 0, 'Unexpected inspect errors: ' + report.errors.join('; '));
  assert.strictEqual(report.hostPerf.length, 4, 'Expected 4 host perf patch statuses');
  for (const r of report.hostPerf) {
    assert.strictEqual(r.status, 'applied', `Expected ${r.id} to be applied, got ${r.status}: ${r.reason || ''}`);
  }

  const patched = repackArchive(resolved.original, preloadScript, mainScript);
  const patchedPreloadRaw = packedText(patched, 'dist/preload.js');
  // Strip Theme+ appendage so preload runtime can be exercised independently
  const markerIdx = patchedPreloadRaw.indexOf('// BEGIN ANTIGRAVITY THEME PLUS');
  const patchedPreload = markerIdx >= 0 ? patchedPreloadRaw.slice(0, markerIdx) : patchedPreloadRaw;
  const patchedStorage = packedText(patched, 'dist/storage.js');
  const patchedWsl = packedText(patched, 'dist/wsl.js');

  assert(patchedPreload.includes('__agyPerfHoleReporter'), 'Hole reporter patch missing in ASAR');
  assert(patchedPreload.includes('__agyPerfThemeSync'), 'Theme sync patch missing in ASAR');
  assert(patchedStorage.includes('__agyPerfStorage'), 'Storage patch missing in ASAR');
  assert(patchedWsl.includes('__agyPerfWslCache'), 'WSL cache patch missing in ASAR');

  // Re-applying patches must be idempotent (all skipped as 'already patched')
  const idemp = applyHostPerfPatches('dist/preload.js', patchedPreload);
  assert.strictEqual(idemp.changed, false, 'Re-patching preload should be a no-op');
  assert(idemp.results.every((r) => r.status === 'skipped' && r.reason === 'already patched'));

  // 2. Behavioral test: StorageManager cache, compact JSON, debounce, maxBytes & flushSync
  {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-perf-storage-'));
    try {
      const storeFile = path.join(tmpDir, 'app_storage.json');
      const initial = { existing: 'ok', comments: 'x'.repeat(2048) };
      fs.writeFileSync(storeFile, JSON.stringify(initial, null, 2), 'utf8');

      const sentEvents = [];
      const fakeWin = { isDestroyed: () => false };
      const fakeWebContents = {
        isDestroyed: () => false,
        send: (ch, payload) => sentEvents.push({ ch, payload }),
      };

      const storageMod = loadCjsModule(patchedStorage, 'dist/storage.js', (id) => {
        if (id === './utils') {
          return {
            getHubWindows: () => [fakeWin],
            getHubWebContents: () => fakeWebContents,
          };
        }
        if (id === 'electron') return {};
        return require(id);
      });

      const mgr = new storageMod.StorageManager(storeFile, new Map([['defKey', '1']]), (_w, c) => c, 8192);
      const changedEvents = [];
      mgr.onDidChange((c) => changedEvents.push(c));

      // Burst 25 updates (e.g. rapid typing saving drafts)
      for (let i = 0; i < 25; i++) {
        await mgr.updateItems({ draft: 'hello ' + i });
      }
      assert.strictEqual(changedEvents.length, 25, 'All change listeners should fire immediately');
      assert.strictEqual(sentEvents.length, 25, 'All IPC broadcasts should fire immediately');
      assert.strictEqual(mgr.getItemsSync().draft, 'hello 24', 'In-memory sync read reflects latest value');
      assert.strictEqual(mgr.getItemsSync().defKey, '1', 'Defaults still applied');
      assert.strictEqual((await mgr.getRawItems()).draft, 'hello 24', 'Async read reflects latest value');

      // Disk should NOT have been rewritten 25 times before debounce elapses
      const diskBeforeFlush = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
      assert.strictEqual(diskBeforeFlush.draft, undefined, 'Disk write should be debounced during burst');

      // maxBytes enforcement + deletion preservation
      await assert.rejects(
        () => mgr.updateItems({ draft: null, huge: 'z'.repeat(9000) }),
        (err) => err instanceof storageMod.StorageFullError
      );
      assert.strictEqual(mgr.getItemsSync().draft, undefined, 'Deletions still apply when update exceeds maxBytes');
      assert.strictEqual(mgr.getItemsSync().huge, undefined, 'Oversized key must not be persisted');

      // Explicit flush persists compact JSON
      await mgr.updateItems({ draft: 'final-draft' });
      await mgr.flush();
      const rawWritten = fs.readFileSync(storeFile, 'utf8');
      assert(!rawWritten.includes('\n  '), 'Persisted JSON should be compact (no pretty-print indentation)');
      const parsed = JSON.parse(rawWritten);
      assert.strictEqual(parsed.draft, 'final-draft');
      assert.strictEqual(parsed.existing, 'ok');

      // flushSync persists synchronously on quit
      await mgr.updateItems({ quitKey: 'saved-on-exit' });
      mgr.flushSync();
      assert.strictEqual(JSON.parse(fs.readFileSync(storeFile, 'utf8')).quitKey, 'saved-on-exit');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  // 3. Behavioral test: Two-mode WCV Hole Reporter & RAF Theme Sync
  {
    let lastObsOpts = null;
    let obsCallback = null;
    const listeners = new Map();
    const ipcSent = [];
    const ipcHandlers = new Map();
    const rafQueue = [];
    let queryCount = 0;
    let zoomCount = 0;
    let holePresent = false;
    let holeElementHit = null;

    class FakeMutationObserver {
      constructor(cb) {
        obsCallback = cb;
      }
      observe(_target, opts) {
        lastObsOpts = opts;
      }
      disconnect() {}
    }

    const fakeDoc = {
      documentElement: {},
      querySelector: (sel) => {
        if (sel.includes('data-browser-hole')) queryCount++;
        return holePresent ? { nodeType: 1 } : null;
      },
      elementFromPoint: () => holeElementHit,
      addEventListener: () => {},
      removeEventListener: () => {},
    };

    let gcsCalls = 0;
    const fakeWin = {
      document: fakeDoc,
      MutationObserver: FakeMutationObserver,
      requestAnimationFrame: (cb) => {
        rafQueue.push(cb);
        return rafQueue.length;
      },
      cancelAnimationFrame: () => {},
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, new Set());
        listeners.get(ev).add(fn);
      },
      removeEventListener: (ev, fn) => listeners.get(ev)?.delete(fn),
      getComputedStyle: () => {
        gcsCalls++;
        return { getPropertyValue: () => '' };
      },
      localStorage: { getItem: () => null, setItem: () => {} },
    };
    fakeWin.window = fakeWin;
    fakeWin.self = fakeWin;
    fakeWin.top = fakeWin;

    const fakeElectron = {
      contextBridge: {
        exposeInMainWorld: () => {},
      },
      ipcRenderer: {
        on: (ch, fn) => ipcHandlers.set(ch, fn),
        removeListener: (ch) => ipcHandlers.delete(ch),
        send: (ch, payload) => ipcSent.push({ ch, payload }),
        sendSync: () => ({}),
        invoke: async () => undefined,
      },
      webFrame: {
        getZoomFactor: () => {
          zoomCount++;
          return 1;
        },
        executeJavaScript: async () => undefined,
      },
    };

    const origWin = globalThis.window;
    const origDoc = globalThis.document;
    const origMO = globalThis.MutationObserver;
    const origGCS = globalThis.getComputedStyle;
    const origRAF = globalThis.requestAnimationFrame;
    const obsCallbacks = [];
    class CapturingMutationObserver extends FakeMutationObserver {
      constructor(cb) {
        super(cb);
        obsCallbacks.push(cb);
      }
    }
    fakeWin.MutationObserver = CapturingMutationObserver;
    const preloadMod = (() => {
      try {
        globalThis.window = fakeWin;
        globalThis.document = fakeDoc;
        globalThis.MutationObserver = CapturingMutationObserver;
        globalThis.getComputedStyle = fakeWin.getComputedStyle;
        globalThis.requestAnimationFrame = fakeWin.requestAnimationFrame;
        const mod = loadCjsModule(patchedPreload, 'dist/preload.js', (id) => {
          if (id === 'electron') return fakeElectron;
          return require(id);
        });
        // Theme sync observer (index 0) must coalesce multiple attribute mutations into 1 RAF
        const themeObsCb = obsCallbacks[0];
        assert(typeof themeObsCb === 'function', 'Expected theme sync observer');
        const gcsBefore = gcsCalls;
        for (let i = 0; i < 10; i++) themeObsCb([]);
        assert.strictEqual(gcsCalls, gcsBefore, 'Theme sync should coalesce mutations via RAF');
        while (rafQueue.length) rafQueue.shift()();
        assert.strictEqual(gcsCalls, gcsBefore + 1, 'Theme sync should run getComputedStyle once per frame');
        return mod;
      } finally {
        globalThis.window = origWin;
        globalThis.document = origDoc;
        globalThis.MutationObserver = origMO;
        globalThis.getComputedStyle = origGCS;
        globalThis.requestAnimationFrame = origRAF;
      }
    })();

    const dispose = preloadMod.installWcvThreeLayerHoleReporter({
      isMainFrame: true,
      argv: [preloadMod.WCV_THREE_LAYER_STACK_ARG],
      win: fakeWin,
      doc: fakeDoc,
      ipc: fakeElectron.ipcRenderer,
      getZoomFactor: () => {
        zoomCount++;
        return 1;
      },
    });

    // Idle mode: attributeFilter must restrict observer strictly to data-browser-hole
    assert.deepStrictEqual(lastObsOpts.attributeFilter, ['data-browser-hole']);
    const qBeforeIdle = queryCount;
    const zBeforeIdle = zoomCount;
    const rafBeforeIdle = rafQueue.length;

    // Rapid mouse moves, scroll, and typing text nodes while no browser hole exists
    for (let i = 0; i < 50; i++) {
      for (const fn of listeners.get('pointermove') || []) fn({ clientX: 100 + i, clientY: 200 });
      for (const fn of listeners.get('scroll') || []) fn({});
      obsCallback([{ type: 'childList', addedNodes: [{ nodeType: 3 }] }]);
    }
    assert.strictEqual(queryCount, qBeforeIdle, 'Zero DOM querySelector scans when no browser hole is present');
    assert.strictEqual(zoomCount, zBeforeIdle, 'Zero getZoomFactor calls when no browser hole is present');
    assert.strictEqual(rafQueue.length, rafBeforeIdle, 'Zero RAF scheduled when no browser hole is present');
    assert.strictEqual(ipcSent.length, 0, 'Zero IPC messages sent in idle mode');

    // Now a [data-browser-hole="true"] element mounts
    holePresent = true;
    holeElementHit = {
      hasAttribute: (k) => k === 'data-browser-hole',
      getAttribute: (k) => (k === 'data-browser-hole' ? 'true' : null),
    };
    obsCallback([
      {
        type: 'childList',
        addedNodes: [
          {
            nodeType: 1,
            matches: (s) => s.includes('data-browser-hole'),
          },
        ],
      },
    ]);
    assert.strictEqual(lastObsOpts.attributeFilter, undefined, 'Active mode must restore full OBS_OPTS for overlays');
    assert(rafQueue.length > rafBeforeIdle, 'Active hole schedules RAF flush');
    while (rafQueue.length) rafQueue.shift()();
    assert.strictEqual(ipcSent.length, 1);
    assert.strictEqual(ipcSent[0].payload.isHole, true);

    // When hole is removed, reporter sends isHole=false and returns to idle observer
    holePresent = false;
    obsCallback([{ type: 'childList', addedNodes: [] }]);
    while (rafQueue.length) rafQueue.shift()();
    assert.strictEqual(ipcSent[ipcSent.length - 1].payload.isHole, false);
    assert.deepStrictEqual(lastObsOpts.attributeFilter, ['data-browser-hole'], 'Must return to idle filter after hole removal');

    dispose();
  }

  // 4. Behavioral test: listWslDistros() deduplication & negative cache
  {
    let execCalls = 0;
    let shouldFail = true;
    const wslMod = loadCjsModule(patchedWsl, 'dist/wsl.js', (id) => {
      if (id === './loginShellPolicy') return { LOGIN_SHELL_DROPPED_VARS: [], LOGIN_SHELL_INJECTED_ENV: {} };
      if (id === 'electron' || id === 'js-yaml' || id.startsWith('./')) return {};
      if (id === 'child_process') {
        return {
          execFile: (_exe, _args, _opts, cb) => {
            execCalls++;
            setImmediate(() => {
              if (shouldFail) cb(Object.assign(new Error('wsl missing'), { stderr: Buffer.from('') }));
              else cb(null, { stdout: Buffer.from('* Ubuntu  Running  2\n', 'utf16le') });
            });
          },
        };
      }
      return require(id);
    });

    const p1 = wslMod.listWslDistros().catch((e) => e);
    const p2 = wslMod.listWslDistros().catch((e) => e);
    const p3 = wslMod.listWslDistros().catch((e) => e);
    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
    assert(r1 instanceof Error && r2 instanceof Error && r3 instanceof Error);
    assert.strictEqual(execCalls, 1, 'Parallel listWslDistros calls must dedup to 1 execFile');

    // Subsequent call within negative-cache TTL must not re-spawn wsl.exe
    const r4 = await wslMod.listWslDistros().catch((e) => e);
    assert(r4 instanceof Error);
    assert.strictEqual(execCalls, 1, 'Negative cache must prevent repeated wsl.exe spawns');
  }

  console.log('PASS: All host (Google Electron) performance patch tests passed.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
