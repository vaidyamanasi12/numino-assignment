import { Book } from "@/lib/types";

interface BooksTableProps {
  books: Book[];
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
}

export function BooksTable({
  books,
  onEdit,
  onDelete,
}: BooksTableProps) {

  if (!books.length) {
    return (
      <div className="text-gray-500 text-sm py-6">
        No books found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">

      <table className="min-w-full divide-y divide-gray-200">

        <thead className="bg-gray-50">
          <tr>

            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Title
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Author
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              ISBN
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Total
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Available
            </th>

            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
              Actions
            </th>

          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">

          {books.map((book) => (
            <tr key={book.id} className="hover:bg-gray-50">

              <td className="px-4 py-3 font-medium text-gray-900">
                {book.title}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {book.author}
              </td>

              <td className="px-4 py-3 text-gray-500">
                {book.isbn}
              </td>

              <td className="px-4 py-3 text-gray-500">
                {book.total_copies}
              </td>

              <td className="px-4 py-3 text-gray-500">
                {book.available_copies}
              </td>

              <td className="px-4 py-3 text-right space-x-2">

                <button
                  onClick={() => onEdit(book)}
                  className="text-indigo-600 hover:underline text-sm cursor-pointer"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(book)}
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