"""
pipeline/pipeline_runner.py
Orchestrates the full face recognition pipeline in exact order:

  1.  Face Detection       (InsightFace RetinaFace)
  2.  Face Alignment       (InsightFace 5-point landmarks → norm_crop)
  3.  Dense Landmarks      (MediaPipe Face Mesh 478 points)
  4.  Quality Assessment   (blur, brightness, contrast, resolution, pose, occlusion, noise)
  5.  ArcFace Embedding    (512-D vector from InsightFace)
  6.  L2 Normalization     (handled inside faiss_manager.search)
  7.  FAISS Search         (IndexFlatIP cosine similarity against gallery)
  8.  Threshold Decision   (MATCH / NO_MATCH / UNCERTAIN)
  9.  Confidence Score     (quality_score attached to result)
  10. Audit Log            (written on EVERY outcome, not just matches)
  11. File Storage         (probe image saved to upload history, NOT to gallery)

Route handlers call run_verification_pipeline() and get back a structured result dict.
Enrollment uses run_enrollment_pipeline() — a separate, simpler flow.
"""

import cv2
import json
import numpy as np
from sqlalchemy.orm import Session

from app.core import (
    face_detector,
    face_aligner,
    landmark_extractor,
    quality_scorer,
    embedding_generator,
    faiss_manager,
    threshold_decider,
)
from app.core.threshold import (
    DECISION_NO_FACE,
    DECISION_REJECTED_QUALITY,
)
from app.db import crud
from app.config import settings
from app.utils.file_storage import normalize_media_path
from app.utils.logger import get_logger

logger = get_logger(__name__)


def _image_from_bytes(image_bytes: bytes) -> np.ndarray:
    """Decode raw image bytes to a BGR numpy array."""
    arr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("Could not decode image bytes — unsupported format or corrupt file")
    return image


# ─── VERIFICATION PIPELINE ────────────────────────────────────────────────────

def run_verification_pipeline(
    image_bytes: bytes,
    db: Session,
    user_id: int = None,
    image_path: str = None,
    gallery_id: str = "default",
) -> dict:
    """
    Run the full probe verification pipeline.

    Args:
        image_bytes: Raw bytes of the uploaded image
        db: SQLAlchemy session (from FastAPI dependency)
        user_id: Uploading user's ID (stub=1 until auth is added)
        image_path: Path where the file was already saved (for audit log)
        gallery_id: Which gallery/watchlist to search against

    Returns:
        Result dict with keys:
            decision, similarity_score, matched_identity, matched_identity_id,
            quality_scores, confidence_score, top_candidates, match_event_id
    """
    if user_id is None:
        user_id = settings.STUB_USER_ID

    # Ensure stub user exists in DB
    crud.get_or_create_stub_user(db, user_id)

    # ── Step 1: Decode image ──────────────────────────────────────────────────
    try:
        image = _image_from_bytes(image_bytes)
    except ValueError as e:
        logger.error(f"Image decode failed: {e}")
        event = crud.create_match_event(
            db=db, user_id=user_id, decision=DECISION_NO_FACE,
            image_path=image_path, gallery_id=gallery_id,
            model_version=settings.MODEL_VERSION,
        )
        return _error_result(DECISION_NO_FACE, "Could not decode image", event.id)

    # ── Step 2: Face Detection ────────────────────────────────────────────────
    face = face_detector.detect_largest(image)
    if face is None:
        logger.warning("No face detected in uploaded image")
        event = crud.create_match_event(
            db=db, user_id=user_id, decision=DECISION_NO_FACE,
            image_path=image_path, gallery_id=gallery_id,
            model_version=settings.MODEL_VERSION,
        )
        return _error_result(DECISION_NO_FACE, "No face detected in image", event.id)

    logger.info(f"Face detected — det_score={face.det_score:.3f}")

    # ── Step 3: Face Alignment ────────────────────────────────────────────────
    aligned_face = face_aligner.align(image, face)

    # ── Step 4: Dense Landmark Detection (MediaPipe) ──────────────────────────
    landmarks = landmark_extractor.extract(aligned_face)
    if landmarks is None:
        logger.warning("MediaPipe could not extract landmarks from aligned face")
        # Continue with degraded quality scoring (pose/occlusion will be neutral)

    # ── Step 5: Quality Assessment ────────────────────────────────────────────
    quality_scores = quality_scorer.compute(aligned_face, landmarks)
    overall_quality = quality_scores["overall"]

    if not quality_scores["passed"]:
        logger.warning(f"Quality check failed — overall score: {overall_quality:.3f}")
        event = crud.create_match_event(
            db=db, user_id=user_id, decision=DECISION_REJECTED_QUALITY,
            image_path=image_path, gallery_id=gallery_id,
            quality_score=overall_quality,
            quality_detail=quality_scores,
            model_version=settings.MODEL_VERSION,
        )
        return _error_result(
            DECISION_REJECTED_QUALITY,
            f"Image quality too low (score: {overall_quality:.2f}). "
            f"Lowest metrics: {_worst_metrics(quality_scores)}",
            event.id,
            quality_scores=quality_scores,
        )

    # ── Step 6: ArcFace Embedding ─────────────────────────────────────────────
    try:
        embedding = embedding_generator.generate(face)
    except ValueError as e:
        logger.error(f"Embedding generation failed: {e}")
        event = crud.create_match_event(
            db=db, user_id=user_id, decision=DECISION_NO_FACE,
            image_path=image_path, gallery_id=gallery_id,
            quality_score=overall_quality, quality_detail=quality_scores,
            model_version=settings.MODEL_VERSION,
        )
        return _error_result(DECISION_NO_FACE, str(e), event.id)

    # ── Step 7: FAISS Search (normalize_L2 applied inside faiss_manager) ──────
    allowed_ids = {
        identity.id for identity in crud.get_all_gallery_identities(db, gallery_id=gallery_id)
    }
    candidates = faiss_manager.search(
        embedding,
        k=settings.TOP_K_RESULTS,
        allowed_identity_ids=allowed_ids,
    )

    if not candidates:
        # Gallery is empty — log and return no match
        decision = "NO_MATCH"
        top_match = None
        similarity_score = 0.0
    else:
        top_match = candidates[0]
        similarity_score = top_match["similarity_score"]

        # ── Step 8: Threshold Decision ─────────────────────────────────────────
        decision = threshold_decider.decide(similarity_score)

    # ── Step 8b: Attach matched reference photo path to each candidate ─────────
    # faiss_manager.search() returns faiss_id for each hit; use it to look up
    # the image_path stored in GalleryEmbedding so the UI can show the thumbnail.
    for candidate in candidates:
        fid = candidate.get("faiss_id")
        if fid is not None:
            emb_row = crud.get_embedding_by_faiss_id(db, fid)
            candidate["matched_photo_path"] = normalize_media_path(emb_row.image_path) if emb_row else None
        else:
            candidate["matched_photo_path"] = None

    logger.info(f"Pipeline result: decision={decision}, similarity={similarity_score:.4f}")

    # ── Step 9: Confidence Score (quality score serves as confidence proxy) ───
    confidence_score = overall_quality

    # ── Step 10: Store Audit Log ──────────────────────────────────────────────
    event = crud.create_match_event(
        db=db,
        user_id=user_id,
        decision=decision,
        image_path=image_path,
        gallery_id=gallery_id,
        matched_identity=top_match["person_name"] if top_match and decision == "MATCH" else None,
        matched_identity_id=top_match["identity_id"] if top_match and decision == "MATCH" else None,
        similarity_score=similarity_score if candidates else None,
        threshold_used=threshold_decider.match_threshold,
        quality_score=confidence_score,
        quality_detail=quality_scores,
        model_version=settings.MODEL_VERSION,
    )

    # ── Step 11: Return structured result ─────────────────────────────────────
    return {
        "success": True,
        "decision": decision,
        "similarity_score": round(similarity_score, 4),
        "matched_identity": top_match["person_name"] if top_match and decision == "MATCH" else None,
        "matched_identity_id": top_match["identity_id"] if top_match and decision == "MATCH" else None,
        "matched_photo_path": top_match.get("matched_photo_path") if top_match else None,
        "confidence_score": round(confidence_score, 4),
        "quality_scores": quality_scores,
        "top_candidates": candidates,       # return all matched candidates
        "match_event_id": event.id,
        "threshold_used": threshold_decider.match_threshold,
        "message": _decision_message(decision),
    }



# ─── ENROLLMENT PIPELINE ──────────────────────────────────────────────────────

def run_enrollment_pipeline(
    image_bytes: bytes,
    identity_id: int,
    person_name: str,
    db: Session,
    image_path: str = None,
) -> dict:
    """
    Enroll ALL detected faces from a reference image into the FAISS gallery.

    Uses detect_all() so that group photos contribute every visible face
    instead of silently dropping all but the largest one.  Every face is
    processed independently through:
        align → landmarks → quality → embed → faiss.add → DB row
    Faces that fail quality are counted in `faces_skipped` and logged but do
    not abort the whole batch — at least one enrolled face counts as success.

    Args:
        image_bytes: Raw bytes of the reference image
        identity_id: DB primary key of the GalleryIdentity
        person_name: Human-readable name of the enrolled person
        db:          SQLAlchemy session
        image_path:  Saved path of the reference image (stored with every DB row)

    Returns:
        Result dict with faiss_index_ids, faces_enrolled, faces_skipped, success.
    """
    # ── Step 1: Decode ────────────────────────────────────────────────────────
    try:
        image = _image_from_bytes(image_bytes)
    except ValueError as e:
        return {"success": False, "error": str(e), "faces_enrolled": 0, "faces_skipped": 0}

    # ── Step 2: Detect ALL faces (not just the largest) ───────────────────────
    faces = face_detector.detect_all(image)
    if not faces:
        return {
            "success": False,
            "error": "No face detected in reference image",
            "faces_enrolled": 0,
            "faces_skipped": 0,
        }

    logger.info(
        f"Enrollment — identity_id={identity_id} ({person_name}): "
        f"{len(faces)} face(s) detected in image"
    )

    # ── Steps 3-8: Process each face independently ────────────────────────────
    faces_enrolled = 0
    faces_skipped  = 0
    faiss_index_ids: list[int] = []
    skip_reasons: list[str]    = []

    for face_idx, face in enumerate(faces):

        # Step 3: Alignment
        try:
            aligned_face = face_aligner.align(image, face)
        except Exception as e:
            logger.warning(f"  Face {face_idx}: alignment failed — {e}")
            faces_skipped += 1
            skip_reasons.append(f"face_{face_idx}: alignment error")
            continue

        # Step 4: MediaPipe Landmarks
        try:
            landmarks = landmark_extractor.extract(aligned_face)
        except Exception as e:
            landmarks = None
            logger.warning(f"  Face {face_idx}: landmark extraction failed — {e} (continuing)")

        # Step 5: Quality check — skip silently if image is too poor
        try:
            quality_scores = quality_scorer.compute(aligned_face, landmarks)
        except Exception as e:
            logger.warning(f"  Face {face_idx}: quality scorer error — {e}, skipping")
            faces_skipped += 1
            skip_reasons.append(f"face_{face_idx}: quality scorer error")
            continue

        if not quality_scores["passed"]:
            logger.warning(
                f"  Face {face_idx}: quality check failed "
                f"(score={quality_scores['overall']:.2f}), skipping"
            )
            faces_skipped += 1
            skip_reasons.append(
                f"face_{face_idx}: quality too low ({quality_scores['overall']:.2f})"
            )
            continue

        # Step 6: ArcFace embedding
        try:
            embedding = embedding_generator.generate(face)
        except ValueError as e:
            logger.warning(f"  Face {face_idx}: embedding failed — {e}, skipping")
            faces_skipped += 1
            skip_reasons.append(f"face_{face_idx}: embedding error")
            continue

        # Step 7: ADD to FAISS index — same identity_id for all faces in this image
        faiss_index_id = faiss_manager.add(embedding, identity_id, person_name)
        faiss_index_ids.append(faiss_index_id)

        # Step 8: Persist GalleryEmbedding row in DB
        crud.create_gallery_embedding(
            db=db,
            identity_id=identity_id,
            faiss_index_id=faiss_index_id,
            image_path=image_path,
        )

        faces_enrolled += 1
        logger.info(
            f"  Face {face_idx}: enrolled identity_id={identity_id} ({person_name}) "
            f"→ faiss_id={faiss_index_id}"
        )

    # ── Build result ──────────────────────────────────────────────────────────
    if faces_enrolled == 0:
        return {
            "success": False,
            "error": (
                f"All {len(faces)} detected face(s) failed quality checks. "
                f"Reasons: {'; '.join(skip_reasons)}"
            ),
            "faces_detected": len(faces),
            "faces_enrolled": 0,
            "faces_skipped": faces_skipped,
            "identity_id": identity_id,
            "person_name": person_name,
        }

    return {
        "success": True,
        "faiss_index_ids": faiss_index_ids,
        "faiss_index_id": faiss_index_ids[0],   # backward-compat key (first enrolled face)
        "identity_id": identity_id,
        "person_name": person_name,
        "faces_detected": len(faces),
        "faces_enrolled": faces_enrolled,
        "faces_skipped": faces_skipped,
        "skip_reasons": skip_reasons if skip_reasons else None,
        "message": (
            f"Successfully enrolled {faces_enrolled} face(s) for {person_name} "
            f"({faces_skipped} skipped due to quality)"
        ),
    }


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _error_result(decision: str, message: str, match_event_id: int, quality_scores: dict = None) -> dict:
    return {
        "success": False,
        "decision": decision,
        "similarity_score": None,
        "matched_identity": None,
        "matched_identity_id": None,
        "confidence_score": None,
        "quality_scores": quality_scores,
        "top_candidates": [],
        "match_event_id": match_event_id,
        "threshold_used": threshold_decider.match_threshold,
        "message": message,
    }


def _decision_message(decision: str) -> str:
    messages = {
        "MATCH": "Face matched successfully in the gallery.",
        "NO_MATCH": "No matching identity found in the gallery.",
        "UNCERTAIN": "Match is borderline — queued for human review.",
    }
    return messages.get(decision, "Unknown decision")


def _worst_metrics(quality_scores: dict) -> str:
    """Return names of metrics with score < 0.5, for user-facing error messages."""
    bad = [k for k, v in quality_scores.items() if k not in ("overall", "passed") and v < 0.5]
    return ", ".join(bad) if bad else "general quality"
