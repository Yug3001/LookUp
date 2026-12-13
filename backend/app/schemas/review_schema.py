"""
schemas/review_schema.py
Pydantic schemas for reviewer feedback endpoints.
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel


class ReviewDecisionRequest(BaseModel):
    reviewer_decision: str   # CONFIRM | REJECT | UNCERTAIN
    comments: Optional[str] = None
    reviewer_id: Optional[int] = None   # stub — will be real user_id after auth


class ReviewFeedbackResponse(BaseModel):
    id: int
    match_event_id: int
    reviewer_id: Optional[int]
    reviewer_decision: str
    comments: Optional[str]
    reviewed_at: datetime

    class Config:
        from_attributes = True


class GalleryIdentityResponse(BaseModel):
    id: int
    person_name: str
    gallery_id: str
    embedding_count: int = 0

    class Config:
        from_attributes = True
