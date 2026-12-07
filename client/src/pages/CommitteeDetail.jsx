import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import api, { getErrorMessage } from "../api/client";
import MembersPanel from "../components/MembersPanel";
import { formatMonth, formatRs } from "../utils/format";

const tabs = [
  { key: "dashboard", label: "Dashboard" },
  { key: "members", label: "Members" },
  { key: "history", label: "History" },
];

export default function CommitteeDetail() {
  const { id } = useParams(); // the :id from the URL
  const navigate = useNavigate();
  const [data, setData] = useState(null); // { committee, members }
  const [error, setError] = useState("");
  const [tab, setTab] = useState("members");
  const [refreshKey, setRefreshKey] = useState(0);

  // Load the committee. Runs again whenever refreshKey changes.
  useEffect(() => {
    api
      .get(`/committees/${id}`)
      .then((res) => {
        setData(res.data);
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id, refreshKey]);

  const refresh = () => setRefreshKey((k) => k + 1);

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Delete this committee with all its members and payments? This cannot be undone.",
      )
    )
      return;
    try {
      await api.delete(`/committees/${id}`);
      navigate("/committees");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (error && !data) {
    return (
      <div className="mt-4">
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2">{error}</p>
        <Link
          to="/committees"
          className="inline-block mt-4 text-emerald-700 hover:underline"
        >
          ← Back to my committees
        </Link>
      </div>
    );
  }
  if (!data) return <p className="text-slate-500 mt-4">Loading...</p>;

  const { committee, members } = data;

  return (
    <div className="mt-4 space-y-4">
      <Link
        to="/committees"
        className="text-sm text-emerald-700 hover:underline"
      >
        ← My committees
      </Link>

      {/* Committee summary */}
      <div className="bg-white rounded-xl shadow p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800">
              {committee.name}
            </h2>
            <p className="text-slate-600 mt-1">
              {formatRs(committee.amountPerMember)} × {committee.totalMembers}{" "}
              members · Pot{" "}
              <strong>
                {formatRs(committee.amountPerMember * committee.totalMembers)}
              </strong>
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Starts {formatMonth(committee.startDate)} ·{" "}
              {committee.payoutMode === "draw" ? "Random draw" : "Fixed order"}{" "}
              · {committee.status}
            </p>
          </div>
          <button
            onClick={handleDelete}
            className="text-sm text-red-600 hover:underline shrink-0"
          >
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === t.key
                ? "bg-emerald-600 text-white"
                : "bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "members" && (
        <MembersPanel
          committee={committee}
          members={members}
          onChange={refresh}
        />
      )}
      {tab === "dashboard" && (
        <p className="bg-white rounded-xl shadow p-5 text-slate-500">
          The dashboard is coming in the next step.
        </p>
      )}
      {tab === "history" && (
        <p className="bg-white rounded-xl shadow p-5 text-slate-500">
          History is coming soon.
        </p>
      )}
    </div>
  );
}
