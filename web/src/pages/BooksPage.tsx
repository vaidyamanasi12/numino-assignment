import { useEffect, useState, useCallback } from "react";
import type { Book, PaginatedResponse } from "@/lib/types";
import { api } from "@/lib/api";
import { Modal } from "@/components/Modal";
import { ToastContainer, createToast } from "@/components/Toast";
import type { Toast } from "@/components/Toast";

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback(
    (msg: string, type: "success" | "error" = "success") =>
      createToast(setToasts, msg, type),
    [],
  );

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const data = await api.get<PaginatedResponse<Book>>(
        `/api/v1/books?${params}`,
      );
      setBooks(data.items ?? []);
    } catch {
      toast("Failed to load books", "error");
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {
      title: form.get("title"),
      author: form.get("author"),
      isbn: form.get("isbn"),
      genre: form.get("genre") || undefined,
      published_year: form.get("published_year")
        ? Number(form.get("published_year"))
        : undefined,
      total_copies: form.get("total_copies")
        ? Number(form.get("total_copies"))
        : undefined,
    };

    try {
      if (editBook) {
        await api.put(`/api/v1/books/${editBook.id}`, body);
        toast("Book updated");
      } else {
        await api.post("/api/v1/books", body);
        toast("Book created");
      }
      setModalOpen(false);
      setEditBook(null);
      fetchBooks();
    } catch (err: unknown) {
      toast((err as Error).message, "error");
    }
  }

  async function handleDelete(book: Book) {
    if (!confirm(`Delete "${book.title}"?`)) return;
    try {
      await api.delete(`/api/v1/books/${book.id}`);
      toast("Book deleted");
      fetchBooks();
    } catch {
      toast("Failed to delete book", "error");
    }
  }

  function openCreate() {
    setEditBook(null);
    setModalOpen(true);
  }

  function openEdit(book: Book) {
    setEditBook(book);
    setModalOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">📖 Books</h1>
        <button
          onClick={openCreate}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition cursor-pointer text-sm font-medium"
        >
          + Add Book
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by title, author, or ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Table */}
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : books.length === 0 ? (
        <p className="text-gray-500">No books found. Add one to get started!</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Author</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">ISBN</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Genre</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Year</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Copies</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{book.title}</td>
                  <td className="px-4 py-3 text-gray-600">{book.author}</td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-sm">{book.isbn}</td>
                  <td className="px-4 py-3 text-gray-600">{book.genre || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{book.published_year || "—"}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      book.available_copies > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {book.available_copies}/{book.total_copies}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(book)} className="text-indigo-600 hover:underline text-sm cursor-pointer">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(book)} className="text-red-600 hover:underline text-sm cursor-pointer">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditBook(null); }}
        title={editBook ? "Edit Book" : "Add New Book"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input name="title" required defaultValue={editBook?.title ?? ""} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
            <input name="author" required defaultValue={editBook?.author ?? ""} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ISBN *</label>
            <input name="isbn" required defaultValue={editBook?.isbn ?? ""} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
              <input name="genre" defaultValue={editBook?.genre ?? ""} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <input name="published_year" type="number" defaultValue={editBook?.published_year ?? ""} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
          </div>
          {!editBook && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Copies</label>
              <input name="total_copies" type="number" min={1} defaultValue={1} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer">{editBook ? "Update" : "Create"}</button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} />
    </div>
  );
}
