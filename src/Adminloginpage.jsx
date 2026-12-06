import { useState } from "react";
import { setSession } from "./Store";

const ADMIN_EMAIL = "admin@rd.com", ADMIN_PASS = "admin123";

export default function Adminloginpage({ go, onAuthed }) {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState(ADMIN_PASS);
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault();
    if (email.trim().toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASS) {
      setErr("Incorrect email or password."); return;
    }
    setSession({ id: "admin", role: "admin", name: "Admin" });
    onAuthed();
    go("/admin");
  }

  return (
    <div className="auth-wrap card">
      <h2 style={{ marginBottom: 6 }}>Admin login</h2>
      <p className="muted" style={{ marginBottom: 18, fontSize: ".86rem" }}>Demo credentials: admin@rd.com / admin123 — the backend has no admin role yet, so this check is local.</p>
      {err && <div className="banner bad">{err}</div>}
      <div className="field"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} /></div>
      <button className="btn primary" style={{ width: "100%" }} onClick={submit}>Log in</button>
    </div>
  );
}