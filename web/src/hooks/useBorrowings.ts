import { usePaginatedResource } from "@/hooks/usePaginatedResource";
import { API } from "@/lib/apiRoutes";

import type { Borrowing } from "@/lib/types";

export function useBorrowings(search: string = "") {
  const {
    data,
    loading,
    page,
    totalPages,
    setPage,
    refresh,
  } = usePaginatedResource<Borrowing>(API.borrowings.list, search)

  return {
    borrowings: data ?? [],
    loading,
    page,
    totalPages,
    setPage,
    refresh,
  };
}