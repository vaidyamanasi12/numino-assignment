/* -----------------------------------------------------------------------
 * Application route definitions.
 *
 * Centralising <Routes> here keeps App.tsx clean and ensures that adding or
 * renaming routes is a single-file change.  All path strings are sourced from
 * PATHS so they stay in sync with navigation links.
 * ----------------------------------------------------------------------- */

import { Routes, Route } from "react-router-dom";
import { PATHS } from "@/lib/paths";
import HomePage from "@/pages/HomePage";
import BooksPage from "@/pages/BooksPage";
import MembersPage from "@/pages/MembersPage";
import BorrowingsPage from "@/pages/BorrowingsPage";
import FinesPage from "@/pages/FinesPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={PATHS.home} element={<HomePage />} />
      <Route path={PATHS.books} element={<BooksPage />} />
      <Route path={PATHS.members} element={<MembersPage />} />
      <Route path={PATHS.borrowings} element={<BorrowingsPage />} />
      <Route path={PATHS.fines} element={<FinesPage />} />
    </Routes>
  );
}
