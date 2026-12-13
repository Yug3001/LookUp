"""
tests/test_detection.py
Unit tests for face detection module.
Run: pytest tests/test_detection.py -v
"""

import numpy as np
import pytest


def make_blank_image(h=480, w=640):
    """Create a blank BGR image for testing."""
    return np.zeros((h, w, 3), dtype=np.uint8)


def test_detector_initializes():
    """FaceDetector should initialize without errors."""
    from app.core.detection import FaceDetector
    detector = FaceDetector()
    assert detector.app is not None


def test_detect_no_face_on_blank_image():
    """Blank image should return no faces."""
    from app.core.detection import FaceDetector
    detector = FaceDetector()
    image = make_blank_image()
    faces = detector.detect(image)
    assert isinstance(faces, list)
    assert len(faces) == 0


def test_detect_largest_returns_none_on_blank():
    """detect_largest should return None when no face is present."""
    from app.core.detection import FaceDetector
    detector = FaceDetector()
    image = make_blank_image()
    result = detector.detect_largest(image)
    assert result is None


def test_detect_returns_list():
    """detect() always returns a list, never raises on valid image."""
    from app.core.detection import FaceDetector
    detector = FaceDetector()
    image = np.random.randint(0, 255, (480, 640, 3), dtype=np.uint8)
    faces = detector.detect(image)
    assert isinstance(faces, list)
