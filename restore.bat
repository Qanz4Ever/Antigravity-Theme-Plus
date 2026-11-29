@echo off
setlocal EnableExtensions
title Antigravity Theme+ - Restore Original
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
set "TARGET=%~1"

cls
echo %C_YELLOW%+--------------------------------------------------------------+%C_RESET%
echo %C_YELLOW%^|%C_RESET%  %C_BOLD%Antigravity Theme+  ^|  Restore Original Antigravity%C_RESET%        %C_YELLOW%^|%C_RESET%
echo %C_YELLOW%+--------------------------------------------------------------+%C_RESET%
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo %C_RED%[ERROR]%C_RESET% Node.js was not found in PATH.
  echo         Install Node.js 18+ from https://nodejs.org/ and try again.
  echo.
  pause
  exit /b 1
)

if not exist "%CLI%" (
  echo %C_RED%[ERROR]%C_RESET% Missing CLI file: "%CLI%"
  echo.
  pause
  exit /b 1
)

if defined TARGET (
  echo %C_DIM%Target Path : %TARGET%%C_RESET%
  echo.
)

echo Select restore mode:
echo.
echo   [1] Standard Restore     - Restore original app.asar (keep backup ^& Theme+ data)
echo   [2] Clean Restore        - Restore original app.asar + delete backup/receipt files
echo   [3] Restore + Reset Pref - Restore original app.asar + reset preferences.json
echo   [0] Cancel
echo.
choice /C 1230 /N /M "Select option [1/2/3/0]: "
if errorlevel 4 (
  echo.
  echo %C_DIM%Restore cancelled.%C_RESET%
  pause
  exit /b 0
)
if errorlevel 3 (
  set "MODE=reset"
  goto CHECK_RUNNING
)
if errorlevel 2 (
  set "MODE=clean"
  goto CHECK_RUNNING
)
set "MODE=standard"

:CHECK_RUNNING
echo.
tasklist /FI "IMAGENAME eq Antigravity.exe" /NH 2>nul | find /I "Antigravity.exe" >nul
if errorlevel 1 goto RUN_RESTORE

echo %C_YELLOW%[WARNING]%C_RESET% Antigravity is currently running (including tray/background process).
echo           app.asar cannot be restored while locked by Antigravity.exe.
echo.
echo   [1] Close Antigravity automatically and continue
echo   [2] I closed it manually - check again
echo   [3] Cancel restore
echo.
choice /C 123 /N /M "Select option [1/2/3]: "
if errorlevel 3 (
  echo.
  echo %C_DIM%Restore cancelled.%C_RESET%
  pause
  exit /b 0
)
if errorlevel 2 goto CHECK_RUNNING
echo.
echo %C_CYAN%[INFO]%C_RESET% Closing Antigravity.exe...
taskkill /IM Antigravity.exe /F >nul 2>&1
timeout /t 2 /nobreak >nul
goto CHECK_RUNNING

:RUN_RESTORE
echo %C_CYAN%[INFO]%C_RESET% Restoring original Antigravity...
if "%MODE%"=="clean" (
  if defined TARGET (
    node "%CLI%" restore "%TARGET%" --clean
  ) else (
    node "%CLI%" restore --clean
  )
) else (
  if defined TARGET (
    node "%CLI%" restore "%TARGET%"
  ) else (
    node "%CLI%" restore
  )
)
if errorlevel 1 (
  echo.
  echo %C_RED%[FAILED]%C_RESET% Restore did not complete. Check the message above.
  echo.
  pause
  exit /b 1
)

if "%MODE%"=="reset" (
  echo.
  node "%CLI%" reset-prefs
)

echo.
echo %C_GREEN%[SUCCESS]%C_RESET% Original Antigravity has been restored.
echo.

set "AGY_EXE="
if defined TARGET (
  for /f "usebackq delims=" %%i in (`node "%CLI%" paths "%TARGET%" --exe 2^>nul`) do set "AGY_EXE=%%i"
) else (
  for /f "usebackq delims=" %%i in (`node "%CLI%" paths --exe 2^>nul`) do set "AGY_EXE=%%i"
)

if defined AGY_EXE if exist "%AGY_EXE%" (
  choice /C YN /N /M "Launch Antigravity now? [Y/N]: "
  if errorlevel 2 goto DONE
  echo %C_CYAN%[INFO]%C_RESET% Launching Antigravity...
  start "" "%AGY_EXE%"
  timeout /t 1 /nobreak >nul
  exit /b 0
)

:DONE
echo.
pause
exit /b 0
