import { useState } from "react";
import { Modal } from "@/components/Modal";
import { api } from "@/lib/api";
import { API } from "@/lib/apiRoutes";
import { Book } from "@/lib/types";

interface BookFormProps {
  open: boolean;
  book: Book | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookForm({
  open,
  book,
  onClose,
  onSuccess,
}: BookFormProps) {

  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const data = {
      title: String(form.get("title") || ""),
      author: String(form.get("author") || ""),
      isbn: String(form.get("isbn") || ""),
      total_copies: Number(form.get("total_copies") || 0),
      available_copies: Number(form.get("available_copies") || 0),
    };

    const errors: Record<string, string> = {};

    if (!data.title) errors.title = "Title is required";
    if (!data.author) errors.author = "Author is required";
    if (!data.isbn) errors.isbn = "ISBN is required";

    if (Object.keys(errors).length) {
      setErrors(errors);
      return;
    }

    if (book) {
      await api.put(API.books.update(book.id), data);
    } else {
      await api.post(API.books.create, data);
    }

    onSuccess();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={book ? "Edit Book" : "Add Book"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">


    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            First Name
        </label>

        <input
          name="title"
          defaultValue={book?.title ?? ""}
          placeholder="Title"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.title && <p>{errors.title}</p>}
    </div>

    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Author
        </label>
        <input
          name="author"
          defaultValue={book?.author ?? ""}
          placeholder="Author"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.author && <p>{errors.author}</p>}
    </div>

<div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            ISBN
        </label>
        <input
          name="isbn"
          defaultValue={book?.isbn ?? ""}
          placeholder="ISBN"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.isbn && <p>{errors.isbn}</p>}
    </div>

<div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Total Copies
        </label>
        <input
          name="total_copies"
          type="number"
          defaultValue={book?.total_copies ?? 1}
          placeholder="Total Copies"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
    </div>

<div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Available Copies
        </label>
        <input
          name="available_copies"
          type="number"
          defaultValue={book?.available_copies ?? 1}
          placeholder="Available Copies"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
    </div>

        <button
          type="submit"
          className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer disabled:opacity-60"
        >
          Save
        </button>

      </form>
    </Modal>
  );
}