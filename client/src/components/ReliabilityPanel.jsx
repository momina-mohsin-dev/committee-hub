import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";

const ratingInfo = {
  excellent: {
    label: "Excellent",
    badge: "bg-emerald-100 text-emerald-800",
    bar: "bg-emerald-500",
  },
  good: { label: "Good", badge: "bg-sky-100 text-sky-800", bar: "bg-sky-500" },
  needs_attention: {
    label: "Needs attention",
    badge: "bg-red-100 text-red-700",
    bar: "bg-red-500",
  },
  no_data: {
    label: "No data yet",
    badge: "bg-slate-100 text-slate-600",
    bar: "bg-slate-300",
  },
};

export default function ReliabilityPanel({ committeeId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/committees/${committeeId}/reliability`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [committeeId]);

  if (error)
    return (
      <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2">{error}</p>
    );
  if (!data) return <p className="text-slate-500">Loading...</p>;

  if (data.monthsChecked === 0) {
    return (
      <p className="bg-white rounded-xl shadow p-5 text-slate-500">
        Reliability appears after the first month of the committee has ended.
      </p>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow">
      <div className="px-5 py-3 border-b border-slate-100">
        <h3 className="font-semibold text-slate-800">Payment reliability</h3>
        <p className="text-xs text-slate-500">
          Based on {data.monthsChecked} finished month(s). "On time" means paid
          before the month ended.
        </p>
      </div>

      <ul className="divide-y divide-slate-100">
        {data.members.map((m) => {
          const info = ratingInfo[m.rating];
          return (
            <li key={m.id} className="px-5 py-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-slate-800">{m.name}</p>
                  <span
                    className={`text-xs rounded-full px-2 py-0.5 ${info.badge}`}
                  >
                    {info.label}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  On time {m.onTime} · Late {m.late} · Missed {m.missed}
                  {m.score !== null && (
                    <strong className="ml-2">{m.score}%</strong>
                  )}
                </p>
              </div>
              {/* Progress bar */}
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full ${info.bar}`}
                  style={{ width: `${m.score ?? 0}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
