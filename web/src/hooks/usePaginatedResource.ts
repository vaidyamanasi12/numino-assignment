import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface PaginatedResponse<T> {
  data?: T[];
  items?: T[];
  page: number;
  total_pages: number;
}

export function usePaginatedResource<T>(
  endpoint: string,
  search: string = ""
) {
  const [data, setData] = useState<T[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchData = async () => {
    setLoading(true);

    try {
      const res = await api.get(
        `${endpoint}?page=${page}&search=${encodeURIComponent(search)}`
      );

      const response = res as PaginatedResponse<T>;
      const items = response.items ?? response.data ?? [];


      setData(items);
      setTotalPages(response.total_pages);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, search, endpoint]);

  return {
    data,
    loading,
    page,
    totalPages,
    setPage,
    refresh: fetchData,
  };
}