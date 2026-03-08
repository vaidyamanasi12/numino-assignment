import { Link, useLocation } from "react-router-dom";
import { PATHS } from "@/lib/paths";

// Navigation links defined using the centralised PATHS constants so that
// changing a route path only requires editing lib/paths.ts.
const links = [
  { href: PATHS.home, label: "Dashboard" },
  { href: PATHS.books, label: "Books" },
  { href: PATHS.members, label: "Members" },
  { href: PATHS.borrowings, label: "Borrowings" },
  { href: PATHS.fines, label: "Fines" },
];

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-indigo-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold tracking-tight">
            📚 Neighborhood Library
          </Link>
          <div className="flex space-x-1">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-indigo-900 text-white"
                      : "text-indigo-100 hover:bg-indigo-600"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
