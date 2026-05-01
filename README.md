# 🛡️ Sentinel Eye — Deep Learning Intrusion Detection System

> **B.Tech Final Year Project** | Guru Nanak Dev University, Amritsar  
> Submitted by: **Sumant Khanna** (17032206461) | Guide: Er. Puneet Kaur  
> Training at: C-DAC Mohali

---

## What This System Does

**Sentinel Eye** is a full-stack AI-powered CCTV surveillance system that:

- 📹 Monitors **multiple camera streams** (webcam + IP cameras) simultaneously
- 🤖 Runs **YOLOv8 deep learning** to detect persons, vehicles, and suspicious objects in real-time
- 🚨 Generates **instant alerts** when intrusions are detected
- 📸 Saves **timestamped snapshots** as evidence every 10th detection
- 📊 Shows a **live dashboard** with detection stats and charts
- 🗃️ Logs **all events** to a database for forensic analysis
- 🌙 Works in **day and night** (IR-compatible cameras supported)

---

## Tech Stack

| Layer     | Technologies                                      |
|-----------|---------------------------------------------------|
| Frontend  | React 18, React Router, Recharts, Axios           |
| Backend   | Python 3.10+, FastAPI, YOLOv8, OpenCV             |
| Database  | SQLite (default) / PostgreSQL (production)        |
| AI Model  | YOLOv8 Nano (CPU-optimised, ~6MB)                 |

---

## Prerequisites

Before you begin, install these:

### 1. Python 3.10+
```bash
# Check if already installed
python3 --version

# If not, download from:
# https://www.python.org/downloads/
```

### 2. Node.js 18+ (LTS)
```bash
# Check if already installed
node --version

# If not, download from:
# https://nodejs.org/en/download
```

### 3. (Optional) PostgreSQL
Only needed if you want a production database. The system works perfectly with SQLite by default — **no PostgreSQL setup needed for demo/development**.

---

## 🚀 Quick Start (macOS)

### Option A — One command (recommended)
```bash
cd intrusion-detection
chmod +x launch.sh
./launch.sh
```
This opens two Terminal tabs: one for backend, one for frontend.

---

### Option B — Manual (two terminals)

**Terminal 1 — Backend:**
```bash
cd intrusion-detection
chmod +x start_backend.sh
./start_backend.sh
```

**Terminal 2 — Frontend:**
```bash
cd intrusion-detection
chmod +x start_frontend.sh
./start_frontend.sh
```

Then open **http://localhost:3000** in your browser.

---

## Step-by-Step Manual Setup (if scripts don't work)

### Backend
```bash
cd intrusion-detection/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate          # macOS/Linux

# Install all packages
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Start the server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The **first run** will automatically download YOLOv8n model weights (~6MB). You'll see:
```
[INFO] Loading YOLOv8n model (CPU)...
[INFO] YOLOv8n loaded successfully.
```

### Frontend
```bash
cd intrusion-detection/frontend

# Create .env file
cp .env.example .env

# Install packages
npm install

# Start dev server
npm start
```

---

## Adding Your First Camera

1. Open **http://localhost:3000**
2. Go to **Cameras** in the sidebar
3. Click **Add New Camera** and fill in:
   - **Name**: e.g. `Gate Camera 1`
   - **Source**:
     - `0` for built-in webcam
     - `1` for external USB webcam
     - `rtsp://admin:password@192.168.1.100:554/stream` for IP camera
   - **Location**: e.g. `Main Gate`
4. Click **+ Add** — the stream starts automatically
5. Go to **Live Feed** to see the camera with AI detections

---

## IP Camera (RTSP) Setup

For IP cameras, you need:
- The camera's IP address (find from router admin panel or camera's app)
- RTSP URL format (check your camera's manual):
  ```
  rtsp://admin:password@192.168.1.xxx:554/stream1
  rtsp://192.168.1.xxx/ch01/0         (Hikvision)
  rtsp://192.168.1.xxx:554/user=admin&password=&channel=1  (Dahua)
  ```
- Camera and laptop must be on the **same WiFi network**

---

## Pages Overview

| Page       | URL              | What it shows                              |
|------------|------------------|--------------------------------------------|
| Dashboard  | /dashboard       | Stats, charts, recent alerts, camera status|
| Live Feed  | /live            | MJPEG streams with AI bounding boxes       |
| Event Log  | /events          | All detections, filterable, with snapshots |
| Alerts     | /alerts          | Security notifications with severity       |
| Cameras    | /cameras         | Add/remove/start/stop cameras              |

---

## API Documentation

Interactive API docs (Swagger UI) available at:
```
http://localhost:8000/docs
```

Key endpoints:
- `GET  /api/detection/stream/{id}` — MJPEG live stream
- `GET  /api/cameras/`             — List cameras
- `POST /api/cameras/`             — Add camera
- `GET  /api/events/stats`         — Detection statistics
- `GET  /api/alerts/`              — All alerts
- `GET  /api/health`               — System health check

---

## Project Structure

```
intrusion-detection/
├── backend/
│   ├── main.py                    ← FastAPI app entry point
│   ├── requirements.txt
│   ├── models/
│   │   ├── database.py            ← SQLAlchemy ORM models
│   │   └── schemas.py             ← Pydantic request/response schemas
│   ├── routers/
│   │   ├── cameras.py             ← Camera CRUD endpoints
│   │   ├── detection.py           ← MJPEG stream + analysis endpoints
│   │   ├── events.py              ← Event log endpoints
│   │   └── alerts.py              ← Alert endpoints
│   ├── services/
│   │   ├── camera_service.py      ← Thread-safe camera stream manager
│   │   └── detection_service.py   ← YOLOv8 inference + snapshot saving
│   └── snapshots/                 ← Auto-created, stores evidence images
│
├── frontend/
│   └── src/
│       ├── App.js                 ← Router setup
│       ├── components/
│       │   ├── Layout.js          ← Sidebar + topbar shell
│       │   └── UI.js              ← Reusable components (Card, Badge, etc.)
│       ├── pages/
│       │   ├── Dashboard.js       ← Overview stats + charts
│       │   ├── LiveFeed.js        ← Multi-camera MJPEG view
│       │   ├── EventLog.js        ← Filterable event table
│       │   ├── Alerts.js          ← Alert management
│       │   └── Cameras.js         ← Camera configuration
│       └── utils/
│           └── api.js             ← Axios API client
│
├── start_backend.sh               ← Backend launcher (macOS)
├── start_frontend.sh              ← Frontend launcher (macOS)
├── launch.sh                      ← Full system launcher
└── README.md
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `uvicorn: command not found` | Run `source venv/bin/activate` first |
| Camera not opening | Check source index (try `0`, `1`, `2`) |
| RTSP stream not connecting | Confirm same WiFi network; check camera IP and password |
| YOLOv8 download fails | Needs internet on first run; model saved to `~/.cache/ultralytics/` |
| Frontend can't reach API | Make sure backend is running on port 8000; check `.env` |
| Port 8000 already in use | Run `lsof -i :8000` and kill the process, or change port in `.env` |
| `npm install` fails | Try `node --version` — needs Node 18+. Update from nodejs.org |

---

## Detection Classes

The system detects and alerts on:

| Category | Labels | Severity |
|---|---|---|
| Person | `person` | 🔴 High |
| Suspicious objects | `backpack`, `handbag`, `suitcase` | 🟡 Medium |
| Vehicles | `car`, `truck`, `bus`, `motorcycle`, `bicycle` | 🔵 Low |

---

*Built with ❤️ at C-DAC Mohali | Make in India 🇮🇳*
