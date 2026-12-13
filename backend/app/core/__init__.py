"""
core/__init__.py
Singleton instances of all heavy models.
Loaded once at application startup — not re-initialized per request.
Import these in pipeline_runner.py and route handlers.
"""

from app.core.detection import FaceDetector
from app.core.alignment import FaceAligner
from app.core.landmarks_mesh import LandmarkExtractor
from app.core.quality import QualityScorer
from app.core.embedding import EmbeddingGenerator
from app.core.faiss_index import FaissIndexManager
from app.core.threshold import ThresholdDecider

# Singletons — initialized once
face_detector = FaceDetector()
face_aligner = FaceAligner()
landmark_extractor = LandmarkExtractor()
quality_scorer = QualityScorer()
embedding_generator = EmbeddingGenerator()
faiss_manager = FaissIndexManager()
threshold_decider = ThresholdDecider()
