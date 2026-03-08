import { Borrowing } from "@/lib/types";
import { formatDate } from "@/lib/utils/formatDate";

interface Props {
  borrowings: Borrowing[];
  onEdit: (b: Borrowing) => void;
  onDelete: (b: Borrowing) => void;
}

export function BorrowingsTable({ borrowings, onEdit, onDelete }: Props) {
  if (!borrowings.length) {
    return <div className="text-gray-500 text-sm py-6">No borrowings.</div>;
  }

  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">

        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Book
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Member
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Borrowed
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Due
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Returned
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {borrowings.map((b) => (
            <tr key={b.id} className="hover:bg-gray-50">

              <td className="px-4 py-3 text-gray-900">{b.book_title}</td>
              <td className="px-4 py-3 text-gray-600">{b.member_name}</td>
              <td className="px-4 py-3 text-gray-500">{formatDate(b.borrowed_at)}</td>
              <td className="px-4 py-3 text-gray-500">{formatDate(b.due_date)}</td>
              <td className="px-4 py-3 text-gray-500">
                {b.returned_at ? formatDate(b.returned_at) : "—"}
              </td>

              <td className="px-4 py-3 text-right space-x-2">

                <button
                  onClick={() => onEdit(b)}
                  className="text-indigo-600 hover:underline text-sm cursor-pointer"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(b)}
                  className="text-red-600 hover:underline text-sm cursor-pointer"
                >
                  Delete
                </button>

              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}