export const ISBN_RE = /^\d{10}(\d{3})?$/;
const CURRENT_YEAR = new Date().getFullYear();

export function validateField(name: string, value: string): string | undefined {
  const v = value.trim();

  switch (name) {
    case "title":
      if (!v) return "Title is required.";
      break;

    case "author":
      if (!v) return "Author is required.";
      break;

    case "isbn":
      if (!v) return "ISBN is required.";
      if (!ISBN_RE.test(v))
        return "ISBN must be exactly 10 or 13 digits.";
      break;

    case "published_year":
      if (!v) return;
      const year = Number(v);
      if (isNaN(year) || year < 1000 || year > CURRENT_YEAR)
        return `Year must be between 1000 and ${CURRENT_YEAR}.`;
      break;
  }
}