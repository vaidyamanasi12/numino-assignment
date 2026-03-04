import { useEffect, useState, useCallback } from "react";
import type { Fine, Borrowing, PaginatedResponse } from "@/lib/types";
import { api } from "@/lib/api";
import { Modal } from "@/components/Modal";
import { ToastContainer, createToast } from "@/components/Toast";
import type { Toast } from "@/components/Toast";

const REASON_LABELS: Record<string, string> = {
  OVERDUE: "Overdue",
  DAMAGE: "Damage",
  LOST: "Lost",
};

export default function FinesPage() {
  const [fines, setFines] = useState<Fine[]>([]);
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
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
      const [fData, bData] = await Promise.all([
        api.get<PaginatedResponse<Fine>>("/api/v1/fines"),
        api.get<PaginatedResponse<Borrowing>>("/api/v1/borrowings"),
      ]);
      setFines(fData.items ?? []);
      setBorrowings(bData.items ?? []);
    } catch {
      toast("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api.post("/api/v1/fines", {
        borrowing_id: form.get("borrowing_id"),
        amount: parseFloat(form.get("amount") as string),
        reason: form.get("reason") as string,
      });
      toast("Fine created");
      setModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      toast((err as Error).message, "error");
    }
  }

  async function handlePay(id: string) {
    try {
      await api.put(`/api/v1/fines/${id}/pay`);
      toast("Fine paid");
      fetchData();
    } catch (err: unknown) {
      toast((err as Error).message, "error");
    }
  }

  const totalUnpaid = fines
    .filter((f) => !f.is_paid)
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">💰 Fines</h1>
          {totalUnpaid > 0 && (
            <p className="text-sm text-red-600 mt-1">
              Outstanding: ${totalUnpaid.toFixed(2)}
            </p>
          )}
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition cursor-pointer text-sm font-medium"
        >
          + Add Fine
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : fines.length === 0 ? (
        <p className="text-gray-500">No fines recorded. All clear!</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Borrowing</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Reason</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Paid At</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Created</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fines.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                    {f.borrowing_id.slice(0, 8)}…
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {REASON_LABELS[f.reason] || f.reason}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    ${f.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      f.is_paid
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {f.is_paid ? "Paid" : "Unpaid"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {f.paid_at ? new Date(f.paid_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(f.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!f.is_paid && (
                      <button
                        onClick={() => handlePay(f.id)}
                        className="text-green-600 hover:underline text-sm cursor-pointer"
                      >
                        Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Fine">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Borrowing *</label>
            <select name="borrowing_id" required className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option value="">Select a borrowing</option>
              {borrowings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id.slice(0, 8)}… — {STATUS_LABELS[b.status] ?? b.status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($) *</label>
            <input
              type="number"
              name="amount"
              step="0.01"
              min="0.01"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="5.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
            <select name="reason" required className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option value="">Select reason</option>
              <option value="OVERDUE">Overdue</option>
              <option value="DAMAGE">Damage</option>
              <option value="LOST">Lost</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer">Create Fine</button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

const STATUS_LABELS: Record<string, string> = {
  BORROWED: "Borrowed",
  RETURNED: "Returned",
  OVERDUE: "Overdue",
};
