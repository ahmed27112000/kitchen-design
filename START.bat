@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Kitchen Design - برنامج تصميم المطابخ
if not exist "node.exe" goto nonode
if not exist "app\server.js" goto noapp
if not exist "data" mkdir "data"
set NODE_NO_WARNINGS=1
node.exe app\launch.js
if "%ERRORLEVEL%"=="0" exit /b 0
echo.
echo   البرنامج ما اشتغلش. شوف data\last-start.log
pause
exit /b 1
:nonode
echo   ملف التشغيل node.exe مش موجود. فك ضغط الملف كامل في فولدر واحد.
pause
exit /b 1
:noapp
echo   فولدر app ناقص. فك ضغط الملف من جديد كامل.
pause
exit /b 1
