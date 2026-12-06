import { Navigate, Route, Routes } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Committees from "./pages/Committees";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/committees"
        element={
          <ProtectedRoute>
            <Committees />
          </ProtectedRoute>
        }
      />
      {/* Any other URL → committees (which sends to login if needed) */}
      <Route path="*" element={<Navigate to="/committees" replace />} />
    </Routes>
  );
}
