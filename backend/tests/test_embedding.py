"""
tests/test_embedding.py
Unit tests for embedding generation and FAISS normalization.
Run: pytest tests/test_embedding.py -v
"""

import numpy as np
import pytest
import faiss


def make_random_embedding(dim=512) -> np.ndarray:
    """Generate a random unnormalized float32 embedding."""
    vec = np.random.randn(dim).astype(np.float32)
    return vec


def test_normalize_l2_produces_unit_vector():
    """After normalize_L2, embedding norm should be 1.0 (within floating point tolerance)."""
    vec = make_random_embedding(512)
    vec_2d = vec.reshape(1, -1)
    faiss.normalize_L2(vec_2d)
    norm = np.linalg.norm(vec_2d[0])
    assert abs(norm - 1.0) < 1e-5, f"Norm after normalization: {norm} (expected ~1.0)"


def test_normalized_inner_product_equals_cosine():
    """
    Inner product of two normalized vectors should equal their cosine similarity.
    This validates our use of IndexFlatIP as cosine similarity search.
    """
    a = make_random_embedding(512)
    b = make_random_embedding(512)

    # Cosine similarity via numpy
    cosine_sim = np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

    # Normalize both
    a_2d = a.reshape(1, -1)
    b_2d = b.reshape(1, -1)
    faiss.normalize_L2(a_2d)
    faiss.normalize_L2(b_2d)

    inner_product = float(np.dot(a_2d[0], b_2d[0]))

    assert abs(inner_product - cosine_sim) < 1e-5, (
        f"Inner product ({inner_product:.6f}) != cosine similarity ({cosine_sim:.6f})"
    )


def test_faiss_index_flat_ip_search():
    """
    FaissIndexManager should correctly add vectors and return the most similar one.
    """
    from app.core.faiss_index import FaissIndexManager
    import tempfile, os, json

    # Use temp paths for test index
    with tempfile.TemporaryDirectory() as tmpdir:
        index_path = os.path.join(tmpdir, "test_index.bin")
        meta_path = os.path.join(tmpdir, "test_meta.json")

        manager = FaissIndexManager.__new__(FaissIndexManager)
        manager.dim = 512
        manager.index_path = index_path
        manager.metadata_path = meta_path
        manager.metadata = []
        manager.index = faiss.IndexFlatIP(512)

        # Add known vector
        known_vec = np.ones(512, dtype=np.float32)
        manager.add(known_vec.copy(), identity_id=1, person_name="Alice")

        # Search with same vector — should get similarity ~1.0
        results = manager.search(known_vec.copy(), k=1)
        assert len(results) == 1
        assert results[0]["person_name"] == "Alice"
        assert results[0]["similarity_score"] > 0.99


def test_embedding_generator_validates_shape():
    """EmbeddingGenerator should raise ValueError if embedding has wrong dim."""
    from app.core.embedding import EmbeddingGenerator

    class FakeFace:
        embedding = np.ones(256, dtype=np.float32)   # wrong dim

    gen = EmbeddingGenerator()
    with pytest.raises(ValueError, match="dimension"):
        gen.generate(FakeFace())


def test_embedding_generator_returns_float32():
    """EmbeddingGenerator should always return float32 array of shape (512,)."""
    from app.core.embedding import EmbeddingGenerator

    class FakeFace:
        embedding = np.random.randn(512).astype(np.float64)   # float64 input

    gen = EmbeddingGenerator()
    result = gen.generate(FakeFace())
    assert result.dtype == np.float32
    assert result.shape == (512,)
