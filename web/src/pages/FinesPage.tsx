import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Pagination } from "@/components/Pagination";
import { FinesTable } from "@/components/fines/FinesTable";
import { FineForm } from "@/components/fines/FineForm";
import { useFines } from "@/hooks/useFines";
import type { Fine } from "@/lib/types";

export default function FinesPage() {
  const [search, setSearch] = useState("");

  const { fines, loading, page, totalPages, setPage, refresh } =
    useFines(search);

  const [selected, setSelected] = useState<Fine | null>(null);
  const [open, setOpen] = useState(false);

  function openCreate() {
    setSelected(null);
    setOpen(true);
  }

  function openEdit(f: Fine) {
    setSelected(f);
    setOpen(true);
  }

  return (
    <PageShell
      title="Fines"
      loading={loading}
      empty={!loading && fines.length === 0}
      emptyMessage="No fines found."
      action={
        <button
          onClick={openCreate}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          + Add Fine
        </button>
      }
    >
      <div className="mb-4">
        <input
          placeholder="Search fines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border px-3 py-2 rounded w-full max-w-md"
        />
      </div>

      <FinesTable
        fines={fines}
        onEdit={openEdit}
        onDelete={refresh}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <FineForm
        open={open}
        fine={selected}
        onClose={() => setOpen(false)}
        onSuccess={refresh}
      />
    </PageShell>
  );
}