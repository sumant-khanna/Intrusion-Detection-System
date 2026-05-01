"""
Detection router.
Provides:
  GET /api/detection/stream/{camera_id}   — MJPEG live stream with AI overlay
  GET /api/detection/analyse/{camera_id}  — Single-frame analysis (JSON)
  GET /api/detection/status               — All stream statuses
"""
import asyncio
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import datetime

from services import camera_service, detection_service
from models.database import get_db, IntrusionEvent, Alert

router = APIRouter()

# Track detection counts to save snapshot every Nth detection
_detection_counters: dict = {}
SNAPSHOT_EVERY_N = 10


def _stream_generator(camera_id: int, db_factory):
    """Generator that yields MJPEG frames with AI detections overlaid."""
    stream = camera_service.get_stream(camera_id)
    if not stream:
        return

    counter = 0
    while stream.is_running:
        frame = stream.get_frame()
        if frame is None:
            import time; time.sleep(0.05)
            continue

        result = detection_service.analyse_frame(frame, camera_id)
        annotated = result["annotated_frame"]
        detections = result["detections"]

        # Persist events & alerts for person detections
        if detections:
            counter += 1
            key = camera_id
            _detection_counters[key] = _detection_counters.get(key, 0) + 1

            snapshot_url = ""
            if _detection_counters[key] % SNAPSHOT_EVERY_N == 0:
                snapshot_url = detection_service.save_snapshot(annotated, camera_id)

            # Write to DB (use a new session per write to avoid threading issues)
            db = next(db_factory())
            try:
                for det in detections:
                    event = IntrusionEvent(
                        camera_id=camera_id,
                        camera_name=stream.name,
                        detection_type=det["label"],
                        confidence=det["confidence"],
                        snapshot_path=snapshot_url,
                        timestamp=datetime.utcnow(),
                    )
                    db.add(event)
                    db.flush()

                    severity = detection_service.get_severity(det["label"])
                    alert = Alert(
                        event_id=event.id,
                        camera_id=camera_id,
                        camera_name=stream.name,
                        message=f"{det['label'].title()} detected on {stream.name} "
                                f"(confidence: {det['confidence']:.0%})",
                        severity=severity,
                        timestamp=datetime.utcnow(),
                    )
                    db.add(alert)

                db.commit()
            except Exception as e:
                db.rollback()
                print(f"[DB ERROR] {e}")
            finally:
                db.close()

        jpeg = detection_service.encode_frame_jpeg(annotated)
        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n" + jpeg + b"\r\n"
        )

        import time; time.sleep(0.06)   # ~16fps


@router.get("/stream/{camera_id}")
def video_stream(camera_id: int):
    stream = camera_service.get_stream(camera_id)
    if not stream or not stream.is_running:
        raise HTTPException(status_code=404, detail=f"Camera {camera_id} stream not found or not running")

    return StreamingResponse(
        _stream_generator(camera_id, get_db),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )


@router.get("/analyse/{camera_id}")
def analyse_single_frame(camera_id: int):
    """Return a single-frame analysis as JSON (no streaming)."""
    stream = camera_service.get_stream(camera_id)
    if not stream:
        raise HTTPException(status_code=404, detail="Camera not found")

    frame = stream.get_frame()
    if frame is None:
        raise HTTPException(status_code=503, detail="No frame available yet")

    result = detection_service.analyse_frame(frame, camera_id)
    return {
        "camera_id": camera_id,
        "detections": result["detections"],
        "timestamp": datetime.utcnow().isoformat(),
    }


@router.get("/status")
def stream_status():
    streams = camera_service.get_all_streams()
    return [s.status() for s in streams.values()]
