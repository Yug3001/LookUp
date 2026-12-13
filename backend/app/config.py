"""
config.py
Loads all environment variables and exposes them as a single Settings object.
"""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "mysql+pymysql://root:password@localhost:3306/lookup"
    FAISS_INDEX_PATH: str = "./data/faiss_index.bin"
    GALLERY_METADATA_PATH: str = "./data/gallery_metadata.json"
    UPLOAD_DIR: str = "./uploads"
    MODEL_PACK: str = "buffalo_l"
    EMBEDDING_DIM: int = 512

    # Threshold config
    MATCH_THRESHOLD: float = 0.55
    UNCERTAIN_LOWER: float = 0.40
    UNCERTAIN_UPPER: float = 0.55

    # Quality thresholds
    QUALITY_PASS_THRESHOLD: float = 0.50
    BLUR_THRESHOLD: float = 100.0
    MIN_BRIGHTNESS: int = 40
    MAX_BRIGHTNESS: int = 220
    MAX_POSE_ANGLE: float = 0.35
    MIN_RESOLUTION: int = 80

    # JWT Auth
    JWT_SECRET: str = "change-me-to-a-long-random-secret-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7   # 7 days

    # App
    MODEL_VERSION: str = "1.0.0"
    STUB_USER_ID: int = 1
    TOP_K_RESULTS: int = 50

    class Config:
        env_file = ".env"


settings = Settings()
