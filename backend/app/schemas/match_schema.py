"""
schemas/match_schema.py
Pydantic schemas for match event history responses.
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel


class MatchEventResponse(BaseModel):
    id: int
    user_id: Optional[int]
    image_path: Optional[str]
    gallery_id: Optional[str]
    matched_identity: Optional[str]
    matched_identity_id: Optional[int]
    similarity_score: Optional[float]
    threshold_used: Optional[float]
    decision: str
    quality_score: Optional[float]
    model_version: Optional[str]
    timestamp: datetime

    class Config:
        from_attributes = True


class HistoryResponse(BaseModel):
    user_id: int
    total: int
    events: list[MatchEventResponse]
