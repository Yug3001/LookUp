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
from typing import List, Optional

from app.db.session import get_db
from app.db import crud
from app.models.user import User
from app.pipeline.pipeline_runner import run_enrollment_pipeline
from app.utils.file_storage import (
    save_gallery_image,
    normalize_media_path,
    remove_file_if_exists,
)
from app.utils.auth import get_current_user
from app.core import faiss_manager
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


def _unique_gallery_photos(embeddings) -> list[dict]:
    """Return deduplicated, URL-normalized photo entries preserving insertion order."""
    photos = []
    seen_paths = set()
    for e in embeddings:
        norm_path = normalize_media_path(e.image_path)
        key = norm_path or f"id:{e.id}"
        if key in seen_paths:
            continue
        seen_paths.add(key)
        photos.append({
            "id": e.id,
            "faiss_index_id": e.faiss_index_id,
            "image_path": norm_path,
            "created_at": e.created_at,
        })
    return photos


async def _enroll_uploaded_files(
    files: List[UploadFile],
    identity_id: int,
    person_name: str,
    db: Session,
) -> tuple[list[dict], int, list[str]]:
    """Save and run face enrollment for a batch of uploaded files."""
    results = []
    success_count = 0
    saved_paths: list[str] = []

    for file in files:
        image_bytes = await file.read()
        if len(image_bytes) == 0:
            results.append({"filename": file.filename, "success": False, "error": "Empty file"})
            continue

        image_path = save_gallery_image(file, identity_id=identity_id, content=image_bytes)
        saved_paths.append(image_path)

        result = run_enrollment_pipeline(
            image_bytes=image_bytes,
            identity_id=identity_id,
            person_name=person_name,
            db=db,
            image_path=image_path,
        )

        if not result.get("success"):
            remove_file_if_exists(image_path)
        else:
            success_count += 1

        results.append({"filename": file.filename, "image_path": image_path if result.get("success") else None, **result})

    return results, success_count, saved_paths


def _enrollment_failure_detail(results: list[dict]) -> str:
    reasons = [
        f"{r.get('filename') or 'image'}: {r.get('error') or 'failed quality/detection check'}"
        for r in results
        if not r.get("success")
    ]
    return "No faces could be enrolled. " + ("; ".join(reasons) if reasons else "Please upload a clear face photo.")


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
    clean_name = person_name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="person_name cannot be empty")
    if not files:
        raise HTTPException(status_code=400, detail="Please upload at least one image")

    gallery_id = f"user_{current_user.id}"
    identity = crud.create_gallery_identity(db=db, person_name=clean_name, gallery_id=gallery_id)
    logger.info(f"User {current_user.id} enrolling identity: id={identity.id}, name={clean_name}")

    results, success_count, _ = await _enroll_uploaded_files(
        files=files,
        identity_id=identity.id,
        person_name=clean_name,
        db=db,
    )

    if success_count == 0:
        crud.delete_gallery_identity(db, identity.id)
        raise HTTPException(status_code=400, detail=_enrollment_failure_detail(results))

    db.refresh(identity)
    return {
        "identity_id": identity.id,
        "person_name": clean_name,
        "gallery_id": gallery_id,
        "photos_submitted": len(files),
        "photos_enrolled": success_count,
        "photos": _unique_gallery_photos(identity.embeddings),
        "results": results,
    }


@router.post("/gallery/{identity_id}/add-photo")
async def add_reference_photo(
    identity_id: int,
    file: Optional[UploadFile] = File(default=None),
    files: List[UploadFile] = File(default=[]),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add one or more additional reference photos to an existing enrolled identity."""
    identity = crud.get_gallery_identity(db, identity_id)
    if not identity:
        raise HTTPException(status_code=404, detail=f"Identity {identity_id} not found")
    if identity.gallery_id != f"user_{current_user.id}":
        raise HTTPException(status_code=403, detail="Access denied")

    upload_batch: List[UploadFile] = []
    if files:
        upload_batch.extend(files)
    if file is not None:
        upload_batch.append(file)
    if not upload_batch:
        raise HTTPException(status_code=400, detail="Please select at least one image to upload")

    results, success_count, _ = await _enroll_uploaded_files(
        files=upload_batch,
        identity_id=identity.id,
        person_name=identity.person_name,
        db=db,
    )

    if success_count == 0:
        raise HTTPException(status_code=400, detail=_enrollment_failure_detail(results))

    db.refresh(identity)
    first_success = next((r for r in results if r.get("success")), results[0])
    return {
        "success": True,
        "identity_id": identity_id,
        "person_name": identity.person_name,
        "photos_submitted": len(upload_batch),
        "photos_enrolled": success_count,
        "photos": _unique_gallery_photos(identity.embeddings),
        "results": results,
        "message": first_success.get("message"),
    }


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
                "photo_count": len(unique_photos := _unique_gallery_photos(i.embeddings)),
                "created_at": i.created_at,
                "photos": unique_photos,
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

    expected_gallery_id = f"user_{current_user.id}"
    if identity.gallery_id != expected_gallery_id:
        raise HTTPException(status_code=403, detail="Access denied")

    embeddings = crud.get_embeddings_by_identity(db, identity_id)
    unique_photos = _unique_gallery_photos(embeddings)
    return {
        "identity_id": identity_id,
        "person_name": identity.person_name,
        "total_photos": len(unique_photos),
        "embedding_count": len(embeddings),
        "photos": unique_photos,
    }


@router.delete("/gallery/{identity_id}")
def delete_identity(
    identity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Remove an identity from the DB gallery.
    Note: This does NOT remove vectors from the FAISS index (IndexFlatIP doesn't support deletion).
    For a full reset, use GET /api/gallery/stats and rebuild the index from remaining identities.
    """
    identity = crud.get_gallery_identity(db, identity_id)
    if not identity:
        raise HTTPException(status_code=404, detail=f"Identity {identity_id} not found")
    if identity.gallery_id != f"user_{current_user.id}":
        raise HTTPException(status_code=403, detail="Access denied")

    crud.delete_gallery_identity(db, identity_id)
    return {"success": True, "message": f"Identity {identity_id} deleted from DB. FAISS index requires manual rebuild."}


@router.get("/gallery/stats")
def gallery_stats():
    """FAISS index stats — total enrolled vectors."""
    return {
        "total_vectors": faiss_manager.total_vectors(),
        "index_type": "IndexFlatIP",
        "embedding_dim": faiss_manager.dim,
    }
