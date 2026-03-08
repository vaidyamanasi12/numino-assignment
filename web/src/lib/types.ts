/* ------------------------------------------------------------------ *
 *  TypeScript types mirroring the REST API response schemas.          *
 *  Used throughout the React app.                                     *
 * ------------------------------------------------------------------ */

// ─── Book ────────────────────────────────────────────────────────────
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  published_year: number;
  total_copies: number;
  available_copies: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateBookInput {
  title: string;
  author: string;
  isbn: string;
  genre?: string;
  published_year?: number;
  total_copies?: number;
}

export interface UpdateBookInput {
  title?: string;
  author?: string;
  isbn?: string;
  genre?: string;
  published_year?: number;
  total_copies?: number;
}

// ─── Member ──────────────────────────────────────────────────────────
export interface Member {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateMemberInput {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
}

export interface UpdateMemberInput {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
}

// ─── Borrowing ───────────────────────────────────────────────────────
export type BorrowingStatus = "BORROWED" | "RETURNED" | "OVERDUE";

export interface Borrowing {
  id: string;
  member_id: string;
  book_id: string;
  borrowed_at: string;
  due_date: string;
  returned_at: string | null;
  status: BorrowingStatus;
  created_at: string;
  updated_at: string;
  // Resolved by the backend via ORM relationships — avoids client-side ID→name lookups.
  // May be null/undefined on older API responses.
  book_title?: string | null;
  member_name?: string | null;
}

export interface BorrowBookInput {
  member_id: string;
  book_id: string;
}

// ─── Fine ────────────────────────────────────────────────────────────
export type FineReason = "OVERDUE" | "DAMAGE" | "LOST";

export interface Fine {
  id: string;
  member_id: string;
  borrowing_id: string;
  amount: number;
  reason: FineReason;
  is_paid: boolean;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
   member_name?: string | null;
  book_title?: string | null;
}

export interface CreateFineInput {
  borrowing_id: string;
  amount: number;
  reason: FineReason;
}

// ─── Pagination ──────────────────────────────────────────────────────
export interface Pagination {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}
