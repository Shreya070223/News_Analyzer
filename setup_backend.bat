@echo off
echo ================================================
echo  News Analyzer - Backend Setup (Windows)
echo ================================================

cd /d "%~dp0backend"

echo [1/3] Creating Python virtual environment...
python -m venv venv
if errorlevel 1 (
    echo ERROR: Python not found. Install from https://python.org
    pause & exit /b 1
)

echo [2/3] Activating venv and installing dependencies...
call venv\Scripts\activate
pip install -r requirements.txt

echo [3/3] Copying .env file...
if not exist .env copy .env.example .env

echo.
echo ================================================
echo  Setup complete! Now run: start_backend.bat
echo ================================================
pause
