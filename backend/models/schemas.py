from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

# ─── Camera Schemas ───────────────────────────────────────────────────────────

class CameraCreate(BaseModel):
    name: str
    source: str          # "0" / "1" for webcam, or rtsp:// URL
    location: Optional[str] = ""

class CameraOut(BaseModel):
    id: int
    name: str
    source: str
    location: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Event Schemas ────────────────────────────────────────────────────────────

class EventOut(BaseModel):
    id: int
    camera_id: int
    camera_name: str
    detection_type: str
    confidence: float
    snapshot_path: str
    timestamp: datetime
    resolved: bool
    notes: str

    class Config:
        from_attributes = True

class EventUpdate(BaseModel):
    resolved: Optional[bool] = None
    notes: Optional[str] = None

# ─── Alert Schemas ────────────────────────────────────────────────────────────

class AlertOut(BaseModel):
    id: int
    event_id: Optional[int]
    camera_id: int
    camera_name: str
    message: str
    severity: str
    is_read: bool
    timestamp: datetime

    class Config:
        from_attributes = True

# ─── Detection Schemas ────────────────────────────────────────────────────────

class DetectionResult(BaseModel):
    label: str
    confidence: float
    box: List[int]    # [x1, y1, x2, y2]

class FrameAnalysisResult(BaseModel):
    camera_id: int
    detections: List[DetectionResult]
    snapshot_url: Optional[str] = None
    timestamp: datetime