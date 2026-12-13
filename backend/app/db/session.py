"""
db/session.py
SQLAlchemy engine and session factory.
Configured for MySQL (via PyMySQL). Update DATABASE_URL in .env to switch databases.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

# Build engine kwargs — MySQL does NOT use check_same_thread (SQLite-only)
engine_kwargs = {
    "pool_pre_ping": True,     # Verify connections before use (handles dropped connections)
    "pool_recycle": 3600,      # Recycle connections every hour
}

engine = create_engine(
    settings.DATABASE_URL,
    **engine_kwargs,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency — yields a DB session and closes it after request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
