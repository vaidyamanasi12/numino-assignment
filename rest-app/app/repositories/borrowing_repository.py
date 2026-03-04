"""Borrowing repository with borrowing-specific queries."""

from typing import Optional, List
from sqlalchemy.orm import Session

from app.repositories.base import GenericRepository
from app.models.borrowing import Borrowing, BorrowingStatus


class BorrowingRepository(GenericRepository[Borrowing]):
    def __init__(self, db: Session):
        super().__init__(Borrowing, db)

    def get_active_borrowing(self, member_id: str, book_id: str) -> Optional[Borrowing]:
        """Check if a member has an active (unreturned) borrowing for a book."""
        return (
            self.db.query(Borrowing)
            .filter(
                Borrowing.member_id == member_id,
                Borrowing.book_id == book_id,
                Borrowing.returned_at == None,
            )
            .first()
        )

    def get_active_borrowings_for_book(self, book_id: str) -> List[Borrowing]:
        return (
            self.db.query(Borrowing)
            .filter(Borrowing.book_id == book_id, Borrowing.returned_at == None)
            .all()
        )

    def get_active_borrowings_for_member(self, member_id: str) -> List[Borrowing]:
        return (
            self.db.query(Borrowing)
            .filter(Borrowing.member_id == member_id, Borrowing.returned_at == None)
            .all()
        )

    def list_borrowings(
        self,
        skip: int = 0,
        limit: int = 20,
        member_id: Optional[str] = None,
        book_id: Optional[str] = None,
        status: Optional[BorrowingStatus] = None,
        overdue: Optional[bool] = None,
    ) -> tuple[List[Borrowing], int]:
        query = self.db.query(Borrowing)

        if member_id:
            query = query.filter(Borrowing.member_id == member_id)
        if book_id:
            query = query.filter(Borrowing.book_id == book_id)
        if status:
            query = query.filter(Borrowing.status == status)
        if overdue:
            from datetime import datetime, timezone
            query = query.filter(
                Borrowing.due_date < datetime.now(timezone.utc),
                Borrowing.returned_at == None,
            )

        total = query.count()
        items = query.order_by(Borrowing.created_at.desc()).offset(skip).limit(limit).all()
        return items, total
