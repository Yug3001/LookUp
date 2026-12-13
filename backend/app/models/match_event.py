"""
models/match_event.py
Audit log — every pipeline run gets a row here, regardless of outcome.
This also serves as the "upload history" data source for the user-facing gallery.
Append-only: no UPDATE or DELETE on this table (real audit requirement).
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.db.session import Base


class MatchEvent(Base):
    __tablename__ = "match_events"

    id = Column(Integer, primary_key=True, index=True)

    # Who uploaded
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # What was uploaded
    image_path = Column(String(512), nullable=True)  # path to saved probe image

    # Which gallery was searched
    gallery_id = Column(String(128), nullable=True, default="default")

    # Match result
    matched_identity = Column(String(255), nullable=True)       # person name if matched
    matched_identity_id = Column(Integer, nullable=True)        # gallery_identity.id if matched
    similarity_score = Column(Float, nullable=True)

    # Decision metadata
    threshold_used = Column(Float, nullable=True)
    decision = Column(String(64), nullable=False)  # MATCH | NO_MATCH | UNCERTAIN | REJECTED_QUALITY | NO_FACE

    # Quality
    quality_score = Column(Float, nullable=True)               # overall 0-1 quality score
    quality_detail = Column(Text, nullable=True)               # JSON string of per-metric scores (use Text for long JSON)

    # Versioning
    model_version = Column(String(32), nullable=True)

    # Timestamp — never updated
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="match_events")
    feedback = relationship("ReviewerFeedback", back_populates="match_event")
