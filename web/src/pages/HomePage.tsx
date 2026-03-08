import { Link } from "react-router-dom";

const cards = [
  {
    title: "Books",
    to: "/books",
    desc: "Browse, add, and manage the library catalog",
    icon: "📖",
    color: "bg-blue-50 border-blue-200 hover:border-blue-400",
  },
  {
    title: "Members",
    to: "/members",
    desc: "Register and manage library members",
    icon: "👥",
    color: "bg-green-50 border-green-200 hover:border-green-400",
  },
  {
    title: "Borrowings",
    to: "/borrowings",
    desc: "Borrow and return books, track active loans",
    icon: "🔄",
    color: "bg-amber-50 border-amber-200 hover:border-amber-400",
  },
  {
    title: "Fines",
    to: "/fines",
    desc: "View and manage overdue & damage fines",
    icon: "💰",
    color: "bg-red-50 border-red-200 hover:border-red-400",
  },
];

export default function HomePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome to Neighborhood Library
        </h1>
        <p className="mt-2 text-gray-600">
          A full-stack library management system powered by{" "}
          <span className="font-semibold text-indigo-600">REST</span> +{" "}
          <span className="font-semibold text-indigo-600">React</span>
        </p>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-lg text-sm text-indigo-700 border border-indigo-100">
          <span className="font-mono">Browser</span>
          <span>→ JSON →</span>
          <span className="font-mono">React (Vite)</span>
          <span>→ REST →</span>
          <span className="font-mono">Python Backend</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className={`block p-6 rounded-xl border-2 transition-all shadow-sm hover:shadow-md ${card.color}`}
          >
            <div className="text-4xl mb-3">{card.icon}</div>
            <h2 className="text-lg font-semibold text-gray-900">{card.title}</h2>
            <p className="mt-1 text-sm text-gray-600">{card.desc}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12 p-6 bg-white rounded-xl border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          Architecture — React + FastAPI
        </h2>
        <pre className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg overflow-x-auto font-mono leading-relaxed">
      {`
      ┌─────────────────────┐        HTTP / JSON         ┌────────────────────────────┐
      │      React UI       │  ───────────────────────▶ │        FastAPI API         │
      │     (Vite SPA)      │  ◀─────────────────────── │        Server (:8000)      │
      └─────────────────────┘                            └────────────────────────────┘
          port 3001 / 5173                                     │
          react-router-dom                                     │
          custom hooks + fetch                                 │
                                                               ▼
                                                    ┌─────────────────────────┐
                                                    │        Routers          │
                                                    │  (API endpoints)        │
                                                    │  /members               │
                                                    │  /books                 │
                                                    │  /borrowings            │
                                                    │  /fines                 │
                                                    └─────────────┬───────────┘
                                                                  │
                                                                  ▼
                                                    ┌─────────────────────────┐
                                                    │        Services         │
                                                    │  Business logic         │
                                                    │  validation rules       │
                                                    │  fine calculations      │
                                                    └─────────────┬───────────┘
                                                                  │
                                                                  ▼
                                                    ┌─────────────────────────┐
                                                    │      Repositories       │
                                                    │  Database queries       │
                                                    │  SQLAlchemy ORM         │
                                                    └─────────────┬───────────┘
                                                                  │
                                                                  ▼
                                                    ┌─────────────────────────┐
                                                    │       Database          │
                                                    │        SQLite           │
                                                    │      SQLAlchemy ORM     │
                                                    └─────────────────────────┘

        Additional Layers
        ├─ Pydantic Schemas (request/response validation)
        ├─ Dependency Injection (get_db, services)
        └─ Pagination + Filtering`}
        </pre>
      </div>
    </div>
  );
}
