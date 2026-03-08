"""Borrowing router — REST endpoints for borrowing operations.

All responses are enriched with ``book_title`` and ``member_name`` fields
resolved from ORM relationships, so frontend clients do not need to perform
client-side ID → name lookups.
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query

from app.dependencies import verify_api_key, get_borrowing_service
from app.schemas.borrowing import BorrowBookRequest, BorrowingResponse
from app.schemas.common import PaginatedResponse
from app.models.borrowing import BorrowingStatus
from app.services.borrowing_service import BorrowingService

router = APIRouter(prefix="/api/v1", tags=["Borrowings"], dependencies=[Depends(verify_api_key)])


def _enrich(borrowing) -> BorrowingResponse:
    """Convert a Borrowing ORM object to BorrowingResponse with names resolved."""
    return BorrowingResponse.from_orm_with_names(borrowing)


def _enrich_paginated(result: dict) -> dict:
    """Replace raw ORM objects in a paginated result with enriched responses."""
    result["items"] = [_enrich(b) for b in result["items"]]
    return result


@router.post("/borrowings", response_model=BorrowingResponse, status_code=201)
def borrow_book(
    data: BorrowBookRequest,
    service: BorrowingService = Depends(get_borrowing_service),
):
    return _enrich(service.borrow_book(data.member_id, data.book_id))


@router.put("/borrowings/{borrowing_id}/return", response_model=BorrowingResponse)
def return_book(
    borrowing_id: str,
    service: BorrowingService = Depends(get_borrowing_service),
):
    return _enrich(service.return_book(borrowing_id))


@router.get("/borrowings", response_model=PaginatedResponse[BorrowingResponse])
def list_borrowings(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    member_id: Optional[str] = None,
    book_id: Optional[str] = None,
    status: Optional[BorrowingStatus] = None,
    overdue: Optional[bool] = None,
    service: BorrowingService = Depends(get_borrowing_service),
):
    result = service.list_borrowings(page, page_size, member_id, book_id, status, overdue)
    return _enrich_paginated(result)


@router.get("/borrowings/{borrowing_id}", response_model=BorrowingResponse)
def get_borrowing(
    borrowing_id: str,
    service: BorrowingService = Depends(get_borrowing_service),
):
    return _enrich(service.get_borrowing(borrowing_id))


@router.get("/members/{member_id}/borrowings", response_model=PaginatedResponse[BorrowingResponse])
def get_member_borrowings(
    member_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    service: BorrowingService = Depends(get_borrowing_service),
):
    result = service.list_borrowings(page, page_size, member_id=member_id)
    return _enrich_paginated(result)

