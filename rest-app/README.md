# Neighborhood Library — REST API (FastAPI)

A complete REST API for managing a neighborhood library, built with **FastAPI**, **SQLAlchemy**, and **Pydantic**.

---

## Architecture

```
Client (curl / httpx / browser)
    │
    │  HTTP/JSON + X-API-Key header
    ▼
┌─────────────────────────────┐
│  FastAPI REST Server (:8000) │
│  ├─ Routers (HTTP layer)    │
│  ├─ Schemas (Pydantic DTOs) │
│  ├─ Services (business logic)│
│  ├─ Repositories (data access)│
│  ├─ Models (SQLAlchemy ORM) │
│  └─ Middleware (errors/auth) │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│  PostgreSQL / SQLite         │
└─────────────────────────────┘
```

---

## Prerequisites

### Required
- **Python 3.11+** — [Download](https://www.python.org/downloads/)

### Optional (for PostgreSQL)
- **PostgreSQL 16** — [Download](https://www.postgresql.org/download/)
  - Windows: Use the installer from postgresql.org or `winget install PostgreSQL.PostgreSQL`
  - After install, create a database:
    ```sql
    CREATE DATABASE library_rest;
    ```

> **Note:** If you don't install PostgreSQL, the app defaults to SQLite (zero setup required).

---

## Quick Start (SQLite — No PostgreSQL Needed)

### 1. Clone and navigate

```bash
cd rest-app
```

### 2. Create virtual environment

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the server

```bash
uvicorn app.main:app --reload --port 8000
```

The server starts at `http://localhost:8000`.

### 5. Open Swagger UI (interactive API docs)

Open your browser to: **http://localhost:8000/docs**

Click "Authorize" and enter the API key: `numino-secret-key-2026`

### 6. Run the test client

In a new terminal (with the server still running):

```bash
cd rest-app
venv\Scripts\activate   # or source venv/bin/activate
python scripts/test_client.py
```

This runs through all 20 test scenarios: creating books, members, borrowing, returning, fines, error cases, and soft deletes.

---

## Setup with PostgreSQL

### 1. Install PostgreSQL and create the database

```sql
-- Connect to PostgreSQL (psql or pgAdmin)
CREATE DATABASE library_rest;
```

### 2. Create a `.env` file

```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/library_rest
API_KEY=numino-secret-key-2026
DEFAULT_LOAN_DAYS=14
DAILY_FINE_RATE=0.50
CORS_ORIGINS=http://localhost:3001
LOG_LEVEL=INFO
```

### 3. Start the server

```bash
uvicorn app.main:app --reload --port 8000
```

Tables are created automatically on first startup.

---

## API Endpoints

All endpoints require the `X-API-Key: numino-secret-key-2026` header.

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/books` | Create a book |
| GET | `/api/v1/books` | List books (paginated, searchable) |
| GET | `/api/v1/books/{id}` | Get book by ID |
| PUT | `/api/v1/books/{id}` | Update book |
| DELETE | `/api/v1/books/{id}` | Soft-delete book |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/members` | Create a member |
| GET | `/api/v1/members` | List members |
| GET | `/api/v1/members/{id}` | Get member by ID |
| PUT | `/api/v1/members/{id}` | Update member |
| DELETE | `/api/v1/members/{id}` | Soft-delete member |

### Borrowings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/borrowings` | Borrow a book |
| PUT | `/api/v1/borrowings/{id}/return` | Return a book |
| GET | `/api/v1/borrowings` | List all borrowings |
| GET | `/api/v1/borrowings/{id}` | Get borrowing by ID |
| GET | `/api/v1/members/{id}/borrowings` | Get member's borrowings |

### Fines
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/fines` | Create manual fine |
| GET | `/api/v1/fines` | List fines |
| PUT | `/api/v1/fines/{id}/pay` | Pay a fine |
| GET | `/api/v1/members/{id}/fines` | Get member's fines |

---

## Example curl Commands

```bash
# Health check (no auth)
curl http://localhost:8000/health

# Create a book
curl -X POST http://localhost:8000/api/v1/books \
  -H "X-API-Key: numino-secret-key-2026" \
  -H "Content-Type: application/json" \
  -d '{"title":"The Great Gatsby","author":"F. Scott Fitzgerald","isbn":"9780743273565","total_copies":3}'

# List books
curl http://localhost:8000/api/v1/books \
  -H "X-API-Key: numino-secret-key-2026"

# Search books
curl "http://localhost:8000/api/v1/books?search=gatsby" \
  -H "X-API-Key: numino-secret-key-2026"

# Create a member
curl -X POST http://localhost:8000/api/v1/members \
  -H "X-API-Key: numino-secret-key-2026" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Alice","last_name":"Johnson","email":"alice@example.com"}'

# Borrow a book (replace IDs with actual UUIDs from above responses)
curl -X POST http://localhost:8000/api/v1/borrowings \
  -H "X-API-Key: numino-secret-key-2026" \
  -H "Content-Type: application/json" \
  -d '{"member_id":"<member-uuid>","book_id":"<book-uuid>"}'
```

---

## Project Structure

```
rest-app/
├── requirements.txt          # Python dependencies
├── .env.example              # Environment variable template
├── app/
│   ├── main.py               # FastAPI app factory + startup
│   ├── config.py             # Settings from env vars (pydantic-settings)
│   ├── database.py           # SQLAlchemy engine & session
│   ├── logging_config.py     # Structured logging setup
│   ├── dependencies.py       # Auth + service factory dependencies
│   ├── models/               # SQLAlchemy ORM models
│   │   ├── base.py           # DeclarativeBase + timestamp mixin
│   │   ├── book.py
│   │   ├── member.py
│   │   ├── borrowing.py
│   │   └── fine.py
│   ├── schemas/              # Pydantic request/response DTOs
│   │   ├── common.py         # PaginatedResponse, ErrorResponse
│   │   ├── book.py
│   │   ├── member.py
│   │   ├── borrowing.py
│   │   └── fine.py
│   ├── repositories/         # Data access layer
│   │   ├── base.py           # Generic CRUD repository
│   │   ├── book_repository.py
│   │   ├── member_repository.py
│   │   ├── borrowing_repository.py
│   │   └── fine_repository.py
│   ├── services/             # Business logic layer
│   │   ├── book_service.py
│   │   ├── member_service.py
│   │   ├── borrowing_service.py
│   │   └── fine_service.py
│   ├── routers/              # FastAPI route handlers
│   │   ├── book_router.py
│   │   ├── member_router.py
│   │   ├── borrowing_router.py
│   │   └── fine_router.py
│   ├── exceptions/           # Domain exception classes
│   │   └── library_exceptions.py
│   └── middleware/           # Error handler middleware
│       └── error_handler.py
└── scripts/
    └── test_client.py        # Comprehensive test client (20 scenarios)
```

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **FastAPI** | Auto-generated Swagger UI, Pydantic validation for free, async-ready |
| **Pydantic v2** | Declarative validation — `EmailStr`, ISBN regex, year-range, whitespace-strip field validators |
| **Layered architecture** | Routers → Services → Repositories → Models (clean separation) |
| **Service injection** | `Depends(get_*_service)` factories in `dependencies.py` — routers never instantiate services directly |
| **ORM relationships** | SQLAlchemy `relationship()` wired across all models so borrowing responses include book/member names |
| **Structured logging** | `logging_config.py` configures a uniform `timestamp | level | name | message` format across all services |
| **Layered error handling** | `LibraryException` → 4xx; `RequestValidationError` → 422; catch-all `Exception` → 500 (no internals leaked) |
| **SQLite default** | Zero-setup for testing; swap to PostgreSQL via `DATABASE_URL` env var |
| **API key auth** | Required `API_KEY` env var (no default); checked via FastAPI dependency on every route |
| **CORS** | `CORS_ORIGINS` env var (comma-separated); defaults cover both common Vite ports (3001, 5173) |
| **Soft deletes** | Books/members are deactivated, not removed — preserves data integrity |
| **UUIDs** | Avoids exposing sequential IDs |

---

