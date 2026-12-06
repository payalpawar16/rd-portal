import { useState } from "react";
import { apiLogin } from "./api";
import { setSession } from "./Store";

export default function Loginpage({ go, onAuthed }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!email || !password) { setErr("Enter your email and password."); return; }
    setBusy(true); setErr("");
    try {
      const u = await apiLogin(email.trim().toLowerCase(), password);
      setSession({ id: String(u.rid), role: "customer", name: u.name });
      onAuthed();
      go("/dashboard");
    } catch (ex) {
      setErr(ex.message); setBusy(false);
    }
  }

  return (
    <div className="auth-wrap card">
      <h2 style={{ marginBottom: 18 }}>Customer login</h2>
      {err && <div className="banner bad">{err}</div>}
      <div className="field"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} /></div>
      <button className="btn primary" style={{ width: "100%" }} disabled={busy} onClick={submit}>{busy ? "Logging in…" : "Log in"}</button>
      <p style={{ marginTop: 14, fontSize: ".88rem" }} className="muted">New here? <button className="link-btn" onClick={() => go("/register")}>Create an account</button></p>
    </div>
  );
}