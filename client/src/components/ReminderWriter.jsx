import { useState } from "react";
import api, { getErrorMessage } from "../api/client";

const selectClass = "rounded-lg border border-slate-300 px-2 py-1 text-sm";

export default function ReminderWriter({ member, cycle, onClose }) {
  const [tone, setTone] = useState("polite");
  const [language, setLanguage] = useState("english");
  const [message, setMessage] = useState("");
  const [source, setSource] = useState(""); // 'ai' or 'template'
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setError("");
    setLoading(true);
    setCopied(false);
    try {
      const res = await api.post(`/members/${member.id}/reminder`, {
        cycle,
        tone,
        language,
      });
      setMessage(res.data.message);
      setSource(res.data.source);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setError("Could not copy. Please select the text and copy it manually.");
    }
  };

  // 03001234567 → 923001234567
  const whatsappLink = member.phone
    ? `https://wa.me/92${member.phone.slice(1)}?text=${encodeURIComponent(message)}`
    : null;

  return (
    <div className="mt-3 w-full rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-700">
          Reminder for {member.name}
        </span>
        <select
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          className={selectClass}
        >
          <option value="polite">Polite</option>
          <option value="friendly">Friendly</option>
          <option value="firm">Firm</option>
        </select>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className={selectClass}
        >
          <option value="english">English</option>
          <option value="roman">Roman Urdu</option>
          <option value="urdu">اردو</option>
        </select>
        <button
          onClick={generate}
          disabled={loading}
          className="text-sm rounded-lg bg-indigo-600 text-white px-3 py-1 hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading
            ? "Writing..."
            : message
              ? "↻ Write again"
              : "✨ Write message"}
        </button>
        <button
          onClick={onClose}
          className="text-sm text-slate-500 hover:underline ml-auto"
        >
          Close
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      {message && (
        <>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)} // the admin can edit before sending
            rows={4}
            dir="auto" // shows Urdu right-to-left automatically
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-500">
              {source === "ai"
                ? "✨ Written by AI. Please check before sending."
                : "📝 Standard message"}
            </span>
            <button
              onClick={copy}
              className="text-sm rounded-lg border border-slate-300 px-3 py-1 hover:bg-white"
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="text-sm rounded-lg bg-green-600 text-white px-3 py-1 hover:bg-green-700"
              >
                Open in WhatsApp
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
}
