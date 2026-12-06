import { useEffect, useState } from "react";
import axios from "axios";

export default function App() {
  const [status, setStatus] = useState("checking...");

  // Runs once when the page loads
  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/health`)
      .then((res) =>
        setStatus(
          res.data.status === "ok" ? "connected ✅" : "unexpected response",
        ),
      )
      .catch(() => setStatus("not connected ❌ (is the server running?)"));
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow p-8 text-center">
        <h1 className="text-3xl font-bold text-emerald-700">CommitteeHub</h1>
        <p className="mt-3 text-slate-600">Backend: {status}</p>
      </div>
    </div>
  );
}
