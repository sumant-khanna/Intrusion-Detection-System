#!/bin/bash
# ════════════════════════════════════════════
#  Sentinel Eye — Frontend Startup (macOS)
# ════════════════════════════════════════════

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

echo ""
echo "╔══════════════════════════════════════╗"
echo "║   SENTINEL EYE — Frontend Setup      ║"
echo "╚══════════════════════════════════════╝"
echo ""

# ── Check Node ────────────────────────────
if ! command -v node &> /dev/null; then
  echo "[ERROR] Node.js not found."
  echo "        Install from https://nodejs.org (LTS version recommended)"
  exit 1
fi

NODE_VER=$(node --version)
echo "[INFO] Node $NODE_VER detected"

cd "$FRONTEND_DIR"

# ── Create .env if missing ────────────────
if [ ! -f ".env" ]; then
  echo "[INFO] Creating frontend .env..."
  cat > .env << 'EOF'
REACT_APP_API_URL=http://localhost:8000
EOF
fi

# ── Install dependencies ──────────────────
if [ ! -d "node_modules" ]; then
  echo "[INFO] Installing npm packages (first time — may take a minute)..."
  npm install
else
  echo "[INFO] node_modules found, skipping install."
fi

# ── Start dev server ──────────────────────
echo ""
echo "[INFO] Starting Sentinel Eye frontend on http://localhost:3000"
echo "[INFO] Make sure the backend is running on port 8000 first!"
echo "[INFO] Press Ctrl+C to stop"
echo ""

npm start
