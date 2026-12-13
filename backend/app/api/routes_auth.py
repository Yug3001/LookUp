"""
api/routes_auth.py
Authentication endpoints:
  POST /api/auth/register  — create a new account
  POST /api/auth/login     — returns a JWT token
  GET  /api/auth/me        — returns the current user's profile
  PATCH /api/auth/me       — update username or password (writes audit log)
  GET  /api/auth/me/audit  — returns the current user's profile change history
"""

import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.models.audit_log import AuditLog
from app.utils.auth import hash_password, verify_password, create_jwt_token, get_current_user
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/auth", tags=["Auth"])


def _utc_iso(dt):
    """Return ISO-8601 string with explicit 'Z' suffix so browsers parse it as UTC."""
    if dt is None:
        return None
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


# ─── Request / Response schemas ───────────────────────────────────────────────

class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UpdateProfileRequest(BaseModel):
    username: str | None = None
    current_password: str | None = None
    new_password: str | None = None


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    """Create a new user account. Returns JWT token on success."""
    # Check uniqueness
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(status_code=400, detail="Email already registered.")
    if db.query(User).filter(User.username == body.username).first():
        raise HTTPException(status_code=400, detail="Username already taken.")

    user = User(
        username=body.username,
        email=body.email,
        hashed_password=hash_password(body.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_jwt_token(user.id, user.username)
    logger.info(f"New user registered: {user.email} (id={user.id})")
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "created_at": user.created_at,
        },
    }


@router.post("/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    """Validate credentials and return a JWT token."""
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    token = create_jwt_token(user.id, user.username)
    logger.info(f"User logged in: {user.email} (id={user.id})")
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "created_at": user.created_at,
            "updated_at": user.updated_at,
        },
    }


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user's profile."""
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at,
    }


@router.patch("/me")
def update_profile(
    body: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update username and/or password.
    Every change writes a row to audit_logs with the action and timestamp.
    """
    changes = []

    # ── Username change ──────────────────────────────────────────────────────
    if body.username and body.username != current_user.username:
        # Check uniqueness
        existing = db.query(User).filter(User.username == body.username).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username already taken.")

        old_username = current_user.username
        current_user.username = body.username
        changes.append(("username_changed", json.dumps({"old": old_username, "new": body.username})))

    # ── Password change ──────────────────────────────────────────────────────
    if body.new_password:
        if not body.current_password:
            raise HTTPException(status_code=400, detail="current_password is required to set a new password.")
        if not verify_password(body.current_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Current password is incorrect.")
        current_user.hashed_password = hash_password(body.new_password)
        current_user.updated_at = datetime.utcnow()
        changes.append(("password_changed", None))

    if not changes:
        raise HTTPException(status_code=400, detail="No changes provided.")

    # Persist user changes
    db.add(current_user)

    # Write audit log entries
    for action, detail in changes:
        log_entry = AuditLog(
            user_id=current_user.id,
            action=action,
            detail=detail,
            timestamp=datetime.utcnow(),
        )
        db.add(log_entry)

    db.commit()
    db.refresh(current_user)

    logger.info(f"User {current_user.id} updated profile: {[c[0] for c in changes]}")
    return {
        "message": "Profile updated successfully.",
        "updated_at": current_user.updated_at,
    }


@router.get("/me/audit")
def get_my_audit_log(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return the current user's own profile change history."""
    logs = (
        db.query(AuditLog)
        .filter(AuditLog.user_id == current_user.id)
        .order_by(AuditLog.timestamp.desc())
        .all()
    )
    return {
        "user_id": current_user.id,
        "total": len(logs),
        "logs": [
            {
                "id": l.id,
                "action": l.action,
                "detail": l.detail,
                # Append 'Z' so browser treats this as UTC, not local time
                "timestamp": _utc_iso(l.timestamp),
            }
            for l in logs
        ],
    }
