#!/bin/bash
# ════════════════════════════════════════════
#  Sentinel Eye — Backend Startup (macOS)
# ════════════════════════════════════════════

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"

echo ""
echo "╔══════════════════════════════════════╗"
echo "║   SENTINEL EYE — Backend Setup       ║"
echo "╚══════════════════════════════════════╝"
echo ""

cd "$BACKEND_DIR"

# ── Check Python ──────────────────────────
if ! command -v python3 &> /dev/null; then
  echo "[ERROR] Python 3 not found. Install from https://python.org"
  exit 1
fi

PYTHON_VER=$(python3 --version 2>&1 | awk '{print $2}')
echo "[INFO] Python $PYTHON_VER detected"

# ── Virtual environment ───────────────────
if [ ! -d "venv" ]; then
  echo "[INFO] Creating virtual environment..."
  python3 -m venv venv
fi

echo "[INFO] Activating virtual environment..."
source venv/bin/activate

# ── Install dependencies ──────────────────
echo "[INFO] Installing dependencies (this may take a few minutes first time)..."
pip install --upgrade pip -q
pip install -r requirements.txt -q

# YOLOv8 will auto-download yolov8n.pt on first run (~6MB)
echo "[INFO] Dependencies installed."

# ── Create .env if missing ────────────────
if [ ! -f ".env" ]; then
  echo "[INFO] Creating default .env file..."
  cat > .env << 'EOF'
# Database — uses SQLite by default (no setup needed)
# Uncomment and fill below for PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost:5432/sentinel_eye

# API settings
PORT=8000
HOST=0.0.0.0
EOF
fi

# ── Start server ──────────────────────────
echo ""
echo "[INFO] Starting Sentinel Eye backend on http://localhost:8000"
echo "[INFO] API docs available at http://localhost:8000/docs"
echo "[INFO] Press Ctrl+C to stop"
echo ""

python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
