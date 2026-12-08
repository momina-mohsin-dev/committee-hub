import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { formatDate, formatMonth, formatRs } from "../utils/format";

export default function HistoryPanel({ committeeId }) {
  const [data, setData] = useState(null); // { committee, history }
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/committees/${committeeId}/history`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [committeeId]);

  if (error)
    return (
      <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2">{error}</p>
    );
  if (!data) return <p className="text-slate-500">Loading...</p>;

  const { committee, history } = data;
  const monthsPaidOut = history.filter((h) => h.payout).length;
  const totalCollected = history.reduce((sum, h) => sum + h.collected, 0);

  // Build a CSV file from the history and download it
  const downloadCsv = () => {
    // Wrap every value in quotes (and double any quotes inside) so commas don't break columns
    const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const header = [
      "Month",
      "Month name",
      "Turn",
      "Paid",
      "Collected (Rs.)",
      "Paid out to",
      "Payout (Rs.)",
      "Payout date",
      "Members who paid",
    ];
    const rows = history.map((h) => [
      h.cycle,
      formatMonth(h.month),
      h.receiver || "",
      `${h.paidCount}/${committee.totalMembers}`,
      h.collected,
      h.payout ? h.payout.to : "",
      h.payout ? h.payout.amount : "",
      h.payout ? formatDate(h.payout.paidOutAt) : "",
      h.paidMembers.map((p) => p.name).join("; "),
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map(cell).join(","))
      .join("\n");

    // \uFEFF tells Excel the file is UTF-8, so Urdu names display correctly
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${committee.name.replace(/[^\w-]+/g, "_")}_history.csv`;
    link.click();
    URL.revokeObjectURL(url); // free the memory
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={downloadCsv}
          className="text-sm rounded-lg border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50"
        >
          📄 Download CSV
        </button>
      </div>
      {/* Overall progress */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-xs text-slate-500">Months paid out</p>
          <p className="text-lg font-semibold text-slate-800">
            {monthsPaidOut} / {committee.totalMembers}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-xs text-slate-500">Total collected so far</p>
          <p className="text-lg font-semibold text-slate-800">
            {formatRs(totalCollected)}
          </p>
        </div>
      </div>

      {/* One row per month */}
      <ul className="space-y-3">
        {history.map((h) => (
          <li key={h.cycle} className="bg-white rounded-xl shadow p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800">
                  Month {h.cycle}{" "}
                  <span className="text-slate-400 font-normal">
                    · {formatMonth(h.month)}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  Turn: <strong>{h.receiver || "Not decided"}</strong>
                </p>
              </div>

              <div className="text-sm text-slate-600 text-right">
                <p>
                  Paid {h.paidCount} / {committee.totalMembers} ·{" "}
                  {formatRs(h.collected)}
                </p>
                {h.payout ? (
                  <p className="text-emerald-700">
                    ✅ {formatRs(h.payout.amount)} to {h.payout.to} on{" "}
                    {formatDate(h.payout.paidOutAt)}
                  </p>
                ) : (
                  <p className="text-amber-700">Payout pending</p>
                )}
              </div>
            </div>

            {/* Click to see who paid */}
            {h.paidMembers.length > 0 && (
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-emerald-700">
                  Who paid
                </summary>
                <ul className="mt-2 space-y-1 text-slate-600">
                  {h.paidMembers.map((p, i) => (
                    <li key={i}>
                      {p.name}{" "}
                      <span className="text-slate-400">
                        · {formatDate(p.paidAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
