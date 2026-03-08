"""Fine request/response schemas.

borrowing_id is validated as a non-empty string. amount must be positive
(gt=0 is enforced at the Pydantic level before reaching the service layer).
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field, field_validator

from app.models.fine import FineReason


class FineCreate(BaseModel):
    borrowing_id: str = Field(..., min_length=1)
    # Amount must be strictly positive; validated before hitting the database
    amount: float = Field(..., gt=0, description="Fine amount in dollars, must be > 0")
    reason: FineReason

    @field_validator("borrowing_id", mode="before")
    @classmethod
    def strip_id(cls, v: str) -> str:
        """Strip whitespace and reject blank borrowing_id."""
        v = str(v).strip()
        if not v:
            raise ValueError("borrowing_id must not be blank")
        return v


class FineResponse(BaseModel):
    id: str
    borrowing_id: str
    amount: float
    reason: FineReason
    is_paid: bool
    paid_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    member_name: Optional[str] = None
    book_title: Optional[str] = None

    class Config:
        from_attributes = True
