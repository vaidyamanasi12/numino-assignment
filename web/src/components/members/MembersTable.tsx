import { Member } from "@/lib/types";

interface MembersTableProps {
  members: Member[];
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
}

export function MembersTable({
  members,
  onEdit,
  onDelete,
}: MembersTableProps) {
  if (!members.length) {
    return (
      <div className="text-gray-500 text-sm py-6">
        No members found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">

        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              First Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Last Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Email
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Phone
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
              Status
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {members.map((member) => (
            <tr key={member.id} className="hover:bg-gray-50">

              <td className="px-4 py-3 font-medium text-gray-900">
                {member.first_name}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {member.last_name}
              </td>

              <td className="px-4 py-3 text-gray-500">
                {member.email}
              </td>

              <td className="px-4 py-3 text-gray-500">
                {member.phone}
              </td>

              <td className="px-4 py-3 text-gray-500">
                {member.is_active ? "Active" : "Inactive"}
              </td>

              <td className="px-4 py-3 text-right space-x-2">

                <button
                  onClick={() => onEdit(member)}
                  className="text-indigo-600 hover:underline text-sm cursor-pointer"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(member)}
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