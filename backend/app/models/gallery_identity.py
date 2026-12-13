"""
models/gallery_identity.py
Enrolled identities (the watchlist/gallery).
One identity → many embeddings (multiple reference photos per person).
At search time, if multiple FAISS hits share an identity_id, take the best score.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.session import Base


class GalleryIdentity(Base):
    __tablename__ = "gallery_identities"

    id = Column(Integer, primary_key=True, index=True)
    person_name = Column(String(255), nullable=False)
    gallery_id = Column(String(128), default="default", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # One identity → many embeddings
    embeddings = relationship("GalleryEmbedding", back_populates="identity", cascade="all, delete-orphan")


class GalleryEmbedding(Base):
    __tablename__ = "gallery_embeddings"

    id = Column(Integer, primary_key=True, index=True)
    identity_id = Column(Integer, ForeignKey("gallery_identities.id"), nullable=False)

    # Path to the reference image used to generate this embedding
    image_path = Column(String(512), nullable=True)

    # Position in FAISS index — used to map FAISS result back to identity
    faiss_index_id = Column(Integer, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    identity = relationship("GalleryIdentity", back_populates="embeddings")
