"""Member router — REST endpoints for member management."""

from typing import Optional
from fastapi import APIRouter, Depends, Response, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import verify_api_key
from app.schemas.member import MemberCreate, MemberUpdate, MemberResponse
from app.schemas.common import PaginatedResponse
from app.services.member_service import MemberService

router = APIRouter(prefix="/api/v1/members", tags=["Members"], dependencies=[Depends(verify_api_key)])


@router.post("", response_model=MemberResponse, status_code=201)
def create_member(data: MemberCreate, db: Session = Depends(get_db)):
    service = MemberService(db)
    return service.create_member(data)


@router.get("", response_model=PaginatedResponse[MemberResponse])
def list_members(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    service = MemberService(db)
    return service.list_members(page, page_size, search)


@router.get("/{member_id}", response_model=MemberResponse)
def get_member(member_id: str, db: Session = Depends(get_db)):
    service = MemberService(db)
    return service.get_member(member_id)


@router.put("/{member_id}", response_model=MemberResponse)
def update_member(member_id: str, data: MemberUpdate, db: Session = Depends(get_db)):
    service = MemberService(db)
    return service.update_member(member_id, data)


@router.delete("/{member_id}", status_code=204)
def delete_member(member_id: str, db: Session = Depends(get_db)):
    service = MemberService(db)
    service.delete_member(member_id)
    return Response(status_code=204)
