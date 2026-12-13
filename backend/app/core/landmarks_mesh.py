"""
core/landmarks_mesh.py
MediaPipe Face Landmarker wrapper — updated for mediapipe 0.10.x Tasks API.

mediapipe 0.10+ dropped the legacy mp.solutions API.
This module uses the new FaceLandmarker Tasks API instead.

Returns 478-point landmarks used by quality.py for:
  - Pose angle estimation (head yaw/pitch from geometric relationships)
  - Occlusion detection (mouth/jaw landmark visibility → masked face flag)
  - Eye region extraction (periocular fallback for masked faces)
"""

import os
import urllib.request
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision

from app.utils.logger import get_logger

logger = get_logger(__name__)

# Path to download the face landmarker model
_MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "ml_models", "mediapipe")
_MODEL_PATH = os.path.join(_MODEL_DIR, "face_landmarker.task")
_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task"


def _ensure_model():
    """Download the face landmarker .task file if not already present."""
    os.makedirs(_MODEL_DIR, exist_ok=True)
    if not os.path.exists(_MODEL_PATH):
        logger.info(f"Downloading MediaPipe face_landmarker.task model to {_MODEL_PATH} ...")
        urllib.request.urlretrieve(_MODEL_URL, _MODEL_PATH)
        logger.info("MediaPipe face_landmarker.task downloaded successfully.")
    else:
        logger.info(f"MediaPipe model already exists at {_MODEL_PATH}")


class LandmarkExtractor:
    """
    Wraps MediaPipe FaceLandmarker (Tasks API) for static image landmark detection.
    Compatible with mediapipe >= 0.10.x.
    Single instance shared across the app.
    """

    def __init__(self):
        logger.info("Initializing MediaPipe Face Landmarker (Tasks API)")
        _ensure_model()

        base_options = mp_python.BaseOptions(model_asset_path=_MODEL_PATH)
        options = mp_vision.FaceLandmarkerOptions(
            base_options=base_options,
            output_face_blendshapes=False,
            output_facial_transformation_matrixes=False,
            num_faces=1,
            min_face_detection_confidence=0.5,
            min_face_presence_confidence=0.5,
            min_tracking_confidence=0.5,
            running_mode=mp_vision.RunningMode.IMAGE,
        )
        self.detector = mp_vision.FaceLandmarker.create_from_options(options)
        logger.info("MediaPipe Face Landmarker ready")

    def extract(self, aligned_face: np.ndarray):
        """
        Extract 478-point landmarks from an aligned face crop.

        Args:
            aligned_face: 112x112 BGR numpy array from FaceAligner

        Returns:
            List of 478 NormalizedLandmark objects (each has .x, .y, .z)
            or None if no face detected by MediaPipe.
        """
        # Tasks API expects RGB MediaPipe Image
        rgb = cv2.cvtColor(aligned_face, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        result = self.detector.detect(mp_image)

        if not result.face_landmarks:
            logger.warning("MediaPipe Face Landmarker: no landmarks detected on aligned crop")
            return None

        landmarks = result.face_landmarks[0]
        logger.debug(f"Extracted {len(landmarks)} landmarks via MediaPipe")
        return landmarks

    def get_region_coords(self, landmarks, indices: list, image_shape: tuple) -> np.ndarray:
        """
        Convert normalized landmark coordinates for specific indices to pixel coords.

        Args:
            landmarks: MediaPipe landmark list (NormalizedLandmark objects with .x .y .z)
            indices: List of landmark indices to extract
            image_shape: (height, width) of the image

        Returns:
            numpy array of shape (N, 2) with pixel coordinates
        """
        h, w = image_shape[:2]
        coords = []
        for i in indices:
            if i < len(landmarks):
                lm = landmarks[i]
                coords.append([lm.x * w, lm.y * h])
        return np.array(coords, dtype=np.float32)
