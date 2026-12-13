"""
schemas/upload_schema.py
Pydantic schemas for upload/verify request and response.
"""

from typing import Optional, List
from pydantic import BaseModel


class QualityScores(BaseModel):
    blur: float
    brightness: float
    contrast: float
    resolution: float
    pose: float
    occlusion: float
    noise: float
    overall: float
    passed: bool


class TopCandidate(BaseModel):
    identity_id: int
    person_name: str
    similarity_score: float


class VerifyResponse(BaseModel):
    success: bool
    decision: str                          # MATCH | NO_MATCH | UNCERTAIN | REJECTED_QUALITY | NO_FACE
    similarity_score: Optional[float]
    matched_identity: Optional[str]
    matched_identity_id: Optional[int]
    confidence_score: Optional[float]
    quality_scores: Optional[QualityScores]
    top_candidates: List[TopCandidate] = []
    match_event_id: int
    threshold_used: float
    message: str
