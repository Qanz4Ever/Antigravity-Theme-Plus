/*
 * Antigravity Theme+ — CLI & ASAR Patch Manager
 * Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Usage: node cli/manage-theme-plus.cjs <install|restore|uninstall|verify|status|doctor|paths|reset-prefs|help> [app-or-asar-path] [--clean] [--json]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const os = require('os');
const { execFileSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const { HOST_PATCH_TARGETS, applyHostPerfPatches } = require('../src/host-perf-patches.cjs');
const MARKER = '// BEGIN ANTIGRAVITY THEME PLUS';
const LEGACY_MARKERS = ['// BEGIN CUSTOM WALLPAPERS', '// BEGIN LOCAL ASCII WALLPAPERS'];
const FUSE_SENTINEL = Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX');

const isFile = (p) => {
  try {
    return fs.existsSync(p) && fs.statSync(p).isFile();
  } catch {
    return false;
  }
};

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function parseCliArgs(argv = process.argv.slice(2)) {
  const flags = new Set();
  const positional = [];
  for (const arg of argv) {
    if (arg.startsWith('--') || arg === '-h') flags.add(arg);
    else positional.push(arg);
  }
  return {
    action: positional[0] || 'help',
    customPath: positional[1] || '',
    flags,
  };
}

function getUserDataDir() {
  if (process.platform === 'win32') {
    const base = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
    return path.join(base, 'Antigravity', 'theme-plus');
  }
  if (process.platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'Antigravity', 'theme-plus');
  }
  const base = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
  return path.join(base, 'Antigravity', 'theme-plus');
}

function resolveExecutable(appDir) {
  if (!appDir) return '';
  if (process.platform === 'win32') {
    return (
      [path.join(appDir, 'Antigravity.exe'), path.join(appDir, 'antigravity.exe')].find(isFile) ||
      path.join(appDir, 'Antigravity.exe')
    );
  }
  if (process.platform === 'darwin') {
    return appDir.endsWith('.app') ? appDir : '';
  }
  return [path.join(appDir, 'antigravity'), path.join(appDir, 'Antigravity')].find(isFile) || '';
}

function isAntigravityRunning() {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync('tasklist', ['/FI', 'IMAGENAME eq Antigravity.exe', '/NH'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      return /Antigravity\.exe/i.test(out);
    }
    const out = execFileSync('pgrep', ['-f', 'Antigravity'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return Boolean(out.trim());
  } catch {
    return false;
  }
}

function resolveArchive(customArg) {
  const cli = parseCliArgs();
  const custom = customArg || cli.customPath || process.env.ANTIGRAVITY_ASAR || process.env.ANTIGRAVITY_APP_PATH;
  if (custom) {
    const p = path.resolve(custom);
    if (isFile(p)) return p;
    const nested = [
      path.join(p, 'Contents', 'Resources', 'app.asar'),
      path.join(p, 'resources', 'app.asar'),
      path.join(p, 'app.asar'),
    ].find(isFile);
    if (nested) return nested;
    try {
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return path.join(p, 'app.asar');
    } catch {}
    return p;
  }

  const candidates =
    process.platform === 'darwin'
      ? [
          '/Applications/Antigravity.app/Contents/Resources/app.asar',
          path.join(os.homedir(), 'Applications', 'Antigravity.app', 'Contents', 'Resources', 'app.asar'),
        ]
      : process.platform === 'win32'
        ? [
            ...(process.env.LOCALAPPDATA
              ? [
                  path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'resources', 'app.asar'),
                  path.join(process.env.LOCALAPPDATA, 'Programs', 'Antigravity', 'resources', 'app.asar'),
                ]
              : []),
            ...(process.env.ProgramFiles
              ? [
                  path.join(process.env.ProgramFiles, 'Antigravity', 'resources', 'app.asar'),
                  path.join(process.env.ProgramFiles, 'antigravity', 'resources', 'app.asar'),
                ]
              : []),
          ]
        : process.platform === 'linux'
          ? [
              '/opt/Antigravity/resources/app.asar',
              '/opt/antigravity/resources/app.asar',
              '/usr/lib/antigravity/resources/app.asar',
              '/usr/lib/Antigravity/resources/app.asar',
              path.join(os.homedir(), '.local', 'share', 'antigravity', 'resources', 'app.asar'),
              path.join(os.homedir(), '.local', 'share', 'Antigravity', 'resources', 'app.asar'),
            ]
          : [];

  return candidates.find(fs.existsSync) || candidates[0] || '';
}

const appDirOf = (arch) => path.dirname(path.dirname(arch || ''));

function parseAsar(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 16 || bytes.readUInt32LE(0) !== 4) {
    throw Error('Unexpected ASAR format');
  }
  const dataStart = 8 + bytes.readUInt32LE(4);
  const headerLen = bytes.readUInt32LE(12);
  if (dataStart < 16 || dataStart > bytes.length || 16 + headerLen > dataStart) {
    throw Error('Unexpected ASAR format');
  }
  const header = JSON.parse(bytes.subarray(16, 16 + headerLen).toString('utf8'));
  return { header, dataStart };
}

function listEntries(header) {
  const map = new Map();
  (function walk(tree, prefix) {
    for (const [name, item] of Object.entries(tree.files || {})) {
      const p = prefix ? prefix + '/' + name : name;
      if (item.files) walk(item, p);
      else map.set(p, item);
    }
  })(header, '');
  return map;
}

function packedText(bytes, filePath) {
  const { header, dataStart } = parseAsar(bytes);
  const item = listEntries(header).get(filePath);
  if (!item || item.unpacked || item.link) return null;
  const off = Number(item.offset);
  const size = Number(item.size);
  if (!Number.isFinite(off) || !Number.isFinite(size) || off < 0 || size < 0 || dataStart + off + size > bytes.length) {
    throw Error('Unexpected ASAR format');
  }
  return bytes.subarray(dataStart + off, dataStart + off + size).toString('utf8');
}

function scanFuseWire(buf, limit = buf.length, state = { seenOff: false, seenUnknown: false }) {
  let pos = 0;
  while ((pos = buf.indexOf(FUSE_SENTINEL, pos)) >= 0 && pos < limit) {
    const w = pos + FUSE_SENTINEL.length;
    pos++;
    if (w + 2 > buf.length || buf[w] !== 1) {
      state.seenUnknown = true;
      continue;
    }
    const len = buf[w + 1];
    if (len <= 4 || w + 2 + len > buf.length) {
      state.seenUnknown = true;
      continue;
    }
    const flag = buf.subarray(w + 2, w + 2 + len).toString('latin1')[4];
    if (flag === '1') return 'on';
    if (flag === '0') state.seenOff = true;
    else state.seenUnknown = true;
  }
  return null;
}

function asarIntegrityFuse(targetDir = appDirOf(resolveArchive())) {
  const exe =
    process.platform === 'darwin'
      ? path.join(targetDir, 'Frameworks', 'Electron Framework.framework', 'Electron Framework')
      : process.platform === 'win32'
        ? path.join(targetDir, 'Antigravity.exe')
        : [path.join(targetDir, 'antigravity'), path.join(targetDir, 'Antigravity')].find(fs.existsSync) ||
          path.join(targetDir, 'antigravity');

  if (!fs.existsSync(exe)) return 'unknown';
  const state = { seenOff: false, seenUnknown: false };
  let fd;
  try {
    fd = fs.openSync(exe, 'r');
    const CHUNK = 4 * 1024 * 1024;
    const TAIL = 512;
    const buf = Buffer.allocUnsafe(CHUNK + TAIL);
    let pos = 0;
    for (;;) {
      const n = fs.readSync(fd, buf, 0, buf.length, pos);
      if (n <= 0) break;
      const eof = n < buf.length;
      const limit = eof ? n : n - TAIL;
      const hit = scanFuseWire(buf.subarray(0, n), limit, state);
      if (hit === 'on') return 'on';
      if (eof) break;
      pos += limit;
    }
    return !state.seenUnknown && state.seenOff ? 'off' : 'unknown';
  } catch (e) {
    if (e?.code === 'ENOENT' || e?.code === 'ENOTDIR') {
      try {
        const bytes = fs.readFileSync(exe);
        const hit = scanFuseWire(bytes, bytes.length, state);
        if (hit === 'on') return 'on';
        return !state.seenUnknown && state.seenOff ? 'off' : 'unknown';
      } catch {
        return 'unknown';
      }
    }
    return 'unknown';
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {}
    }
  }
}

function compiles(source, name) {
  try {
    new vm.Script('(function (exports, require, module, __filename, __dirname) {' + source + '\n})', { filename: name });
    return true;
  } catch {
    return false;
  }
}

function inspectArchive(original, preloadScript, mainScript, targetDir = appDirOf(resolveArchive())) {
  const errors = [];
  const warnings = [];
  let pkg = {};
  try {
    pkg = JSON.parse(packedText(original, 'package.json') || '{}');
  } catch {}

  const preload = packedText(original, 'dist/preload.js');
  const main = packedText(original, 'dist/main.js');
  const hostPerf = [];

  if (pkg.productName !== 'Antigravity') errors.push('package.json does not describe Antigravity');
  if (pkg.main !== 'dist/main.js') errors.push('the app entry point is no longer dist/main.js');
  if (preload === null) errors.push('dist/preload.js is missing or not packed in the archive');
  if (main === null) errors.push('dist/main.js is missing or not packed in the archive');

  for (const leg of LEGACY_MARKERS) {
    if (preload?.includes(leg) || main?.includes(leg)) {
      errors.push(`archive still contains legacy mod (${leg}) without clean backup; restore or reinstall Antigravity first`);
    }
  }
  if (preload?.includes(MARKER) || main?.includes(MARKER)) {
    errors.push('archive already contains Antigravity Theme+ without a clean backup; reinstall Antigravity to get a clean copy');
  }

  let effectivePreload = preload;
  for (const target of HOST_PATCH_TARGETS) {
    const rawTarget = target === 'dist/preload.js' ? preload : packedText(original, target);
    if (rawTarget === null) {
      hostPerf.push({ id: target, entry: target, status: 'skipped', reason: 'entry missing in archive' });
      continue;
    }
    const res = applyHostPerfPatches(target, rawTarget);
    for (const r of res.results) {
      hostPerf.push(r);
      if (r.status === 'skipped' && r.reason && r.reason !== 'already patched') {
        warnings.push(`host perf patch "${r.id}" skipped (${r.reason})`);
      }
    }
    if (target === 'dist/preload.js') effectivePreload = res.content;
  }

  if (effectivePreload !== null && !compiles(effectivePreload + '\n\n' + MARKER + '\n;\n' + preloadScript, 'dist/preload.js')) {
    errors.push('the patched dist/preload.js failed JavaScript syntax verification');
  }
  if (main !== null && !compiles(main + '\n\n' + MARKER + '\n;\n' + mainScript, 'dist/main.js')) {
    errors.push('the patched dist/main.js failed JavaScript syntax verification');
  }

  const fuse = asarIntegrityFuse(targetDir);
  if (fuse === 'on') errors.push('Electron ASAR integrity validation is enabled for this build');
  else if (fuse === 'unknown' && process.platform === 'darwin') {
    errors.push('could not verify macOS Electron ASAR integrity fuse; refusing to modify');
  } else if (fuse === 'unknown') {
    warnings.push('could not read Electron fuses from ' + (process.platform === 'win32' ? 'Antigravity.exe' : 'antigravity binary'));
  }

  if (preload !== null) {
    if (!preload.includes('const electron_1 = require("electron")')) {
      warnings.push('preload has no electron_1; IPC features may fall back');
    }
    if (!preload.includes('electronNativeAPI')) {
      warnings.push('preload has no electronNativeAPI; title bar overlay sync may be skipped');
    }
  }

  return { version: pkg.version || 'unknown', errors, warnings, hostPerf };
}

function repackArchive(original, preloadScript, mainScript) {
  const { header, dataStart } = parseAsar(original);
  const chunks = [];
  let offset = 0;

  function walk(tree, prefix = '') {
    for (const [name, item] of Object.entries(tree.files || {})) {
      const p = prefix ? prefix + '/' + name : name;
      if (item.files) {
        walk(item, p);
        continue;
      }
      if (item.unpacked || item.link) continue;
      const off = Number(item.offset);
      const sz = Number(item.size);
      if (!Number.isFinite(off) || !Number.isFinite(sz) || off < 0 || sz < 0 || dataStart + off + sz > original.length) {
        throw Error('Unexpected ASAR format');
      }
      let content = original.subarray(dataStart + off, dataStart + off + sz);
      let modified = false;
      if (HOST_PATCH_TARGETS.has(p)) {
        const res = applyHostPerfPatches(p, content.toString('utf8'));
        if (res.changed) {
          content = Buffer.from(res.content, 'utf8');
          modified = true;
        }
      }
      if (p === 'dist/preload.js' || p === 'dist/main.js') {
        const injection = p === 'dist/preload.js' ? preloadScript : mainScript;
        content = Buffer.concat([content, Buffer.from('\n\n' + MARKER + '\n;\n'), Buffer.from(injection)]);
        modified = true;
      }
      if (modified) {
        const blockSize = item.integrity?.blockSize || 4194304;
        const blocks = [];
        for (let i = 0; i < content.length; i += blockSize) {
          blocks.push(sha(content.subarray(i, i + blockSize)));
        }
        item.integrity = { algorithm: 'SHA256', hash: sha(content), blockSize, blocks };
      }
      item.offset = String(offset);
      item.size = content.length;
      offset += content.length;
      chunks.push(content);
    }
  }

  walk(header);

  const json = Buffer.from(JSON.stringify(header));
  const padded = Math.ceil((4 + json.length) / 4) * 4;
  const head = Buffer.alloc(4 + padded);
  head.writeUInt32LE(padded, 0);
  head.writeUInt32LE(json.length, 4);
  json.copy(head, 8);
  const size = Buffer.alloc(8);
  size.writeUInt32LE(4, 0);
  size.writeUInt32LE(head.length, 4);
  const output = Buffer.concat([size, head, ...chunks]);

  const decoded = parseAsar(output);
  function verifyTree(tree) {
    for (const item of Object.values(tree.files || {})) {
      if (item.files) {
        verifyTree(item);
        continue;
      }
      if (item.unpacked || item.link) continue;
      const data = output.subarray(decoded.dataStart + Number(item.offset), decoded.dataStart + Number(item.offset) + item.size);
      if (data.length !== item.size) throw Error('Repacked archive verification failed');
      if (item.integrity) {
        if (sha(data) !== item.integrity.hash) throw Error('Repacked archive hash verification failed');
        if (Array.isArray(item.integrity.blocks)) {
          const bs = item.integrity.blockSize || 4194304;
          if (data.length > 0 && Math.ceil(data.length / bs) !== item.integrity.blocks.length) {
            throw Error('Repacked archive block count verification failed');
          }
          for (let i = 0, bi = 0; i < data.length; i += bs, bi++) {
            if (sha(data.subarray(i, i + bs)) !== item.integrity.blocks[bi]) {
              throw Error('Repacked archive block hash verification failed');
            }
          }
        }
      }
    }
  }
  verifyTree(decoded.header);
  return output;
}

function permissionError(p) {
  if (process.platform === 'win32') {
    return Error('Permission denied writing to ' + p + '. Close Antigravity completely or run PowerShell as Administrator.');
  }
  return Error('Permission denied writing to ' + p + '. Try running with sudo.');
}

function replaceArchive(bytes, targetArchive) {
  const temp = targetArchive + '.theme-plus.tmp.' + process.pid;
  try {
    fs.writeFileSync(temp, bytes);
    fs.renameSync(temp, targetArchive);
  } catch (e) {
    try {
      fs.unlinkSync(temp);
    } catch {}
    if (e.code === 'EBUSY') {
      throw Error('app.asar is currently locked. Close Antigravity completely (including tray icon) and try again.');
    }
    if (e.code === 'EACCES' || e.code === 'EPERM') throw permissionError(targetArchive);
    throw e;
  }
}

function readReceipt(receiptPath, backupPath) {
  if (!fs.existsSync(receiptPath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('invalid');
    return parsed;
  } catch {
    throw Error('Corrupt receipt at ' + receiptPath + '; remove it or restore manually from ' + backupPath);
  }
}

function writeAtomic(target, data) {
  const tmp = target + '.tmp.' + process.pid + '.' + Date.now();
  try {
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, target);
  } catch (e) {
    try {
      fs.unlinkSync(tmp);
    } catch {}
    if (e.code === 'EACCES' || e.code === 'EPERM') throw permissionError(target);
    throw e;
  }
}

function signedMacBundle(archive) {
  if (process.platform !== 'darwin') return null;
  const resources = path.dirname(archive);
  const contents = path.dirname(resources);
  const bundle = path.dirname(contents);
  if (
    path.basename(archive) !== 'app.asar' ||
    path.basename(resources) !== 'Resources' ||
    path.basename(contents) !== 'Contents' ||
    !bundle.endsWith('.app')
  ) {
    return null;
  }
  return isFile(path.join(contents, '_CodeSignature', 'CodeResources')) ? bundle : null;
}

function loadPatchScripts(baseDir = PROJECT_ROOT) {
  const srcRenderer = path.join(baseDir, 'src', 'renderer.js');
  const srcMain = path.join(baseDir, 'src', 'main.js');
  const rendererPath = isFile(srcRenderer) ? srcRenderer : path.join(baseDir, 'theme-plus-renderer.js');
  const mainPath = isFile(srcMain) ? srcMain : path.join(baseDir, 'theme-plus-main.js');
  return {
    preloadScript: fs.readFileSync(rendererPath, 'utf8'),
    mainScript: fs.readFileSync(mainPath, 'utf8'),
  };
}

/**
 * Resolves the clean original app.asar bytes, transparently migrating from a valid
 * legacy `custom-wallpapers` backup if the user previously installed v1.
 */
function resolveCleanOriginal(archive, current, digest, backup, receiptPath) {
  const r = readReceipt(receiptPath, backup);
  if (r && digest === r.patched) {
    if (!fs.existsSync(backup)) throw Error('Theme+ is installed, but backup file is missing.');
    const orig = fs.readFileSync(backup);
    if (sha(orig) !== r.original) throw Error('Original backup checksum mismatch.');
    return { original: orig, state: 'installed', receipt: r, migratedFromLegacy: false };
  }

  // Legacy migration check from previous `antigravity-custom-wallpapers` prototype
  const legacyBackup = archive + '.custom-wallpapers.backup';
  const legacyReceiptPath = archive + '.custom-wallpapers.json';
  const legR = readReceipt(legacyReceiptPath, legacyBackup);
  if (legR && digest === legR.patched && isFile(legacyBackup)) {
    const orig = fs.readFileSync(legacyBackup);
    if (sha(orig) === legR.original) {
      return {
        original: orig,
        state: 'installed (legacy custom-wallpapers — ready to upgrade)',
        receipt: legR,
        migratedFromLegacy: true,
        legacyBackup,
        legacyReceiptPath,
      };
    }
  }

  if (r && digest !== r.original) {
    return { original: current, state: 'removed by an app update', receipt: r, migratedFromLegacy: false };
  }
  return { original: current, state: 'not installed', receipt: r, migratedFromLegacy: false };
}

function printUsage() {
  console.log(
    [
      'Antigravity Theme+ CLI',
      '',
      'Usage:',
      '  node cli/manage-theme-plus.cjs <command> [app-or-asar-path] [options]',
      '',
      'Commands:',
      '  install        Install or update Theme+ into Antigravity app.asar',
      '  restore        Restore original Antigravity app.asar (alias: uninstall)',
      '  status         Show current installation status and patch readiness',
      '  verify         Run dry-run ASAR rebuild & SHA-256 verification (no writes)',
      '  doctor         Full environment, fuse, process, backup, and data diagnostics',
      '  paths          Display detected Antigravity & Theme+ paths (--json, --exe, --data)',
      '  reset-prefs    Reset Theme+ preferences.json to defaults (keeps wallpapers)',
      '  help           Show this help message',
      '',
      'Options:',
      '  --clean        With restore: remove .theme-plus.backup & receipt after verified restore',
      '  --json         With paths: output paths as JSON',
      '  --exe          With paths: output only Antigravity executable path',
      '  --data         With paths: output only Theme+ userData folder path',
    ].join('\n')
  );
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return val.toFixed(idx === 0 ? 0 : 1) + ' ' + units[idx];
}

function main() {
  const { action: rawAction, customPath, flags } = parseCliArgs();
  let action = rawAction;
  if (action === 'uninstall') action = 'restore';
  if (action === 'help' || flags.has('--help') || flags.has('-h')) {
    printUsage();
    return;
  }
  if (!['install', 'restore', 'verify', 'status', 'doctor', 'paths', 'reset-prefs'].includes(action)) {
    throw Error('Unknown command: ' + rawAction + '\nRun with "help" to see available commands.');
  }

  const userDataDir = getUserDataDir();
  const mediaFolder = path.join(userDataDir, 'media');
  const prefsFile = path.join(userDataDir, 'preferences.json');

  if (action === 'reset-prefs') {
    if (!fs.existsSync(prefsFile)) {
      console.log('No preferences.json found at ' + prefsFile + ' (already using defaults).');
      return;
    }
    const bak = path.join(userDataDir, 'preferences.backup.' + Date.now() + '.json');
    fs.copyFileSync(prefsFile, bak);
    fs.unlinkSync(prefsFile);
    console.log('Theme+ preferences reset to defaults (wallpapers preserved).');
    console.log('Previous settings backed up at: ' + bak);
    return;
  }

  const resolved = resolveArchive(customPath);
  const resolvedExists = Boolean(resolved && isFile(resolved));

  if (action === 'paths') {
    const appDir = resolvedExists ? appDirOf(resolved) : '';
    const exePath = resolveExecutable(appDir);
    const info = {
      projectRoot: PROJECT_ROOT,
      archive: resolved || '',
      archiveExists: resolvedExists,
      appDir,
      executable: exePath,
      executableExists: Boolean(exePath && fs.existsSync(exePath)),
      backup: resolved ? resolved + '.theme-plus.backup' : '',
      receipt: resolved ? resolved + '.theme-plus.json' : '',
      userDataDir,
      mediaFolder,
      prefsFile,
    };
    if (flags.has('--exe')) {
      console.log(info.executable);
      return;
    }
    if (flags.has('--data')) {
      console.log(info.userDataDir);
      return;
    }
    if (flags.has('--json')) {
      console.log(JSON.stringify(info, null, 2));
      return;
    }
    console.log('Project Root : ' + info.projectRoot);
    console.log('app.asar     : ' + (info.archive || '(not found)') + (info.archiveExists ? '' : ' [MISSING]'));
    console.log('Executable   : ' + (info.executable || '(not found)') + (info.executableExists ? '' : ' [MISSING]'));
    console.log('Backup       : ' + (info.backup || '(n/a)'));
    console.log('Theme+ Data  : ' + info.userDataDir);
    console.log('Wallpapers   : ' + info.mediaFolder);
    return;
  }

  if (!resolvedExists) {
    throw Error('Antigravity app.asar was not found at ' + (resolved || '(auto-detect failed)'));
  }

  const realPath = process.platform === 'darwin' ? fs.realpathSync(resolved) : resolved;
  const macBundle = signedMacBundle(realPath) || signedMacBundle(resolved);
  const archive = macBundle ? path.join(macBundle, 'Contents', 'Resources', 'app.asar') : resolved;
  const appDir = appDirOf(archive);
  const backup = archive + '.theme-plus.backup';
  const receipt = archive + '.theme-plus.json';

  if (action === 'install' && macBundle) {
    throw Error('Installation is unavailable for signed macOS bundles because modifying app.asar breaks its code signature.');
  }

  const current = fs.readFileSync(archive);
  const digest = sha(current);

  if (action === 'restore') {
    const cleanBackup = flags.has('--clean');
    if (macBundle) {
      try {
        execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', macBundle], { stdio: 'pipe' });
        console.log('Antigravity already has a valid macOS signature.');
        return;
      } catch {
        throw Error('Signed macOS bundle restore requires reinstalling Antigravity if signature was broken.');
      }
    }
    const r = readReceipt(receipt, backup);
    const legacyBackup = archive + '.custom-wallpapers.backup';
    const legacyReceiptPath = archive + '.custom-wallpapers.json';
    const legR = readReceipt(legacyReceiptPath, legacyBackup);

    if (r && fs.existsSync(backup)) {
      if (digest === r.original) {
        console.log('Original Antigravity is already restored.');
      } else if (digest !== r.patched) {
        throw Error('app.asar changed since installation (likely an Antigravity update, which already removed the patch).');
      } else {
        const backupBytes = fs.readFileSync(backup);
        if (sha(backupBytes) !== r.original) throw Error('Backup checksum does not match receipt.');
        replaceArchive(backupBytes, archive);
        console.log('Original Antigravity ' + (r.version || '') + ' restored.');
      }
      if (cleanBackup) {
        if (sha(fs.readFileSync(archive)) === r.original) {
          try { fs.unlinkSync(backup); } catch {}
          try { fs.unlinkSync(receipt); } catch {}
          console.log('Removed Theme+ backup and receipt files (--clean).');
        }
      }
      return;
    }

    if (legR && fs.existsSync(legacyBackup) && digest === legR.patched) {
      const legBytes = fs.readFileSync(legacyBackup);
      if (sha(legBytes) !== legR.original) throw Error('Legacy backup checksum mismatch.');
      replaceArchive(legBytes, archive);
      console.log('Original Antigravity ' + (legR.version || '') + ' restored from legacy backup.');
      if (cleanBackup && sha(fs.readFileSync(archive)) === legR.original) {
        try { fs.unlinkSync(legacyBackup); } catch {}
        try { fs.unlinkSync(legacyReceiptPath); } catch {}
        console.log('Removed legacy backup and receipt files (--clean).');
      }
      return;
    }

    throw Error('No Theme+ backup found.');
  }

  const resolvedState = resolveCleanOriginal(archive, current, digest, backup, receipt);
  const { original, state, receipt: r } = resolvedState;
  const { preloadScript, mainScript } = loadPatchScripts(PROJECT_ROOT);
  const report = inspectArchive(original, preloadScript, mainScript, appDir);
  const label = 'Antigravity ' + report.version;
  const hostApplied = (report.hostPerf || []).filter((x) => x.status === 'applied').length;
  const hostTotal = (report.hostPerf || []).length;
  const hostSummary = hostTotal
    ? `${hostApplied}/${hostTotal} applied (${(report.hostPerf || []).map((x) => `${x.id}:${x.status}`).join(', ')})`
    : 'none';
  for (const w of report.warnings) console.warn('Note: ' + w + '.');

  if (action === 'doctor') {
    const running = isAntigravityRunning();
    const fuse = asarIntegrityFuse(appDir);
    const exePath = resolveExecutable(appDir);
    let mediaCount = 0;
    let mediaBytes = 0;
    try {
      if (fs.existsSync(mediaFolder)) {
        for (const f of fs.readdirSync(mediaFolder)) {
          const st = fs.statSync(path.join(mediaFolder, f));
          if (st.isFile()) {
            mediaCount++;
            mediaBytes += st.size;
          }
        }
      }
    } catch {}
    let verifyOk = false;
    let verifyErr = '';
    if (!report.errors.length) {
      try {
        repackArchive(original, preloadScript, mainScript);
        verifyOk = true;
      } catch (e) {
        verifyErr = e.message;
      }
    }
    console.log('=== Antigravity Theme+ Doctor ===');
    console.log('Node.js          : ' + process.version + ' (' + process.platform + '/' + process.arch + ')');
    console.log('Antigravity      : ' + label);
    console.log('app.asar         : ' + archive);
    console.log('Executable       : ' + (exePath || '(not found)'));
    console.log('Process Running  : ' + (running ? 'YES (close Antigravity before install/restore)' : 'No (safe to patch)'));
    console.log('ASAR Fuse Check  : ' + (fuse === 'off' ? 'OFF (patchable)' : fuse.toUpperCase()));
    console.log('Theme+ State     : ' + state + (r ? ' (installed ' + r.installedAt + ')' : ''));
    console.log('Backup File      : ' + (fs.existsSync(backup) ? 'Present (' + formatBytes(fs.statSync(backup).size) + ')' : 'Not created yet'));
    console.log('Theme+ Data Dir  : ' + userDataDir);
    console.log('Preferences      : ' + (fs.existsSync(prefsFile) ? 'Present' : 'Default (not saved yet)'));
    console.log('Media Library    : ' + mediaCount + ' file(s), ' + formatBytes(mediaBytes));
    console.log('Host Perf Fix    : ' + hostSummary);
    console.log('Dry-Run Rebuild  : ' + (verifyOk ? 'PASS (all SHA-256 hashes valid)' : 'FAIL (' + (verifyErr || report.errors.join('; ')) + ')'));
    if (report.errors.length || !verifyOk) process.exitCode = 1;
    return;
  }

  if (action === 'status') {
    console.log(label + ': Theme+ ' + state + (r ? ' (last installed for ' + r.version + ' at ' + r.installedAt + ')' : '') + '.');
    console.log(report.errors.length ? 'Cannot be patched:\n - ' + report.errors.join('\n - ') : 'Ready to patch.');
    return;
  }

  if (report.errors.length) {
    throw Error('Cannot patch ' + label + ':\n - ' + report.errors.join('\n - '));
  }

  const patched = repackArchive(original, preloadScript, mainScript);

  if (action === 'verify') {
    console.log(label + ': dry-run Theme+ archive rebuild verified, all SHA-256 integrity hashes valid. No files changed.');
    console.log('Host Perf Fix    : ' + hostSummary);
    return;
  }

  if (digest === sha(patched)) {
    console.log('Latest Antigravity Theme+ is already installed for ' + label + '; checksum verified.');
    return;
  }

  let createdBackup = false;
  let movedOld = '';
  let swapped = false;
  try {
    if (fs.existsSync(backup) && sha(fs.readFileSync(backup)) !== sha(original)) {
      const old = backup + '.' + (r?.version || 'previous') + '-' + Date.now();
      fs.renameSync(backup, old);
      movedOld = old;
    }
    if (!fs.existsSync(backup)) {
      fs.writeFileSync(backup, original, { flag: 'wx' });
      createdBackup = true;
    }
    const nextReceipt = {
      version: report.version,
      original: sha(original),
      patched: sha(patched),
      installedAt: new Date().toISOString(),
      backup,
    };
    replaceArchive(patched, archive);
    swapped = true;
    writeAtomic(receipt, JSON.stringify(nextReceipt, null, 2));

    if (resolvedState.migratedFromLegacy) {
      try { fs.unlinkSync(resolvedState.legacyBackup); } catch {}
      try { fs.unlinkSync(resolvedState.legacyReceiptPath); } catch {}
      console.log('Upgraded seamlessly from previous custom-wallpapers installation.');
    }

    if (movedOld) console.log('Archived previous backup at ' + movedOld);
    console.log('Host Perf Fix    : ' + hostSummary);
    console.log('Installed Antigravity Theme+ for ' + label + '. Backup saved at ' + backup);
    console.log('Open Antigravity and press Ctrl+Alt+W (or click Theme+ / Usage in the top bar).');
  } catch (e) {
    if (swapped) {
      try {
        replaceArchive(original, archive);
      } catch {}
    }
    if (createdBackup) {
      try {
        fs.unlinkSync(backup);
      } catch {}
    }
    if (movedOld) {
      try {
        fs.renameSync(movedOld, backup);
      } catch {}
    }
    throw e;
  }
}

if (require.main === module) {
  try {
    main();
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}

module.exports = {
  PROJECT_ROOT,
  parseCliArgs,
  getUserDataDir,
  resolveExecutable,
  isAntigravityRunning,
  resolveArchive,
  replaceArchive,
  inspectArchive,
  repackArchive,
  parseAsar,
  packedText,
  asarIntegrityFuse,
  loadPatchScripts,
  resolveCleanOriginal,
  main,
};
