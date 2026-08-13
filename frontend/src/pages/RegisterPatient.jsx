import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client, { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const initialForm = { name: "", age: "", gender: "male", contact: "", referringDoctor: "", wardRoom: "" };

export default function RegisterPatient() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await client.post("/api/patients", form);
      navigate(`/patients/${res.data.id}`);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (user.role !== "front_desk") {
    return (
      <div className="container">
        <div className="card">
          <h2>Access denied</h2>
          <p>Only Front Desk staff can register new patients.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container narrow">
      <h1>Register Patient</h1>
      <form className="card form-grid" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <label>
          Full name
          <input value={form.name} onChange={update("name")} required />
        </label>
        <div className="form-row">
          <label>
            Age
            <input type="number" min="0" value={form.age} onChange={update("age")} required />
          </label>
          <label>
            Gender
            <select value={form.gender} onChange={update("gender")}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </label>
        </div>
        <label>
          Contact (phone/email)
          <input value={form.contact} onChange={update("contact")} required />
        </label>
        <label>
          Referring doctor (optional)
          <input value={form.referringDoctor} onChange={update("referringDoctor")} />
        </label>
        <label>
          Ward / Room (optional)
          <input value={form.wardRoom} onChange={update("wardRoom")} />
        </label>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Registering…" : "Register & Get Patient ID"}
        </button>
      </form>
    </div>
  );
}
