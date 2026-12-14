"""
api/routes_history.py
Endpoints for user upload history — scoped to the authenticated user.
  GET /api/users/me/history — current user's own upload history
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db import crud
from app.models.user import User
from app.utils.auth import get_current_user
from app.utils.file_storage import normalize_media_path
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


def _utc_iso(dt):
    """Return ISO-8601 string with explicit 'Z' suffix so browsers parse it as UTC."""
    if dt is None:
        return None
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


@router.get("/users/me/history")
def get_my_history(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns the authenticated user's own upload/verification history.
    Users can only see their own records.
    """
    events = crud.get_match_events_by_user(db, user_id=current_user.id, skip=skip, limit=limit)

    return {
        "user_id": current_user.id,
        "username": current_user.username,
        "skip": skip,
        "limit": limit,
        "total_returned": len(events),
        "events": [
            {
                "id": e.id,
                "image_path": normalize_media_path(e.image_path),
                "gallery_id": e.gallery_id,
                "gallery_label": current_user.username,
                "matched_identity": e.matched_identity,
                "similarity_score": e.similarity_score,
                "decision": e.decision,
                "quality_score": e.quality_score,
                # Append 'Z' so the browser treats this as UTC, not local time
                "timestamp": _utc_iso(e.timestamp),
            }
            for e in events
        ],
    }
