"""
models/audit_log.py
Tracks every profile change a user makes (password, username).
Append-only table — rows are never updated or deleted.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.db.session import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id        = Column(Integer, primary_key=True, index=True)
    user_id   = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    # What changed: "password_changed" | "username_changed"
    action    = Column(String(64), nullable=False)

    # Optional extra context stored as JSON string
    detail    = Column(Text, nullable=True)

    # When it happened
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationship
    user = relationship("User", back_populates="audit_logs")
