"""Borrowing service — business logic for borrowing operations."""

import logging
from datetime import datetime, timezone, timedelta
from typing import Optional
from sqlalchemy.orm import Session

from app.config import settings
from app.models.borrowing import Borrowing, BorrowingStatus
from app.models.fine import Fine, FineReason
from app.repositories.borrowing_repository import BorrowingRepository
from app.repositories.book_repository import BookRepository
from app.repositories.member_repository import MemberRepository
from app.repositories.fine_repository import FineRepository
from app.schemas.common import paginate
from app.exceptions.library_exceptions import (
    BookNotFoundException,
    MemberNotFoundException,
    BorrowingNotFoundException,
    BookNotAvailableException,
    AlreadyBorrowedException,
    AlreadyReturnedException,
    ValidationException,
)

logger = logging.getLogger(__name__)


class BorrowingService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = BorrowingRepository(db)
        self.book_repo = BookRepository(db)
        self.member_repo = MemberRepository(db)
        self.fine_repo = FineRepository(db)

    def borrow_book(self, member_id: str, book_id: str) -> Borrowing:
        # Validate member exists and is active
        member = self.member_repo.get_by_id(member_id)
        if not member:
            logger.warning("Borrow failed — member not found | member_id=%s", member_id)
            raise MemberNotFoundException(member_id)
        if not member.is_active:
            logger.warning("Borrow failed — member inactive | member_id=%s", member_id)
            raise ValidationException("Member is not active")

        # Validate book exists, is active, and has copies available
        book = self.book_repo.get_by_id(book_id)
        if not book:
            logger.warning("Borrow failed — book not found | book_id=%s", book_id)
            raise BookNotFoundException(book_id)
        if not book.is_active:
            logger.warning("Borrow failed — book inactive | book_id=%s", book_id)
            raise ValidationException("Book is not active")
        if book.available_copies < 1:
            logger.warning("Borrow failed — no copies available | book_id=%s", book_id)
            raise BookNotAvailableException()

        # Prevent duplicate active borrowing for the same member + book
        existing = self.repo.get_active_borrowing(member_id, book_id)
        if existing:
            logger.warning(
                "Borrow failed — already borrowed | member_id=%s | book_id=%s",
                member_id, book_id,
            )
            raise AlreadyBorrowedException()

        # Create the borrowing record and decrement available copies atomically
        now = datetime.now(timezone.utc)
        borrowing = Borrowing(
            member_id=member_id,
            book_id=book_id,
            borrowed_at=now,
            due_date=now + timedelta(days=settings.DEFAULT_LOAN_DAYS),
            status=BorrowingStatus.BORROWED,
        )
        book.available_copies -= 1
        self.db.add(borrowing)
        self.db.commit()
        self.db.refresh(borrowing)
        logger.info(
            "Book borrowed | borrowing_id=%s | member_id=%s | book_id=%s | due=%s",
            borrowing.id, member_id, book_id, borrowing.due_date.date(),
        )
        return borrowing

    def return_book(self, borrowing_id: str) -> Borrowing:
        borrowing = self.repo.get_by_id(borrowing_id)
        if not borrowing:
            logger.warning("Return failed — borrowing not found | borrowing_id=%s", borrowing_id)
            raise BorrowingNotFoundException(borrowing_id)

        if borrowing.returned_at is not None:
            logger.warning("Return failed — already returned | borrowing_id=%s", borrowing_id)
            raise AlreadyReturnedException()

        now = datetime.now(timezone.utc)
        borrowing.returned_at = now
        borrowing.status = BorrowingStatus.RETURNED

        # Increment available copies on the book
        book = self.book_repo.get_by_id(borrowing.book_id)
        if book:
            book.available_copies += 1

        # Auto-generate an overdue fine when the book is returned past its due date
        due_date = borrowing.due_date
        if due_date and due_date.tzinfo is None:
            due_date = due_date.replace(tzinfo=timezone.utc)
        if due_date and now > due_date:
            days_overdue = (now - borrowing.due_date).days
            if days_overdue < 1:
                days_overdue = 1
            fine_amount = days_overdue * settings.DAILY_FINE_RATE
            fine = Fine(
                borrowing_id=borrowing_id,
                amount=fine_amount,
                reason=FineReason.OVERDUE,
            )
            self.db.add(fine)
            logger.info(
                "Overdue fine created | borrowing_id=%s | days=%d | amount=%.2f",
                borrowing_id, days_overdue, fine_amount,
            )

        self.db.commit()
        self.db.refresh(borrowing)
        logger.info("Book returned | borrowing_id=%s", borrowing_id)
        return borrowing

    def get_borrowing(self, borrowing_id: str) -> Borrowing:
        borrowing = self.repo.get_by_id(borrowing_id)
        if not borrowing:
            logger.warning("Borrowing not found | id=%s", borrowing_id)
            raise BorrowingNotFoundException(borrowing_id)
        return borrowing

    def list_borrowings(
        self,
        page: int = 1,
        page_size: int = 20,
        member_id: Optional[str] = None,
        book_id: Optional[str] = None,
        status: Optional[BorrowingStatus] = None,
        overdue: Optional[bool] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_borrowings(
            skip, page_size, member_id, book_id, status, overdue
        )
        logger.debug("Borrowings listed | page=%d | page_size=%d | total=%d", page, page_size, total)
        return paginate(items, total, page, page_size)


class BorrowingService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = BorrowingRepository(db)
        self.book_repo = BookRepository(db)
        self.member_repo = MemberRepository(db)
        self.fine_repo = FineRepository(db)

    def borrow_book(self, member_id: str, book_id: str) -> Borrowing:
        # Validate member exists and is active
        member = self.member_repo.get_by_id(member_id)
        if not member:
            raise MemberNotFoundException(member_id)
        if not member.is_active:
            raise ValidationException("Member is not active")

        # Validate book exists, is active, and has copies
        book = self.book_repo.get_by_id(book_id)
        if not book:
            raise BookNotFoundException(book_id)
        if not book.is_active:
            raise ValidationException("Book is not active")
        if book.available_copies < 1:
            raise BookNotAvailableException()

        # Check for duplicate active borrowing
        existing = self.repo.get_active_borrowing(member_id, book_id)
        if existing:
            raise AlreadyBorrowedException()

        # Create borrowing
        now = datetime.now(timezone.utc)
        borrowing = Borrowing(
            member_id=member_id,
            book_id=book_id,
            borrowed_at=now,
            due_date=now + timedelta(days=settings.DEFAULT_LOAN_DAYS),
            status=BorrowingStatus.BORROWED,
        )

        # Decrement available copies
        book.available_copies -= 1

        self.db.add(borrowing)
        self.db.commit()
        self.db.refresh(borrowing)
        return borrowing

    def return_book(self, borrowing_id: str) -> Borrowing:
        borrowing = self.repo.get_by_id(borrowing_id)
        if not borrowing:
            raise BorrowingNotFoundException(borrowing_id)

        if borrowing.returned_at is not None:
            raise AlreadyReturnedException()

        now = datetime.now(timezone.utc)
        borrowing.returned_at = now
        borrowing.status = BorrowingStatus.RETURNED

        # Increment available copies
        book = self.book_repo.get_by_id(borrowing.book_id)
        if book:
            book.available_copies += 1

        # Auto-generate overdue fine if past due
        due_date = borrowing.due_date
        if due_date and due_date.tzinfo is None:
            due_date = due_date.replace(tzinfo=timezone.utc)
        if due_date and now > due_date:
            days_overdue = (now - borrowing.due_date).days
            if days_overdue < 1:
                days_overdue = 1
            fine_amount = days_overdue * settings.DAILY_FINE_RATE
            fine = Fine(
                borrowing_id=borrowing_id,
                amount=fine_amount,
                reason=FineReason.OVERDUE,
            )
            self.db.add(fine)

        self.db.commit()
        self.db.refresh(borrowing)
        return borrowing

    def get_borrowing(self, borrowing_id: str) -> Borrowing:
        borrowing = self.repo.get_by_id(borrowing_id)
        if not borrowing:
            raise BorrowingNotFoundException(borrowing_id)
        return borrowing

    def list_borrowings(
        self,
        page: int = 1,
        page_size: int = 20,
        member_id: Optional[str] = None,
        book_id: Optional[str] = None,
        status: Optional[BorrowingStatus] = None,
        overdue: Optional[bool] = None,
    ) -> dict:
        skip = (page - 1) * page_size
        items, total = self.repo.list_borrowings(
            skip, page_size, member_id, book_id, status, overdue
        )
        return paginate(items, total, page, page_size)
