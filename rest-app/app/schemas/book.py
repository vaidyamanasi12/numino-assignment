"""Book request/response schemas."""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field


class BookCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    author: str = Field(..., min_length=1, max_length=255)
    isbn: str = Field(..., min_length=10, max_length=13)
    genre: Optional[str] = Field(None, max_length=100)
    published_year: Optional[int] = None
    total_copies: int = Field(1, ge=1)


class BookUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    author: Optional[str] = Field(None, min_length=1, max_length=255)
    isbn: Optional[str] = Field(None, min_length=10, max_length=13)
    genre: Optional[str] = Field(None, max_length=100)
    published_year: Optional[int] = None
    total_copies: Optional[int] = Field(None, ge=1)


class BookResponse(BaseModel):
    id: str
    title: str
    author: str
    isbn: str
    genre: Optional[str]
    published_year: Optional[int]
    total_copies: int
    available_copies: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
