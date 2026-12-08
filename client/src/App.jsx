import { Navigate, Route, Routes } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Committees from "./pages/Committees";
import CommitteeDetail from "./pages/CommitteeDetail";
import PublicStatus from "./pages/PublicStatus";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public, read-only page: NO login needed */}
      <Route path="/share/:token" element={<PublicStatus />} />

      {/* Every page inside here needs login AND gets the shared header */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/committees" element={<Committees />} />
        <Route path="/committees/:id" element={<CommitteeDetail />} />
      </Route>

      <Route path="*" element={<Navigate to="/committees" replace />} />
    </Routes>
  );
}
