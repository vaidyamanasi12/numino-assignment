"""Fine request/response schemas."""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field

from app.models.fine import FineReason


class FineCreate(BaseModel):
    borrowing_id: str
    amount: float = Field(..., gt=0)
    reason: FineReason


class FineResponse(BaseModel):
    id: str
    borrowing_id: str
    amount: float
    reason: FineReason
    is_paid: bool
    paid_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
