import { Link, Outlet } from "react-router";
import { useAuth } from "../context/auth-context";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-emerald-700 shadow">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/committees" className="text-xl font-bold text-white">
            CommitteeHub
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-emerald-100 text-sm hidden sm:inline">
              Hi, {user.name}
            </span>
            <button
              onClick={logout}
              className="text-sm rounded-lg border border-emerald-400 text-white px-3 py-1 hover:bg-emerald-600"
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
