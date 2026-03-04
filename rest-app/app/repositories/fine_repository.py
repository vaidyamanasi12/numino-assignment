"""Fine repository with fine-specific queries."""

from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.repositories.base import GenericRepository
from app.models.fine import Fine
from app.models.borrowing import Borrowing


class FineRepository(GenericRepository[Fine]):
    def __init__(self, db: Session):
        super().__init__(Fine, db)

    def list_fines(
        self,
        skip: int = 0,
        limit: int = 20,
        member_id: Optional[str] = None,
        is_paid: Optional[bool] = None,
    ) -> tuple[List[Fine], int]:
        query = self.db.query(Fine)

        if member_id:
            query = query.join(Borrowing, Fine.borrowing_id == Borrowing.id).filter(
                Borrowing.member_id == member_id
            )

        if is_paid is not None:
            query = query.filter(Fine.is_paid == is_paid)

        total = query.count()
        items = query.order_by(Fine.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def get_unpaid_fines_for_member(self, member_id: str) -> List[Fine]:
        return (
            self.db.query(Fine)
            .join(Borrowing, Fine.borrowing_id == Borrowing.id)
            .filter(Borrowing.member_id == member_id, Fine.is_paid == False)
            .all()
        )
