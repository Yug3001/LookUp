"""
utils/file_storage.py
Saves uploaded probe images to disk under /uploads/{user_id}/.
Returns the saved path. Swap this module later to use S3/Cloudinary
without touching any other part of the codebase.
"""

import os
import uuid
from datetime import datetime
from typing import Optional
from fastapi import UploadFile

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


def normalize_media_path(path: Optional[str]) -> Optional[str]:
    """Convert a stored filesystem path (e.g. '.\\uploads\\gallery\\1\\a.jpg') to a URL-safe POSIX path."""
    if not path:
        return path
    cleaned = path.replace("\\", "/").lstrip("./")
    while cleaned.startswith("/"):
        cleaned = cleaned[1:]
    return cleaned


def remove_file_if_exists(path: Optional[str]) -> None:
    """Best-effort cleanup for a previously saved upload file."""
    if not path:
        return
    try:
        if os.path.exists(path):
            os.remove(path)
    except OSError as e:
        logger.warning(f"Could not remove file {path}: {e}")


def save_upload(file: UploadFile, user_id: int, content: Optional[bytes] = None) -> str:
    """
    Save an uploaded image file to disk.

    Args:
        file: FastAPI UploadFile object
        user_id: ID of the uploading user (used for folder separation)
        content: Optional pre-read bytes to avoid re-reading the upload stream

    Returns:
        Normalized relative path where the file was saved
    """
    user_dir = os.path.join(settings.UPLOAD_DIR, str(user_id))
    os.makedirs(user_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[-1] if file.filename else ".jpg"
    filename = f"{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}{ext}"
    save_path = os.path.join(user_dir, filename)

    if content is None:
        content = file.file.read()
        file.file.seek(0)
    with open(save_path, "wb") as f:
        f.write(content)

    normalized = normalize_media_path(save_path)
    logger.info(f"Saved upload for user {user_id} → {normalized}")
    return normalized


def save_gallery_image(file: UploadFile, identity_id: int, content: Optional[bytes] = None) -> str:
    """
    Save a gallery/enrollment reference image.

    Args:
        file: FastAPI UploadFile object
        identity_id: Gallery identity ID
        content: Optional pre-read bytes to avoid re-reading the upload stream

    Returns:
        Normalized relative path where the file was saved
    """
    gallery_dir = os.path.join(settings.UPLOAD_DIR, "gallery", str(identity_id))
    os.makedirs(gallery_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[-1] if file.filename else ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(gallery_dir, filename)

    if content is None:
        content = file.file.read()
        file.file.seek(0)
    with open(save_path, "wb") as f:
        f.write(content)

    normalized = normalize_media_path(save_path)
    logger.info(f"Saved gallery image for identity {identity_id} → {normalized}")
    return normalized
