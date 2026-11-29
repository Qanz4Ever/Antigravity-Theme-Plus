# Antigravity Theme+ — PowerShell URL Installer / Updater / Restorer
# Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors
# SPDX-License-Identifier: AGPL-3.0-or-later
#
# Quick Install (Windows PowerShell):
#   irm https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.ps1 | iex
#
# Quick Restore:
#   $env:AGY_TP_ACTION = 'restore'; irm https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.ps1 | iex

param(
  [ValidateSet('install', 'restore', 'verify', 'status', 'doctor')]
  [string]$Action = $(if ($env:AGY_TP_ACTION) { $env:AGY_TP_ACTION } else { 'install' }),
  [string]$InstallDir = $(if ($env:AGY_TP_DIR) { $env:AGY_TP_DIR } else { Join-Path $env:LOCALAPPDATA 'Antigravity-Theme-Plus' }),
  [string]$Target = $(if ($env:AGY_TP_TARGET) { $env:AGY_TP_TARGET } else { '' }),
  [string]$Repo = 'Qanz4Ever/Antigravity-Theme-Plus',
  [string]$Branch = 'main'
)

$ErrorActionPreference = 'Stop'

function Write-Banner {
  Write-Host ''
  Write-Host '+--------------------------------------------------------------+' -ForegroundColor Cyan
  Write-Host '|  Antigravity Theme+  |  Web Installer & Manager              |' -ForegroundColor Cyan
  Write-Host '+--------------------------------------------------------------+' -ForegroundColor Cyan
  Write-Host ''
}

function Assert-Node18 {
  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    throw 'Node.js 18+ was not found in PATH. Install it from https://nodejs.org/ and run this command again.'
  }
  $verRaw = (& node -v).Trim().TrimStart('v')
  $major = [int]($verRaw.Split('.')[0])
  if ($major -lt 18) {
    throw "Node.js v$verRaw detected, but Node.js 18+ is required."
  }
  Write-Host "[OK] Node.js v$verRaw detected" -ForegroundColor Green
}

function Ensure-AntigravityClosed {
  while ($true) {
    $procs = Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue
    if (-not $procs) { break }
    Write-Host ''
    Write-Host '[WARNING] Antigravity.exe is currently running (app.asar is locked).' -ForegroundColor Yellow
    Write-Host '  [1] Close Antigravity automatically and continue'
    Write-Host '  [2] I closed it manually - check again'
    Write-Host '  [3] Cancel'
    $pick = Read-Host 'Select [1/2/3]'
    if ($pick -eq '3') {
      throw 'Cancelled by user.'
    }
    if ($pick -eq '1') {
      Write-Host '[INFO] Closing Antigravity.exe...' -ForegroundColor Cyan
      $procs | Stop-Process -Force -ErrorAction SilentlyContinue
      Start-Sleep -Seconds 2
    }
  }
}

function Sync-PackageFromGitHub([string]$DestDir) {
  $tmpRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("agy-tp-" + [System.Guid]::NewGuid().ToString('N').Substring(0, 8))
  New-Item -ItemType Directory -Force -Path $tmpRoot | Out-Null
  $zipPath = Join-Path $tmpRoot 'theme-plus.zip'
  $extractDir = Join-Path $tmpRoot 'extract'

  try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $downloadUrl = "https://github.com/$Repo/archive/refs/heads/$Branch.zip"
    $headers = @{ 'User-Agent' = 'Antigravity-Theme-Plus-Installer' }

    try {
      $rel = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/releases/latest" -Headers $headers -TimeoutSec 8
      $asset = $rel.assets | Where-Object { $_.name -match '\.zip$' } | Select-Object -First 1
      if ($asset -and $asset.browser_download_url) {
        $downloadUrl = $asset.browser_download_url
        Write-Host "[INFO] Downloading release $($rel.tag_name)..." -ForegroundColor Cyan
      } elseif ($rel.zipball_url) {
        $downloadUrl = $rel.zipball_url
        Write-Host "[INFO] Downloading release $($rel.tag_name)..." -ForegroundColor Cyan
      } else {
        Write-Host "[INFO] Downloading latest $Branch archive..." -ForegroundColor Cyan
      }
    } catch {
      Write-Host "[INFO] Downloading $Branch archive..." -ForegroundColor Cyan
    }

    Invoke-WebRequest -Uri $downloadUrl -Headers $headers -OutFile $zipPath -UseBasicParsing
    Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force

    $srcRoot = $extractDir
    $entries = Get-ChildItem -Path $extractDir -Force
    if ($entries.Count -eq 1 -and $entries[0].PSIsContainer -and -not (Test-Path (Join-Path $extractDir 'cli\manage-theme-plus.cjs'))) {
      $srcRoot = $entries[0].FullName
    }
    if (-not (Test-Path (Join-Path $srcRoot 'cli\manage-theme-plus.cjs'))) {
      throw 'Downloaded archive does not contain cli\manage-theme-plus.cjs.'
    }

    New-Item -ItemType Directory -Force -Path $DestDir | Out-Null
    Get-ChildItem -Path $srcRoot -Force | ForEach-Object {
      Copy-Item -Path $_.FullName -Destination $DestDir -Recurse -Force
    }
    Write-Host "[OK] Files synced to: $DestDir" -ForegroundColor Green
  } finally {
    Remove-Item -Path $tmpRoot -Recurse -Force -ErrorAction SilentlyContinue
  }
}

Write-Banner
Assert-Node18
Sync-PackageFromGitHub -DestDir $InstallDir

$cli = Join-Path $InstallDir 'cli\manage-theme-plus.cjs'
$cliArgs = @($cli, $Action)
if ($Target) { $cliArgs += $Target }

if ($Action -in @('install', 'restore')) {
  Ensure-AntigravityClosed
  if ($Action -eq 'install') {
    Write-Host ''
    Write-Host '[1/2] Verifying archive integrity...' -ForegroundColor Cyan
    if ($Target) { & node $cli verify $Target } else { & node $cli verify }
    if ($LASTEXITCODE -ne 0) { throw "Verification failed (exit $LASTEXITCODE)." }
    Write-Host ''
    Write-Host '[2/2] Installing Antigravity Theme+...' -ForegroundColor Cyan
  } else {
    Write-Host ''
    Write-Host '[INFO] Restoring original Antigravity...' -ForegroundColor Cyan
  }
}

& node @cliArgs
if ($LASTEXITCODE -ne 0) { throw "CLI command '$Action' failed (exit $LASTEXITCODE)." }

Write-Host ''
Write-Host "[DONE] Action '$Action' completed." -ForegroundColor Green
Write-Host "Manager GUI : $(Join-Path $InstallDir 'ThemePlus-Manager.bat')" -ForegroundColor DarkGray
Write-Host 'Hotkeys     : Ctrl+Alt+W (Theme+) | Ctrl+Alt+U (Usage)' -ForegroundColor DarkGray

if ($Action -in @('install', 'restore')) {
  $exe = if ($Target) { (& node $cli paths $Target --exe 2>$null) } else { (& node $cli paths --exe 2>$null) }
  $exe = ($exe | Select-Object -First 1)
  if ($exe -and (Test-Path $exe)) {
    Write-Host ''
    $launch = Read-Host 'Launch Antigravity now? [Y/n]'
    if (-not $launch -or $launch -match '^[yY]') {
      Start-Process -FilePath $exe
    }
  }
}
