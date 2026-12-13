"""
core/alignment.py
Aligns and crops a face using InsightFace's 5-point landmark normalization.
Output is a 112x112 RGB aligned face crop — standard ArcFace input size.
"""

import numpy as np
from insightface.utils import face_align

from app.utils.logger import get_logger

logger = get_logger(__name__)


class FaceAligner:
    """
    Uses InsightFace's norm_crop to produce a standardized aligned face crop.
    The 5-point landmarks (2 eyes, nose tip, 2 mouth corners) from RetinaFace
    are enough for coarse but reliable alignment.
    """

    def align(self, image: np.ndarray, face) -> np.ndarray:
        """
        Align and crop a face from the full image.

        Args:
            image: Full BGR image as numpy array
            face: InsightFace Face object with .kps (5-point landmarks)

        Returns:
            112x112 aligned BGR face crop as numpy array
        """
        aligned = face_align.norm_crop(image, landmark=face.kps)
        logger.debug(f"Face aligned — output shape: {aligned.shape}")
        return aligned
