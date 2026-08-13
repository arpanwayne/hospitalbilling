import { useEffect, useState } from "react";
import client, { apiErrorMessage } from "../api/client";

function money(n) {
  return `Rs. ${Number(n).toFixed(2)}`;
}

export default function Reports() {
  const [revenue, setRevenue] = useState(null);
  const [dues, setDues] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const [rev, due] = await Promise.all([
        client.get("/api/reports/revenue", { params: { from: from || undefined, to: to || undefined } }),
        client.get("/api/reports/outstanding-dues"),
      ]);
      setRevenue(rev.data);
      setDues(due.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container">
      <h1>Reports</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <label>
          From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <button className="btn" type="submit">
          Apply
        </button>
      </form>

      {revenue && (
        <div className="grid-2">
          <div className="card">
            <h3>Revenue Summary</h3>
            <p className="grand-total">{money(revenue.totalRevenue)}</p>
            <p className="muted">
              {revenue.billItemCount} billed items · {revenue.finalBillsGenerated} final bills generated
            </p>
            <h4>By Department</h4>
            <table className="table table-compact">
              <tbody>
                {Object.entries(revenue.byDepartment).map(([dept, amt]) => (
                  <tr key={dept}>
                    <td>{dept}</td>
                    <td>{money(amt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h4>By Day</h4>
            <table className="table table-compact">
              <tbody>
                {Object.entries(revenue.byDay)
                  .sort((a, b) => (a[0] < b[0] ? 1 : -1))
                  .map(([day, amt]) => (
                    <tr key={day}>
                      <td>{day}</td>
                      <td>{money(amt)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dues && (
        <div className="card">
          <h3>Outstanding Dues (currently admitted patients)</h3>
          {dues.dues.length === 0 ? (
            <p className="muted">No admitted patients right now.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Ward/Room</th>
                  <th>Admitted</th>
                  <th>Items</th>
                  <th>Running Total</th>
                </tr>
              </thead>
              <tbody>
                {dues.dues.map((d) => (
                  <tr key={d.patientId}>
                    <td>{d.name}</td>
                    <td>{d.wardRoom || "—"}</td>
                    <td>{new Date(d.admissionDate).toLocaleDateString()}</td>
                    <td>{d.itemCount}</td>
                    <td>{money(d.runningTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
