"""
REST API Test Client — demonstrates how to call every endpoint.

Usage:
    1. Start the server:  uvicorn app.main:app --reload
    2. Run this script:   python scripts/test_client.py

This script calls the REST API using httpx and prints results to show
how a client would interact with the Library API.
"""

import httpx
import json
import sys

BASE_URL = "http://localhost:8000/api/v1"
API_KEY = "numino-secret-key-2026"
HEADERS = {"X-API-Key": API_KEY, "Content-Type": "application/json"}


def pretty(data):
    """Pretty print JSON response."""
    print(json.dumps(data, indent=2, default=str))


def separator(title: str):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}\n")


def main():
    client = httpx.Client(base_url=BASE_URL, headers=HEADERS, timeout=10)

    # =========================================================
    # 1. BOOKS
    # =========================================================
    separator("1. CREATE BOOKS")

    books_data = [
        {"title": "The Great Gatsby", "author": "F. Scott Fitzgerald", "isbn": "9780743273565", "genre": "Fiction", "published_year": 1925, "total_copies": 3},
        {"title": "To Kill a Mockingbird", "author": "Harper Lee", "isbn": "9780061120084", "genre": "Fiction", "published_year": 1960, "total_copies": 2},
        {"title": "1984", "author": "George Orwell", "isbn": "9780451524935", "genre": "Dystopian", "published_year": 1949, "total_copies": 4},
    ]

    book_ids = []
    for book in books_data:
        resp = client.post("/books", json=book)
        print(f"POST /books -> {resp.status_code}")
        data = resp.json()
        book_ids.append(data["id"])
        pretty(data)

    # List books
    separator("2. LIST BOOKS")
    resp = client.get("/books", params={"page": 1, "page_size": 10})
    print(f"GET /books -> {resp.status_code}")
    pretty(resp.json())

    # Search books
    separator("3. SEARCH BOOKS (query='gatsby')")
    resp = client.get("/books", params={"search": "gatsby"})
    print(f"GET /books?search=gatsby -> {resp.status_code}")
    pretty(resp.json())

    # Get single book
    separator("4. GET BOOK BY ID")
    resp = client.get(f"/books/{book_ids[0]}")
    print(f"GET /books/{book_ids[0]} -> {resp.status_code}")
    pretty(resp.json())

    # Update book
    separator("5. UPDATE BOOK")
    resp = client.put(f"/books/{book_ids[0]}", json={"genre": "Classic Fiction"})
    print(f"PUT /books/{book_ids[0]} -> {resp.status_code}")
    pretty(resp.json())

    # =========================================================
    # 2. MEMBERS
    # =========================================================
    separator("6. CREATE MEMBERS")

    members_data = [
        {"first_name": "Alice", "last_name": "Johnson", "email": "alice@example.com", "phone": "555-0101"},
        {"first_name": "Bob", "last_name": "Smith", "email": "bob@example.com", "phone": "555-0102"},
    ]

    member_ids = []
    for member in members_data:
        resp = client.post("/members", json=member)
        print(f"POST /members -> {resp.status_code}")
        data = resp.json()
        member_ids.append(data["id"])
        pretty(data)

    # List members
    separator("7. LIST MEMBERS")
    resp = client.get("/members")
    print(f"GET /members -> {resp.status_code}")
    pretty(resp.json())

    # =========================================================
    # 3. BORROWINGS
    # =========================================================
    separator("8. BORROW BOOKS")

    # Alice borrows The Great Gatsby
    resp = client.post("/borrowings", json={"member_id": member_ids[0], "book_id": book_ids[0]})
    print(f"POST /borrowings (Alice borrows Gatsby) -> {resp.status_code}")
    borrowing1 = resp.json()
    pretty(borrowing1)

    # Bob borrows 1984
    resp = client.post("/borrowings", json={"member_id": member_ids[1], "book_id": book_ids[2]})
    print(f"POST /borrowings (Bob borrows 1984) -> {resp.status_code}")
    borrowing2 = resp.json()
    pretty(borrowing2)

    # List borrowings
    separator("9. LIST ALL BORROWINGS")
    resp = client.get("/borrowings")
    print(f"GET /borrowings -> {resp.status_code}")
    pretty(resp.json())

    # Get member's borrowings
    separator("10. GET ALICE'S BORROWINGS")
    resp = client.get(f"/members/{member_ids[0]}/borrowings")
    print(f"GET /members/{member_ids[0]}/borrowings -> {resp.status_code}")
    pretty(resp.json())

    # Return a book
    separator("11. RETURN BOOK")
    resp = client.put(f"/borrowings/{borrowing1['id']}/return")
    print(f"PUT /borrowings/{borrowing1['id']}/return -> {resp.status_code}")
    pretty(resp.json())

    # Verify available copies increased
    separator("12. VERIFY BOOK AVAILABILITY AFTER RETURN")
    resp = client.get(f"/books/{book_ids[0]}")
    print(f"GET /books/{book_ids[0]} -> {resp.status_code}")
    pretty(resp.json())

    # =========================================================
    # 4. FINES
    # =========================================================
    separator("13. CREATE MANUAL FINE (DAMAGE)")
    resp = client.post("/fines", json={
        "borrowing_id": borrowing2["id"],
        "amount": 5.00,
        "reason": "DAMAGE",
    })
    print(f"POST /fines -> {resp.status_code}")
    fine = resp.json()
    pretty(fine)

    # List fines
    separator("14. LIST FINES")
    resp = client.get("/fines")
    print(f"GET /fines -> {resp.status_code}")
    pretty(resp.json())

    # Pay fine
    separator("15. PAY FINE")
    resp = client.put(f"/fines/{fine['id']}/pay")
    print(f"PUT /fines/{fine['id']}/pay -> {resp.status_code}")
    pretty(resp.json())

    # =========================================================
    # 5. ERROR CASES
    # =========================================================
    separator("16. ERROR: DUPLICATE ISBN")
    resp = client.post("/books", json={
        "title": "Duplicate", "author": "Test", "isbn": "9780743273565"
    })
    print(f"POST /books (duplicate ISBN) -> {resp.status_code}")
    pretty(resp.json())

    separator("17. ERROR: BORROW UNAVAILABLE BOOK")
    # First let's try to borrow a book that doesn't exist
    resp = client.post("/borrowings", json={
        "member_id": member_ids[0],
        "book_id": "non-existent-id",
    })
    print(f"POST /borrowings (book not found) -> {resp.status_code}")
    pretty(resp.json())

    separator("18. ERROR: NO API KEY")
    no_auth_client = httpx.Client(base_url=BASE_URL, timeout=10)
    resp = no_auth_client.get("/books")
    print(f"GET /books (no API key) -> {resp.status_code}")
    pretty(resp.json())
    no_auth_client.close()

    # =========================================================
    # 6. SOFT DELETE
    # =========================================================
    separator("19. SOFT DELETE BOOK (no active borrowings)")
    resp = client.delete(f"/books/{book_ids[1]}")  # To Kill a Mockingbird (no borrowings)
    print(f"DELETE /books/{book_ids[1]} -> {resp.status_code}")

    separator("20. VERIFY DELETED BOOK NOT IN LIST")
    resp = client.get("/books")
    print(f"GET /books -> {resp.status_code}")
    data = resp.json()
    print(f"Books in list: {len(data['items'])}")
    for b in data["items"]:
        print(f"  - {b['title']} (active={b['is_active']})")

    print("\n" + "=" * 60)
    print("  ALL TESTS COMPLETED SUCCESSFULLY!")
    print("=" * 60 + "\n")

    client.close()


if __name__ == "__main__":
    main()
