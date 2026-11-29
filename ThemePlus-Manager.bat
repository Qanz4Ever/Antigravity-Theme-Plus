@echo off
setlocal EnableExtensions
title Antigravity Theme+ - Manager
cd /d "%~dp0"

for /F %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "C_RESET=%ESC%[0m"
set "C_BOLD=%ESC%[1m"
set "C_DIM=%ESC%[90m"
set "C_CYAN=%ESC%[96m"
set "C_GREEN=%ESC%[92m"
set "C_YELLOW=%ESC%[93m"
set "C_RED=%ESC%[91m"

set "CLI=%~dp0cli\manage-theme-plus.cjs"
set "TEST_FILE=%~dp0tests\verify.test.cjs"
set "CUSTOM_TARGET=%~1"

where node >nul 2>&1
if errorlevel 1 (
  echo %C_RED%[ERROR]%C_RESET% Node.js was not found in PATH.
  echo         Install Node.js 18+ from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist "%CLI%" (
  echo %C_RED%[ERROR]%C_RESET% Missing CLI file: "%CLI%"
  pause
  exit /b 1
)

:MENU
cls
echo %C_CYAN%+--------------------------------------------------------------+%C_RESET%
echo %C_CYAN%^|%C_RESET%  %C_BOLD%Antigravity Theme+  ^|  All-in-One Control Manager%C_RESET%          %C_CYAN%^|%C_RESET%
echo %C_CYAN%+--------------------------------------------------------------+%C_RESET%
echo.

if defined CUSTOM_TARGET (
  echo %C_DIM%Target      : %CUSTOM_TARGET%%C_RESET%
  node "%CLI%" status "%CUSTOM_TARGET%" 2>nul
) else (
  echo %C_DIM%Target      : Auto-detect default Antigravity installation%C_RESET%
  node "%CLI%" status 2>nul
)

tasklist /FI "IMAGENAME eq Antigravity.exe" /NH 2>nul | find /I "Antigravity.exe" >nul
if errorlevel 1 (
  echo %C_GREEN%App Process : Stopped (safe to install/restore)%C_RESET%
) else (
  echo %C_YELLOW%App Process : Running (close before install/restore)%C_RESET%
)

echo.
echo   %C_BOLD%[1]%C_RESET% Install / Update Theme+          %C_DIM%(verify + patch + optional launch)%C_RESET%
echo   %C_BOLD%[2]%C_RESET% Restore Original Antigravity     %C_DIM%(standard or --clean uninstall)%C_RESET%
echo   %C_BOLD%[3]%C_RESET% Dry-Run Verify ^& Integrity       %C_DIM%(safe check, writes nothing)%C_RESET%
echo   %C_BOLD%[4]%C_RESET% System Doctor                    %C_DIM%(full diagnostics ^& media stats)%C_RESET%
echo   %C_BOLD%[5]%C_RESET% Show Detected Paths              %C_DIM%(app.asar, backup, data folders)%C_RESET%
echo   %C_BOLD%[6]%C_RESET% Open Wallpapers ^& Data Folder    %C_DIM%(opens Windows Explorer)%C_RESET%
echo   %C_BOLD%[7]%C_RESET% Reset Theme+ Settings            %C_DIM%(keeps wallpapers, backs up prefs)%C_RESET%
echo   %C_BOLD%[8]%C_RESET% Run Self-Test Suite              %C_DIM%(syntax + ASAR repack tests)%C_RESET%
echo   %C_BOLD%[9]%C_RESET% Set Custom Antigravity Path      %C_DIM%(for portable/non-default install)%C_RESET%
echo   %C_BOLD%[L]%C_RESET% Launch Antigravity
echo   %C_BOLD%[0]%C_RESET% Exit
echo.
choice /C 123456789L0 /N /M "Choose an action [1-9 / L / 0]: "

if errorlevel 11 exit /b 0
if errorlevel 10 goto DO_LAUNCH
if errorlevel 9 goto DO_CUSTOM_PATH
if errorlevel 8 goto DO_TESTS
if errorlevel 7 goto DO_RESET_PREFS
if errorlevel 6 goto DO_OPEN_DATA
if errorlevel 5 goto DO_PATHS
if errorlevel 4 goto DO_DOCTOR
if errorlevel 3 goto DO_VERIFY
if errorlevel 2 goto DO_RESTORE
goto DO_INSTALL

:ENSURE_CLOSED
tasklist /FI "IMAGENAME eq Antigravity.exe" /NH 2>nul | find /I "Antigravity.exe" >nul
if errorlevel 1 exit /b 0
echo.
echo %C_YELLOW%[WARNING]%C_RESET% Antigravity.exe is currently running.
echo   [1] Close Antigravity automatically
echo   [2] I closed it manually - check again
echo   [3] Back to menu
choice /C 123 /N /M "Choose [1/2/3]: "
if errorlevel 3 exit /b 1
if errorlevel 2 goto ENSURE_CLOSED
echo %C_CYAN%[INFO]%C_RESET% Closing Antigravity.exe...
taskkill /IM Antigravity.exe /F >nul 2>&1
timeout /t 2 /nobreak >nul
goto ENSURE_CLOSED

:DO_INSTALL
echo.
call :ENSURE_CLOSED
if errorlevel 1 goto MENU
echo %C_CYAN%[1/2]%C_RESET% Verifying archive compatibility...
if defined CUSTOM_TARGET (
  node "%CLI%" verify "%CUSTOM_TARGET%"
) else (
  node "%CLI%" verify
)
if errorlevel 1 (
  echo %C_RED%[FAILED]%C_RESET% Verification failed.
  pause
  goto MENU
)
echo.
echo %C_CYAN%[2/2]%C_RESET% Installing Theme+...
if defined CUSTOM_TARGET (
  node "%CLI%" install "%CUSTOM_TARGET%"
) else (
  node "%CLI%" install
)
if errorlevel 1 (
  echo %C_RED%[FAILED]%C_RESET% Installation failed.
  pause
  goto MENU
)
echo.
echo %C_GREEN%[SUCCESS]%C_RESET% Theme+ installed.
call :PROMPT_LAUNCH
goto MENU

:DO_RESTORE
echo.
echo   [1] Standard Restore (keep backup file)
echo   [2] Clean Restore    (remove backup ^& receipt after verified restore)
echo   [0] Back to menu
choice /C 120 /N /M "Choose [1/2/0]: "
if errorlevel 3 goto MENU
if errorlevel 2 (
  set "RESTORE_FLAG=--clean"
) else (
  set "RESTORE_FLAG="
)
call :ENSURE_CLOSED
if errorlevel 1 goto MENU
echo.
if defined CUSTOM_TARGET (
  node "%CLI%" restore "%CUSTOM_TARGET%" %RESTORE_FLAG%
) else (
  node "%CLI%" restore %RESTORE_FLAG%
)
if errorlevel 1 (
  echo %C_RED%[FAILED]%C_RESET% Restore failed.
  pause
  goto MENU
)
echo.
echo %C_GREEN%[SUCCESS]%C_RESET% Original Antigravity restored.
call :PROMPT_LAUNCH
goto MENU

:DO_VERIFY
echo.
if defined CUSTOM_TARGET (
  node "%CLI%" verify "%CUSTOM_TARGET%"
) else (
  node "%CLI%" verify
)
echo.
pause
goto MENU

:DO_DOCTOR
echo.
if defined CUSTOM_TARGET (
  node "%CLI%" doctor "%CUSTOM_TARGET%"
) else (
  node "%CLI%" doctor
)
echo.
pause
goto MENU

:DO_PATHS
echo.
if defined CUSTOM_TARGET (
  node "%CLI%" paths "%CUSTOM_TARGET%"
) else (
  node "%CLI%" paths
)
echo.
pause
goto MENU

:DO_OPEN_DATA
set "DATA_DIR="
for /f "usebackq delims=" %%i in (`node "%CLI%" paths --data 2^>nul`) do set "DATA_DIR=%%i"
if not defined DATA_DIR (
  echo %C_RED%[ERROR]%C_RESET% Could not resolve Theme+ data directory.
  pause
  goto MENU
)
if not exist "%DATA_DIR%" mkdir "%DATA_DIR%" >nul 2>&1
echo.
echo %C_CYAN%[INFO]%C_RESET% Opening "%DATA_DIR%"...
start "" explorer "%DATA_DIR%"
timeout /t 1 /nobreak >nul
goto MENU

:DO_RESET_PREFS
echo.
echo %C_YELLOW%This resets preferences.json to defaults (your wallpapers stay safe).%C_RESET%
choice /C YN /N /M "Proceed? [Y/N]: "
if errorlevel 2 goto MENU
echo.
node "%CLI%" reset-prefs
echo.
pause
goto MENU

:DO_TESTS
echo.
node "%TEST_FILE%"
echo.
pause
goto MENU

:DO_CUSTOM_PATH
echo.
echo Enter full path to Antigravity folder or app.asar (leave empty to reset to auto-detect):
set "NEW_TARGET="
set /p "NEW_TARGET=Path: "
set "NEW_TARGET=%NEW_TARGET:"=%"
set "CUSTOM_TARGET=%NEW_TARGET%"
goto MENU

:DO_LAUNCH
call :RESOLVE_EXE
if defined AGY_EXE if exist "%AGY_EXE%" (
  echo.
  echo %C_CYAN%[INFO]%C_RESET% Launching "%AGY_EXE%"...
  start "" "%AGY_EXE%"
  timeout /t 1 /nobreak >nul
  goto MENU
)
echo.
echo %C_RED%[ERROR]%C_RESET% Antigravity.exe not found. Set a custom path via option [9].
pause
goto MENU

:PROMPT_LAUNCH
call :RESOLVE_EXE
if not defined AGY_EXE (
  pause
  exit /b 0
)
if not exist "%AGY_EXE%" (
  pause
  exit /b 0
)
echo.
choice /C YN /N /M "Launch Antigravity now? [Y/N]: "
if errorlevel 2 exit /b 0
echo %C_CYAN%[INFO]%C_RESET% Launching Antigravity...
start "" "%AGY_EXE%"
timeout /t 1 /nobreak >nul
exit /b 0

:RESOLVE_EXE
set "AGY_EXE="
if defined CUSTOM_TARGET (
  for /f "usebackq delims=" %%i in (`node "%CLI%" paths "%CUSTOM_TARGET%" --exe 2^>nul`) do set "AGY_EXE=%%i"
) else (
  for /f "usebackq delims=" %%i in (`node "%CLI%" paths --exe 2^>nul`) do set "AGY_EXE=%%i"
)
exit /b 0
