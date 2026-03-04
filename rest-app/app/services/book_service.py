"""Book service — business logic for book management."""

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


class BookService:
    def __init__(self, db: Session):
        self.repo = BookRepository(db)
        self.borrowing_repo = BorrowingRepository(db)

    def create_book(self, data: BookCreate) -> Book:
        # Check for duplicate ISBN
        existing = self.repo.get_by_isbn(data.isbn)
        if existing:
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
        return self.repo.create(book)

    def get_book(self, book_id: str) -> Book:
        book = self.repo.get_by_id(book_id)
        if not book:
            raise BookNotFoundException(book_id)
        return book

    def update_book(self, book_id: str, data: BookUpdate) -> Book:
        book = self.get_book(book_id)

        if data.isbn and data.isbn != book.isbn:
            existing = self.repo.get_by_isbn(data.isbn)
            if existing:
                raise DuplicateISBNException(data.isbn)

        if data.total_copies is not None:
            currently_lent = book.total_copies - book.available_copies
            if data.total_copies < currently_lent:
                raise ValidationException(
                    f"Cannot reduce total copies below {currently_lent} (currently lent out)"
                )
            # Adjust available copies
            book.available_copies = data.total_copies - currently_lent

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(book, key, value)

        return self.repo.update(book)

    def delete_book(self, book_id: str) -> None:
        book = self.get_book(book_id)
        active = self.borrowing_repo.get_active_borrowings_for_book(book_id)
        if active:
            raise ActiveBorrowingsExistException("book")
        book.is_active = False
        self.repo.update(book)

    def list_books(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
        genre: Optional[str] = None,
        available: Optional[bool] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_books(skip, page_size, search, genre, available)
        return paginate(items, total, page, page_size)
