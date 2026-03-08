"""Fine ORM model."""

import enum
from sqlalchemy import Column, String, Float, Boolean, DateTime, Enum, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin, generate_uuid


class FineReason(str, enum.Enum):
    OVERDUE = "OVERDUE"
    DAMAGE = "DAMAGE"
    LOST = "LOST"


class Fine(Base, TimestampMixin):
    __tablename__ = "fines"

    id = Column(String, primary_key=True, default=generate_uuid)
    borrowing_id = Column(String, ForeignKey("borrowings.id"), nullable=False)
    amount = Column(Float, nullable=False)
    reason = Column(Enum(FineReason), nullable=False)
    is_paid = Column(Boolean, nullable=False, default=False)
    paid_at = Column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint("amount > 0", name="ck_fine_amount_positive"),
    )

    # Navigate to the parent Borrowing without additional queries.
    borrowing = relationship("Borrowing", back_populates="fines", lazy="select")
