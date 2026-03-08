"""Book request/response schemas.

All user-supplied strings are stripped of surrounding whitespace and validated
for non-empty content. ISBN must be exactly 10 or 13 digits. Published year
must fall within a sensible historical range.
"""

import re
from typing import Optional
from datetime import date
from datetime import datetime
from pydantic import BaseModel, Field, field_validator

# Matches exactly 10 or 13 digit ISBN numbers (no hyphens or spaces)
_ISBN_RE = re.compile(r"^\d{10}(?:\d{3})?$")

# Earliest plausible published year for a catalogued book
_YEAR_MIN = 1000
# Published year must not exceed the current year
_YEAR_MAX = date.today().year


class BookCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    author: str = Field(..., min_length=1, max_length=255)
    isbn: str = Field(..., min_length=10, max_length=13)
    genre: Optional[str] = Field(None, max_length=100)
    published_year: Optional[int] = None
    total_copies: int = Field(1, ge=1)

    # --- String sanitisation -------------------------------------------------

    @field_validator("title", "author", mode="before")
    @classmethod
    def strip_and_require(cls, v: str) -> str:
        """Strip surrounding whitespace and reject whitespace-only values."""
        v = v.strip()
        if not v:
            raise ValueError("Field must not be blank or whitespace-only")
        return v

    @field_validator("genre", mode="before")
    @classmethod
    def strip_optional_str(cls, v: Optional[str]) -> Optional[str]:
        """Strip whitespace from optional strings; treat blank as None."""
        if v is None:
            return None
        v = v.strip()
        return v or None

    # --- ISBN validation -------------------------------------------------------

    @field_validator("isbn", mode="before")
    @classmethod
    def validate_isbn(cls, v: str) -> str:
        """Ensure ISBN contains exactly 10 or 13 digits (no separators)."""
        v = str(v).strip()
        if not _ISBN_RE.match(v):
            raise ValueError("ISBN must be exactly 10 or 13 digits with no separators")
        return v

    # --- Year validation -------------------------------------------------------

    @field_validator("published_year", mode="before")
    @classmethod
    def validate_year(cls, v: Optional[int]) -> Optional[int]:
        """Reject years outside the plausible publication range."""
        if v is None:
            return None
        if not (_YEAR_MIN <= v <= _YEAR_MAX):
            raise ValueError(f"published_year must be between {_YEAR_MIN} and {_YEAR_MAX}")
        return v


class BookUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    author: Optional[str] = Field(None, min_length=1, max_length=255)
    isbn: Optional[str] = Field(None, min_length=10, max_length=13)
    genre: Optional[str] = Field(None, max_length=100)
    published_year: Optional[int] = None
    total_copies: Optional[int] = Field(None, ge=1)

    @field_validator("title", "author", mode="before")
    @classmethod
    def strip_and_require(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v = v.strip()
        if not v:
            raise ValueError("Field must not be blank or whitespace-only")
        return v

    @field_validator("genre", mode="before")
    @classmethod
    def strip_optional_str(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return v.strip() or None

    @field_validator("isbn", mode="before")
    @classmethod
    def validate_isbn(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v = str(v).strip()
        if not _ISBN_RE.match(v):
            raise ValueError("ISBN must be exactly 10 or 13 digits with no separators")
        return v

    @field_validator("published_year", mode="before")
    @classmethod
    def validate_year(cls, v: Optional[int]) -> Optional[int]:
        if v is None:
            return None
        if not (_YEAR_MIN <= v <= _YEAR_MAX):
            raise ValueError(f"published_year must be between {_YEAR_MIN} and {_YEAR_MAX}")
        return v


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
