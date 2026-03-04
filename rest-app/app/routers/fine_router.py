"""Fine router — REST endpoints for fine management."""

from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import verify_api_key
from app.schemas.fine import FineCreate, FineResponse
from app.schemas.common import PaginatedResponse
from app.services.fine_service import FineService

router = APIRouter(prefix="/api/v1", tags=["Fines"], dependencies=[Depends(verify_api_key)])


@router.post("/fines", response_model=FineResponse, status_code=201)
def create_fine(data: FineCreate, db: Session = Depends(get_db)):
    service = FineService(db)
    return service.create_fine(data)


@router.get("/fines", response_model=PaginatedResponse[FineResponse])
def list_fines(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    member_id: Optional[str] = None,
    is_paid: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    service = FineService(db)
    return service.list_fines(page, page_size, member_id, is_paid)


@router.put("/fines/{fine_id}/pay", response_model=FineResponse)
def pay_fine(fine_id: str, db: Session = Depends(get_db)):
    service = FineService(db)
    return service.pay_fine(fine_id)


@router.get("/members/{member_id}/fines", response_model=PaginatedResponse[FineResponse])
def get_member_fines(
    member_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    service = FineService(db)
    return service.list_fines(page, page_size, member_id=member_id)
