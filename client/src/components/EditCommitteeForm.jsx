import { useState } from "react";
import api, { getErrorMessage } from "../api/client";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500";

export default function EditCommitteeForm({ committee, onSaved, onCancel }) {
  const original = {
    name: committee.name,
    amountPerMember: String(committee.amountPerMember),
    totalMembers: String(committee.totalMembers),
    startDate: committee.startDate.slice(0, 10), // "2027-01-01T00:00:00.000Z" → "2027-01-01"
    payoutMode: committee.payoutMode,
  };
  const [form, setForm] = useState(original);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Send ONLY the fields that changed (so locked fields aren't touched)
    const changes = {};
    for (const key of Object.keys(form)) {
      if (form[key] !== original[key]) changes[key] = form[key];
    }
    if (changes.amountPerMember)
      changes.amountPerMember = Number(changes.amountPerMember);
    if (changes.totalMembers)
      changes.totalMembers = Number(changes.totalMembers);

    if (Object.keys(changes).length === 0) return onCancel(); // nothing changed

    setError("");
    setSaving(true);
    try {
      await api.put(`/committees/${committee._id}`, changes);
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err)); // e.g. "Amount, members and start date are locked..."
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow p-5 space-y-4"
    >
      <h3 className="text-lg font-semibold text-slate-800">Edit committee</h3>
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

      <p className="text-xs text-slate-500">
        Amount, members and start date can't be changed after payments have been
        recorded.
      </p>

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
          disabled={saving}
          className="rounded-lg bg-emerald-600 text-white px-4 py-2 font-medium hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
