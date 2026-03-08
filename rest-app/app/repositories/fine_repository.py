"""Fine repository with fine-specific queries."""

from typing import Optional, List, Tuple
from sqlalchemy.orm import Session

from app.repositories.base import GenericRepository
from app.models.fine import Fine
from app.models.borrowing import Borrowing
from app.models.member import Member
from app.models.book import Book


class FineRepository(GenericRepository[Fine]):
    def __init__(self, db: Session):
        super().__init__(Fine, db)

    def list_fines(
        self,
        skip: int = 0,
        limit: int = 20,
        member_id: Optional[str] = None,
        is_paid: Optional[bool] = None,
    ) -> Tuple[List[dict], int]:

        query = (
            self.db.query(
                Fine,
                (Member.first_name + " " + Member.last_name).label("member_name"),
                Book.title.label("book_title"),
            )
            .join(Borrowing, Fine.borrowing_id == Borrowing.id)
            .join(Member, Borrowing.member_id == Member.id)
            .join(Book, Borrowing.book_id == Book.id)
        )

        if member_id:
            query = query.filter(Borrowing.member_id == member_id)

        if is_paid is not None:
            query = query.filter(Fine.is_paid == is_paid)

        total = query.count()

        rows = (
            query.order_by(Fine.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

        items = []

        for fine, member_name, book_title in rows:
            data = {
                "id": fine.id,
                "borrowing_id": fine.borrowing_id,
                "amount": fine.amount,
                "reason": fine.reason,
                "is_paid": fine.is_paid,
                "paid_at": fine.paid_at,
                "created_at": fine.created_at,
                "updated_at": fine.updated_at,
                "member_name": member_name,
                "book_title": book_title,
            }
            items.append(data)

        return items, total

    def get_unpaid_fines_for_member(self, member_id: str) -> List[Fine]:
        return (
            self.db.query(Fine)
            .join(Borrowing, Fine.borrowing_id == Borrowing.id)
            .filter(Borrowing.member_id == member_id, Fine.is_paid == False)
            .all()
        )