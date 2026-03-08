import { useState } from "react";
import { Modal } from "@/components/Modal";
import { api } from "@/lib/api";
import { API } from "@/lib/apiRoutes";
import { validateMemberForm } from "@/lib/validation/memberValidation";
import { Member } from "@/lib/types";

interface MemberFormProps {
  open: boolean;
  member: Member | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function MemberForm({
  open,
  member,
  onClose,
  onSuccess,
}: MemberFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const data = {
      first_name: String(form.get("first_name") || ""),
      last_name: String(form.get("last_name") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      is_active: String(form.get("is_active") || "true"),
    };

    const errors = validateMemberForm(data);

    if (Object.keys(errors).length) {
      setErrors(errors);
      return;
    }

    const body = {
      ...data,
      is_active: data.is_active === "true",
    };

    if (member) {
      await api.put(API.members.update(member.id), body);
    } else {
      await api.post(API.members.create, body);
    }

    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={member ? "Edit Member" : "Add Member"}>
      <form onSubmit={handleSubmit} className="space-y-4">


    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            First Name
        </label>
        <input
          name="first_name"
          defaultValue={member?.first_name ?? ""}
          placeholder="First Name"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.first_name && <p>{errors.first_name}</p>}
    </div>

    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Last Name
        </label>
        <input
          name="last_name"
          defaultValue={member?.last_name ?? ""}
          placeholder="Last Name"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.last_name && <p>{errors.last_name}</p>}
    </div>


    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Email
        </label>
        <input
          name="email"
          defaultValue={member?.email ?? ""}
          placeholder="Email"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.email && <p>{errors.email}</p>}
    </div>

    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Phone
        </label>
        <input
          name="phone"
          defaultValue={member?.phone ?? ""}
          placeholder="Phone"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.phone && <p>{errors.phone}</p>}
    </div>


    <div className="space-y-1"> 
        <label className="text-sm font-medium text-gray-700">
            Status
        </label>
        <select
          name="is_active"
          defaultValue={member?.is_active ? "true" : "false"}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
</div>
        <button type="submit"   className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer disabled:opacity-60">Save</button>

      </form>
    </Modal>
  );
}