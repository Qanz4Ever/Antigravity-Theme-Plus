#!/usr/bin/env bash
# Antigravity Theme+ — Linux / macOS URL Installer
# Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors
# SPDX-License-Identifier: AGPL-3.0-or-later
#
# Quick Install:
#   curl -fsSL https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.sh | bash
#
# Quick Restore:
#   curl -fsSL https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.sh | AGY_TP_ACTION=restore bash

set -euo pipefail

REPO="${AGY_TP_REPO:-Qanz4Ever/Antigravity-Theme-Plus}"
BRANCH="${AGY_TP_BRANCH:-main}"
ACTION="${1:-${AGY_TP_ACTION:-install}}"
TARGET="${2:-${AGY_TP_TARGET:-}}"
INSTALL_DIR="${AGY_TP_DIR:-$HOME/.local/share/Antigravity-Theme-Plus}"

echo ""
echo "+--------------------------------------------------------------+"
echo "|  Antigravity Theme+  |  Web Installer                        |"
echo "+--------------------------------------------------------------+"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js 18+ is required but not installed." >&2
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "[ERROR] Node.js 18+ required (found $(node -v))." >&2
  exit 1
fi

if ! command -v curl >/dev/null 2>&1; then
  echo "[ERROR] curl is required." >&2
  exit 1
fi

TMP_DIR="$(mktemp -d)"
cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

TARBALL="$TMP_DIR/theme-plus.tar.gz"
URL="https://github.com/$REPO/archive/refs/heads/$BRANCH.tar.gz"
echo "[INFO] Downloading $REPO ($BRANCH)..."
curl -fsSL "$URL" -o "$TARBALL"

mkdir -p "$TMP_DIR/extract"
tar -xzf "$TARBALL" -C "$TMP_DIR/extract"

SRC_ROOT="$(find "$TMP_DIR/extract" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
if [ -z "$SRC_ROOT" ] || [ ! -f "$SRC_ROOT/cli/manage-theme-plus.cjs" ]; then
  echo "[ERROR] Invalid archive contents." >&2
  exit 1
fi

mkdir -p "$INSTALL_DIR"
cp -R "$SRC_ROOT"/. "$INSTALL_DIR"/
echo "[OK] Installed scripts to $INSTALL_DIR"

CLI="$INSTALL_DIR/cli/manage-theme-plus.cjs"
if [ "$ACTION" = "install" ]; then
  if [ -n "$TARGET" ]; then
    node "$CLI" verify "$TARGET"
    node "$CLI" install "$TARGET"
  else
    node "$CLI" verify
    node "$CLI" install
  fi
else
  if [ -n "$TARGET" ]; then
    node "$CLI" "$ACTION" "$TARGET"
  else
    node "$CLI" "$ACTION"
  fi
fi

echo ""
echo "[DONE] Antigravity Theme+ ($ACTION) completed."
echo "Hotkeys: Ctrl+Alt+W / Cmd+Alt+W (Theme+) | Ctrl+Alt+U / Cmd+Alt+U (Usage)"
