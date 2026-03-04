"""Member repository with member-specific queries."""

from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.repositories.base import GenericRepository
from app.models.member import Member


class MemberRepository(GenericRepository[Member]):
    def __init__(self, db: Session):
        super().__init__(Member, db)

    def get_by_email(self, email: str) -> Optional[Member]:
        return self.db.query(Member).filter(Member.email == email).first()

    def list_members(
        self,
        skip: int = 0,
        limit: int = 20,
        search: Optional[str] = None,
    ) -> tuple[List[Member], int]:
        query = self.db.query(Member).filter(Member.is_active == True)

        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                or_(
                    Member.first_name.ilike(search_filter),
                    Member.last_name.ilike(search_filter),
                    Member.email.ilike(search_filter),
                )
            )

        total = query.count()
        items = query.order_by(Member.created_at.desc()).offset(skip).limit(limit).all()
        return items, total
