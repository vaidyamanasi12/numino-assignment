"""Domain exceptions for the library application."""


class LibraryException(Exception):
    """Base exception for library domain errors."""
    def __init__(self, message: str, error_code: str = "LIBRARY_ERROR"):
        self.message = message
        self.error_code = error_code
        super().__init__(message)


# --- Not Found ---

class NotFoundException(LibraryException):
    pass


class BookNotFoundException(NotFoundException):
    def __init__(self, book_id: str = ""):
        super().__init__(f"Book not found: {book_id}", "BOOK_NOT_FOUND")


class MemberNotFoundException(NotFoundException):
    def __init__(self, member_id: str = ""):
        super().__init__(f"Member not found: {member_id}", "MEMBER_NOT_FOUND")


class BorrowingNotFoundException(NotFoundException):
    def __init__(self, borrowing_id: str = ""):
        super().__init__(f"Borrowing not found: {borrowing_id}", "BORROWING_NOT_FOUND")


class FineNotFoundException(NotFoundException):
    def __init__(self, fine_id: str = ""):
        super().__init__(f"Fine not found: {fine_id}", "FINE_NOT_FOUND")


# --- Conflict ---

class ConflictException(LibraryException):
    pass


class DuplicateISBNException(ConflictException):
    def __init__(self, isbn: str = ""):
        super().__init__(f"A book with ISBN '{isbn}' already exists", "DUPLICATE_ISBN")


class DuplicateEmailException(ConflictException):
    def __init__(self, email: str = ""):
        super().__init__(f"A member with email '{email}' already exists", "DUPLICATE_EMAIL")


class BookNotAvailableException(ConflictException):
    def __init__(self):
        super().__init__("Book is not available for borrowing", "BOOK_NOT_AVAILABLE")


class AlreadyBorrowedException(ConflictException):
    def __init__(self):
        super().__init__("Member already has an active borrowing of this book", "ALREADY_BORROWED")


class AlreadyReturnedException(ConflictException):
    def __init__(self):
        super().__init__("This book has already been returned", "ALREADY_RETURNED")


class AlreadyPaidException(ConflictException):
    def __init__(self):
        super().__init__("This fine has already been paid", "ALREADY_PAID")


class ActiveBorrowingsExistException(ConflictException):
    def __init__(self, entity: str = "entity"):
        super().__init__(
            f"Cannot deactivate {entity} with active borrowings",
            "ACTIVE_BORROWINGS_EXIST"
        )


class UnpaidFinesExistException(ConflictException):
    def __init__(self, entity: str = "entity"):
        super().__init__(
            f"Cannot deactivate {entity} with unpaid fines",
            "UNPAID_FINES_EXIST"
        )


# --- Validation ---

class ValidationException(LibraryException):
    def __init__(self, message: str = "Validation error"):
        super().__init__(message, "VALIDATION_ERROR")
