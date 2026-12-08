import { useEffect, useState } from "react";
import { useParams } from "react-router";
import api, { getErrorMessage } from "../api/client";
import { formatMonth, formatRs } from "../utils/format";

const badgeClass = {
  paid: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  late: "bg-red-100 text-red-700",
};

export default function PublicStatus() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/public/share/${token}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [token]);

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 p-4">
      <div className="max-w-xl mx-auto space-y-4">
        <div className="text-center pt-4">
          <div className="mx-auto mb-2 w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl shadow-lg">
            🤝
          </div>
          <p className="text-sm font-semibold text-emerald-700">CommitteeHub</p>
        </div>

        {error && (
          <p className="rounded-xl bg-white shadow p-5 text-center text-red-700">
            {error}
          </p>
        )}
        {!data && !error && (
          <p className="text-center text-slate-500">Loading...</p>
        )}

        {data && (
          <>
            <div className="bg-white rounded-xl shadow p-5 text-center">
              <h1 className="text-2xl font-semibold text-slate-800">
                {data.committee.name}
              </h1>
              <p className="text-slate-500 mt-1">
                Month {data.cycle} of {data.committee.totalMembers} ·{" "}
                {formatMonth(data.month)}
              </p>
              {data.stage === "completed" && (
                <p className="mt-2 text-emerald-700 text-sm">
                  🎉 This committee is complete.
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl shadow p-4 bg-emerald-600 text-white text-center">
                <p className="text-xs text-emerald-100">Pot</p>
                <p className="font-semibold">{formatRs(data.pot)}</p>
              </div>
              <div className="rounded-xl shadow p-4 bg-white text-center">
                <p className="text-xs text-slate-500">This month's turn</p>
                <p className="font-semibold text-slate-800">
                  {data.receiver ? data.receiver.name : "—"}
                </p>
              </div>
              <div className="rounded-xl shadow p-4 bg-white text-center">
                <p className="text-xs text-slate-500">Paid</p>
                <p className="font-semibold text-slate-800">
                  {data.summary.paidCount} / {data.committee.totalMembers}
                </p>
              </div>
            </div>

            {data.payout && (
              <p className="rounded-xl bg-emerald-50 text-emerald-800 px-4 py-3 text-sm text-center">
                ✅ This month's pot has been paid out to {data.receiver?.name}.
              </p>
            )}

            <div className="bg-white rounded-xl shadow">
              <h2 className="font-semibold text-slate-800 px-5 py-3 border-b border-slate-100">
                Payments this month
              </h2>
              <ul className="divide-y divide-slate-100">
                {data.members.map((m, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-sm font-semibold">
                        {m.payoutPosition ?? "–"}
                      </span>
                      <p className="font-medium text-slate-800">{m.name}</p>
                    </div>
                    <span
                      className={`text-xs rounded-full px-2 py-0.5 ${badgeClass[m.status]}`}
                    >
                      {m.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-center text-xs text-slate-400 pb-6">
              View-only page. Monthly amount:{" "}
              {formatRs(data.committee.amountPerMember)} per member.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
