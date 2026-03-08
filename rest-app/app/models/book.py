"""Book ORM model."""

from sqlalchemy import Column, String, Integer, Boolean, CheckConstraint
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin, generate_uuid


class Book(Base, TimestampMixin):
    __tablename__ = "books"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    author = Column(String(255), nullable=False)
    isbn = Column(String(13), nullable=False, unique=True)
    genre = Column(String(100), nullable=True)
    published_year = Column(Integer, nullable=True)
    total_copies = Column(Integer, nullable=False, default=1)
    available_copies = Column(Integer, nullable=False, default=1)
    is_active = Column(Boolean, nullable=False, default=True)

    __table_args__ = (
        CheckConstraint("total_copies >= 1", name="ck_total_copies_min"),
        CheckConstraint("available_copies >= 0", name="ck_available_copies_min"),
    )

    # One book can have many borrowing records over its lifetime.
    # back_populates must match the attribute name on Borrowing.
    borrowings = relationship("Borrowing", back_populates="book", lazy="select")
