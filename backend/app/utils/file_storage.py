"""
utils/file_storage.py
Saves uploaded probe images to disk under /uploads/{user_id}/.
Returns the saved path. Swap this module later to use S3/Cloudinary
without touching any other part of the codebase.
"""

import os
import uuid
from datetime import datetime
from fastapi import UploadFile

from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


def save_upload(file: UploadFile, user_id: int) -> str:
    """
    Save an uploaded image file to disk.

    Args:
        file: FastAPI UploadFile object
        user_id: ID of the uploading user (used for folder separation)

    Returns:
        Relative path where the file was saved
    """
    user_dir = os.path.join(settings.UPLOAD_DIR, str(user_id))
    os.makedirs(user_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[-1] if file.filename else ".jpg"
    filename = f"{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}{ext}"
    save_path = os.path.join(user_dir, filename)

    content = file.file.read()
    with open(save_path, "wb") as f:
        f.write(content)

    # Reset file pointer so the image can be read again downstream
    file.file.seek(0)

    logger.info(f"Saved upload for user {user_id} → {save_path}")
    return save_path


def save_gallery_image(file: UploadFile, identity_id: int) -> str:
    """
    Save a gallery/enrollment reference image.

    Args:
        file: FastAPI UploadFile object
        identity_id: Gallery identity ID

    Returns:
        Relative path where the file was saved
    """
    gallery_dir = os.path.join(settings.UPLOAD_DIR, "gallery", str(identity_id))
    os.makedirs(gallery_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[-1] if file.filename else ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(gallery_dir, filename)

    content = file.file.read()
    with open(save_path, "wb") as f:
        f.write(content)

    file.file.seek(0)

    logger.info(f"Saved gallery image for identity {identity_id} → {save_path}")
    return save_path
