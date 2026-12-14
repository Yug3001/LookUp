"""
core/faiss_index.py
FAISS IndexFlatIP with L2 normalization = cosine similarity search.

Key design decisions:
  - normalize_L2 is applied to EVERY embedding before add() or search()
    (inner product on unit vectors == cosine similarity)
  - metadata (identity_id, person_name per FAISS position) is stored
    in a parallel JSON file since FAISS only stores float vectors
  - At search time, if multiple results share the same identity_id,
    the best (max) similarity score is returned for that identity
  - IndexFlatIP = exact search, no approximation — correct for gallery
    sizes up to ~100k. Switch to IndexIVFFlat if scaling to millions.
"""

import os
import json
import threading
import numpy as np
import faiss

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


class FaissIndexManager:
    """
    Manages the FAISS index lifecycle: create, persist, load, add, search.
    Single instance shared across the app via dependency injection.
    """

    def __init__(self):
        self.dim = settings.EMBEDDING_DIM
        self.index_path = settings.FAISS_INDEX_PATH
        self.metadata_path = settings.GALLERY_METADATA_PATH

        # metadata[i] corresponds to the i-th vector in the FAISS index
        self.metadata: list = []
        self.index: faiss.Index = None
        self._lock = threading.Lock()

        self._load_or_create()

    # ─── Init ─────────────────────────────────────────────────────────────────

    def _load_or_create(self):
        """Load existing index + metadata from disk, or create empty ones."""
        os.makedirs(os.path.dirname(self.index_path) if os.path.dirname(self.index_path) else ".", exist_ok=True)

        if os.path.exists(self.index_path) and os.path.exists(self.metadata_path):
            logger.info(f"Loading FAISS index from {self.index_path}")
            self.index = faiss.read_index(self.index_path)
            with open(self.metadata_path, "r") as f:
                self.metadata = json.load(f)
            logger.info(f"FAISS index loaded — {self.index.ntotal} vectors")
        else:
            logger.info("Creating new FAISS IndexFlatIP")
            self.index = faiss.IndexFlatIP(self.dim)
            self.metadata = []

    def _save(self):
        """Persist index and metadata to disk after every add."""
        os.makedirs(os.path.dirname(self.index_path) if os.path.dirname(self.index_path) else ".", exist_ok=True)
        faiss.write_index(self.index, self.index_path)
        with open(self.metadata_path, "w") as f:
            json.dump(self.metadata, f, indent=2)
        logger.debug("FAISS index and metadata saved to disk")

    # ─── Add ──────────────────────────────────────────────────────────────────

    def add(self, embedding: np.ndarray, identity_id: int, person_name: str) -> int:
        """
        Add a normalized embedding to the FAISS index.
        Returns the FAISS position (index ID) for storage in GalleryEmbedding.

        Args:
            embedding: Raw 512-D float32 ArcFace embedding (will be normalized here)
            identity_id: DB primary key of the GalleryIdentity
            person_name: Human-readable name for quick result display

        Returns:
            faiss_index_id (int) — position in the index
        """
        vec = embedding.reshape(1, -1).astype(np.float32)
        faiss.normalize_L2(vec)   # in-place L2 normalization for cosine similarity

        with self._lock:
            faiss_id = int(self.index.ntotal)
            self.index.add(vec)

            self.metadata.append({
                "faiss_id": faiss_id,
                "identity_id": identity_id,
                "person_name": person_name,
            })

            self._save()
        logger.info(f"Added embedding to FAISS — faiss_id={faiss_id}, identity_id={identity_id}, name={person_name}")
        return faiss_id

    # ─── Search ───────────────────────────────────────────────────────────────

    def search(
        self,
        embedding: np.ndarray,
        k: int = None,
        allowed_identity_ids: set = None,
    ) -> list:
        """
        Search the gallery for the top-K most similar identities.
        If multiple hits map to the same identity_id, keeps only the best score.

        Args:
            embedding: Raw 512-D float32 ArcFace embedding (will be normalized here)
            k: Number of nearest neighbors to retrieve (default: settings.TOP_K_RESULTS)
            allowed_identity_ids: Optional set of identity IDs to scope the search to

        Returns:
            List of dicts sorted by similarity_score descending:
            [{"identity_id": int, "person_name": str, "similarity_score": float}, ...]
        """
        if k is None:
            k = settings.TOP_K_RESULTS

        if allowed_identity_ids is not None and len(allowed_identity_ids) == 0:
            return []

        vec = embedding.reshape(1, -1).astype(np.float32)
        faiss.normalize_L2(vec)   # normalize probe same as gallery vectors

        with self._lock:
            if self.index.ntotal == 0:
                logger.warning("FAISS index is empty — no gallery enrolled yet")
                return []

            # Search the full index when filtering by gallery so per-user matches aren't crowded out
            k_actual = self.index.ntotal if allowed_identity_ids is not None else min(k, self.index.ntotal)
            distances, indices = self.index.search(vec, k_actual)

            raw_results = []
            for score, idx in zip(distances[0], indices[0]):
                if idx == -1:
                    continue
                meta = self.metadata[idx]
                if allowed_identity_ids is not None and meta["identity_id"] not in allowed_identity_ids:
                    continue
                raw_results.append({
                    "faiss_id": int(idx),
                    "identity_id": meta["identity_id"],
                    "person_name": meta["person_name"],
                    "similarity_score": float(score),
                })

        # Deduplicate: one identity → keep best score
        best_per_identity: dict = {}
        for result in raw_results:
            iid = result["identity_id"]
            if iid not in best_per_identity or result["similarity_score"] > best_per_identity[iid]["similarity_score"]:
                best_per_identity[iid] = result

        final = sorted(best_per_identity.values(), key=lambda x: x["similarity_score"], reverse=True)[:k]
        logger.debug(f"FAISS search returned {len(final)} unique identity matches")
        return final

    # ─── Utilities ────────────────────────────────────────────────────────────

    def total_vectors(self) -> int:
        """Total number of embedding vectors in the index."""
        with self._lock:
            return int(self.index.ntotal)

    def reset(self):
        """Clear the entire index. Use with caution — destructive."""
        with self._lock:
            self.index = faiss.IndexFlatIP(self.dim)
            self.metadata = []
            self._save()
        logger.warning("FAISS index has been reset (all vectors removed)")
