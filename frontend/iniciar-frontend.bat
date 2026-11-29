@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo INICIANDO NUTRIVIDA EN http://localhost:5173
call npm install
if errorlevel 1 (
  echo No se pudieron instalar las dependencias. Revisa Node.js y la conexion a Internet.
  pause
  exit /b 1
)
call npm run dev
pause
