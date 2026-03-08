import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Pagination } from "@/components/Pagination";
import { BorrowingsTable } from "@/components/borrowings/BorrowingsTable";
import { BorrowingForm } from "@/components/borrowings/BorrowingForm";
import { useBorrowings } from "@/hooks/useBorrowings";
import type { Borrowing } from "@/lib/types";

export default function BorrowingsPage() {
  const [search, setSearch] = useState("");

  const { borrowings, loading, page, totalPages, setPage, refresh } =
    useBorrowings(search);

  const [selected, setSelected] = useState<Borrowing | null>(null);
  const [open, setOpen] = useState(false);

  function openCreate() {
    setSelected(null);
    setOpen(true);
  }

  function openEdit(b: Borrowing) {
    setSelected(b);
    setOpen(true);
  }

  return (
    <div>
      <PageShell
        title="📚 Borrowings"
        action={
          <button
            onClick={openCreate}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition cursor-pointer text-sm font-medium"
          >
            + Borrow Book
          </button>
        }
        loading={loading}
        empty={!loading && borrowings.length === 0}
        emptyMessage="No borrowings found."
      >
        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by book or member..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Table */}
        <BorrowingsTable
          borrowings={borrowings}
          onEdit={openEdit}
          onDelete={refresh}
        />

        {/* Pagination */}
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </PageShell>

      {/* Modal */}
      <BorrowingForm
        open={open}
        borrowing={selected}
        onClose={() => {
          setOpen(false);
          setSelected(null);
        }}
        onSuccess={refresh}
      />
    </div>
  );
}