import { useEffect, useState } from "react";
import { API } from "@/lib/apiRoutes";
import type { Fine } from "@/lib/types";
import { api } from "@/lib/api";

interface FinesResponse {
  items: Fine[];
  page: number;
  total_pages: number;
}

export function useFines(search: string = "") {
  const [fines, setFines] = useState<Fine[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchFines = async () => {
    setLoading(true);

    try {
      const res = await api.get<FinesResponse>(
        `${API.fines.list}?page=${page}&search=${encodeURIComponent(search)}`
      );

      setFines(res.items ?? []);
      setTotalPages(res.total_pages ?? 1);
    } catch (err) {
      console.error("Failed to load fines:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFines();
  }, [page, search]);

  return {
    fines,
    loading,
    page,
    totalPages,
    setPage,
    refresh: fetchFines,
  };
}