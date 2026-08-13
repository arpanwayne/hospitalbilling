import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import client, { apiErrorMessage } from "../api/client";

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await client.get("/api/patients", {
        params: { search: search || undefined, status: status || undefined, page, limit: 20 },
      });
      setPatients(res.data.patients);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Patients</h1>
        <Link to="/patients/new" className="btn btn-primary">
          + Register Patient
        </Link>
      </div>

      <form className="filter-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by name or patient ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="admitted">Admitted</option>
          <option value="discharged">Discharged</option>
        </select>
        <button className="btn" type="submit">
          Search
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <p className="muted">Loading…</p>
        ) : patients.length === 0 ? (
          <p className="muted">No patients found.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Age / Gender</th>
                <th>Ward / Room</th>
                <th>Status</th>
                <th>Admitted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>
                    {p.age} / {p.gender}
                  </td>
                  <td>{p.wardRoom || "—"}</td>
                  <td>
                    <span className={`badge ${p.status === "admitted" ? "badge-green" : "badge-gray"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td>{new Date(p.admissionDate).toLocaleDateString()}</td>
                  <td>
                    <Link className="btn btn-small" to={`/patients/${p.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="btn btn-small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button className="btn btn-small" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
