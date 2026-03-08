import { useState, useEffect, useCallback } from "react";
import type { Book, PaginatedResponse } from "@/lib/types";
import { api } from "@/lib/api";
import { API } from "@/lib/apiRoutes";

export function useBooks(search: string) {
  const [books, setBooks] = useState<Book[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchBooks = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        page_size: "20",
      });

      if (search) params.set("search", search);

      const data = await api.get<PaginatedResponse<Book>>(
        `${API.books.list}?${params}`
      );

      setBooks(data.items ?? []);
      setTotalPages(data.pagination?.total_pages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  return {
    books,
    loading,
    page,
    totalPages,
    setPage,
    refresh: fetchBooks
  };
}