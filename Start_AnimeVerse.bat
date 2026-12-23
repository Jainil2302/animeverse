@echo off
title AnimeVerse 2.0 - Local Server
cd /d "%~dp0"
echo.
echo ==========================================
echo   Starting AnimeVerse 2.0 Local Website
echo ==========================================
echo.
echo Opening http://localhost:4173 in your browser...
echo (Keep this window open while using the site.)
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:4173"
call npm.cmd run preview -- --port 4173
pause
