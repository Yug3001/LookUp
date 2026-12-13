"""
tests/test_pipeline.py
Unit tests for quality scoring and pipeline error branches.
Run: pytest tests/test_pipeline.py -v
"""

import numpy as np
import pytest
import cv2


def make_gray_image(brightness=128, h=112, w=112):
    """Create a flat-color BGR image for controlled quality testing."""
    img = np.full((h, w, 3), brightness, dtype=np.uint8)
    return img


def make_noisy_image(h=112, w=112):
    return np.random.randint(0, 255, (h, w, 3), dtype=np.uint8)


# ─── Quality Scorer Tests ─────────────────────────────────────────────────────

def test_quality_scorer_returns_all_metrics():
    """QualityScorer.compute should return all expected metric keys."""
    from app.core.quality import QualityScorer
    scorer = QualityScorer()
    image = make_gray_image(brightness=128)
    scores = scorer.compute(image, landmarks=None)

    expected_keys = {"blur", "brightness", "contrast", "resolution", "pose", "occlusion", "noise", "overall", "passed"}
    assert expected_keys.issubset(set(scores.keys()))


def test_quality_scorer_dark_image_fails_brightness():
    """Very dark image should have low brightness score."""
    from app.core.quality import QualityScorer
    scorer = QualityScorer()
    image = make_gray_image(brightness=10)   # very dark
    scores = scorer.compute(image, landmarks=None)
    assert scores["brightness"] == 0.0


def test_quality_scorer_bright_image_fails_brightness():
    """Overexposed image should have low brightness score."""
    from app.core.quality import QualityScorer
    scorer = QualityScorer()
    image = make_gray_image(brightness=250)   # overexposed
    scores = scorer.compute(image, landmarks=None)
    assert scores["brightness"] == 0.0


def test_quality_scorer_small_image_fails_resolution():
    """Image below minimum resolution should score < 1.0 on resolution."""
    from app.core.quality import QualityScorer
    scorer = QualityScorer()
    image = make_gray_image(h=30, w=30)   # too small
    scores = scorer.compute(image, landmarks=None)
    assert scores["resolution"] < 1.0


def test_quality_scorer_overall_is_float():
    """Overall score should be a float between 0 and 1."""
    from app.core.quality import QualityScorer
    scorer = QualityScorer()
    image = make_gray_image(brightness=128)
    scores = scorer.compute(image, landmarks=None)
    assert isinstance(scores["overall"], float)
    assert 0.0 <= scores["overall"] <= 1.0


# ─── Threshold Decider Tests ──────────────────────────────────────────────────

def test_threshold_match():
    """Score above match threshold → MATCH."""
    from app.core.threshold import ThresholdDecider, DECISION_MATCH
    decider = ThresholdDecider()
    assert decider.decide(0.90) == DECISION_MATCH


def test_threshold_no_match():
    """Score below uncertain lower → NO_MATCH."""
    from app.core.threshold import ThresholdDecider, DECISION_NO_MATCH
    decider = ThresholdDecider()
    assert decider.decide(0.10) == DECISION_NO_MATCH


def test_threshold_uncertain():
    """Score between uncertain_lower and match_threshold → UNCERTAIN."""
    from app.core.threshold import ThresholdDecider, DECISION_UNCERTAIN
    decider = ThresholdDecider()
    # Default: uncertain_lower=0.40, match_threshold=0.55
    assert decider.decide(0.47) == DECISION_UNCERTAIN


# ─── Pipeline Error Branch Tests ──────────────────────────────────────────────

def test_pipeline_rejects_corrupt_image():
    """Pipeline should return NO_FACE decision for undecodable image bytes."""
    from unittest.mock import MagicMock
    from app.pipeline.pipeline_runner import run_verification_pipeline
    from app.core.threshold import DECISION_NO_FACE

    db = MagicMock()
    db.query.return_value.filter.return_value.first.return_value = MagicMock(id=1)

    result = run_verification_pipeline(
        image_bytes=b"not_an_image",
        db=db,
        user_id=1,
    )
    assert result["decision"] == DECISION_NO_FACE
    assert result["success"] is False
