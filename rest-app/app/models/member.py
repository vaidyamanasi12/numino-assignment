"""Member ORM model."""

from sqlalchemy import Column, String, Boolean
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin, generate_uuid


class Member(Base, TimestampMixin):
    __tablename__ = "members"

    id = Column(String, primary_key=True, default=generate_uuid)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False, unique=True)
    phone = Column(String(20), nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)

    # One member can have many borrowing records.
    # back_populates must match the attribute name on Borrowing.
    borrowings = relationship("Borrowing", back_populates="member", lazy="select")
