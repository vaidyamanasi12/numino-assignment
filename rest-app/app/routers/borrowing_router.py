"""Borrowing router — REST endpoints for borrowing operations."""

from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import verify_api_key
from app.schemas.borrowing import BorrowBookRequest, BorrowingResponse
from app.schemas.common import PaginatedResponse
from app.models.borrowing import BorrowingStatus
from app.services.borrowing_service import BorrowingService

router = APIRouter(prefix="/api/v1", tags=["Borrowings"], dependencies=[Depends(verify_api_key)])


@router.post("/borrowings", response_model=BorrowingResponse, status_code=201)
def borrow_book(data: BorrowBookRequest, db: Session = Depends(get_db)):
    service = BorrowingService(db)
    return service.borrow_book(data.member_id, data.book_id)


@router.put("/borrowings/{borrowing_id}/return", response_model=BorrowingResponse)
def return_book(borrowing_id: str, db: Session = Depends(get_db)):
    service = BorrowingService(db)
    return service.return_book(borrowing_id)


@router.get("/borrowings", response_model=PaginatedResponse[BorrowingResponse])
def list_borrowings(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    member_id: Optional[str] = None,
    book_id: Optional[str] = None,
    status: Optional[BorrowingStatus] = None,
    overdue: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    service = BorrowingService(db)
    return service.list_borrowings(page, page_size, member_id, book_id, status, overdue)


@router.get("/borrowings/{borrowing_id}", response_model=BorrowingResponse)
def get_borrowing(borrowing_id: str, db: Session = Depends(get_db)):
    service = BorrowingService(db)
    return service.get_borrowing(borrowing_id)


@router.get("/members/{member_id}/borrowings", response_model=PaginatedResponse[BorrowingResponse])
def get_member_borrowings(
    member_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    service = BorrowingService(db)
    return service.list_borrowings(page, page_size, member_id=member_id)
