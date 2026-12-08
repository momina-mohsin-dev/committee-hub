import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { getErrorMessage } from "../api/client";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? Go straight to the committees page
  if (user) return <Navigate to="/committees" replace />;

  // One function updates whichever input changed (uses the input's "name")
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    setError("");
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate("/committees");
    } catch (err) {
      setError(getErrorMessage(err)); // e.g. "Invalid email or password"
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-8">
        <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl shadow-lg">
          🤝
        </div>
        <h1 className="text-2xl font-bold text-emerald-700 text-center">
          CommitteeHub
        </h1>
        <p className="text-slate-600 text-center mt-1">
          Run your family committee without the notebook.
        </p>

        <ul className="mt-4 mb-6 space-y-1 text-sm text-slate-600">
          <li>🎲 Fair random draw for the payout order</li>
          <li>✅ Track who paid, who's pending, and who's late</li>
          <li>✨ AI-written reminders in English, Urdu and Roman Urdu</li>
        </ul>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-600 text-white py-2 font-medium hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="text-sm text-slate-600 text-center mt-6">
          No account?{" "}
          <Link
            to="/register"
            className="text-emerald-700 font-medium hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
