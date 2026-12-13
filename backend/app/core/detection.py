"""
core/detection.py
InsightFace FaceAnalysis wrapper.
Handles detection + 5-point landmark extraction + ArcFace embedding in one call.
buffalo_l model pack includes: RetinaFace (detection) + ArcFace (recognition).
"""

import cv2
import numpy as np
import insightface
from insightface.app import FaceAnalysis

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


class FaceDetector:
    """
    Wraps InsightFace FaceAnalysis.
    Single instance shared across the app (loaded once at startup).
    """

    def __init__(self):
        logger.info(f"Loading InsightFace model pack: {settings.MODEL_PACK}")
        self.app = FaceAnalysis(
            name=settings.MODEL_PACK,
            root=settings.UPLOAD_DIR.replace("uploads", "ml_models/insightface"),
        )
        # ctx_id=0 for GPU, ctx_id=-1 for CPU
        self.app.prepare(ctx_id=-1, det_size=(640, 640))
        logger.info("InsightFace FaceAnalysis ready")

    def detect(self, image: np.ndarray) -> list:
        """
        Detect all faces in an image.

        Args:
            image: BGR numpy array (as loaded by OpenCV)

        Returns:
            List of InsightFace Face objects. Each has:
                .bbox       — [x1, y1, x2, y2]
                .kps        — 5-point landmarks (eyes, nose, mouth corners)
                .det_score  — detection confidence
                .embedding  — 512-D ArcFace embedding (already computed)
        """
        faces = self.app.get(image)
        
        # Fallback for tightly cropped faces (where the image IS the bounding box)
        if not faces:
            h, w = image.shape[:2]
            pad_y, pad_x = int(h * 0.5), int(w * 0.5)
            # Add a neutral gray border to simulate a background
            padded = cv2.copyMakeBorder(image, pad_y, pad_y, pad_x, pad_x, cv2.BORDER_CONSTANT, value=[128, 128, 128])
            faces = self.app.get(padded)
            if faces:
                logger.info("Face detected after applying fallback padding")
                # Adjust coordinates back to the original unpadded image
                for f in faces:
                    f.bbox -= np.array([pad_x, pad_y, pad_x, pad_y])
                    f.kps -= np.array([pad_x, pad_y])

        logger.debug(f"Detected {len(faces)} face(s)")
        return faces

    def detect_largest(self, image: np.ndarray):
        """
        Detect all faces and return only the largest (by bbox area).
        Useful when a probe image contains multiple faces.

        Returns:
            Single Face object or None if no face found.
        """
        faces = self.detect(image)
        if not faces:
            return None
        largest = max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))
        return largest

    def detect_all(self, image: np.ndarray) -> list:
        """
        Detect all faces in an image and return ALL of them.
        Used by run_enrollment_pipeline() so that group photos can enroll
        every visible face under the same identity_id instead of silently
        dropping all but the largest one.

        Returns:
            List of InsightFace Face objects (may be empty if no face found).
        """
        faces = self.detect(image)
        logger.info(f"detect_all() found {len(faces)} face(s)")
        return faces
