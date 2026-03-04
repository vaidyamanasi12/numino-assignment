"""Fine service — business logic for fine management."""

from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session

from app.models.fine import Fine, FineReason
from app.repositories.fine_repository import FineRepository
from app.repositories.borrowing_repository import BorrowingRepository
from app.schemas.fine import FineCreate
from app.schemas.common import paginate
from app.exceptions.library_exceptions import (
    FineNotFoundException,
    BorrowingNotFoundException,
    AlreadyPaidException,
)


class FineService:
    def __init__(self, db: Session):
        self.repo = FineRepository(db)
        self.borrowing_repo = BorrowingRepository(db)

    def create_fine(self, data: FineCreate) -> Fine:
        borrowing = self.borrowing_repo.get_by_id(data.borrowing_id)
        if not borrowing:
            raise BorrowingNotFoundException(data.borrowing_id)

        fine = Fine(
            borrowing_id=data.borrowing_id,
            amount=data.amount,
            reason=data.reason,
        )
        return self.repo.create(fine)

    def pay_fine(self, fine_id: str) -> Fine:
        fine = self.repo.get_by_id(fine_id)
        if not fine:
            raise FineNotFoundException(fine_id)

        if fine.is_paid:
            raise AlreadyPaidException()

        fine.is_paid = True
        fine.paid_at = datetime.now(timezone.utc)
        return self.repo.update(fine)

    def list_fines(
        self,
        page: int = 1,
        page_size: int = 20,
        member_id: Optional[str] = None,
        is_paid: Optional[bool] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_fines(skip, page_size, member_id, is_paid)
        return paginate(items, total, page, page_size)
