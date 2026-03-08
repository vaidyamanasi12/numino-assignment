"""Book service — business logic for book management."""

import logging
from typing import Optional
from sqlalchemy.orm import Session

from app.models.book import Book
from app.repositories.book_repository import BookRepository
from app.repositories.borrowing_repository import BorrowingRepository
from app.schemas.book import BookCreate, BookUpdate
from app.schemas.common import paginate
from app.exceptions.library_exceptions import (
    BookNotFoundException,
    DuplicateISBNException,
    ActiveBorrowingsExistException,
    ValidationException,
)

logger = logging.getLogger(__name__)


class BookService:
    def __init__(self, db: Session):
        self.repo = BookRepository(db)
        self.borrowing_repo = BorrowingRepository(db)

    def create_book(self, data: BookCreate) -> Book:
        # Check for duplicate ISBN before inserting
        existing = self.repo.get_by_isbn(data.isbn)
        if existing:
            logger.warning("Duplicate ISBN rejected | isbn=%s", data.isbn)
            raise DuplicateISBNException(data.isbn)

        book = Book(
            title=data.title,
            author=data.author,
            isbn=data.isbn,
            genre=data.genre,
            published_year=data.published_year,
            total_copies=data.total_copies,
            available_copies=data.total_copies,
        )
        created = self.repo.create(book)
        logger.info("Book created | id=%s | isbn=%s | title=%r", created.id, created.isbn, created.title)
        return created

    def get_book(self, book_id: str) -> Book:
        book = self.repo.get_by_id(book_id)
        if not book:
            logger.warning("Book not found | id=%s", book_id)
            raise BookNotFoundException(book_id)
        return book

    def update_book(self, book_id: str, data: BookUpdate) -> Book:
        book = self.get_book(book_id)

        if data.isbn and data.isbn != book.isbn:
            existing = self.repo.get_by_isbn(data.isbn)
            if existing:
                logger.warning("ISBN change rejected — duplicate | isbn=%s", data.isbn)
                raise DuplicateISBNException(data.isbn)

        if data.total_copies is not None:
            currently_lent = book.total_copies - book.available_copies
            if data.total_copies < currently_lent:
                logger.warning(
                    "total_copies reduction rejected | book_id=%s | requested=%d | lent=%d",
                    book_id, data.total_copies, currently_lent,
                )
                raise ValidationException(
                    f"Cannot reduce total copies below {currently_lent} (currently lent out)"
                )
            # Keep available_copies consistent with the new total
            book.available_copies = data.total_copies - currently_lent

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(book, key, value)

        updated = self.repo.update(book)
        logger.info("Book updated | id=%s", book_id)
        return updated

    def delete_book(self, book_id: str) -> None:
        book = self.get_book(book_id)
        active = self.borrowing_repo.get_active_borrowings_for_book(book_id)
        if active:
            logger.warning("Book deactivation rejected — active borrowings | book_id=%s", book_id)
            raise ActiveBorrowingsExistException("book")
        book.is_active = False
        self.repo.update(book)
        logger.info("Book deactivated (soft-delete) | id=%s", book_id)

    def list_books(
        self,
        page: int = 1,
        page_size: int = 3,
        search: Optional[str] = None,
        genre: Optional[str] = None,
        available: Optional[bool] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_books(skip, page_size, search, genre, available)
        logger.debug("Books listed | page=%d | page_size=%d | total=%d", page, page_size, total)
        return paginate(items, total, page, page_size)
