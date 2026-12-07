import { useState } from "react";
import api, { getErrorMessage } from "../api/client";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500";

export default function MembersPanel({ committee, members, onChange }) {
  const [form, setForm] = useState({ name: "", phone: "", payoutPosition: "" });
  const [editingId, setEditingId] = useState(null); // which member is being edited
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    payoutPosition: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isFull = members.length >= committee.totalMembers;

  // Positions not taken by anyone (optionally ignoring one member, for editing)
  const freePositions = (ignoreId = null) =>
    Array.from({ length: committee.totalMembers }, (_, i) => i + 1).filter(
      (p) => !members.some((m) => m.payoutPosition === p && m._id !== ignoreId),
    );

  const run = async (action) => {
    setError("");
    setBusy(true);
    try {
      await action();
      onChange();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // ----- Add -----
  const handleAdd = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { name: form.name };
      if (form.phone) body.phone = form.phone;
      if (form.payoutPosition)
        body.payoutPosition = Number(form.payoutPosition);
      await api.post(`/committees/${committee._id}/members`, body);
      setForm({ name: "", phone: "", payoutPosition: "" });
    });
  };

  // ----- Edit -----
  const startEdit = (m) => {
    setEditingId(m._id);
    setEditForm({
      name: m.name,
      phone: m.phone || "",
      payoutPosition: m.payoutPosition ? String(m.payoutPosition) : "",
    });
  };

  const handleSaveEdit = (m) => {
    // Send only what changed
    const changes = {};
    if (editForm.name !== m.name) changes.name = editForm.name;
    if (editForm.phone !== (m.phone || "")) changes.phone = editForm.phone;
    if (
      editForm.payoutPosition &&
      Number(editForm.payoutPosition) !== m.payoutPosition
    ) {
      changes.payoutPosition = Number(editForm.payoutPosition);
    }
    if (Object.keys(changes).length === 0) return setEditingId(null);

    run(async () => {
      await api.put(`/members/${m._id}`, changes);
      setEditingId(null);
    });
  };

  // ----- Remove / Draw -----
  const handleRemove = (member) => {
    if (!window.confirm(`Remove ${member.name} from this committee?`)) return;
    run(() => api.delete(`/members/${member._id}`));
  };

  const handleDraw = () => {
    if (
      !window.confirm(
        "Run the random draw? Everyone will get a new payout position.",
      )
    )
      return;
    run(() => api.post(`/committees/${committee._id}/draw`));
  };

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="bg-white rounded-xl shadow">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">
            Members{" "}
            <span className="text-slate-400 font-normal">
              ({members.length} / {committee.totalMembers})
            </span>
          </h3>
          {isFull ? (
            <button
              onClick={handleDraw}
              disabled={busy}
              className="text-sm rounded-lg bg-indigo-600 text-white px-3 py-1.5 hover:bg-indigo-700 disabled:opacity-60"
            >
              🎲 Random draw
            </button>
          ) : (
            <span className="text-xs text-slate-400">
              Add all members to run the draw
            </span>
          )}
        </div>

        {members.length === 0 ? (
          <p className="px-5 py-6 text-slate-500 text-sm">
            No members yet. Add the first one below.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {members.map((m) =>
              editingId === m._id ? (
                // Edit mode for this member
                <li key={m._id} className="px-5 py-3 space-y-2 bg-slate-50">
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm({ ...editForm, name: e.target.value })
                      }
                      placeholder="Name"
                      className={inputClass}
                    />
                    <input
                      value={editForm.phone}
                      onChange={(e) =>
                        setEditForm({ ...editForm, phone: e.target.value })
                      }
                      placeholder="Phone (03001234567)"
                      className={inputClass}
                    />
                    {committee.payoutMode === "fixed" && (
                      <select
                        value={editForm.payoutPosition}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            payoutPosition: e.target.value,
                          })
                        }
                        className={inputClass}
                      >
                        <option value="">Position</option>
                        {freePositions(m._id).map((p) => (
                          <option key={p} value={p}>
                            Month {p}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleSaveEdit(m)}
                      disabled={busy}
                      className="text-sm rounded-lg bg-emerald-600 text-white px-3 py-1 hover:bg-emerald-700 disabled:opacity-60"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-sm text-slate-500 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                </li>
              ) : (
                // Normal view
                <li
                  key={m._id}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-semibold">
                      {m.payoutPosition ?? "–"}
                    </span>
                    <div>
                      <p className="font-medium text-slate-800">{m.name}</p>
                      {m.phone && (
                        <p className="text-xs text-slate-500">{m.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => startEdit(m)}
                      disabled={busy}
                      className="text-sm text-emerald-700 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleRemove(m)}
                      disabled={busy}
                      className="text-sm text-red-600 hover:underline disabled:opacity-60"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
      </div>

      {!isFull && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl shadow p-5 space-y-3"
        >
          <h3 className="font-semibold text-slate-800">Add a member</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              name="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              placeholder="Name"
              className={inputClass}
            />
            <input
              name="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone (03001234567)"
              className={inputClass}
            />
            {committee.payoutMode === "fixed" && (
              <select
                name="payoutPosition"
                value={form.payoutPosition}
                onChange={(e) =>
                  setForm({ ...form, payoutPosition: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Position (optional)</option>
                {freePositions().map((p) => (
                  <option key={p} value={p}>
                    Month {p}
                  </option>
                ))}
              </select>
            )}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-emerald-600 text-white px-4 py-2 font-medium hover:bg-emerald-700 disabled:opacity-60"
          >
            {busy ? "Saving..." : "Add member"}
          </button>
        </form>
      )}
    </div>
  );
}
