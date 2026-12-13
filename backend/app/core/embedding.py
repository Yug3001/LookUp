"""
core/embedding.py
Extracts the 512-D ArcFace embedding from an InsightFace Face object.
InsightFace's FaceAnalysis pipeline already computes the embedding
during the detect() call — this module just extracts and validates it.
"""

import numpy as np

from app.utils.logger import get_logger

logger = get_logger(__name__)

EXPECTED_DIM = 512


class EmbeddingGenerator:
    """
    Extracts and validates 512-D ArcFace embeddings from InsightFace face objects.
    No model loading here — the embedding is already computed by FaceDetector.
    """

    def generate(self, face) -> np.ndarray:
        """
        Extract the 512-D ArcFace embedding from a detected face object.

        Args:
            face: InsightFace Face object with .embedding attribute

        Returns:
            float32 numpy array of shape (512,)

        Raises:
            ValueError: if embedding is missing or wrong shape
        """
        if face.embedding is None:
            raise ValueError("InsightFace face object has no embedding. Ensure recognition model is loaded.")

        embedding = face.embedding.astype(np.float32)

        if embedding.shape[0] != EXPECTED_DIM:
            raise ValueError(f"Unexpected embedding dimension: {embedding.shape[0]} (expected {EXPECTED_DIM})")

        logger.debug(f"Embedding extracted — shape: {embedding.shape}, norm: {np.linalg.norm(embedding):.4f}")
        return embedding
