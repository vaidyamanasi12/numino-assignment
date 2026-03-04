"""Borrowing request/response schemas."""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel

from app.models.borrowing import BorrowingStatus


class BorrowBookRequest(BaseModel):
    member_id: str
    book_id: str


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

    class Config:
        from_attributes = True
