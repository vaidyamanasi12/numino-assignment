"""Error handling middleware.

Maps domain exceptions to consistent HTTP JSON responses and registers
catch-all handlers for FastAPI validation errors and unexpected exceptions.

All error handlers log the details so failures are visible in the log stream
without requiring a debugger or manual request replay.
"""

import logging
import traceback

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.exceptions.library_exceptions import (
    NotFoundException,
    ConflictException,
    ValidationException,
    LibraryException,
)

logger = logging.getLogger(__name__)


async def library_exception_handler(request: Request, exc: LibraryException) -> JSONResponse:
    """Map domain exceptions to appropriate 4xx responses.

    - NotFoundException   → 404
    - ConflictException   → 409
    - ValidationException → 422
    - Other LibraryException → 500
    """
    if isinstance(exc, NotFoundException):
        status_code = 404
        # Not-found is expected behaviour; WARNING level is sufficient
        logger.warning(
            "Not found | path=%s | error_code=%s | %s",
            request.url.path,
            exc.error_code,
            exc.message,
        )
    elif isinstance(exc, ConflictException):
        status_code = 409
        logger.warning(
            "Conflict | path=%s | error_code=%s | %s",
            request.url.path,
            exc.error_code,
            exc.message,
        )
    elif isinstance(exc, ValidationException):
        status_code = 422
        logger.warning(
            "Validation | path=%s | error_code=%s | %s",
            request.url.path,
            exc.error_code,
            exc.message,
        )
    else:
        status_code = 500
        logger.error(
            "Unhandled LibraryException | path=%s | error_code=%s | %s",
            request.url.path,
            exc.error_code,
            exc.message,
        )

    return JSONResponse(
        status_code=status_code,
        content={"detail": exc.message, "error_code": exc.error_code},
    )


async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Handle Pydantic/FastAPI request validation failures (HTTP 422).

    Returns the same ``{detail, error_code}`` envelope used by
    ``library_exception_handler`` so API clients have a consistent shape.
    The ``errors`` list carries the per-field detail from Pydantic.
    """
    errors = exc.errors()
    logger.warning(
        "Request validation failed | path=%s | errors=%s",
        request.url.path,
        errors,
    )
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Request validation failed",
            "error_code": "VALIDATION_ERROR",
            # Include the per-field errors so clients can display them
            "errors": errors,
        },
    )


async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all handler for any unhandled exception (HTTP 500).

    Logs the full traceback so the root cause is visible in the application
    log without exposing internal details to the API caller.
    """
    logger.error(
        "Unexpected error | path=%s | %s\n%s",
        request.url.path,
        exc,
        traceback.format_exc(),
    )
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred. Please try again later.",
            "error_code": "INTERNAL_ERROR",
        },
    )
