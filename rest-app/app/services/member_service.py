"""Member service — business logic for member management."""

import logging
from typing import Optional
from sqlalchemy.orm import Session

from app.models.member import Member
from app.repositories.member_repository import MemberRepository
from app.repositories.borrowing_repository import BorrowingRepository
from app.repositories.fine_repository import FineRepository
from app.schemas.member import MemberCreate, MemberUpdate
from app.schemas.common import paginate
from app.exceptions.library_exceptions import (
    MemberNotFoundException,
    DuplicateEmailException,
    ActiveBorrowingsExistException,
    UnpaidFinesExistException,
)

logger = logging.getLogger(__name__)


class MemberService:
    def __init__(self, db: Session):
        self.repo = MemberRepository(db)
        self.borrowing_repo = BorrowingRepository(db)
        self.fine_repo = FineRepository(db)

    def create_member(self, data: MemberCreate) -> Member:
        existing = self.repo.get_by_email(data.email)
        if existing:
            logger.warning("Duplicate email rejected | email=%s", data.email)
            raise DuplicateEmailException(data.email)

        member = Member(
            first_name=data.first_name,
            last_name=data.last_name,
            email=data.email,
            phone=data.phone,
        )
        created = self.repo.create(member)
        logger.info("Member created | id=%s | email=%s", created.id, created.email)
        return created

    def get_member(self, member_id: str) -> Member:
        member = self.repo.get_by_id(member_id)
        if not member:
            logger.warning("Member not found | id=%s", member_id)
            raise MemberNotFoundException(member_id)
        return member

    def update_member(self, member_id: str, data: MemberUpdate) -> Member:
        member = self.get_member(member_id)

        if data.email and data.email != member.email:
            existing = self.repo.get_by_email(data.email)
            if existing:
                logger.warning("Email change rejected — duplicate | email=%s", data.email)
                raise DuplicateEmailException(data.email)

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(member, key, value)

        updated = self.repo.update(member)
        logger.info("Member updated | id=%s", member_id)
        return updated

    def delete_member(self, member_id: str) -> None:
        member = self.get_member(member_id)

        active_borrowings = self.borrowing_repo.get_active_borrowings_for_member(member_id)
        if active_borrowings:
            logger.warning("Member deactivation rejected — active borrowings | member_id=%s", member_id)
            raise ActiveBorrowingsExistException("member")

        unpaid_fines = self.fine_repo.get_unpaid_fines_for_member(member_id)
        if unpaid_fines:
            logger.warning("Member deactivation rejected — unpaid fines | member_id=%s", member_id)
            raise UnpaidFinesExistException("member")

        member.is_active = False
        self.repo.update(member)
        logger.info("Member deactivated (soft-delete) | id=%s", member_id)

    def list_members(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_members(skip, page_size, search)
        logger.debug("Members listed | page=%d | page_size=%d | total=%d", page, page_size, total)
        return paginate(items, total, page, page_size)