"""Book router — REST endpoints for book management."""

from typing import Optional
from fastapi import APIRouter, Depends, Response, Query

from app.dependencies import verify_api_key, get_book_service
from app.schemas.book import BookCreate, BookUpdate, BookResponse
from app.schemas.common import PaginatedResponse
from app.services.book_service import BookService

router = APIRouter(prefix="/api/v1/books", tags=["Books"], dependencies=[Depends(verify_api_key)])


@router.post("", response_model=BookResponse, status_code=201)
def create_book(
    data: BookCreate,
    service: BookService = Depends(get_book_service),
):
    return service.create_book(data)


@router.get("", response_model=PaginatedResponse[BookResponse])
def list_books(
    page: int = Query(1, ge=1),
    page_size: int = Query(3, ge=1, le=100),
    search: Optional[str] = None,
    genre: Optional[str] = None,
    available: Optional[bool] = None,
    service: BookService = Depends(get_book_service),
):
    return service.list_books(page, page_size, search, genre, available)


@router.get("/{book_id}", response_model=BookResponse)
def get_book(
    book_id: str,
    service: BookService = Depends(get_book_service),
):
    return service.get_book(book_id)


@router.put("/{book_id}", response_model=BookResponse)
def update_book(
    book_id: str,
    data: BookUpdate,
    service: BookService = Depends(get_book_service),
):
    return service.update_book(book_id, data)


@router.delete("/{book_id}", status_code=204)
def delete_book(
    book_id: str,
    service: BookService = Depends(get_book_service),
):
    service.delete_book(book_id)
    return Response(status_code=204)
