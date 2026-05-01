"""
Camera stream manager.
Maintains a pool of OpenCV VideoCapture objects for concurrent camera feeds.
Supports webcam (index 0, 1, …) and RTSP/HTTP IP camera streams.
"""
import cv2
import threading
import time
import numpy as np
from typing import Dict, Optional, Tuple
from datetime import datetime


class CameraStream:
    """Thread-safe wrapper around a single cv2.VideoCapture."""

    def __init__(self, camera_id: int, source: str, name: str = "Camera"):
        self.camera_id = camera_id
        self.source = source
        self.name = name
        self.is_running = False
        self._cap: Optional[cv2.VideoCapture] = None
        self._lock = threading.Lock()
        self._latest_frame: Optional[np.ndarray] = None
        self._thread: Optional[threading.Thread] = None
        self.fps = 0.0
        self.error: Optional[str] = None
        self.last_frame_time: Optional[datetime] = None

    def _parse_source(self):
        """Convert source string to cv2-compatible input."""
        src = self.source.strip()
        if src.isdigit():
            return int(src)
        return src   # RTSP URL or file path

    def start(self):
        if self.is_running:
            return
        src = self._parse_source()
        self._cap = cv2.VideoCapture(src)
        if not self._cap.isOpened():
            self.error = f"Cannot open source: {self.source}"
            return

        # Optimise for CPU
        self._cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        self._cap.set(cv2.CAP_PROP_FPS, 15)

        self.is_running = True
        self.error = None
        self._thread = threading.Thread(target=self._capture_loop, daemon=True)
        self._thread.start()

    def _capture_loop(self):
        prev_time = time.time()
        frame_count = 0
        while self.is_running and self._cap and self._cap.isOpened():
            ret, frame = self._cap.read()
            if not ret:
                # Try to reconnect for IP cameras
                if not self.source.strip().isdigit():
                    time.sleep(2)
                    self._cap.open(self._parse_source())
                continue

            with self._lock:
                self._latest_frame = frame
                self.last_frame_time = datetime.now()

            frame_count += 1
            now = time.time()
            if now - prev_time >= 1.0:
                self.fps = round(frame_count / (now - prev_time), 1)
                frame_count = 0
                prev_time = now

            time.sleep(0.03)   # ~30fps cap

    def get_frame(self) -> Optional[np.ndarray]:
        with self._lock:
            if self._latest_frame is not None:
                return self._latest_frame.copy()
        return None

    def stop(self):
        self.is_running = False
        if self._thread:
            self._thread.join(timeout=3)
        if self._cap:
            self._cap.release()
            self._cap = None

    def status(self) -> dict:
        return {
            "camera_id": self.camera_id,
            "name": self.name,
            "source": self.source,
            "is_running": self.is_running,
            "fps": self.fps,
            "error": self.error,
            "last_frame": self.last_frame_time.isoformat() if self.last_frame_time else None,
        }


# ─── Global Stream Registry ───────────────────────────────────────────────────

_streams: Dict[int, CameraStream] = {}
_registry_lock = threading.Lock()


def add_stream(camera_id: int, source: str, name: str = "Camera") -> CameraStream:
    with _registry_lock:
        if camera_id in _streams:
            _streams[camera_id].stop()
        stream = CameraStream(camera_id, source, name)
        stream.start()
        _streams[camera_id] = stream
        return stream


def remove_stream(camera_id: int):
    with _registry_lock:
        if camera_id in _streams:
            _streams[camera_id].stop()
            del _streams[camera_id]


def get_stream(camera_id: int) -> Optional[CameraStream]:
    return _streams.get(camera_id)


def get_all_streams() -> Dict[int, CameraStream]:
    return dict(_streams)


def stop_all():
    with _registry_lock:
        for stream in _streams.values():
            stream.stop()
        _streams.clear()
