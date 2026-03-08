"""FastAPI dependencies for auth, database, and service injection.

Using ``Depends()`` factories for services makes routes easier to test
(services can be replaced with mocks) and keeps router code free of
construction boilerplate.
"""

from fastapi import Depends, HTTPException, Security
from fastapi.security import APIKeyHeader
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.services.book_service import BookService
from app.services.member_service import MemberService
from app.services.borrowing_service import BorrowingService
from app.services.fine_service import FineService

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


def verify_api_key(api_key: str = Security(api_key_header)) -> str:
    """Verify the API key supplied in the X-API-Key request header.

    Raises HTTP 401 if the key is absent or does not match the configured
    value. The configured key is read from the API_KEY environment variable.
    """
    if not api_key or api_key != settings.API_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")
    return api_key


# --- Service factories -------------------------------------------------------
# Each factory receives the database session via Depends(get_db) and returns
# a fully constructed service instance. Routes declare `Depends(get_*)` so
# that test fixtures can override the dependency without touching router code.

def get_book_service(db: Session = Depends(get_db)) -> BookService:
    """Provide a BookService instance scoped to the current request."""
    return BookService(db)


def get_member_service(db: Session = Depends(get_db)) -> MemberService:
    """Provide a MemberService instance scoped to the current request."""
    return MemberService(db)


def get_borrowing_service(db: Session = Depends(get_db)) -> BorrowingService:
    """Provide a BorrowingService instance scoped to the current request."""
    return BorrowingService(db)


def get_fine_service(db: Session = Depends(get_db)) -> FineService:
    """Provide a FineService instance scoped to the current request."""
    return FineService(db)
