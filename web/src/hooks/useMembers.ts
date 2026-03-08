import { useState, useEffect, useCallback } from "react";
import type { Member, PaginatedResponse } from "@/lib/types";
import { api } from "@/lib/api";
import { API } from "@/lib/apiRoutes";

export function useMembers(search: string) {
  const [members, setMembers] = useState<Member[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        page_size: "20",
      });

      if (search) params.set("search", search);

      const data = await api.get<PaginatedResponse<Member>>(
        `${API.members.list}?${params}`
      );

      setMembers(data.items ?? []);
      setTotalPages(data.pagination?.total_pages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  return {
    members,
    loading,
    page,
    totalPages,
    setPage,
    refresh: fetchMembers,
  };
}