"""Fine service — business logic for fine management."""

import logging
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

logger = logging.getLogger(__name__)


class FineService:
    def __init__(self, db: Session):
        self.repo = FineRepository(db)
        self.borrowing_repo = BorrowingRepository(db)

    def create_fine(self, data: FineCreate) -> Fine:
        # Verify the referenced borrowing exists before creating the fine
        borrowing = self.borrowing_repo.get_by_id(data.borrowing_id)
        if not borrowing:
            logger.warning("Fine creation failed — borrowing not found | borrowing_id=%s", data.borrowing_id)
            raise BorrowingNotFoundException(data.borrowing_id)

        fine = Fine(
            borrowing_id=data.borrowing_id,
            amount=data.amount,
            reason=data.reason,
        )
        created = self.repo.create(fine)
        logger.info(
            "Fine created | id=%s | borrowing_id=%s | amount=%.2f | reason=%s",
            created.id, created.borrowing_id, created.amount, created.reason,
        )
        return created

    def pay_fine(self, fine_id: str) -> Fine:
        fine = self.repo.get_by_id(fine_id)
        if not fine:
            logger.warning("Fine not found | id=%s", fine_id)
            raise FineNotFoundException(fine_id)

        if fine.is_paid:
            logger.warning("Fine already paid | id=%s", fine_id)
            raise AlreadyPaidException()

        fine.is_paid = True
        fine.paid_at = datetime.now(timezone.utc)
        updated = self.repo.update(fine)
        logger.info("Fine paid | id=%s | amount=%.2f", fine_id, updated.amount)
        return updated

    def list_fines(
        self,
        page: int = 1,
        page_size: int = 20,
        member_id: Optional[str] = None,
        is_paid: Optional[bool] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_fines(skip, page_size, member_id, is_paid)
        logger.debug("Fines listed | page=%d | page_size=%d | total=%d", page, page_size, total)
        return paginate(items, total, page, page_size)
