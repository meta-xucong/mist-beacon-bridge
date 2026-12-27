@echo off
cd /d "%~dp0" || exit /b 1
set "PORT=4195"
set "MIST_ORIGIN="
set "MIST_DATA="
node scripts/accounts.mjs
pause
