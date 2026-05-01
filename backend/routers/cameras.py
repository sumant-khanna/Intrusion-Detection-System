"""
Cameras router — manage camera sources.
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List

from models.database import get_db, Camera, create_tables
from models.schemas import CameraCreate, CameraOut
from services import camera_service

router = APIRouter()

# Ensure tables exist on first import
create_tables()


@router.get("/", response_model=List[CameraOut])
def list_cameras(db: Session = Depends(get_db)):
    return db.query(Camera).all()


@router.post("/", response_model=CameraOut)
def add_camera(payload: CameraCreate, db: Session = Depends(get_db)):
    cam = Camera(name=payload.name, source=payload.source, location=payload.location)
    db.add(cam)
    db.commit()
    db.refresh(cam)

    # Auto-start stream
    camera_service.add_stream(cam.id, cam.source, cam.name)
    return cam


@router.delete("/{camera_id}")
def remove_camera(camera_id: int, db: Session = Depends(get_db)):
    cam = db.query(Camera).filter(Camera.id == camera_id).first()
    if not cam:
        raise HTTPException(status_code=404, detail="Camera not found")
    camera_service.remove_stream(camera_id)
    db.delete(cam)
    db.commit()
    return {"message": f"Camera {camera_id} removed"}


@router.post("/{camera_id}/start")
def start_camera(camera_id: int, db: Session = Depends(get_db)):
    cam = db.query(Camera).filter(Camera.id == camera_id).first()
    if not cam:
        raise HTTPException(status_code=404, detail="Camera not found")
    camera_service.add_stream(cam.id, cam.source, cam.name)
    cam.is_active = True
    db.commit()
    return {"message": f"Camera {camera_id} started"}


@router.post("/{camera_id}/stop")
def stop_camera(camera_id: int, db: Session = Depends(get_db)):
    camera_service.remove_stream(camera_id)
    cam = db.query(Camera).filter(Camera.id == camera_id).first()
    if cam:
        cam.is_active = False
        db.commit()
    return {"message": f"Camera {camera_id} stopped"}


@router.get("/{camera_id}/status")
def camera_status(camera_id: int):
    stream = camera_service.get_stream(camera_id)
    if not stream:
        return {"camera_id": camera_id, "is_running": False}
    return stream.status()
