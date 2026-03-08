"""Member router — REST endpoints for member management."""

from typing import Optional
from fastapi import APIRouter, Depends, Response, Query

from app.dependencies import verify_api_key, get_member_service
from app.schemas.member import MemberCreate, MemberUpdate, MemberResponse
from app.schemas.common import PaginatedResponse
from app.services.member_service import MemberService

router = APIRouter(prefix="/api/v1/members", tags=["Members"], dependencies=[Depends(verify_api_key)])


@router.post("", response_model=MemberResponse, status_code=201)
def create_member(
    data: MemberCreate,
    service: MemberService = Depends(get_member_service),
):
    return service.create_member(data)


@router.get("", response_model=PaginatedResponse[MemberResponse])
def list_members(
    page: int = Query(1, ge=1),
    page_size: int = Query(2, ge=1, le=100),
    search: Optional[str] = None,
    service: MemberService = Depends(get_member_service),
):
    return service.list_members(page, page_size, search)


@router.get("/{member_id}", response_model=MemberResponse)
def get_member(
    member_id: str,
    service: MemberService = Depends(get_member_service),
):
    return service.get_member(member_id)


@router.put("/{member_id}", response_model=MemberResponse)
def update_member(
    member_id: str,
    data: MemberUpdate,
    service: MemberService = Depends(get_member_service),
):
    return service.update_member(member_id, data)


@router.delete("/{member_id}", status_code=204)
def delete_member(
    member_id: str,
    service: MemberService = Depends(get_member_service),
):
    service.delete_member(member_id)
    return Response(status_code=204)
