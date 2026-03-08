export type MemberFormData = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  is_active: string; // from form select/checkbox
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

export function validateMemberForm(data: MemberFormData) {
  const errors: Partial<Record<keyof MemberFormData, string>> = {};

  if (!data.first_name.trim()) {
    errors.first_name = "First name is required";
  }

  if (!data.last_name.trim()) {
    errors.last_name = "Last name is required";
  }

  if (!data.email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_RE.test(data.email)) {
    errors.email = "Invalid email address";
  }

  if (!data.phone.trim()) {
    errors.phone = "Phone number is required";
  } else if (!PHONE_RE.test(data.phone)) {
    errors.phone = "Phone must be exactly 10 digits";
  }

  return errors;
}