'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {
  PROJECT_ROOT,
  parseCliArgs,
  getUserDataDir,
  resolveExecutable,
  resolveArchive,
  inspectArchive,
  repackArchive,
  parseAsar,
  packedText,
  loadPatchScripts,
  resolveCleanOriginal,
  asarIntegrityFuse,
} = require('../cli/manage-theme-plus.cjs');

const root = path.resolve(__dirname, '..');
assert.strictEqual(PROJECT_ROOT, root, 'PROJECT_ROOT mismatch');
const parsed = parseCliArgs(['restore', 'C:\\custom\\app.asar', '--clean']);
assert.strictEqual(parsed.action, 'restore');
assert.strictEqual(parsed.customPath, 'C:\\custom\\app.asar');
assert.strictEqual(parsed.flags.has('--clean'), true);
assert(getUserDataDir().endsWith('theme-plus'), 'Unexpected userData dir');

const { preloadScript, mainScript } = loadPatchScripts(root);

// 1. Standalone JS syntax check & BOM guard on runners/installers
new vm.Script(mainScript, { filename: 'src/main.js' });
new vm.Script(preloadScript, { filename: 'src/renderer.js' });
for (const rel of ['scripts/install.ps1', 'scripts/install.sh', 'install.bat', 'restore.bat', 'ThemePlus-Manager.bat']) {
  const b = fs.readFileSync(path.join(root, rel));
  assert(!(b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf), 'Unexpected UTF-8 BOM in ' + rel);
}
console.log('PASS: Theme+ standalone scripts parse cleanly.');

// 2. Verify live Antigravity archive compatibility (including legacy migration support)
const archive = resolveArchive();
assert(archive && fs.existsSync(archive), 'Expected Antigravity app.asar at ' + archive);
const current = fs.readFileSync(archive);
const crypto = require('crypto');
const digest = crypto.createHash('sha256').update(current).digest('hex');
const backup = archive + '.theme-plus.backup';
const receipt = archive + '.theme-plus.json';

const resolved = resolveCleanOriginal(archive, current, digest, backup, receipt);
const fuse = asarIntegrityFuse(path.dirname(path.dirname(archive)));
assert.strictEqual(fuse, 'off', 'Expected ASAR integrity fuse to be off, got: ' + fuse);

const report = inspectArchive(resolved.original, preloadScript, mainScript, path.dirname(path.dirname(archive)));
assert.strictEqual(report.errors.length, 0, 'Unexpected inspect errors: ' + report.errors.join('; '));

const patched = repackArchive(resolved.original, preloadScript, mainScript);
const { header } = parseAsar(patched);
assert(header && header.files && header.files.dist, 'Repacked header invalid');

const patchedPreload = packedText(patched, 'dist/preload.js');
const patchedMain = packedText(patched, 'dist/main.js');
assert(patchedPreload.includes('__agyThemePlusInstalled'), 'Theme+ preload injection missing');
assert(patchedMain.includes('theme-plus:sync-window-chrome'), 'Theme+ window chrome IPC missing');
assert(patchedMain.includes('theme-plus:get-state'), 'Theme+ get-state IPC missing');

console.log(
  'PASS: dry-run ASAR inspect & SHA-256 repack verified for Antigravity ' +
    report.version +
    ' (state: ' +
    resolved.state +
    ').'
);
