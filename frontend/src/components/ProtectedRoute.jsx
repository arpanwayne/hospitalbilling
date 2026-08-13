import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="page-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container">
        <div className="card">
          <h2>Access denied</h2>
          <p>Your role ({user.role}) doesn't have permission to view this page.</p>
        </div>
      </div>
    );
  }
  return children;
}
