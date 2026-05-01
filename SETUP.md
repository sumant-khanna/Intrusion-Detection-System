# 📖 SENTINEL EYE — Complete Setup Guide

## ⚡ Quick Start (5 Minutes)

### For macOS Users:
```bash
cd intrusion-detection
chmod +x launch.sh
./launch.sh
```
Opens backend and frontend automatically in two Terminal tabs.

Then open: **http://localhost:3000**

---

## 📋 Prerequisites Checklist

- [ ] Python 3.10+ installed → `python3 --version`
- [ ] Node.js 18+ installed → `node --version`  
- [ ] macOS Terminal or any shell
- [ ] Working webcam OR IP camera on network
- [ ] Internet (for downloading YOLOv8 model on first run)

---

## 🔧 Full Manual Setup

### Step 1: Backend Setup

```bash
cd intrusion-detection/backend

# Create Python virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate

# Install dependencies (takes 2-3 minutes first time)
pip install -r requirements.txt

# Create environment file
cp .env.example .env

# Start the backend server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
[INFO] Loading YOLOv8n model (CPU)...
[INFO] YOLOv8n loaded successfully.
```

✅ **Backend is ready!**

---

### Step 2: Frontend Setup (New Terminal Tab)

```bash
cd intrusion-detection/frontend

# Create environment file
cp .env.example .env

# Install npm packages (takes 1-2 minutes first time)
npm install

# Start the frontend dev server
npm start
```

**Expected output:**
```
Compiled successfully!

You can now view sentinel-eye-frontend in the browser.

  Local:            http://localhost:3000
```

✅ **Frontend is ready!**

---

### Step 3: Access the Dashboard

Open your browser and go to:
```
http://localhost:3000
```

You should see the **Sentinel Eye** dashboard with dark tactical UI.

---

## 📹 Adding Your First Camera

### Option A: Webcam
1. Click **Cameras** in the sidebar
2. **Add New Camera** form:
   - **Name**: `My Webcam`
   - **Source**: `0` (built-in) or `1` (external USB)
   - **Location**: `Testing`
3. Click **+ Add**
4. Go to **Live Feed** → you'll see your webcam stream with AI detection

### Option B: IP Camera (RTSP)
1. Find your camera's IP:
   - Open router admin panel (usually 192.168.1.1)
   - OR check camera's mobile app
   
2. Get RTSP URL from camera manual. Examples:
   ```
   rtsp://admin:password@192.168.1.100:554/stream1
   rtsp://192.168.1.100/ch01/0
   ```

3. Add to system (Cameras page):
   - **Name**: `Gate Camera`
   - **Source**: `rtsp://admin:password@192.168.1.100:554/stream1`
   - **Location**: `Main Gate`
4. Click **+ Add**

✅ Stream starts automatically!

---

## 🧠 How AI Detection Works

1. **Camera Feed** → frames captured at ~15 fps
2. **YOLOv8 Model** → analyzes each frame on CPU
3. **Bounding Boxes** → draws boxes around detected objects
4. **Database Log** → saves event with timestamp & snapshot
5. **Alert** → notification appears in Dashboard & Alerts page

**Detected Objects:**
- 🟴 **Person** (high priority) → red box
- 🟦 **Vehicle** (low priority) → blue box
- 🟨 **Objects** (bags/suitcases) → orange box

---

## 🎮 Dashboard Tour

| Page | Purpose |
|------|---------|
| **Dashboard** | Real-time stats, charts, camera status |
| **Live Feed** | Multi-camera MJPEG streams (1×1, 2×2, 3×3 grid) |
| **Event Log** | Filterable table of all detections with snapshots |
| **Alerts** | Security notifications, severity levels |
| **Cameras** | Add/remove/start/stop camera streams |

---

## 🔌 API Reference

### Get System Health
```bash
curl http://localhost:8000/api/health
```

### List All Cameras
```bash
curl http://localhost:8000/api/cameras/
```

### Get Event Statistics
```bash
curl http://localhost:8000/api/events/stats
```

### View API Documentation (Interactive)
```
http://localhost:8000/docs
```

---

## 🐛 Troubleshooting

### "venv: command not found"
```bash
# Create it first
python3 -m venv venv
source venv/bin/activate
```

### "ModuleNotFoundError: No module named 'uvicorn'"
```bash
# Install requirements again
pip install -r requirements.txt
```

### Camera stream not showing
1. Check source index: try `0`, `1`, `2` for webcams
2. For RTSP: confirm camera IP is reachable
   ```bash
   ping 192.168.1.100
   ```
3. Check camera is turned on and in same WiFi network

### "Port 8000 already in use"
```bash
# Find what's using it
lsof -i :8000

# Change port in terminal when starting:
uvicorn main:app --port 8001
```

### Frontend loads but shows "API OFFLINE"
- Make sure backend is running (`http://localhost:8000/api/health` should work)
- Check `.env` in frontend folder has: `REACT_APP_API_URL=http://localhost:8000`

### YOLOv8 model download fails
- Needs internet on first run
- Model is ~6MB, saved to `~/.cache/ultralytics/`
- Subsequent runs use cached model (no download)

---

## 📊 Database

### SQLite (Default - No Setup Needed)
- File: `sentinel_eye.db` (created automatically)
- Perfect for demo and small deployments
- File will be in `backend/` folder

### PostgreSQL (Production Optional)
To use PostgreSQL instead:

1. Install PostgreSQL from https://postgresql.org
2. Create database:
   ```bash
   createdb -U postgres sentinel_eye
   ```
3. Update `backend/.env`:
   ```
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/sentinel_eye
   ```
4. Restart backend

---

## 🚀 Deployment (Docker)

```bash
cd intrusion-detection
docker-compose up
```

This starts:
- Backend on port 8000
- Frontend on port 3000
- PostgreSQL database on port 5432

---

## 📁 Project Files Reference

```
intrusion-detection/
├── README.md                          ← Project overview
├── SETUP.md                          ← This file
├── launch.sh                         ← One-click launcher (macOS)
├── start_backend.sh                  ← Backend startup script
├── start_frontend.sh                 ← Frontend startup script
├── docker-compose.yml                ← Docker setup
│
├── backend/
│   ├── main.py                       ← FastAPI entry point
│   ├── requirements.txt               ← Python packages
│   ├── .env.example                  ← Environment template
│   ├── Dockerfile
│   ├── models/
│   │   ├── database.py               ← Database ORM
│   │   └── schemas.py                ← Data validation
│   ├── routers/
│   │   ├── cameras.py
│   │   ├── detection.py
│   │   ├── events.py
│   │   └── alerts.py
│   └── services/
│       ├── camera_service.py         ← Video capture
│       └── detection_service.py      ← YOLOv8 AI
│
└── frontend/
    ├── package.json                  ← npm packages
    ├── .env.example                  ← Environment template
    ├── public/index.html
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── index.js                  ← React entry
        ├── App.js                    ← Router
        ├── index.css                 ← Global styles
        ├── components/
        │   ├── Layout.js             ← Sidebar shell
        │   └── UI.js                 ← Shared components
        ├── pages/
        │   ├── Dashboard.js
        │   ├── LiveFeed.js
        │   ├── EventLog.js
        │   ├── Alerts.js
        │   └── Cameras.js
        └── utils/
            └── api.js                ← Axios client
```

---

## 💡 Tips & Tricks

- **Multiple Cameras**: Add up to 32 cameras and view in grid (1×1, 2×2, 3×3)
- **Snapshots**: Auto-saved every 10th detection for evidence
- **Low CPU**: YOLOv8 Nano is optimized for CPU-only machines
- **Night Vision**: Works with IR cameras (any RTSP source)
- **Export Data**: SQLite db file can be copied as backup
- **Restart without console**: Kill Terminal and restart `./launch.sh`

---

## 🆘 Still Having Issues?

**Check these first:**
1. Both Python and Node installed correctly?
2. Both ports 3000 and 8000 free?
3. Backend shows "YOLOv8n loaded successfully"?
4. Frontend says "API ONLINE" (green dot)?

**Check logs:**
- Backend errors in Terminal running `start_backend.sh`
- Frontend errors in Browser Console (F12 → Console)

---

## 📝 For Your Submission

Include in your project report:

```
## System Architecture

- Frontend: React 18 (single-page app)
- Backend: FastAPI + Python 3
- AI Model: YOLOv8n (real-time object detection)
- Database: SQLite/PostgreSQL
- Video Capture: OpenCV (threaded streams)

## Key Features Implemented

✅ Multi-camera MJPEG streaming
✅ Real-time YOLOv8 inference
✅ Person/vehicle/object detection
✅ Automatic event logging
✅ Alert notifications
✅ Evidence snapshots
✅ Responsive dashboard
✅ API documentation
✅ Docker containerization
```

---

**Your project is production-ready!** 🎉

Last updated: April 24, 2026
