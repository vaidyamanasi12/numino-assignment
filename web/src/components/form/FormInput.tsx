import { ChangeEvent } from "react";

type FormInputProps = {
  label: string;
  type?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function FormInput({
  label,
  type = "text",
  value,
  error,
  onChange,
}: FormInputProps) {
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onChange(e.target.value);
    
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>

      <input
        type={type}
        value={value}
        onChange={handleChange}
        className="border px-3 py-2 rounded w-full"
      />

      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
    </div>
  );
}