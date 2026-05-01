from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from routers import detection, cameras, events, alerts

app = FastAPI(
    title="Sentinel Eye - Intrusion Detection API",
    description="Deep Learning-Based Real-Time Intrusion Detection System",
    version="1.0.0"
)

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve snapshots as static files
os.makedirs("snapshots", exist_ok=True)
app.mount("/snapshots", StaticFiles(directory="snapshots"), name="snapshots")

# Include routers
app.include_router(detection.router, prefix="/api/detection", tags=["Detection"])
app.include_router(cameras.router, prefix="/api/cameras", tags=["Cameras"])
app.include_router(events.router, prefix="/api/events", tags=["Events"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])


@app.get("/")
def root():
    return {"message": "Sentinel Eye API is running", "status": "online"}


@app.get("/api/health")
def health():
    return {"status": "healthy", "version": "1.0.0"}
