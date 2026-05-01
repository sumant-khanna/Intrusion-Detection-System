"""
Alerts router.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List

from models.database import get_db, Alert
from models.schemas import AlertOut

router = APIRouter()


@router.get("/", response_model=List[AlertOut])
def list_alerts(
    limit: int = Query(50, le=200),
    unread_only: bool = False,
    db: Session = Depends(get_db),
):
    q = db.query(Alert).order_by(Alert.timestamp.desc())
    if unread_only:
        q = q.filter(Alert.is_read == False)
    return q.limit(limit).all()


@router.get("/unread-count")
def unread_count(db: Session = Depends(get_db)):
    count = db.query(Alert).filter(Alert.is_read == False).count()
    return {"count": count}


@router.post("/{alert_id}/read")
def mark_read(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if alert:
        alert.is_read = True
        db.commit()
    return {"message": "marked as read"}


@router.post("/read-all")
def mark_all_read(db: Session = Depends(get_db)):
    db.query(Alert).filter(Alert.is_read == False).update({"is_read": True})
    db.commit()
    return {"message": "all alerts marked as read"}


@router.delete("/{alert_id}")
def delete_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if alert:
        db.delete(alert)
        db.commit()
    return {"message": "deleted"}
