"""Member request/response schemas.

EmailStr (from pydantic[email]) enforces RFC-compliant email format.
All name fields are stripped of surrounding whitespace and must not be
whitespace-only after trimming.
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, field_validator


class MemberCreate(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    # EmailStr validates RFC-compliant format and normalises to lowercase
    email: EmailStr = Field(..., max_length=255)
    phone: Optional[str] = Field(None, max_length=20)

    @field_validator("first_name", "last_name", mode="before")
    @classmethod
    def strip_and_require(cls, v: str) -> str:
        """Strip surrounding whitespace and reject whitespace-only values."""
        v = v.strip()
        if not v:
            raise ValueError("Field must not be blank or whitespace-only")
        return v

    @field_validator("phone", mode="before")
    @classmethod
    def strip_optional_str(cls, v: Optional[str]) -> Optional[str]:
        """Strip whitespace from optional phone; treat blank as None."""
        if v is None:
            return None
        return v.strip() or None


class MemberUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = Field(None, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)

    @field_validator("first_name", "last_name", mode="before")
    @classmethod
    def strip_and_require(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v = v.strip()
        if not v:
            raise ValueError("Field must not be blank or whitespace-only")
        return v

    @field_validator("phone", mode="before")
    @classmethod
    def strip_optional_str(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return v.strip() or None


class MemberResponse(BaseModel):
    id: str
    first_name: str
    last_name: str
    email: str
    phone: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
