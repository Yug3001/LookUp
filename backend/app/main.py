"""
main.py
FastAPI application entrypoint.
Creates all DB tables on startup, mounts all routers, configures CORS.

Run locally:
    uvicorn app.main:app --reload --port 8000
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.db.session import engine
from app.models.user import User
from app.models.match_event import MatchEvent
from app.models.reviewer_feedback import ReviewerFeedback
from app.models.gallery_identity import GalleryIdentity, GalleryEmbedding
from app.models.audit_log import AuditLog
from app.db.session import Base

from app.api.routes_auth import router as auth_router
from app.api.routes_upload import router as upload_router
from app.api.routes_gallery import router as gallery_router
from app.api.routes_history import router as history_router
from app.api.routes_review import router as review_router

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

# ─── Create all DB tables ─────────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)
logger.info("Database tables created/verified")

# ─── Ensure required directories exist ───────────────────────────────────────
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs("./data", exist_ok=True)

# ─── FastAPI app ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="LookUp",
    description="LookUp — Face detection, alignment, embedding, and gallery search API",
    version=settings.MODEL_VERSION,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
# TODO: restrict allow_origins to frontend URL in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Serve uploaded images as static files (for frontend thumbnail display) ───
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth_router,    prefix="/api", tags=["Auth"])
app.include_router(upload_router,  prefix="/api", tags=["Verification"])
app.include_router(gallery_router, prefix="/api", tags=["Gallery"])
app.include_router(history_router, prefix="/api", tags=["History"])
app.include_router(review_router,  prefix="/api", tags=["Review"])


@app.get("/", tags=["Health"])
def root():
    return {
        "service": "LookUp",
        "version": settings.MODEL_VERSION,
        "status": "running",
    }


@app.get("/health", tags=["Health"])
def health():
    from app.core import faiss_manager
    return {
        "status": "ok",
        "gallery_vectors": faiss_manager.total_vectors(),
        "model_version": settings.MODEL_VERSION,
    }
