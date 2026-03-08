import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Fine } from "@/lib/types";
import { API } from "@/lib/apiRoutes";
import { validateFine } from "@/lib/validation/fineValidation";

interface Props {
  open: boolean;
  fine: Fine | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function FineForm({ open, fine, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    member_id: "",
    borrowing_id: "",
    amount: 0,
    reason: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (fine) {
      setForm({
        member_id: fine.member_id,
        borrowing_id: fine.borrowing_id,
        amount: fine.amount,
        reason: fine.reason,
      });
    }
  }, [fine]);

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const validation = validateFine(form);

    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    try {
      if (fine) {
        await api.put(API.fines.update(fine.id), form);
      } else {
        await api.post(API.fines.create, form);
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Failed to save fine:", err);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-full max-w-md space-y-4">
        <h2 className="text-lg font-semibold">
          {fine ? "Edit Fine" : "Add Fine"}
        </h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Member ID
          </label>
          <input
            placeholder="Member ID"
            value={form.member_id}
            onChange={(e) => handleChange("member_id", e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />
          {errors.member_id && (
            <p className="text-red-500 text-xs">{errors.member_id}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Borrowing ID
          </label>
          <input
            placeholder="Borrowing ID"
            value={form.borrowing_id}
            onChange={(e) => handleChange("borrowing_id", e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />
          {errors.borrowing_id && (
            <p className="text-red-500 text-xs">{errors.borrowing_id}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) =>
              handleChange("amount", Number(e.target.value))
            }
            className="border px-3 py-2 rounded w-full"
          />
          {errors.amount && (
            <p className="text-red-500 text-xs">{errors.amount}</p>
          )}
        </div>
  
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reason
          </label>
          <input
            placeholder="Reason"
            value={form.reason}
            onChange={(e) => handleChange("reason", e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />
          {errors.reason && (
            <p className="text-red-500 text-xs">{errors.reason}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}