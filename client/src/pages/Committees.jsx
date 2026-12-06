import { useAuth } from "../context/auth-context";

export default function Committees() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-emerald-700">CommitteeHub</h1>
          <div className="flex items-center gap-3">
            <span className="text-slate-600 text-sm">Hi, {user.name}</span>
            <button
              onClick={logout}
              className="text-sm rounded-lg border border-slate-300 px-3 py-1 hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4">
        <h2 className="text-2xl font-semibold text-slate-800 mt-4">
          My Committees
        </h2>
        <p className="text-slate-500 mt-2">
          Your committees will appear here in the next step.
        </p>
      </main>
    </div>
  );
}
