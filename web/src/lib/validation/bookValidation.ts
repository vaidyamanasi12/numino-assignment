export type BookFormData = {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  year: string;
  total_copies: string;
};

const ISBN_RE = /^\d{10}(\d{3})?$/;

export function validateBookForm(data: BookFormData) {
  const errors: Partial<Record<keyof BookFormData, string>> = {};

  if (!data.title.trim()) {
    errors.title = "Title is required";
  }

  if (!data.author.trim()) {
    errors.author = "Author is required";
  }

   if (!data.isbn.trim()) {
    errors.isbn = "ISBN is required.";
  } else if (!ISBN_RE.test(data.isbn)) {
    errors.isbn = "ISBN must be exactly 10 or 13 digits.";
  }

  if (data.year && isNaN(Number(data.year))) {
    errors.year = "Year must be a number";
  }

  return errors;
}