#!/bin/bash
# ════════════════════════════════════════════
#  Sentinel Eye — Full System Launcher (macOS)
#  Opens backend + frontend in separate tabs
# ════════════════════════════════════════════

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║     SENTINEL EYE — System Launcher       ║"
echo "║   Deep Learning Intrusion Detection      ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "[INFO] Opening backend and frontend in separate Terminal tabs..."
echo ""

# Make scripts executable
chmod +x "$SCRIPT_DIR/start_backend.sh"
chmod +x "$SCRIPT_DIR/start_frontend.sh"

# Open backend in a new terminal tab
osascript <<EOF
tell application "Terminal"
  activate
  do script "cd '$SCRIPT_DIR' && bash start_backend.sh"
  delay 3
  tell application "System Events" to keystroke "t" using command down
  delay 1
  do script "cd '$SCRIPT_DIR' && bash start_frontend.sh" in front window
end tell
EOF

echo "[INFO] Both services launching..."
echo "[INFO] Backend  → http://localhost:8000"
echo "[INFO] Frontend → http://localhost:3000"
echo "[INFO] API Docs → http://localhost:8000/docs"
echo ""
