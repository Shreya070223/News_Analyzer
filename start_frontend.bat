@echo off
echo Starting React frontend...
cd /d "%~dp0frontend"
where npm >nul 2>&1 || (echo ERROR: Node.js not found. Install from https://nodejs.org & pause & exit /b 1)
if not exist node_modules npm install
npm start
