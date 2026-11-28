@echo off
setlocal
cd /d "%~dp0"
title KinesIA App - Expo Go SDK 58
echo ==========================================
echo   KinesIA APP - Expo Go SDK 58
echo ==========================================
echo Carpeta actual:
cd
if not exist package.json (
  echo ERROR: package.json no esta aqui.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js no esta instalado.
  pause
  exit /b 1
)
echo.
echo Instalando dependencias de Expo...
call npm install
if errorlevel 1 (
  echo ERROR instalando dependencias.
  pause
  exit /b 1
)
echo.
echo Abriendo Expo Go SDK 58...
echo Cierra otros servidores Expo y escanea el QR de ESTA ventana.
call npx expo start -c --port 8084
echo.
echo Si hubo un error, revisa el mensaje superior.
pause
