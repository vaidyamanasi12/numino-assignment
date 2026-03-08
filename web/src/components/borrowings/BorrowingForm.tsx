import { useState } from "react";
import { Modal } from "@/components/Modal";
import { api } from "@/lib/api";
import { API } from "@/lib/apiRoutes";
import { validateBorrowingForm } from "@/lib/validation/borrowingValidation";
import { Borrowing } from "@/lib/types";

interface BorrowingFormProps {
  open: boolean;
  borrowing: Borrowing | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function BorrowingForm({
  open,
  borrowing,
  onClose,
  onSuccess,
}: BorrowingFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const data = {
      member_id: String(form.get("member_id") || ""),
      book_id: String(form.get("book_id") || ""),
      borrowed_at: String(form.get("borrowed_at") || ""),
      due_date: String(form.get("due_date") || ""),
    };

    const validationErrors = validateBorrowingForm(data);

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      if (borrowing) {
        await api.put(API.borrowings.detail(borrowing.id), data)
      } else {
        await api.post(API.borrowings.create, data);
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearError(field: string) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={borrowing ? "Edit Borrowing" : "Borrow Book"}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>

        {/* Member ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Member ID
          </label>

          <input
            name="member_id"
            defaultValue={borrowing?.member_id ?? ""}
            onChange={() => clearError("member_id")}
            className={`w-full px-3 py-2 border rounded-lg ${
              errors.member_id ? "border-red-400" : "border-gray-300"
            }`}
          />

          {errors.member_id && (
            <p className="text-xs text-red-500 mt-1">{errors.member_id}</p>
          )}
        </div>

        {/* Book ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Book ID
          </label>

          <input
            name="book_id"
            defaultValue={borrowing?.book_id ?? ""}
            onChange={() => clearError("book_id")}
            className={`w-full px-3 py-2 border rounded-lg ${
              errors.book_id ? "border-red-400" : "border-gray-300"
            }`}
          />

          {errors.book_id && (
            <p className="text-xs text-red-500 mt-1">{errors.book_id}</p>
          )}
        </div>

        {/* Borrowed Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Borrowed Date
          </label>

          <input
            type="date"
            name="borrowed_at"
            defaultValue={borrowing?.borrowed_at?.slice(0, 10) ?? ""}
            onChange={() => clearError("borrowed_at")}
            className={`w-full px-3 py-2 border rounded-lg ${
              errors.borrowed_at ? "border-red-400" : "border-gray-300"
            }`}
          />

          {errors.borrowed_at && (
            <p className="text-xs text-red-500 mt-1">{errors.borrowed_at}</p>
          )}
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Due Date
          </label>

          <input
            type="date"
            name="due_date"
            defaultValue={borrowing?.due_date?.slice(0, 10) ?? ""}
            onChange={() => clearError("due_date")}
            className={`w-full px-3 py-2 border rounded-lg ${
              errors.due_date ? "border-red-400" : "border-gray-300"
            }`}
          />

          {errors.due_date && (
            <p className="text-xs text-red-500 mt-1">{errors.due_date}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-2">

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? "Saving…" : borrowing ? "Update" : "Create"}
          </button>

        </div>

      </form>
    </Modal>
  );
}