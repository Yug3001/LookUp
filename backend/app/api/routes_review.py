"""
api/routes_review.py
Reviewer feedback loop endpoints.
  GET  /api/review/queue         — fetch UNCERTAIN match events pending review
  POST /api/review/{id}/decide   — reviewer submits confirm/reject decision
  GET  /api/review/{id}/feedback — get all feedback for a specific match event
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db import crud
from app.schemas.review_schema import ReviewDecisionRequest
from app.utils.file_storage import normalize_media_path
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.get("/review/queue")
def get_review_queue(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db),
):
    """
    Return all UNCERTAIN match events that need human review.
    Powers the ReviewerQueue component in AdminDashboard.
    """
    events = crud.get_uncertain_events(db, skip=skip, limit=limit)

    return {
        "total_pending": len(events),
        "events": [
            {
                "id": e.id,
                "user_id": e.user_id,
                "image_path": normalize_media_path(e.image_path),
                "matched_identity": e.matched_identity,
                "similarity_score": e.similarity_score,
                "threshold_used": e.threshold_used,
                "quality_score": e.quality_score,
                "timestamp": e.timestamp,
                "existing_feedback": len(e.feedback),
            }
            for e in events
        ],
    }


@router.post("/review/{match_event_id}/decide")
def submit_review_decision(
    match_event_id: int,
    body: ReviewDecisionRequest,
    db: Session = Depends(get_db),
):
    """
    Reviewer submits a CONFIRM / REJECT / UNCERTAIN decision on a borderline match.
    Closes the feedback loop between the system and human reviewers.
    Multiple reviewers can submit feedback on the same event.
    """
    valid_decisions = {"CONFIRM", "REJECT", "UNCERTAIN"}
    if body.reviewer_decision.upper() not in valid_decisions:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid decision: {body.reviewer_decision}. Must be one of: {valid_decisions}"
        )

    # Check event exists
    events = crud.get_all_match_events(db, limit=1)  # just to use session
    event = db.query(__import__("app.models.match_event", fromlist=["MatchEvent"]).MatchEvent).filter_by(id=match_event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail=f"Match event {match_event_id} not found")

    feedback = crud.create_reviewer_feedback(
        db=db,
        match_event_id=match_event_id,
        reviewer_decision=body.reviewer_decision.upper(),
        reviewer_id=body.reviewer_id,
        comments=body.comments,
    )

    logger.info(f"Reviewer feedback recorded: event_id={match_event_id}, decision={feedback.reviewer_decision}")

    return {
        "success": True,
        "feedback_id": feedback.id,
        "match_event_id": match_event_id,
        "reviewer_decision": feedback.reviewer_decision,
        "reviewed_at": feedback.reviewed_at,
    }


@router.get("/review/{match_event_id}/feedback")
def get_event_feedback(
    match_event_id: int,
    db: Session = Depends(get_db),
):
    """Retrieve all reviewer feedback entries for a specific match event."""
    feedback_list = crud.get_feedback_by_event(db, match_event_id=match_event_id)

    return {
        "match_event_id": match_event_id,
        "total_reviews": len(feedback_list),
        "feedback": [
            {
                "id": f.id,
                "reviewer_id": f.reviewer_id,
                "reviewer_decision": f.reviewer_decision,
                "comments": f.comments,
                "reviewed_at": f.reviewed_at,
            }
            for f in feedback_list
        ],
    }
