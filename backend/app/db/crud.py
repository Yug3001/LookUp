"""
db/crud.py
All database insert/query helpers.
Route handlers and pipeline_runner call these — never raw SQL outside this file.
"""

import json
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.match_event import MatchEvent
from app.models.audit_log import AuditLog
from app.models.reviewer_feedback import ReviewerFeedback
from app.models.gallery_identity import GalleryIdentity, GalleryEmbedding


# ──────────────────────── USER ────────────────────────

def get_or_create_stub_user(db: Session, user_id: int = 1) -> User:
    """Get stub user (for pre-auth phase). Creates user_id=1 if not exists."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        user = User(id=user_id, username="stub_user")
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


# ──────────────────────── MATCH EVENTS (AUDIT LOG) ────────────────────────

def create_match_event(
    db: Session,
    user_id: int,
    decision: str,
    image_path: Optional[str] = None,
    gallery_id: Optional[str] = "default",
    matched_identity: Optional[str] = None,
    matched_identity_id: Optional[int] = None,
    similarity_score: Optional[float] = None,
    threshold_used: Optional[float] = None,
    quality_score: Optional[float] = None,
    quality_detail: Optional[dict] = None,
    model_version: Optional[str] = None,
) -> MatchEvent:
    """Insert a match_event row and a mirror audit_log row (so the audit_logs
    table in MySQL is also populated for every verification run)."""
    now = datetime.utcnow()
    event = MatchEvent(
        user_id=user_id,
        image_path=image_path,
        gallery_id=gallery_id,
        matched_identity=matched_identity,
        matched_identity_id=matched_identity_id,
        similarity_score=similarity_score,
        threshold_used=threshold_used,
        decision=decision,
        quality_score=quality_score,
        quality_detail=json.dumps(quality_detail) if quality_detail else None,
        model_version=model_version,
        timestamp=now,
    )
    db.add(event)

    # ── Mirror into audit_logs so the table is always populated ──────────────
    # action = "verification" | detail = JSON with decision + matched identity
    audit_detail = json.dumps({
        "decision": decision,
        "matched_identity": matched_identity,
        "similarity_score": round(similarity_score, 4) if similarity_score is not None else None,
        "quality_score": round(quality_score, 4) if quality_score is not None else None,
        "image_path": image_path,
    })
    audit = AuditLog(
        user_id=user_id,
        action="verification",
        detail=audit_detail,
        timestamp=now,
    )
    db.add(audit)

    db.commit()
    db.refresh(event)
    return event


def get_match_events_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 50) -> List[MatchEvent]:
    """Fetch upload history for a specific user — used by /users/{user_id}/history."""
    return (
        db.query(MatchEvent)
        .filter(MatchEvent.user_id == user_id)
        .order_by(MatchEvent.timestamp.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_all_match_events(db: Session, skip: int = 0, limit: int = 100) -> List[MatchEvent]:
    """Fetch all match events for admin audit log view."""
    return (
        db.query(MatchEvent)
        .order_by(MatchEvent.timestamp.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_uncertain_events(db: Session, skip: int = 0, limit: int = 50) -> List[MatchEvent]:
    """Fetch UNCERTAIN events pending human review."""
    return (
        db.query(MatchEvent)
        .filter(MatchEvent.decision == "UNCERTAIN")
        .order_by(MatchEvent.timestamp.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# ──────────────────────── REVIEWER FEEDBACK ────────────────────────

def create_reviewer_feedback(
    db: Session,
    match_event_id: int,
    reviewer_decision: str,
    reviewer_id: Optional[int] = None,
    comments: Optional[str] = None,
) -> ReviewerFeedback:
    """Record a reviewer's confirm/reject decision on a borderline match."""
    feedback = ReviewerFeedback(
        match_event_id=match_event_id,
        reviewer_id=reviewer_id,
        reviewer_decision=reviewer_decision,
        comments=comments,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


def get_feedback_by_event(db: Session, match_event_id: int) -> List[ReviewerFeedback]:
    return db.query(ReviewerFeedback).filter(ReviewerFeedback.match_event_id == match_event_id).all()


# ──────────────────────── GALLERY IDENTITY ────────────────────────

def create_gallery_identity(db: Session, person_name: str, gallery_id: str = "default") -> GalleryIdentity:
    identity = GalleryIdentity(person_name=person_name, gallery_id=gallery_id)
    db.add(identity)
    db.commit()
    db.refresh(identity)
    return identity


def get_gallery_identity(db: Session, identity_id: int) -> Optional[GalleryIdentity]:
    return db.query(GalleryIdentity).filter(GalleryIdentity.id == identity_id).first()


def get_all_gallery_identities(db: Session, gallery_id: str = "default") -> List[GalleryIdentity]:
    return db.query(GalleryIdentity).filter(GalleryIdentity.gallery_id == gallery_id).all()


def delete_gallery_identity(db: Session, identity_id: int) -> bool:
    identity = db.query(GalleryIdentity).filter(GalleryIdentity.id == identity_id).first()
    if not identity:
        return False
    db.delete(identity)
    db.commit()
    return True


# ──────────────────────── GALLERY EMBEDDING ────────────────────────

def create_gallery_embedding(
    db: Session,
    identity_id: int,
    faiss_index_id: int,
    image_path: Optional[str] = None,
) -> GalleryEmbedding:
    embedding = GalleryEmbedding(
        identity_id=identity_id,
        faiss_index_id=faiss_index_id,
        image_path=image_path,
    )
    db.add(embedding)
    db.commit()
    db.refresh(embedding)
    return embedding


def get_embeddings_by_identity(db: Session, identity_id: int) -> List[GalleryEmbedding]:
    return db.query(GalleryEmbedding).filter(GalleryEmbedding.identity_id == identity_id).all()


def get_embedding_by_faiss_id(db: Session, faiss_index_id: int) -> Optional[GalleryEmbedding]:
    """Fetch the GalleryEmbedding row that corresponds to a specific FAISS vector position.
    Used by the verification pipeline to attach the matched reference photo path to results."""
    return db.query(GalleryEmbedding).filter(GalleryEmbedding.faiss_index_id == faiss_index_id).first()
