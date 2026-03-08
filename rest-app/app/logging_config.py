"""Logging configuration for the REST application.

Call ``setup_logging()`` once at application startup (before any other module
creates a logger) to apply a consistent format across all loggers.

Log level is controlled by the ``LOG_LEVEL`` environment variable (default INFO).
"""

import logging
import sys


def setup_logging(log_level: str = "INFO") -> None:
    """Configure the root logger with a structured, human-readable format.

    Format includes:
        - UTC timestamp (ISO-8601)
        - Log level (padded to 8 chars for alignment)
        - Logger name (module path)
        - Message

    Args:
        log_level: A standard Python log-level name, e.g. "DEBUG", "INFO",
                   "WARNING", "ERROR". Case-insensitive. Defaults to "INFO".
    """
    numeric_level = getattr(logging, log_level.upper(), logging.INFO)

    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S",
    )

    # Write all log output to stdout so it is captured by container runtimes
    # and process supervisors (uvicorn, gunicorn, Docker, etc.)
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(formatter)

    root_logger = logging.getLogger()
    root_logger.setLevel(numeric_level)

    # Avoid duplicate handlers if setup_logging() is called more than once
    if not root_logger.handlers:
        root_logger.addHandler(handler)
    else:
        # Replace existing handlers to apply our formatter
        root_logger.handlers.clear()
        root_logger.addHandler(handler)

    # Silence overly chatty third-party loggers unless we're in DEBUG mode
    if numeric_level > logging.DEBUG:
        logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
        logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
