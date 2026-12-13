"""
models/reviewer_feedback.py
Human reviewer decisions on UNCERTAIN match events.
Closes the feedback loop: reviewer confirms/rejects borderline matches.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.db.session import Base


class ReviewerFeedback(Base):
    __tablename__ = "reviewer_feedback"

    id = Column(Integer, primary_key=True, index=True)

    match_event_id = Column(Integer, ForeignKey("match_events.id"), nullable=False)

    # Stub reviewer — will be replaced with real user FK after auth is added
    reviewer_id = Column(Integer, nullable=True)

    # CONFIRM | REJECT | UNCERTAIN
    reviewer_decision = Column(String(64), nullable=False)

    comments = Column(Text, nullable=True)

    reviewed_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    match_event = relationship("MatchEvent", back_populates="feedback")
