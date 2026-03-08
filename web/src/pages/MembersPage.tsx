import { useState } from "react";
import type { Member } from "@/lib/types";

import { PageShell } from "@/components/PageShell";
import { Pagination } from "@/components/Pagination";
import { MembersTable } from "@/components/members/MembersTable";
import { MemberForm } from "@/components/members/MemberForm";

import { useMembers } from "@/hooks/useMembers";

export default function MembersPage() {
  const [search, setSearch] = useState("");

  const { members, loading, page, totalPages, setPage, refresh } =
    useMembers(search);

  const [selected, setSelected] = useState<Member | null>(null);
  const [open, setOpen] = useState(false);

  function openCreate() {
    setSelected(null);
    setOpen(true);
  }

  function openEdit(member: Member) {
    setSelected(member);
    setOpen(true);
  }

  return (
    <div>
      <PageShell
        title="👥 Members"
        action={
          <button
            onClick={openCreate}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition cursor-pointer text-sm font-medium"
          >
            + Add Member
          </button>
        }
        loading={loading}
        empty={!loading && members.length === 0}
        emptyMessage="No members found. Add one to get started!"
      >

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name, email, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Members Table */}
        <MembersTable
          members={members}
          onEdit={openEdit}
          onDelete={refresh}
        />

        {/* Pagination */}
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />

      </PageShell>

      {/* Member Form Modal */}
      <MemberForm
        open={open}
        member={selected}
        onClose={() => {
          setOpen(false);
          setSelected(null);
        }}
        onSuccess={refresh}
      />
    </div>
  );
}