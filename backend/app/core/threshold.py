"""
core/threshold.py
Converts a cosine similarity score into a match decision.

Decision zones:
  score >= MATCH_THRESHOLD              → MATCH
  UNCERTAIN_LOWER <= score < MATCH_THRESHOLD → UNCERTAIN → routes to reviewer queue
  score < UNCERTAIN_LOWER               → NO_MATCH

These thresholds are calibrated via ROC curve analysis in:
  notebooks/threshold_tuning.ipynb

Different use cases need different thresholds:
  - Access control (low FAR): raise MATCH_THRESHOLD (e.g. 0.65)
  - Investigative lead (high recall): lower UNCERTAIN_LOWER (e.g. 0.30)
"""

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

# ─── Decision constants (used everywhere as string literals) ──────────────────
DECISION_MATCH = "MATCH"
DECISION_NO_MATCH = "NO_MATCH"
DECISION_UNCERTAIN = "UNCERTAIN"
DECISION_REJECTED_QUALITY = "REJECTED_QUALITY"
DECISION_NO_FACE = "NO_FACE"


class ThresholdDecider:
    """
    Applies configurable thresholds to a similarity score to produce a decision.
    """

    def __init__(self):
        self.match_threshold = settings.MATCH_THRESHOLD
        self.uncertain_lower = settings.UNCERTAIN_LOWER

    def decide(self, similarity_score: float) -> str:
        """
        Convert similarity score to a decision string.

        Args:
            similarity_score: Cosine similarity in range [-1, 1], typically [0, 1] for faces

        Returns:
            One of: MATCH | NO_MATCH | UNCERTAIN
        """
        if similarity_score >= self.match_threshold:
            decision = DECISION_MATCH
        elif similarity_score >= self.uncertain_lower:
            decision = DECISION_UNCERTAIN
        else:
            decision = DECISION_NO_MATCH

        logger.debug(
            f"Threshold decision: score={similarity_score:.4f} "
            f"(match>={self.match_threshold}, uncertain>={self.uncertain_lower}) "
            f"→ {decision}"
        )
        return decision

    def get_thresholds(self) -> dict:
        """Return current threshold config — useful for API transparency."""
        return {
            "match_threshold": self.match_threshold,
            "uncertain_lower": self.uncertain_lower,
        }
