"""Application configuration loaded from environment variables.

All settings are read from the process environment or from a ``.env`` file in
the project root. See ``.env.example`` for the full list of supported variables.

CRITICAL: ``API_KEY`` has no default value — the application will refuse to
start if it is not set in the environment. Never commit a real key to source
control.
"""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # --- Database ------------------------------------------------------------
    # Default is SQLite for local development. Override with a PostgreSQL URL
    # in production: postgresql://user:password@host:5432/dbname
    DATABASE_URL: str = "sqlite:///./library.db"

    # --- Security ------------------------------------------------------------
    # No default — the application will raise a validation error on startup
    # if this is not set. Use a long random string in production.
    API_KEY: str

    # --- Business rules ------------------------------------------------------
    DEFAULT_LOAN_DAYS: int = 14
    DAILY_FINE_RATE: float = 0.50

    # --- CORS ----------------------------------------------------------------
    # Comma-separated list of allowed origins, e.g.:
    # CORS_ORIGINS=https://app.example.com,https://admin.example.com
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001"

    # --- Logging -------------------------------------------------------------
    # Standard Python log-level name: DEBUG, INFO, WARNING, ERROR, CRITICAL
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
