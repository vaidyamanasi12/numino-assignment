import { useState } from "react";
import type { Book } from "@/lib/types";

import { PageShell } from "@/components/PageShell";
import { Pagination } from "@/components/Pagination";
import { BooksTable } from "@/components/books/BooksTable";
import { BookForm } from "@/components/books/BookForm";

import { useBooks } from "@/hooks/useBooks";

export default function BooksPage() {
  const [search, setSearch] = useState("");

  const { books, loading, page, totalPages, setPage, refresh } =
    useBooks(search);

  const [selected, setSelected] = useState<Book | null>(null);
  const [open, setOpen] = useState(false);

  function openCreate() {
    setSelected(null);
    setOpen(true);
  }

  function openEdit(book: Book) {
    setSelected(book);
    setOpen(true);
  }

  return (
    <div>
      <PageShell
        title="📚 Books"
        action={
          <button
            onClick={openCreate}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition cursor-pointer text-sm font-medium"
          >
            + Add Book
          </button>
        }
        loading={loading}
        empty={!loading && books.length === 0}
        emptyMessage="No books found. Add one to get started!"
      >

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by title or author…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Books Table */}
        <BooksTable
          books={books}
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

      {/* Book Form Modal */}
      <BookForm
        open={open}
        book={selected}
        onClose={() => {
          setOpen(false);
          setSelected(null);
        }}
        onSuccess={refresh}
      />
    </div>
  );
}