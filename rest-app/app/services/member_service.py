"""Member service — business logic for member management."""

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


class MemberService:
    def __init__(self, db: Session):
        self.repo = MemberRepository(db)
        self.borrowing_repo = BorrowingRepository(db)
        self.fine_repo = FineRepository(db)

    def create_member(self, data: MemberCreate) -> Member:
        existing = self.repo.get_by_email(data.email)
        if existing:
            raise DuplicateEmailException(data.email)

        member = Member(
            first_name=data.first_name,
            last_name=data.last_name,
            email=data.email,
            phone=data.phone,
        )
        return self.repo.create(member)

    def get_member(self, member_id: str) -> Member:
        member = self.repo.get_by_id(member_id)
        if not member:
            raise MemberNotFoundException(member_id)
        return member

    def update_member(self, member_id: str, data: MemberUpdate) -> Member:
        member = self.get_member(member_id)

        if data.email and data.email != member.email:
            existing = self.repo.get_by_email(data.email)
            if existing:
                raise DuplicateEmailException(data.email)

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(member, key, value)

        return self.repo.update(member)

    def delete_member(self, member_id: str) -> None:
        member = self.get_member(member_id)

        active_borrowings = self.borrowing_repo.get_active_borrowings_for_member(member_id)
        if active_borrowings:
            raise ActiveBorrowingsExistException("member")

        unpaid_fines = self.fine_repo.get_unpaid_fines_for_member(member_id)
        if unpaid_fines:
            raise UnpaidFinesExistException("member")

        member.is_active = False
        self.repo.update(member)

    def list_members(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_members(skip, page_size, search)
        return paginate(items, total, page, page_size)
