"""
Database setup using SQLAlchemy with PostgreSQL.
Falls back to SQLite if PostgreSQL is not available (for easy local dev).
"""
import os
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# Use PostgreSQL if DATABASE_URL is set, otherwise fallback to SQLite
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./sentinel_eye.db"
)

# SQLite needs special connect_args
connect_args = {"check_same_thread": False} if "sqlite" in DATABASE_URL else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ─── ORM Models ───────────────────────────────────────────────────────────────

class Camera(Base):
    __tablename__ = "cameras"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    source = Column(String(500), nullable=False)   # 0, 1 for webcam; rtsp://... for IP cam
    location = Column(String(200), default="")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class IntrusionEvent(Base):
    __tablename__ = "intrusion_events"
    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, nullable=False)
    camera_name = Column(String(100), default="")
    detection_type = Column(String(50), default="person")   # person / vehicle / object
    confidence = Column(Float, default=0.0)
    snapshot_path = Column(String(500), default="")
    timestamp = Column(DateTime, default=datetime.utcnow)
    resolved = Column(Boolean, default=False)
    notes = Column(Text, default="")


class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, nullable=True)
    camera_id = Column(Integer, nullable=False)
    camera_name = Column(String(100), default="")
    message = Column(String(500), default="")
    severity = Column(String(20), default="medium")   # low / medium / high / critical
    is_read = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.utcnow)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def create_tables():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
