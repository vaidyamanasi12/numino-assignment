"""Error handling middleware — maps domain exceptions to HTTP responses."""

from fastapi import Request
from fastapi.responses import JSONResponse

from app.exceptions.library_exceptions import (
    NotFoundException,
    ConflictException,
    ValidationException,
    LibraryException,
)


async def library_exception_handler(request: Request, exc: LibraryException):
    if isinstance(exc, NotFoundException):
        status_code = 404
    elif isinstance(exc, ConflictException):
        status_code = 409
    elif isinstance(exc, ValidationException):
        status_code = 422
    else:
        status_code = 500

    return JSONResponse(
        status_code=status_code,
        content={"detail": exc.message, "error_code": exc.error_code},
    )
