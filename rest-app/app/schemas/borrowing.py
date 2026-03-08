"""Borrowing request/response schemas.

Foreign-key ID fields are validated to be non-empty strings.
The response includes book_title and member_name when the relationship
is loaded, so the frontend does not need client-side ID → name lookups.
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field, field_validator

from app.models.borrowing import BorrowingStatus


class BorrowBookRequest(BaseModel):
    member_id: str = Field(..., min_length=1)
    book_id: str = Field(..., min_length=1)

    @field_validator("member_id", "book_id", mode="before")
    @classmethod
    def strip_ids(cls, v: str) -> str:
        """Strip whitespace and reject blank ID values."""
        v = str(v).strip()
        if not v:
            raise ValueError("ID field must not be blank")
        return v


class BorrowingResponse(BaseModel):
    id: str
    member_id: str
    book_id: str
    borrowed_at: datetime
    due_date: datetime
    returned_at: Optional[datetime]
    status: BorrowingStatus
    created_at: datetime
    updated_at: datetime

    # Convenience fields populated via ORM relationship when available.
    # Clients can use these instead of performing their own ID → name lookups.
    book_title: Optional[str] = None
    member_name: Optional[str] = None

    class Config:
        from_attributes = True

    @classmethod
    def from_orm_with_names(cls, obj: object) -> "BorrowingResponse":
        """Build response, resolving book_title and member_name from relationships."""
        instance = cls.model_validate(obj)
        # Populate names only when the relationship objects were loaded
        if hasattr(obj, "book") and obj.book is not None:  # type: ignore[union-attr]
            instance.book_title = obj.book.title  # type: ignore[union-attr]
        if hasattr(obj, "member") and obj.member is not None:  # type: ignore[union-attr]
            instance.member_name = (
                f"{obj.member.first_name} {obj.member.last_name}"  # type: ignore[union-attr]
            )
        return instance
