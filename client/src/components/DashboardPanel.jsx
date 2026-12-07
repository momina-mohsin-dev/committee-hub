import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import ReminderWriter from "./ReminderWriter";
import { formatDate, formatMonth, formatRs } from "../utils/format";

const badgeClass = {
  paid: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  late: "bg-red-100 text-red-700",
};

// 03001234567 → 923001234567 (WhatsApp needs the country code, without the first 0)
const toWhatsAppNumber = (phone) => `92${phone.slice(1)}`;

export default function DashboardPanel({ committeeId, onChange }) {
  const [data, setData] = useState(null);
  const [viewCycle, setViewCycle] = useState(null); // null = the month we're working on
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [writerFor, setWriterFor] = useState(null); // which member's AI reminder box is open
  const [summaryCopied, setSummaryCopied] = useState(false);

  useEffect(() => {
    const params = viewCycle ? { cycle: viewCycle } : {};
    api
      .get(`/committees/${committeeId}/dashboard`, { params })
      .then((res) => {
        setData(res.data);
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [committeeId, viewCycle, refreshKey]);

  const run = async (action) => {
    setError("");
    setBusy(true);
    try {
      await action();
      setRefreshKey((k) => k + 1);
      onChange();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return error ? (
      <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2">{error}</p>
    ) : (
      <p className="text-slate-500">Loading...</p>
    );
  }

  const {
    committee,
    stage,
    cycle,
    month,
    pot,
    receiver,
    payout,
    summary,
    members,
    payoutsDone,
  } = data;
  const total = committee.totalMembers;

  const markPaid = (m) =>
    run(() =>
      api.post(`/committees/${committeeId}/payments`, {
        memberId: m.id,
        cycle,
      }),
    );

  const undoPayment = (m) => {
    if (!window.confirm(`Undo ${m.name}'s payment for month ${cycle}?`)) return;
    run(() => api.delete(`/payments/${m.paymentId}`));
  };

  const payOut = () => {
    if (
      !window.confirm(
        `Record payout of ${formatRs(pot)} to ${receiver.name} for month ${cycle}?`,
      )
    )
      return;
    run(() => api.post(`/committees/${committeeId}/payouts`, { cycle }));
  };

  const reminderLink = (m) => {
    const text =
      `Assalam o Alaikum ${m.name}, this is a friendly reminder that your committee payment of ` +
      `${formatRs(committee.amountPerMember)} for ${formatMonth(month)} (${committee.name}) is due. JazakAllah!`;
    return `https://wa.me/${toWhatsAppNumber(m.phone)}?text=${encodeURIComponent(text)}`;
  };

  // Builds the WhatsApp group message from the dashboard data
  const buildSummary = () => {
    const names = (status) =>
      members.filter((m) => m.status === status).map((m) => m.name);
    const paid = names("paid");
    const pending = names("pending");
    const late = names("late");

    const lines = [
      `📢 *${committee.name}*`,
      `Month ${cycle} of ${total} (${formatMonth(month)})`,
      `💰 Pot: ${formatRs(pot)}`,
      `🎯 This month's turn: ${receiver ? receiver.name : "not decided yet"}`,
      "",
      `✅ Paid (${paid.length}/${total}): ${paid.join(", ") || "none yet"}`,
    ];
    if (pending.length) lines.push(`⏳ Pending: ${pending.join(", ")}`);
    if (late.length) lines.push(`❗ Late: ${late.join(", ")}`);
    if (payout && receiver)
      lines.push(
        "",
        `🎉 Paid out to ${receiver.name} on ${formatDate(payout.paidOutAt)}`,
      );
    lines.push("", "JazakAllah!");
    return lines.join("\n");
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummary());
      setSummaryCopied(true);
      setTimeout(() => setSummaryCopied(false), 2000); // reset the label after 2 seconds
    } catch {
      setError("Could not copy the summary.");
    }
  };

  let payoutHint;
  if (summary.membersAdded < total)
    payoutHint = `Add all ${total} members first (Members tab).`;
  else if (!receiver)
    payoutHint = "No one has this month yet. Run the draw in the Members tab.";
  else if (cycle > payoutsDone + 1)
    payoutHint = `Record the month ${payoutsDone + 1} payout first.`;
  else payoutHint = `Waiting for ${summary.pendingCount} more payment(s).`;

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      {stage === "not_started" && (
        <p className="rounded-lg bg-sky-50 text-sky-800 px-3 py-2 text-sm">
          This committee starts in {formatMonth(committee.startDate)}. You can
          still record advance payments.
        </p>
      )}
      {stage === "completed" && (
        <p className="rounded-lg bg-emerald-50 text-emerald-800 px-3 py-2 text-sm">
          🎉 This committee is complete. Everyone has received their turn.
        </p>
      )}

      {/* Month switcher */}
      <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
        <button
          onClick={() => setViewCycle(cycle - 1)}
          disabled={cycle <= 1}
          className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40"
        >
          ←
        </button>
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-800">
            Month {cycle} of {total}
          </p>
          <p className="text-sm text-slate-500">{formatMonth(month)}</p>
          {viewCycle !== null && (
            <button
              onClick={() => setViewCycle(null)}
              className="text-xs text-emerald-700 hover:underline mt-1"
            >
              Back to current month
            </button>
          )}
        </div>
        <button
          onClick={() => setViewCycle(cycle + 1)}
          disabled={cycle >= total}
          className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40"
        >
          →
        </button>
      </div>

      {/* Numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Pot" value={formatRs(pot)} />
        <Stat label="Collected" value={formatRs(summary.collected)} />
        <Stat label="Remaining" value={formatRs(summary.remaining)} />
        <Stat
          label="Paid"
          value={`${summary.paidCount} / ${total}`}
          note={summary.lateCount > 0 ? `${summary.lateCount} late` : ""}
        />
      </div>

      {/* Group summary */}
      <div className="bg-white rounded-xl shadow p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Share this month's status with your family WhatsApp group
        </p>
        <div className="flex gap-2">
          <button
            onClick={copySummary}
            className="text-sm rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
          >
            {summaryCopied ? "Copied ✓" : "📋 Copy summary"}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(buildSummary())}`}
            target="_blank"
            rel="noreferrer"
            className="text-sm rounded-lg bg-green-600 text-white px-3 py-1.5 hover:bg-green-700"
          >
            Share on WhatsApp
          </a>
        </div>
      </div>

      {/* This month's receiver and payout */}
      <div className="bg-white rounded-xl shadow p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">This month's turn</p>
          <p className="text-xl font-semibold text-slate-800">
            {receiver ? receiver.name : "Not decided yet"}
          </p>
        </div>
        {payout ? (
          <p className="rounded-lg bg-emerald-50 text-emerald-800 px-3 py-2 text-sm">
            ✅ Paid out {formatRs(payout.amount)} on{" "}
            {formatDate(payout.paidOutAt)}
          </p>
        ) : summary.canPayout ? (
          <button
            onClick={payOut}
            disabled={busy}
            className="rounded-lg bg-emerald-600 text-white px-4 py-2 font-medium hover:bg-emerald-700 disabled:opacity-60"
          >
            Pay out {formatRs(pot)}
          </button>
        ) : (
          <p className="text-sm text-slate-500">{payoutHint}</p>
        )}
      </div>

      {/* Members and their payment status */}
      <div className="bg-white rounded-xl shadow">
        <h3 className="font-semibold text-slate-800 px-5 py-3 border-b border-slate-100">
          Payments this month
        </h3>
        {members.length === 0 ? (
          <p className="px-5 py-6 text-slate-500 text-sm">
            No members yet. Add them in the Members tab.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-sm font-semibold">
                    {m.payoutPosition ?? "–"}
                  </span>
                  <div>
                    <p className="font-medium text-slate-800">{m.name}</p>
                    {m.paidAt && (
                      <p className="text-xs text-slate-500">
                        Paid {formatDate(m.paidAt)}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs rounded-full px-2 py-0.5 ${badgeClass[m.status]}`}
                  >
                    {m.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {m.status !== "paid" && (
                    <button
                      onClick={() =>
                        setWriterFor(writerFor === m.id ? null : m.id)
                      }
                      className="text-sm text-indigo-700 hover:underline"
                    >
                      ✨ AI reminder
                    </button>
                  )}
                  {m.status !== "paid" && m.phone && (
                    <a
                      href={reminderLink(m)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-green-700 hover:underline"
                    >
                      Quick WhatsApp
                    </a>
                  )}
                  {m.status === "paid" ? (
                    !payout && (
                      <button
                        onClick={() => undoPayment(m)}
                        disabled={busy}
                        className="text-sm text-slate-500 hover:underline disabled:opacity-60"
                      >
                        Undo
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => markPaid(m)}
                      disabled={busy}
                      className="text-sm rounded-lg bg-emerald-600 text-white px-3 py-1 hover:bg-emerald-700 disabled:opacity-60"
                    >
                      Mark paid
                    </button>
                  )}
                </div>

                {/* The AI reminder box opens on its own line under this member */}
                {writerFor === m.id && (
                  <ReminderWriter
                    member={m}
                    cycle={cycle}
                    onClose={() => setWriterFor(null)}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, note }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-semibold text-slate-800">{value}</p>
      {note && <p className="text-xs text-red-600">{note}</p>}
    </div>
  );
}
