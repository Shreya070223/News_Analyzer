@echo off
echo Starting FastAPI backend...
cd /d "%~dp0backend"
call venv\Scripts\activate
python main.py
pause
