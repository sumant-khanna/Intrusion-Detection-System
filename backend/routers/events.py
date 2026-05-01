"""
Events router — intrusion event log.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from models.database import get_db, IntrusionEvent
from models.schemas import EventOut, EventUpdate

router = APIRouter()


@router.get("/", response_model=List[EventOut])
def list_events(
    limit: int = Query(50, le=200),
    offset: int = 0,
    camera_id: Optional[int] = None,
    detection_type: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(IntrusionEvent).order_by(IntrusionEvent.timestamp.desc())
    if camera_id:
        q = q.filter(IntrusionEvent.camera_id == camera_id)
    if detection_type:
        q = q.filter(IntrusionEvent.detection_type == detection_type)
    return q.offset(offset).limit(limit).all()


@router.get("/stats")
def event_stats(db: Session = Depends(get_db)):
    total = db.query(IntrusionEvent).count()
    persons = db.query(IntrusionEvent).filter(IntrusionEvent.detection_type == "person").count()
    vehicles = db.query(IntrusionEvent).filter(IntrusionEvent.detection_type.in_(["car","truck","bus","motorcycle","bicycle"])).count()
    objects = db.query(IntrusionEvent).filter(IntrusionEvent.detection_type.in_(["backpack","handbag","suitcase"])).count()
    unresolved = db.query(IntrusionEvent).filter(IntrusionEvent.resolved == False).count()
    return {
        "total": total,
        "persons": persons,
        "vehicles": vehicles,
        "objects": objects,
        "unresolved": unresolved,
    }


@router.patch("/{event_id}", response_model=EventOut)
def update_event(event_id: int, payload: EventUpdate, db: Session = Depends(get_db)):
    event = db.query(IntrusionEvent).filter(IntrusionEvent.id == event_id).first()
    if not event:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Event not found")
    if payload.resolved is not None:
        event.resolved = payload.resolved
    if payload.notes is not None:
        event.notes = payload.notes
    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(IntrusionEvent).filter(IntrusionEvent.id == event_id).first()
    if event:
        db.delete(event)
        db.commit()
    return {"message": "deleted"}
