import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          🏥 Hospital Billing
        </Link>
        <nav className="nav-links">
          <Link to="/">Patients</Link>
          <Link to="/patients/new">Register Patient</Link>
          {(user.role === "accounts_admin") && <Link to="/reports">Reports</Link>}
          {(user.role === "accounts_admin") && <Link to="/admin">Staff & Catalog</Link>}
        </nav>
        <div className="nav-user">
          <span className="user-chip">
            {user.name} <em>({user.role})</em>
          </span>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
