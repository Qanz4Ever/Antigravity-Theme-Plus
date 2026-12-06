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
assert(patchedPreload.includes('frostSnowEnabled'), 'Theme+ Frost & Snow Dust setting missing');
assert(patchedPreload.includes('frostSnowMode'), 'Theme+ Frost & Snow Dust mode selector missing');
assert(patchedPreload.includes('drawOrigFrost'), 'Theme+ Original Antigravity frost engine missing');
assert(patchedPreload.includes('u-split'), 'Theme+ 2-part Usage split chip missing');
assert(patchedPreload.includes('u-win-ico'), 'Theme+ Usage Lucide window icons missing');
assert(patchedPreload.includes('agy-tp-frost-host'), 'Theme+ dedicated Frost layer missing');
assert(patchedPreload.includes('data-tp-win-controls'), 'Theme+ window controls alignment tagging missing');
assert(patchedPreload.includes('custom-window-controls'), 'Theme+ portal custom-window-controls selector missing');
assert(patchedPreload.includes('data-tp-chat-follow'), 'Theme+ multi-pane split panel boundary tagging missing');
assert(patchedPreload.includes('data-tp-tiling-card'), 'Theme+ tiling split card glass surface tagging missing');
assert(patchedPreload.includes('createStatsButton'), 'Theme+ multi-pane stats button pool missing');
assert(patchedPreload.includes('extractHeaderTitle'), 'Theme+ per-pane header title extraction missing');
assert(patchedPreload.includes('forceRefresh: true'), 'Theme+ usage quota forceRefresh RPC option missing');
assert(patchedPreload.includes('frostSlots'), 'Theme+ multi-composer Frost & Snow slots missing');
assert(patchedPreload.includes('stopVideoLoops'), 'Theme+ video performance loop cleanup missing');
assert(patchedPreload.includes('hasLiveVideo'), 'Theme+ live video backdrop-filter bypass missing');
assert(patchedPreload.includes('mediaScrimEl'), 'Theme+ zero-filter video scrim overlay missing');
assert(patchedPreload.includes('probeVideoHardwareCaps'), 'Theme+ video hardware capability probe missing');
assert(patchedPreload.includes('maybeAutoConvertVideo'), 'Theme+ adaptive video converter missing');
assert(patchedPreload.includes('theme-plus:save-media-cache'), 'Theme+ media cache save IPC call missing');
assert(patchedPreload.includes('breadcrumb-segment'), 'Theme+ breadcrumb title extraction missing');
assert(patchedPreload.includes('data-chat-mention-menu'), 'Theme+ composer slash/mention popover styling missing');
assert(patchedPreload.includes('agy-row-shortcut-badge'), 'Theme+ Ctrl shortcut badge pill styling missing');
assert(patchedPreload.includes('theme-plus:window-focus'), 'Theme+ BaseWindow focus listener missing');
assert(patchedPreload.includes('lastCssText'), 'Theme+ CSS memoization missing');
assert(patchedPreload.includes('theme-plus:resolve-chat-id'), 'Theme+ lightweight resolve-chat-id IPC call missing');
assert(patchedPreload.includes('stats-trigger'), 'Theme+ Chat Statistics button missing');
assert(patchedMain.includes('theme-plus:sync-window-chrome'), 'Theme+ window chrome IPC missing');
assert(patchedMain.includes('theme-plus:get-window-focused'), 'Theme+ BaseWindow focus state IPC missing');
assert(patchedMain.includes('theme-plus:resolve-chat-id'), 'Theme+ lightweight resolve-chat-id IPC handler missing');
assert(patchedMain.includes('theme-plus:get-chat-stats'), 'Theme+ get-chat-stats IPC missing');
assert(patchedMain.includes('statsCache'), 'Theme+ SQLite mtime/size stats cache missing');
assert(patchedMain.includes('theme-plus:record-chat-quota'), 'Theme+ record-chat-quota IPC missing');
assert(patchedMain.includes('frostSnowEnabled'), 'Theme+ main frostSnowEnabled validation missing');
assert(patchedMain.includes('frostSnowMode'), 'Theme+ main frostSnowMode validation missing');
assert(patchedMain.includes('theme-plus:get-state'), 'Theme+ get-state IPC missing');
assert(patchedMain.includes('detectVideoMeta'), 'Theme+ MP4 codec/FPS detector missing');
assert(patchedMain.includes('theme-plus:transcode-video-ffmpeg'), 'Theme+ ffmpeg video transcode IPC missing');
assert(patchedMain.includes('theme-plus:save-media-cache'), 'Theme+ media cache IPC missing');

console.log(
  'PASS: dry-run ASAR inspect & SHA-256 repack verified for Antigravity ' +
    report.version +
    ' (state: ' +
    resolved.state +
    ').'
);
