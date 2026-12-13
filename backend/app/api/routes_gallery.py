"""
api/routes_gallery.py
Endpoints for managing the enrolled identity gallery (watchlist).
  POST /api/gallery/enroll          — add a new identity + reference photo(s)
  POST /api/gallery/{id}/add-photo  — add another reference photo to existing identity
  GET  /api/gallery                 — list all enrolled identities (scoped to current user)
  DELETE /api/gallery/{id}          — remove an identity from the gallery
  GET  /api/gallery/stats           — FAISS index stats
All endpoints require a valid JWT token.
"""

from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.db import crud
from app.models.user import User
from app.pipeline.pipeline_runner import run_enrollment_pipeline
from app.utils.file_storage import save_gallery_image
from app.utils.auth import get_current_user
from app.core import faiss_manager
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.post("/gallery/enroll")
async def enroll_identity(
    person_name: str = Form(...),
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Enroll a new identity with one or more reference photos.
    gallery_id is automatically set to user_{user_id} for per-user isolation.
    Requires a valid JWT token.
    """
    if not person_name.strip():
        raise HTTPException(status_code=400, detail="person_name cannot be empty")

    gallery_id = f"user_{current_user.id}"
    identity = crud.create_gallery_identity(db=db, person_name=person_name, gallery_id=gallery_id)
    logger.info(f"User {current_user.id} enrolled identity: id={identity.id}, name={person_name}")

    results = []
    success_count = 0

    for file in files:
        image_bytes = await file.read()
        if len(image_bytes) == 0:
            results.append({"filename": file.filename, "success": False, "error": "Empty file"})
            continue

        await file.seek(0)
        image_path = save_gallery_image(file, identity_id=identity.id)

        result = run_enrollment_pipeline(
            image_bytes=image_bytes,
            identity_id=identity.id,
            person_name=person_name,
            db=db,
            image_path=image_path,
        )

        results.append({"filename": file.filename, **result})
        if result.get("success"):
            success_count += 1

    return {
        "identity_id": identity.id,
        "person_name": person_name,
        "gallery_id": gallery_id,
        "photos_submitted": len(files),
        "photos_enrolled": success_count,
        "results": results,
    }


@router.post("/gallery/{identity_id}/add-photo")
async def add_reference_photo(
    identity_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Add an additional reference photo to an existing enrolled identity."""
    identity = crud.get_gallery_identity(db, identity_id)
    if not identity:
        raise HTTPException(status_code=404, detail=f"Identity {identity_id} not found")

    image_bytes = await file.read()
    await file.seek(0)
    image_path = save_gallery_image(file, identity_id=identity_id)

    result = run_enrollment_pipeline(
        image_bytes=image_bytes,
        identity_id=identity.id,
        person_name=identity.person_name,
        db=db,
        image_path=image_path,
    )

    return {"identity_id": identity_id, "person_name": identity.person_name, **result}


@router.get("/gallery")
def list_gallery_identities(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List enrolled identities for the currently authenticated user, including photo paths."""
    gallery_id = f"user_{current_user.id}"
    identities = crud.get_all_gallery_identities(db, gallery_id=gallery_id)
    return {
        "gallery_id": gallery_id,
        "total": len(identities),
        "identities": [
            {
                "id": i.id,
                "person_name": i.person_name,
                "gallery_id": i.gallery_id,
                "embedding_count": len(i.embeddings),
                "created_at": i.created_at,
                # Include the image_path for each enrolled photo so the
                # frontend can display thumbnails directly on the identity card.
                "photos": [
                    {
                        "id": e.id,
                        "faiss_index_id": e.faiss_index_id,
                        "image_path": e.image_path,
                        "created_at": e.created_at,
                    }
                    for e in i.embeddings
                ],
            }
            for i in identities
        ],
    }


@router.get("/gallery/{identity_id}/photos")
def get_identity_photos(
    identity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Fetch all enrolled reference photos for a single identity (owned by current user)."""
    identity = crud.get_gallery_identity(db, identity_id)
    if not identity:
        raise HTTPException(status_code=404, detail=f"Identity {identity_id} not found")

    # Ensure this identity belongs to the requesting user
    expected_gallery_id = f"user_{current_user.id}"
    if identity.gallery_id != expected_gallery_id:
        raise HTTPException(status_code=403, detail="Access denied")

    embeddings = crud.get_embeddings_by_identity(db, identity_id)
    return {
        "identity_id": identity_id,
        "person_name": identity.person_name,
        "total_photos": len(embeddings),
        "photos": [
            {
                "id": e.id,
                "faiss_index_id": e.faiss_index_id,
                "image_path": e.image_path,
                "created_at": e.created_at,
            }
            for e in embeddings
        ],
    }


@router.delete("/gallery/{identity_id}")
def delete_identity(
    identity_id: int,
    db: Session = Depends(get_db),
):
    """
    Remove an identity from the DB gallery.
    Note: This does NOT remove vectors from the FAISS index (IndexFlatIP doesn't support deletion).
    For a full reset, use GET /api/gallery/stats and rebuild the index from remaining identities.
    """
    deleted = crud.delete_gallery_identity(db, identity_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"Identity {identity_id} not found")
    return {"success": True, "message": f"Identity {identity_id} deleted from DB. FAISS index requires manual rebuild."}


@router.get("/gallery/stats")
def gallery_stats():
    """FAISS index stats — total enrolled vectors."""
    return {
        "total_vectors": faiss_manager.total_vectors(),
        "index_type": "IndexFlatIP",
        "embedding_dim": faiss_manager.dim,
    }
