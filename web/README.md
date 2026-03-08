# Neighborhood Library — React Web Frontend

A **React + Vite** SPA that communicates directly with the FastAPI REST backend.

## Architecture

```
┌──────────────┐      JSON / HTTP       ┌──────────────────┐
│  React UI    │  ──────────────────▶   │  Python FastAPI  │
│  (Vite SPA)  │  ◀──────────────────   │  Server (:8000)  │
└──────────────┘     X-API-Key header   └──────────────────┘
  port 3001
```

Unlike the gRPC app's BFF pattern, this React app calls the REST API directly from the browser using `fetch` with an `X-API-Key` header.

## Tech Stack

| Layer    | Technology                   |
|----------|------------------------------|
| Framework | Vite + React 19              |
| Language  | TypeScript                   |
| Routing   | React Router v7              |
| Styling   | Tailwind CSS v4              |
| Runtime   | Node.js 18+                  |

## Quick Start

### Prerequisites

- Node.js 18+
- The FastAPI REST backend running on port 8000 (see `../README.md`)

### 1. Start the REST Backend

```bash
cd ..               # rest-app root
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Start the React Frontend

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Environment Variables

Copy `.env.example` to `.env` and adjust if needed:

| Variable            | Default                     | Description                  |
|---------------------|-----------------------------|------------------------------|
| `VITE_API_BASE_URL` | `http://localhost:8000`     | FastAPI server URL           |
| `VITE_API_KEY`      | `numino-secret-key-2026`        | API key (`X-API-Key` header) |

> The REST backend's `CORS_ORIGINS` must include `http://localhost:3001`.  
> The default in `app/config.py` already includes it.

## Features

| Page        | Functionality                                                        |
|-------------|----------------------------------------------------------------------|
| Dashboard   | Overview cards linking to each section                               |
| Books       | List (paginated), search, create, edit, delete books                 |
| Members     | List (paginated), search, create, edit, delete members               |
| Borrowings  | List (paginated) all loans, borrow a book, return a book             |
| Fines       | List (paginated) fines, create a fine, mark fine as paid             |

## Scripts

| Command         | Description                      |
|-----------------|----------------------------------|
| `npm run dev`   | Start dev server on port 3001    |
| `npm run build` | Type-check + production build    |
| `npm run preview` | Preview production build       |

---

## Project Structure

```
web/src/
├── App.tsx                    # Root router (imports AppRoutes)
├── main.tsx                   # Entry point (wrapped in ErrorBoundary)
├── routes.tsx                 # Centralised <Route> definitions
├── lib/
│   ├── api.ts                 # Thin fetch wrapper (GET/POST/PUT/DELETE)
│   ├── apiRoutes.ts           # All API endpoint path helpers (F3)
│   ├── paths.ts               # Client route path constants (F4)
│   └── types.ts               # TypeScript interfaces
├── components/
│   ├── ErrorBoundary.tsx      # Class-based global error boundary (F5)
│   ├── Modal.tsx              # Reusable modal dialog
│   ├── Navbar.tsx             # Top navigation bar
│   ├── PageShell.tsx          # Shared heading / loading / empty-state layout (F6)
│   ├── Pagination.tsx         # Prev/Next pagination bar (F7)
│   └── Toast.tsx              # Toast notification system
└── pages/
    ├── HomePage.tsx
    ├── BooksPage.tsx
    ├── MembersPage.tsx
    ├── BorrowingsPage.tsx
    └── FinesPage.tsx
```

