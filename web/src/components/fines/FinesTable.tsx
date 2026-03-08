import type { Fine } from "@/lib/types";
import { api } from "@/lib/api";
import { API } from "@/lib/apiRoutes";

interface Props {
  fines: Fine[];
  onEdit: (fine: Fine) => void;
  onDelete: () => void;
}

export function FinesTable({ fines, onEdit, onDelete }: Props) {
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this fine?")) return;

    try {
      await api.delete(API.fines.delete(id));
      onDelete();
    } catch (err) {
      console.error("Failed to delete fine:", err);
    }
  };

  return (
    <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
      <thead className="bg-gray-100 text-left text-sm">
        <tr>
          <th className="p-3">Member</th>
          <th className="p-3">Book</th>
          <th className="p-3">Amount</th>
          <th className="p-3">Reason</th>
          <th className="p-3">Paid</th>
          <th className="p-3 w-32">Actions</th>
        </tr>
      </thead>

      <tbody>
        {fines.map((fine) => (
          <tr key={fine.id} className="border-t text-sm">
            <td className="p-3">{fine.member_name}</td>
            <td className="p-3">{fine.book_title}</td>
            <td className="p-3">₹{fine.amount}</td>
            <td className="p-3">{fine.reason}</td>

            <td className="p-3">
              <span
                className={`px-2 py-1 rounded text-xs ${
                  fine.is_paid
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {fine.is_paid? "PAID" : "UNPAID"}
              </span>
            </td>

            <td className="p-3 flex gap-2">
              <button
                onClick={() => onEdit(fine)}
                className="text-indigo-600 hover:underline"
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(fine.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}