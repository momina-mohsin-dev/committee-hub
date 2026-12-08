import { useState } from "react";
import api, { getErrorMessage } from "../api/client";

export default function SharePanel({ committee, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // The full link members will open, e.g. http://localhost:5173/share/9f3a...
  const link = committee.shareToken
    ? `${window.location.origin}/share/${committee.shareToken}`
    : "";

  const run = async (action) => {
    setError("");
    setBusy(true);
    try {
      await action();
      onChange(); // reload the committee so the new token (or no token) shows
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const createLink = () =>
    run(() => api.post(`/committees/${committee._id}/share`));

  const makeNewLink = () => {
    if (!window.confirm("Make a new link? The old link will stop working."))
      return;
    createLink();
  };

  const turnOff = () => {
    if (
      !window.confirm(
        "Turn off the share link? People with the link will no longer see the status.",
      )
    )
      return;
    run(() => api.delete(`/committees/${committee._id}/share`));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy. Please select the link and copy it manually.");
    }
  };

  const whatsappText = `Check our committee "${committee.name}" status here (view only): ${link}`;

  return (
    <div className="bg-white rounded-xl shadow p-5 space-y-3">
      <div>
        <h3 className="font-semibold text-slate-800">🔗 Share with members</h3>
        <p className="text-sm text-slate-500">
          Members can check this month's status with a link, without logging in.
          They can only view, never change anything. Phone numbers are never
          shown.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      {link ? (
        <>
          <input
            readOnly
            value={link}
            onFocus={(e) => e.target.select()}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700"
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={copy}
              className="text-sm rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
            >
              {copied ? "Copied ✓" : "Copy link"}
            </button>
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="text-sm rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
            >
              Open
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm rounded-lg bg-green-600 text-white px-3 py-1.5 hover:bg-green-700"
            >
              Send on WhatsApp
            </a>
            <button
              onClick={makeNewLink}
              disabled={busy}
              className="text-sm text-slate-600 hover:underline disabled:opacity-60"
            >
              Make new link
            </button>
            <button
              onClick={turnOff}
              disabled={busy}
              className="text-sm text-red-600 hover:underline disabled:opacity-60"
            >
              Turn off
            </button>
          </div>
        </>
      ) : (
        <button
          onClick={createLink}
          disabled={busy}
          className="text-sm rounded-lg bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-700 disabled:opacity-60"
        >
          {busy ? "Creating..." : "Create share link"}
        </button>
      )}
    </div>
  );
}
