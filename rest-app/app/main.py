"""FastAPI application factory — REST variant."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine
from app.models.base import Base
from app.models.book import Book
from app.models.member import Member
from app.models.borrowing import Borrowing
from app.models.fine import Fine
from app.middleware.error_handler import library_exception_handler
from app.exceptions.library_exceptions import LibraryException
from app.routers import book_router, member_router, borrowing_router, fine_router


def create_app() -> FastAPI:
    app = FastAPI(
        title="Neighborhood Library API",
        description="REST API for managing a neighborhood library — books, members, borrowings, and fines.",
        version="1.0.0",
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS.split(","),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Exception handler
    app.add_exception_handler(LibraryException, library_exception_handler)

    # Create tables (for development/demo — use Alembic in production)
    Base.metadata.create_all(bind=engine)

    # Register routers
    app.include_router(book_router.router)
    app.include_router(member_router.router)
    app.include_router(borrowing_router.router)
    app.include_router(fine_router.router)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
