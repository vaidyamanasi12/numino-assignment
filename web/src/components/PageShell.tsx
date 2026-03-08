/* -----------------------------------------------------------------------
 * PageShell — reusable outer layout for all list-view pages.
 *
 * Encapsulates the repetitive pattern found across every page:
 *   • Page heading + optional action button (top row)
 *   • Loading placeholder
 *   • Empty-state message
 *   • Content area (table, cards, etc.)
 *
 * Usage:
 *   <PageShell
 *     title="📖 Books"
 *     action={<button onClick={openCreate}>+ Add Book</button>}
 *     loading={loading}
 *     empty={books.length === 0}
 *     emptyMessage="No books found. Add one to get started!"
 *   >
 *     <table>…</table>
 *   </PageShell>
 * ----------------------------------------------------------------------- */

import type { ReactNode } from "react";

interface Props {
  /** Page title shown as an <h1>. May include emoji. */
  title: ReactNode;
  /** Optional element (e.g. a button) placed in the top-right corner. */
  action?: ReactNode;
  /** When true, replaces content with a "Loading…" placeholder. */
  loading?: boolean;
  /** When true (and not loading), replaces content with emptyMessage. */
  empty?: boolean;
  /** Text shown when empty=true. */
  emptyMessage?: string;
  /** The main content — usually a table wrapped in an overflow container. */
  children: ReactNode;
}

export function PageShell({
  title,
  action,
  loading = false,
  empty = false,
  emptyMessage = "No records found.",
  children,
}: Props) {
  return (
    <div>
      {/* ── Header row ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{title}</h1>
        {action && <div>{action}</div>}
      </div>

      {/* ── Content area ───────────────────────────────────────────── */}
      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : empty ? (
        <p className="text-gray-500">{emptyMessage}</p>
      ) : (
        children
      )}
    </div>
  );
}
