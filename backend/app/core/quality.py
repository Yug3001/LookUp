"""
core/quality.py
Computes 7 quality metrics on the aligned face crop using OpenCV + MediaPipe landmarks.
All metrics are normalized to [0, 1] where 1.0 = best quality.
Overall score is a weighted average. If overall < QUALITY_PASS_THRESHOLD → pipeline rejects.

Metrics:
  1. Blur         — Laplacian variance on grayscale crop
  2. Brightness   — Mean pixel intensity, penalized if too dark or too bright
  3. Contrast     — Standard deviation of grayscale pixel values
  4. Resolution   — Minimum dimension check (aligned crop is 112x112, but checks original)
  5. Pose         — Yaw proxy using nose tip vs eye center horizontal offset (MediaPipe)
  6. Occlusion    — Mouth/jaw landmark z-depth variance; low variance → likely masked
  7. Noise        — Difference between raw and Gaussian-blurred image (high diff = noisy)
"""

import cv2
import numpy as np
from typing import Optional

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

# ─── MediaPipe landmark indices ───────────────────────────────────────────────
NOSE_TIP = 1
LEFT_EYE_CENTER = 468    # iris center (requires refine_landmarks=True)
RIGHT_EYE_CENTER = 473   # iris center (requires refine_landmarks=True)
MOUTH_INDICES = [61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318]
JAW_INDICES = [152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127]

# Metric weights for overall score
WEIGHTS = {
    "blur": 0.25,
    "brightness": 0.15,
    "contrast": 0.10,
    "resolution": 0.10,
    "pose": 0.20,
    "occlusion": 0.15,
    "noise": 0.05,
}


class QualityScorer:
    """
    Computes per-metric and overall quality scores for a face crop.
    Initialized once; stateless scoring methods can be called per-request.
    """

    def __init__(self):
        self.blur_threshold = settings.BLUR_THRESHOLD
        self.min_brightness = settings.MIN_BRIGHTNESS
        self.max_brightness = settings.MAX_BRIGHTNESS
        self.max_pose_angle = settings.MAX_POSE_ANGLE
        self.min_resolution = settings.MIN_RESOLUTION
        self.pass_threshold = settings.QUALITY_PASS_THRESHOLD

    # ─── Individual metrics ───────────────────────────────────────────────────

    def _blur(self, gray: np.ndarray) -> float:
        """Laplacian variance. Higher = sharper. Normalized to 0-1."""
        variance = cv2.Laplacian(gray, cv2.CV_64F).var()
        return float(min(variance / self.blur_threshold, 1.0))

    def _brightness(self, gray: np.ndarray) -> float:
        """Mean pixel intensity. Penalizes too dark (<40) or overexposed (>220)."""
        mean = float(np.mean(gray))
        if mean < self.min_brightness or mean > self.max_brightness:
            return 0.0
        optimal = (self.min_brightness + self.max_brightness) / 2.0
        return float(1.0 - abs(mean - optimal) / (optimal - self.min_brightness))

    def _contrast(self, gray: np.ndarray) -> float:
        """Std deviation of pixel values. Low std = flat/washed-out image."""
        std = float(np.std(gray))
        return float(min(std / 64.0, 1.0))

    def _resolution(self, image: np.ndarray) -> float:
        """Check minimum dimension against minimum acceptable resolution."""
        h, w = image.shape[:2]
        min_dim = min(h, w)
        return 1.0 if min_dim >= self.min_resolution else float(min_dim / self.min_resolution)

    def _noise(self, gray: np.ndarray) -> float:
        """High-frequency noise estimate: difference from Gaussian blur."""
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        noise_std = float(np.std(gray.astype(np.float32) - blurred.astype(np.float32)))
        return float(max(0.0, 1.0 - noise_std / 30.0))

    def _pose(self, landmarks, image_shape: tuple) -> float:
        """
        Yaw estimation proxy using MediaPipe landmarks.
        Measures horizontal offset of nose tip vs midpoint between eye centers.
        Large offset → head is turned → lower score.
        """
        if landmarks is None:
            return 0.5   # unknown pose, neutral score
        h, w = image_shape[:2]

        try:
            nose_x = landmarks[NOSE_TIP].x * w
            left_x = landmarks[LEFT_EYE_CENTER].x * w
            right_x = landmarks[RIGHT_EYE_CENTER].x * w
            eye_center_x = (left_x + right_x) / 2.0
            eye_dist = abs(right_x - left_x) + 1e-6
            yaw_ratio = abs(nose_x - eye_center_x) / eye_dist
            score = float(max(0.0, 1.0 - yaw_ratio / self.max_pose_angle))
        except (IndexError, AttributeError) as e:
            logger.warning(f"Pose estimation failed: {e}")
            score = 0.5

        return score

    def _occlusion(self, landmarks) -> float:
        """
        Occlusion detection using mouth/jaw landmark z-coordinates.
        If the lower face is masked, those landmarks cluster at a similar z-depth
        (MediaPipe still estimates them but with low confidence / unusual depth).
        Low variance in z-coords of mouth region → likely masked.
        Returns 1.0 = clear face, 0.0 = likely masked/occluded.
        """
        if landmarks is None:
            return 0.5

        try:
            z_values = [landmarks[i].z for i in MOUTH_INDICES if i < len(landmarks)]
            if not z_values:
                return 0.5
            z_variance = float(np.var(z_values))
            # Higher variance = more natural mouth geometry = less occluded
            score = float(min(z_variance * 5000, 1.0))
        except (IndexError, AttributeError) as e:
            logger.warning(f"Occlusion scoring failed: {e}")
            score = 0.5

        return score

    # ─── Main entry point ─────────────────────────────────────────────────────

    def compute(self, image: np.ndarray, landmarks) -> dict:
        """
        Compute all quality metrics on an aligned face crop.

        Args:
            image: Aligned BGR face crop (112x112)
            landmarks: MediaPipe 478-point landmark list or None

        Returns:
            dict with per-metric scores + overall score + pass/fail boolean
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        scores = {
            "blur":       self._blur(gray),
            "brightness": self._brightness(gray),
            "contrast":   self._contrast(gray),
            "resolution": self._resolution(image),
            "pose":       self._pose(landmarks, image.shape),
            "occlusion":  self._occlusion(landmarks),
            "noise":      self._noise(gray),
        }

        overall = sum(WEIGHTS[k] * v for k, v in scores.items())
        scores["overall"] = round(float(overall), 4)
        scores["passed"] = overall >= self.pass_threshold

        logger.debug(f"Quality scores: {scores}")
        return scores
