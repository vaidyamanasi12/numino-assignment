import { Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import HomePage from "@/pages/HomePage";
import BooksPage from "@/pages/BooksPage";
import MembersPage from "@/pages/MembersPage";
import BorrowingsPage from "@/pages/BorrowingsPage";
import FinesPage from "@/pages/FinesPage";

export default function App() {
  return (
    <div className="bg-gray-50 text-gray-900 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/borrowings" element={<BorrowingsPage />} />
          <Route path="/fines" element={<FinesPage />} />
        </Routes>
      </main>
    </div>
  );
}
