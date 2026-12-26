#!/bin/sh
# Jalankan: sh run.sh
set -e
cd "$(dirname "$0")"
if [ ! -x .venv/bin/pip ]; then
  python3 -m venv .venv || { echo "Pasang dulu: sudo apt install python3-venv"; exit 1; }
fi
.venv/bin/python -c "import flask, waitress" 2>/dev/null || .venv/bin/pip install -r requirements.txt
echo "Buka http://127.0.0.1:${PORT:-5000}  (Ctrl+C untuk berhenti)"
exec .venv/bin/python app.py