export interface BorrowingInput {
  member_id: string
  book_id: string
  borrowed_at: string
  due_date: string
}

export function validateBorrowingForm(data: BorrowingInput) {
  const errors: Record<string, string> = {}

  if (!data.member_id.trim()) {
    errors.member_id = "Member is required."
  }

  if (!data.book_id.trim()) {
    errors.book_id = "Book is required."
  }

  if (!data.borrowed_at) {
    errors.borrowed_at = "Borrow date is required."
  }

  if (!data.due_date) {
    errors.due_date = "Due date is required."
  }

  if (data.borrowed_at && data.due_date) {
    const borrowed = new Date(data.borrowed_at)
    const due = new Date(data.due_date)

    if (due <= borrowed) {
      errors.due_date = "Due date must be after borrow date."
    }
  }

  return errors
}