# 🚀 SENTINEL EYE - START HERE!

Welcome! Your complete **AI-powered intrusion detection system** is ready.

---

## ⚡ 60-Second Quick Start

### Prerequisites (Check These First)
```bash
python3 --version      # Should be 3.10+
node --version         # Should be 18+
```

If you see errors, download:
- Python: https://python.org
- Node.js: https://nodejs.org

### Run This ONE Command (macOS):
```bash
chmod +x launch.sh
./launch.sh
```

**That's it!** Two Terminal tabs will open automatically.

Then open in browser:
```
http://localhost:3000
```

You'll see the **Sentinel Eye Dashboard** with dark tactical UI.

---

## 📹 Add Your First Camera (2 Minutes)

1. Click **Cameras** in sidebar
2. Fill in the form:
   - **Name**: `My Webcam`
   - **Source**: `0` (for built-in webcam)
   - **Location**: `Test`
3. Click **+ Add**
4. Go to **Live Feed** → You'll see your camera with AI detection boxes!

---

## 📚 Documentation Files (Read in Order)

1. **QUICKSTART.md** ← Quick reference (this one!)
2. **SETUP.md** ← Detailed setup & troubleshooting
3. **README.md** ← Full project overview

---

## 🎮 What You Can Do Now

| Feature | Where |
|---------|-------|
| 📊 View stats & charts | Dashboard |
| 📹 Watch live cameras | Live Feed |
| 📋 See detection history | Event Log |
| 🚨 Get security alerts | Alerts |
| ⚙️ Add/remove cameras | Cameras |

---

## 🤖 How AI Works

1. **Camera** captures frames
2. **YOLOv8** analyzes each frame (person/vehicle/objects)
3. **Bounding boxes** drawn on detected items
4. **Alert** logged to database
5. **Snapshot** saved every 10th detection

---

## 🔧 If launch.sh Doesn't Work

Open **two separate Terminal windows**:

**Window 1 - Backend:**
```bash
cd intrusion-detection/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Window 2 - Frontend:**
```bash
cd intrusion-detection/frontend
npm install
npm start
```

Then go to: http://localhost:3000

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Camera shows black | Use source `0` for webcam, check if camera works in other apps |
| "API OFFLINE" | Make sure backend is running (check Terminal 1) |
| Port error | Close other apps using ports 3000/8000 |
| `venv: not found` | Run: `python3 -m venv venv` first |
| `npm: not found` | Install Node.js from nodejs.org |

**More help?** → Read SETUP.md

---

## 📂 Project Contents

```
intrusion-detection/
├── launch.sh              ← RUN THIS
├── QUICKSTART.md          ← You are here
├── SETUP.md               ← Detailed guide
├── README.md              ← Full overview
├── backend/               ← FastAPI + YOLOv8
├── frontend/              ← React dashboard
└── docker-compose.yml     ← For Docker deployment
```

---

## 💾 Database

**No setup required!** SQLite database auto-creates at:
```
backend/sentinel_eye.db
```

All events, cameras, and alerts are saved here automatically.

---

## 📡 For IP Cameras (Optional)

If you have a network camera (RTSP):

**Find your camera's RTSP URL:**
- Check camera manual
- Check camera's mobile app
- Common format: `rtsp://192.168.1.100:554/stream`

**Add to system:**
- Cameras → Add New Camera
- Source: `rtsp://admin:password@192.168.1.100:554/stream`
- Click Add

Camera must be on same WiFi network.

---

## 🔗 Useful Links

- **Dashboard**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health
- **Python**: https://python.org
- **Node.js**: https://nodejs.org

---

## 📋 For Your College Submission

Your project includes:

✅ **Complete source code** (all files provided)  
✅ **Frontend** - React dashboard (production-grade)  
✅ **Backend** - FastAPI + YOLOv8 AI  
✅ **Database** - SQLite (auto-setup)  
✅ **Documentation** - 3 complete guides  
✅ **Docker** - Ready for deployment  
✅ **API Docs** - Swagger UI at /docs  

**What to include in your report:**
- Project overview
- Architecture diagram
- Features implemented
- Technologies used
- Installation steps
- Screenshots (run the system and take screenshots)
- Conclusion

---

## 🎯 Next Steps

1. **Run the system** → `./launch.sh`
2. **Add a camera** → Go to Cameras page, click Add
3. **Watch it work** → Go to Live Feed, see AI detection
4. **Check the logs** → Go to Event Log, see all detections
5. **Read SETUP.md** → For more detailed documentation

---

## ⏱️ Estimated Time

- Setup & first run: **5-10 minutes**
- First camera running: **2 minutes**
- Full system working: **15 minutes**

---

## 🎉 You're All Set!

Everything is ready. No complex setup. No missing files.

**Just run:**
```bash
./launch.sh
```

And open http://localhost:3000

---

### Questions?

Check these files in order:
1. This file (START_HERE.md)
2. QUICKSTART.md
3. SETUP.md
4. README.md

---

**Happy coding! Your intrusion detection system is live! 🛡️**

*Submitted by: Sumant Khanna (17032206461)*  
*Guide: Er. Puneet Kaur*  
*C-DAC Mohali Training*
