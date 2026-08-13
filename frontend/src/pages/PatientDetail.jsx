import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import client, { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const DEPARTMENTS = ["OPD", "LAB", "PHARMACY", "OT", "NURSING", "ROOM", "OTHER"];
const LOGGABLE_ROLES = ["front_desk", "doctor", "pharmacy", "lab", "accounts_admin"];

function money(n) {
  return `Rs. ${Number(n).toFixed(2)}`;
}

export default function PatientDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [runningBill, setRunningBill] = useState(null);
  const [bill, setBill] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [itemForm, setItemForm] = useState({ department: "OPD", serviceName: "", amount: "" });

  const load = useCallback(async () => {
    setError("");
    try {
      const [p, rb] = await Promise.all([
        client.get(`/api/patients/${id}`),
        client.get(`/api/patients/${id}/running-bill`),
      ]);
      setPatient(p.data);
      setRunningBill(rb.data);

      try {
        const b = await client.get(`/api/patients/${id}/bill`);
        setBill(b.data);
      } catch {
        setBill(null);
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
    client
      .get("/api/service-catalog")
      .then((res) => setCatalog(res.data))
      .catch(() => setCatalog([]));
  }, [load]);

  const applyCatalogItem = (e) => {
    const val = e.target.value;
    if (!val) return;
    const entry = catalog.find((c) => c.id === val);
    if (entry) {
      setItemForm({ department: entry.department, serviceName: entry.serviceName, amount: String(entry.standardRate) });
    }
  };

  const handleLogService = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await client.post(`/api/patients/${id}/bill-items`, itemForm);
      setItemForm({ department: "OPD", serviceName: "", amount: "" });
      setNotice("Service logged.");
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDischarge = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await client.post(`/api/patients/${id}/discharge`);
      setNotice("Patient discharged. Billing is now locked.");
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleFinalBill = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await client.post(`/api/patients/${id}/final-bill`);
      setBill(res.data);
      setNotice("Final bill generated.");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRegenerateBill = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await client.patch(`/api/patients/${id}/final-bill`);
      setBill(res.data);
      setNotice("Final bill regenerated with late entries included.");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error && !patient) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }
  if (!patient || !runningBill) {
    return (
      <div className="container">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  const canLogService = LOGGABLE_ROLES.includes(user.role);
  const apiBase = client.defaults.baseURL;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>{patient.name}</h1>
          <p className="muted">
            Patient ID: <code>{patient.id}</code> · {patient.age} yrs · {patient.gender} ·{" "}
            <span className={`badge ${patient.status === "admitted" ? "badge-green" : "badge-gray"}`}>
              {patient.status}
            </span>
          </p>
        </div>
        {patient.status === "admitted" && user.role === "front_desk" && (
          <button className="btn btn-warn" onClick={handleDischarge} disabled={busy}>
            Discharge Patient
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="grid-2">
        <div className="card">
          <h3>Patient Details</h3>
          <dl className="def-list">
            <dt>Contact</dt>
            <dd>{patient.contact}</dd>
            <dt>Referring Doctor</dt>
            <dd>{patient.referringDoctor || "—"}</dd>
            <dt>Ward / Room</dt>
            <dd>{patient.wardRoom || "—"}</dd>
            <dt>Admitted</dt>
            <dd>{new Date(patient.admissionDate).toLocaleString()}</dd>
            {patient.dischargeDate && (
              <>
                <dt>Discharged</dt>
                <dd>{new Date(patient.dischargeDate).toLocaleString()}</dd>
              </>
            )}
          </dl>
        </div>

        <div className="card">
          <h3>Running Bill</h3>
          <p className="grand-total">{money(runningBill.total)}</p>
          {Object.keys(runningBill.byDepartment).length > 0 ? (
            <table className="table table-compact">
              <tbody>
                {Object.entries(runningBill.byDepartment).map(([dept, amt]) => (
                  <tr key={dept}>
                    <td>{dept}</td>
                    <td>{money(amt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">No services logged yet.</p>
          )}
          {runningBill.hasLateEntries && (
            <div className="alert alert-warn">
              {runningBill.lateEntryCount} late entr{runningBill.lateEntryCount === 1 ? "y" : "ies"} logged after
              discharge.
            </div>
          )}
        </div>
      </div>

      {canLogService && (patient.status === "admitted" || user.role === "accounts_admin") && (
        <div className="card">
          <h3>Log a Service {patient.status === "discharged" && <span className="muted">(late entry — accounts/admin only)</span>}</h3>
          <form className="form-row form-row-wrap" onSubmit={handleLogService}>
            {catalog.length > 0 && (
              <label>
                From catalog (optional)
                <select onChange={applyCatalogItem} defaultValue="">
                  <option value="">— choose —</option>
                  {catalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.department} · {c.serviceName} · {money(c.standardRate)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Department
              <select
                value={itemForm.department}
                onChange={(e) => setItemForm((f) => ({ ...f, department: e.target.value }))}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Service name
              <input
                value={itemForm.serviceName}
                onChange={(e) => setItemForm((f) => ({ ...f, serviceName: e.target.value }))}
                required
              />
            </label>
            <label>
              Amount (Rs.)
              <input
                type="number"
                min="0"
                step="0.01"
                value={itemForm.amount}
                onChange={(e) => setItemForm((f) => ({ ...f, amount: e.target.value }))}
                required
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Add Charge
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Itemized Bill</h3>
        {runningBill.items.length === 0 ? (
          <p className="muted">No items yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Service</th>
                <th>Logged by</th>
                <th>Timestamp</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {runningBill.items.map((it) => (
                <tr key={it.id}>
                  <td>{it.department}</td>
                  <td>
                    {it.serviceName} {it.isLateEntry && <span className="badge badge-warn">late</span>}
                  </td>
                  <td>{it.loggedBy?.name || "—"}</td>
                  <td>{new Date(it.timestamp).toLocaleString()}</td>
                  <td>{money(it.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {patient.status === "discharged" && (
        <div className="card">
          <h3>Final Bill</h3>
          {!bill ? (
            (user.role === "front_desk" || user.role === "accounts_admin") && (
              <button className="btn btn-primary" onClick={handleFinalBill} disabled={busy}>
                Generate Final Bill
              </button>
            )
          ) : (
            <>
              <p>
                Grand Total: <strong>{money(bill.grandTotal)}</strong>
              </p>
              <p className="muted">Generated {new Date(bill.generatedAt).toLocaleString()}</p>
              {bill.pdfUrl && (
                <a className="btn" href={`${apiBase}${bill.pdfUrl}`} target="_blank" rel="noreferrer">
                  Download / Print PDF
                </a>
              )}
              {runningBill.hasLateEntries && user.role === "accounts_admin" && (
                <button className="btn btn-warn" onClick={handleRegenerateBill} disabled={busy} style={{ marginLeft: 8 }}>
                  Regenerate with Late Entries
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
