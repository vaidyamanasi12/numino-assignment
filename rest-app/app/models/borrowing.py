"""Borrowing ORM model."""

import enum
from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, UniqueConstraint, Index
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin, generate_uuid, utcnow


class BorrowingStatus(str, enum.Enum):
    BORROWED = "BORROWED"
    RETURNED = "RETURNED"
    OVERDUE = "OVERDUE"


class Borrowing(Base, TimestampMixin):
    __tablename__ = "borrowings"

    id = Column(String, primary_key=True, default=generate_uuid)
    member_id = Column(String, ForeignKey("members.id"), nullable=False)
    book_id = Column(String, ForeignKey("books.id"), nullable=False)
    borrowed_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    due_date = Column(DateTime(timezone=True), nullable=False)
    returned_at = Column(DateTime(timezone=True), nullable=True)
    status = Column(Enum(BorrowingStatus), nullable=False, default=BorrowingStatus.BORROWED)

    # Navigate to the parent Book and Member without additional queries
    # when the relationship is already loaded in the session.
    book = relationship("Book", back_populates="borrowings", lazy="select")
    member = relationship("Member", back_populates="borrowings", lazy="select")

    # A borrowing can accrue multiple fines (e.g. overdue + damage).
    fines = relationship("Fine", back_populates="borrowing", lazy="select")
