#!/bin/bash
set -e
echo "================================================"
echo " News Analyzer - Backend Setup (Mac/Linux)"
echo "================================================"

cd "$(dirname "$0")/backend"

echo "[1/3] Creating virtual environment..."
python3 -m venv venv

echo "[2/3] Installing dependencies..."
source venv/bin/activate
pip install -r requirements.txt

echo "[3/3] Copying .env..."
[ -f .env ] || cp .env.example .env

echo ""
echo "================================================"
echo " Done! Run: ./start_backend.sh"
echo "================================================"
