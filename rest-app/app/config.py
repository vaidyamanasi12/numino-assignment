"""Application configuration loaded from environment variables."""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./library.db"
    API_KEY: str = "numino-secret-key-2026"
    DEFAULT_LOAN_DAYS: int = 14
    DAILY_FINE_RATE: float = 0.50
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
