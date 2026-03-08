export interface FineInput {
  member_id: string;
  borrowing_id: string;
  amount: number;
  reason: string;
}

export function validateFine(input: FineInput) {
  const errors: Record<string, string> = {};

  if (!input.member_id) {
    errors.member_id = "Member is required";
  }

  if (!input.borrowing_id) {
    errors.borrowing_id = "Borrowing is required";
  }

  if (!input.amount || input.amount <= 0) {
    errors.amount = "Fine amount must be greater than 0";
  }

  if (!input.reason || input.reason.trim().length === 0) {
    errors.reason = "Reason is required";
  }

  return errors;
}