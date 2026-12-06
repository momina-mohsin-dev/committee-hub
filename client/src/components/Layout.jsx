import { Link, Outlet } from "react-router";
import { useAuth } from "../context/auth-context";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/committees" className="text-xl font-bold text-emerald-700">
            CommitteeHub
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-slate-600 text-sm hidden sm:inline">
              Hi, {user.name}
            </span>
            <button
              onClick={logout}
              className="text-sm rounded-lg border border-slate-300 px-3 py-1 hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* The current page appears here */}
      <main className="max-w-4xl mx-auto p-4">
        <Outlet />
      </main>
    </div>
  );
}
