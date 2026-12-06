import { Navigate } from "react-router";
import { useAuth } from "../context/auth-context";

// Only shows the page if someone is logged in; otherwise sends them to /login
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
