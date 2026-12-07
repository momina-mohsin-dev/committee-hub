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

  return (
    <div className="space-y-4">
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
