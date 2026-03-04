"""Book repository with book-specific queries."""

from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.repositories.base import GenericRepository
from app.models.book import Book


class BookRepository(GenericRepository[Book]):
    def __init__(self, db: Session):
        super().__init__(Book, db)

    def get_by_isbn(self, isbn: str) -> Optional[Book]:
        return self.db.query(Book).filter(Book.isbn == isbn).first()

    def list_books(
        self,
        skip: int = 0,
        limit: int = 20,
        search: Optional[str] = None,
        genre: Optional[str] = None,
        available: Optional[bool] = None,
    ) -> tuple[List[Book], int]:
        query = self.db.query(Book).filter(Book.is_active == True)

        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                or_(
                    Book.title.ilike(search_filter),
                    Book.author.ilike(search_filter),
                    Book.isbn.ilike(search_filter),
                )
            )

        if genre:
            query = query.filter(Book.genre == genre)

        if available is not None:
            if available:
                query = query.filter(Book.available_copies > 0)
            else:
                query = query.filter(Book.available_copies == 0)

        total = query.count()
        items = query.order_by(Book.created_at.desc()).offset(skip).limit(limit).all()
        return items, total
