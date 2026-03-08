/* -----------------------------------------------------------------------
 * App — root layout component.
 *
 * Route definitions have been moved to routes.tsx to keep this file clean.
 * All route path strings live in lib/paths.ts.
 * ----------------------------------------------------------------------- */
import { Navbar } from "@/components/Navbar";
import AppRoutes from "@/routes";

export default function App() {
  return (
    <div className="bg-gray-50 text-gray-900 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AppRoutes />
      </main>
    </div>
  );
}
