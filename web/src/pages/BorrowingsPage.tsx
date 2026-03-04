import { useEffect, useState, useCallback } from "react";
import type { Borrowing, Book, Member, PaginatedResponse } from "@/lib/types";
import { api } from "@/lib/api";
import { Modal } from "@/components/Modal";
import { ToastContainer, createToast } from "@/components/Toast";
import type { Toast } from "@/components/Toast";

const STATUS_LABELS: Record<string, string> = {
  BORROWED: "Borrowed",
  RETURNED: "Returned",
  OVERDUE: "Overdue",
};
const STATUS_COLORS: Record<string, string> = {
  BORROWED: "bg-amber-100 text-amber-700",
  RETURNED: "bg-green-100 text-green-700",
  OVERDUE: "bg-red-100 text-red-700",
};

export default function BorrowingsPage() {
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback(
    (msg: string, type: "success" | "error" = "success") =>
      createToast(setToasts, msg, type),
    [],
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bData, bookData, memData] = await Promise.all([
        api.get<PaginatedResponse<Borrowing>>("/api/v1/borrowings"),
        api.get<PaginatedResponse<Book>>("/api/v1/books"),
        api.get<PaginatedResponse<Member>>("/api/v1/members"),
      ]);
      setBorrowings(bData.items ?? []);
      setBooks(bookData.items ?? []);
      setMembers(memData.items ?? []);
    } catch {
      toast("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const bookMap = Object.fromEntries(books.map((b) => [b.id, b.title]));
  const memberMap = Object.fromEntries(
    members.map((m) => [m.id, `${m.first_name} ${m.last_name}`]),
  );

  async function handleBorrow(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api.post("/api/v1/borrowings", {
        member_id: form.get("member_id"),
        book_id: form.get("book_id"),
      });
      toast("Book borrowed successfully");
      setModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      toast((err as Error).message, "error");
    }
  }

  async function handleReturn(id: string) {
    try {
      await api.put(`/api/v1/borrowings/${id}/return`);
      toast("Book returned");
      fetchData();
    } catch (err: unknown) {
      toast((err as Error).message, "error");
    }
  }

  const availableBooks = books.filter((b) => b.available_copies > 0 && b.is_active);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">🔄 Borrowings</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition cursor-pointer text-sm font-medium"
        >
          + Borrow Book
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : borrowings.length === 0 ? (
        <p className="text-gray-500">No borrowings yet. Borrow a book to get started!</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Book</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Member</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Borrowed</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Due Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Returned</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {borrowings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {bookMap[b.book_id] || b.book_id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {memberMap[b.member_id] || b.member_id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-sm">
                    {new Date(b.borrowed_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-sm">
                    {new Date(b.due_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-sm">
                    {b.returned_at ? new Date(b.returned_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      STATUS_COLORS[b.status] || "bg-gray-100 text-gray-500"
                    }`}>
                      {STATUS_LABELS[b.status] || b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {b.status === "BORROWED" && (
                      <button
                        onClick={() => handleReturn(b.id)}
                        className="text-green-600 hover:underline text-sm cursor-pointer"
                      >
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Borrow a Book">
        <form onSubmit={handleBorrow} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Member *</label>
            <select name="member_id" required className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option value="">Select a member</option>
              {members.filter((m) => m.is_active).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.first_name} {m.last_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Book *</label>
            <select name="book_id" required className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option value="">Select a book</option>
              {availableBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.available_copies} available)
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer">Borrow</button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} />
    </div>
  );
}
