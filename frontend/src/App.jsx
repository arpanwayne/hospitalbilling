import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import NavBar from "./components/NavBar";
import Login from "./pages/Login";
import PatientList from "./pages/PatientList";
import RegisterPatient from "./pages/RegisterPatient";
import PatientDetail from "./pages/PatientDetail";
import StaffAdmin from "./pages/StaffAdmin";
import Reports from "./pages/Reports";

function Shell({ children }) {
  return (
    <>
      <NavBar />
      {children}
    </>
  );
}

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Shell>
              <PatientList />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/new"
        element={
          <ProtectedRoute roles={["front_desk"]}>
            <Shell>
              <RegisterPatient />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/:id"
        element={
          <ProtectedRoute>
            <Shell>
              <PatientDetail />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["accounts_admin"]}>
            <Shell>
              <StaffAdmin />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute roles={["accounts_admin"]}>
            <Shell>
              <Reports />
            </Shell>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
