import { useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { formatRs } from "../utils/format";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500";

export default function CreateCommitteeForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    amountPerMember: "",
    totalMembers: "",
    startDate: "",
    payoutMode: "draw",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Live preview of the monthly pot while typing
  const pot = Number(form.amountPerMember) * Number(form.totalMembers);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/committees", {
        ...form,
        amountPerMember: Number(form.amountPerMember),
        totalMembers: Number(form.totalMembers),
      });
      onCreated(res.data.committee); // tell the parent page about the new committee
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow p-6 space-y-4"
    >
      <h3 className="text-lg font-semibold text-slate-800">New committee</h3>

      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Committee name
        </label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          placeholder="e.g. Family Committee 2027"
          className={inputClass}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Monthly amount per member (Rs.)
          </label>
          <input
            type="number"
            name="amountPerMember"
            value={form.amountPerMember}
            onChange={handleChange}
            required
            min={1}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Number of members
          </label>
          <input
            type="number"
            name="totalMembers"
            value={form.totalMembers}
            onChange={handleChange}
            required
            min={2}
            max={100}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Start month
          </label>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Payout order
          </label>
          <select
            name="payoutMode"
            value={form.payoutMode}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="draw">Random draw</option>
            <option value="fixed">I'll set the order myself</option>
          </select>
        </div>
      </div>

      {pot > 0 && (
        <p className="rounded-lg bg-emerald-50 text-emerald-800 px-3 py-2 text-sm">
          Each month's pot: <strong>{formatRs(pot)}</strong>
        </p>
      )}

      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-emerald-600 text-white px-4 py-2 font-medium hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting ? "Creating..." : "Create committee"}
        </button>
      </div>
    </form>
  );
}
