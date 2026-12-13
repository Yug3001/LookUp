"""
api/routes_upload.py
Endpoints:
  POST /api/verify   — main probe verification pipeline (requires auth)
  POST /api/upload   — alias for /verify
"""

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.pipeline.pipeline_runner import run_verification_pipeline
from app.utils.file_storage import save_upload
from app.utils.auth import get_current_user
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}


def _validate_image(file: UploadFile):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Allowed: JPEG, PNG, WEBP"
        )


@router.post("/verify")
async def verify_face(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Main face verification endpoint. Requires a valid JWT token.
    Runs the full pipeline: detect → align → landmarks → quality → embed → FAISS search → decision.
    Each user's uploads are isolated — they search only their own gallery.
    """
    _validate_image(file)

    image_bytes = await file.read()
    if len(image_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    await file.seek(0)
    image_path = save_upload(file, user_id=current_user.id)

    logger.info(
        f"Verify request — user_id={current_user.id}, "
        f"file={file.filename}, size={len(image_bytes)} bytes"
    )

    result = run_verification_pipeline(
        image_bytes=image_bytes,
        db=db,
        user_id=current_user.id,
        image_path=image_path,
        gallery_id=f"user_{current_user.id}",   # per-user gallery isolation
    )

    return result


@router.post("/upload")
async def upload_and_verify(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Alias for /verify."""
    return await verify_face(file=file, db=db, current_user=current_user)
