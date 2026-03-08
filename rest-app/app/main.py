"""FastAPI application factory — REST variant."""

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine
from app.logging_config import setup_logging
from app.models.base import Base
from app.models.book import Book
from app.models.member import Member
from app.models.borrowing import Borrowing
from app.models.fine import Fine
from app.middleware.error_handler import (
    library_exception_handler,
    validation_exception_handler,
    generic_exception_handler,
)
from app.exceptions.library_exceptions import LibraryException
from app.routers import book_router, member_router, borrowing_router, fine_router


def create_app() -> FastAPI:
    # Initialise logging before anything else so that all subsequent log calls
    # (including those triggered during import) use the configured format.
    setup_logging(settings.LOG_LEVEL)

    app = FastAPI(
        title="Neighborhood Library API",
        description="REST API for managing a neighborhood library — books, members, borrowings, and fines.",
        version="1.0.0",
    )

    # --- CORS ----------------------------------------------------------------
    app.add_middleware(
        CORSMiddleware,
        allow_origins= ["http://localhost:3001"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # --- Exception handlers --------------------------------------------------
    app.add_exception_handler(LibraryException, library_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)

    # --- Database ------------------------------------------------------------
    # Create tables automatically for development/demo use.
    Base.metadata.create_all(bind=engine)

    # --- Routers -------------------------------------------------------------
    app.include_router(book_router.router)
    app.include_router(member_router.router)
    app.include_router(borrowing_router.router)
    app.include_router(fine_router.router)

    @app.get("/health", tags=["Health"])
    def health():
        """Simple liveness probe — returns 200 when the server is running."""
        return {"status": "ok"}

    return app


app = create_app()
