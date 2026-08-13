import { useEffect, useState } from "react";
import client, { apiErrorMessage } from "../api/client";

const DEPARTMENTS = ["OPD", "LAB", "PHARMACY", "OT", "NURSING", "ROOM", "OTHER"];
const ROLES = ["front_desk", "doctor", "pharmacy", "lab", "accounts_admin"];

export default function StaffAdmin() {
  const [users, setUsers] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [staffForm, setStaffForm] = useState({ name: "", email: "", password: "", role: "front_desk" });
  const [catalogForm, setCatalogForm] = useState({ department: "OPD", serviceName: "", standardRate: "" });

  const loadAll = async () => {
    try {
      const [u, c] = await Promise.all([client.get("/api/auth/users"), client.get("/api/service-catalog")]);
      setUsers(u.data);
      setCatalog(c.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await client.post("/api/auth/signup", staffForm);
      setNotice(`Staff account created for ${staffForm.email}.`);
      setStaffForm({ name: "", email: "", password: "", role: "front_desk" });
      await loadAll();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleAddCatalogItem = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await client.post("/api/service-catalog", catalogForm);
      setNotice("Service catalog entry saved.");
      setCatalogForm({ department: "OPD", serviceName: "", standardRate: "" });
      await loadAll();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivateCatalogItem = async (id) => {
    setBusy(true);
    try {
      await client.delete(`/api/service-catalog/${id}`);
      await loadAll();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <h1>Staff &amp; Service Catalog</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="grid-2">
        <div className="card">
          <h3>Add Staff Account</h3>
          <form className="form-grid" onSubmit={handleCreateStaff}>
            <label>
              Name
              <input value={staffForm.name} onChange={(e) => setStaffForm((f) => ({ ...f, name: e.target.value }))} required />
            </label>
            <label>
              Email
              <input type="email" value={staffForm.email} onChange={(e) => setStaffForm((f) => ({ ...f, email: e.target.value }))} required />
            </label>
            <label>
              Temporary password
              <input type="text" value={staffForm.password} onChange={(e) => setStaffForm((f) => ({ ...f, password: e.target.value }))} required minLength={6} />
            </label>
            <label>
              Role
              <select value={staffForm.role} onChange={(e) => setStaffForm((f) => ({ ...f, role: e.target.value }))}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Create Account
            </button>
          </form>

          <h4 style={{ marginTop: 24 }}>Existing Staff</h4>
          <table className="table table-compact">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Service Catalog (standard rates)</h3>
          <form className="form-grid" onSubmit={handleAddCatalogItem}>
            <label>
              Department
              <select value={catalogForm.department} onChange={(e) => setCatalogForm((f) => ({ ...f, department: e.target.value }))}>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Service name
              <input value={catalogForm.serviceName} onChange={(e) => setCatalogForm((f) => ({ ...f, serviceName: e.target.value }))} required />
            </label>
            <label>
              Standard rate (Rs.)
              <input type="number" min="0" step="0.01" value={catalogForm.standardRate} onChange={(e) => setCatalogForm((f) => ({ ...f, standardRate: e.target.value }))} required />
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Save
            </button>
          </form>

          <table className="table table-compact" style={{ marginTop: 16 }}>
            <thead>
              <tr>
                <th>Dept</th>
                <th>Service</th>
                <th>Rate</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {catalog.map((c) => (
                <tr key={c.id}>
                  <td>{c.department}</td>
                  <td>{c.serviceName}</td>
                  <td>Rs. {Number(c.standardRate).toFixed(2)}</td>
                  <td>
                    <button className="btn btn-small btn-ghost" onClick={() => handleDeactivateCatalogItem(c.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
