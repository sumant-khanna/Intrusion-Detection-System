"""
Detection service using YOLOv8 (CPU-optimised).
Handles frame analysis, bounding box drawing, and snapshot saving.
"""
import cv2
import numpy as np
import os
import time
from datetime import datetime
from typing import List, Dict, Any, Optional

# YOLOv8 via ultralytics
try:
    from ultralytics import YOLO
    YOLO_AVAILABLE = True
except ImportError:
    YOLO_AVAILABLE = False
    print("[WARNING] ultralytics not installed. Running in DEMO mode.")

SNAPSHOT_DIR = "snapshots"
os.makedirs(SNAPSHOT_DIR, exist_ok=True)

# Classes we care about for security (COCO dataset labels)
SECURITY_CLASSES = {
    0: "person",
    1: "bicycle",
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
    24: "backpack",
    26: "handbag",
    28: "suitcase",
}

# Severity mapping
SEVERITY_MAP = {
    "person": "high",
    "backpack": "medium",
    "handbag": "medium",
    "suitcase": "medium",
    "car": "low",
    "motorcycle": "low",
    "bicycle": "low",
    "bus": "low",
    "truck": "low",
}

# ─── Model Singleton ──────────────────────────────────────────────────────────

_model = None


def get_model():
    global _model
    if _model is None and YOLO_AVAILABLE:
        print("[INFO] Loading YOLOv8n model (CPU)...")
        _model = YOLO("yolov8n.pt")   # nano — fastest for CPU
        print("[INFO] YOLOv8n loaded successfully.")
    return _model


# ─── Core Detection ───────────────────────────────────────────────────────────

def analyse_frame(frame: np.ndarray, camera_id: int, confidence_threshold: float = 0.45) -> Dict[str, Any]:
    """
    Run YOLOv8 inference on a single frame.
    Returns detections list and annotated frame bytes.
    """
    detections = []
    annotated = frame.copy()

    if YOLO_AVAILABLE:
        model = get_model()
        results = model(frame, conf=confidence_threshold, verbose=False)[0]

        for box in results.boxes:
            cls_id = int(box.cls[0])
            if cls_id not in SECURITY_CLASSES:
                continue

            conf = float(box.conf[0])
            label = SECURITY_CLASSES[cls_id]
            x1, y1, x2, y2 = map(int, box.xyxy[0])

            detections.append({
                "label": label,
                "confidence": round(conf, 3),
                "box": [x1, y1, x2, y2],
            })

            # Draw bounding box
            color = (0, 0, 220) if label == "person" else (0, 165, 255)
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)

            # Semi-transparent fill
            overlay = annotated.copy()
            cv2.rectangle(overlay, (x1, y1), (x2, y2), color, -1)
            cv2.addWeighted(overlay, 0.15, annotated, 0.85, 0, annotated)

            # Label background
            text = f"{label} {conf:.2f}"
            (tw, th), _ = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, 0.55, 1)
            cv2.rectangle(annotated, (x1, y1 - th - 8), (x1 + tw + 6, y1), color, -1)
            cv2.putText(annotated, text, (x1 + 3, y1 - 4),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)

    else:
        # Demo mode — simulate a detection
        detections = [{
            "label": "person",
            "confidence": 0.91,
            "box": [120, 80, 260, 380],
        }]
        x1, y1, x2, y2 = 120, 80, 260, 380
        cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 0, 220), 2)
        cv2.putText(annotated, "person 0.91", (x1, y1 - 8),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)

    # Timestamp overlay
    ts = datetime.now().strftime("%Y-%m-%d  %H:%M:%S")
    cv2.putText(annotated, ts, (8, annotated.shape[0] - 10),
                cv2.FONT_HERSHEY_SIMPLEX, 0.45, (200, 200, 200), 1)

    return {
        "detections": detections,
        "annotated_frame": annotated,
    }


def save_snapshot(frame: np.ndarray, camera_id: int) -> str:
    """Save annotated frame as snapshot and return relative path."""
    ts = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    filename = f"cam{camera_id}_{ts}.jpg"
    path = os.path.join(SNAPSHOT_DIR, filename)
    cv2.imwrite(path, frame)
    return f"/snapshots/{filename}"


def encode_frame_jpeg(frame: np.ndarray) -> bytes:
    """Encode numpy frame to JPEG bytes for streaming."""
    _, buffer = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 75])
    return buffer.tobytes()


def get_severity(label: str) -> str:
    return SEVERITY_MAP.get(label, "medium")
