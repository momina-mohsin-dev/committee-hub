import { useEffect, useState } from "react";
import { Link } from "react-router";
import api, { getErrorMessage } from "../api/client";
import CreateCommitteeForm from "../components/CreateCommitteeForm";
import { formatMonth, formatRs } from "../utils/format";

export default function Committees() {
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Load my committees once when the page opens
  useEffect(() => {
    api
      .get("/committees")
      .then((res) => setCommittees(res.data.committees))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Add the new committee to the top of the list without reloading
  const handleCreated = (committee) => {
    setCommittees([committee, ...committees]);
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mt-4 mb-4">
        <h2 className="text-2xl font-semibold text-slate-800">My Committees</h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-lg bg-emerald-600 text-white px-4 py-2 font-medium hover:bg-emerald-700"
          >
            + New committee
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-6">
          <CreateCommitteeForm
            onCreated={handleCreated}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {loading && <p className="text-slate-500">Loading...</p>}
      {error && (
        <p className="rounded-lg bg-red-50 text-red-700 px-3 py-2">{error}</p>
      )}

      {!loading && !error && committees.length === 0 && !showForm && (
        <div className="bg-white rounded-xl shadow p-8 text-center text-slate-500">
          You don't have any committees yet. Click{" "}
          <strong>+ New committee</strong> to start one.
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {committees.map((c) => (
          <Link
            key={c._id}
            to={`/committees/${c._id}`}
            className="block bg-white rounded-xl shadow p-5 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-slate-800">{c.name}</h3>
              <span
                className={`text-xs rounded-full px-2 py-0.5 ${
                  c.status === "completed"
                    ? "bg-slate-200 text-slate-700"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {c.status}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2">
              {formatRs(c.amountPerMember)} × {c.totalMembers} members
            </p>
            <p className="text-sm text-slate-600">
              Pot:{" "}
              <strong>{formatRs(c.amountPerMember * c.totalMembers)}</strong>
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Starts {formatMonth(c.startDate)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
