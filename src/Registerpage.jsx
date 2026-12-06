import { useState } from "react";
import { apiRegister } from "./api";
import { addNotification, setSession } from "./Store";

export default function Registerpage({ go, onAuthed }) {
  const [form, setForm] = useState({ name: "", email: "", adharno: "", addr: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const { name, email, adharno, addr, password } = form;
    if (!name || !email || !/^\d{12}$/.test(adharno) || !addr || !password) {
      setErr("Fill in every field — Aadhaar must be 12 digits.");
      return;
    }
    setBusy(true); setErr("");
    try {
      const u = await apiRegister({ name, email: email.trim().toLowerCase(), password, addr, adharno, agree: true });
      addNotification(u.rid, "Welcome! Your account was created successfully.");
      setSession({ id: String(u.rid), role: "customer", name: u.name });
      onAuthed();
      go("/dashboard");
    } catch (ex) {
      setErr(ex.message); setBusy(false);
    }
  }

  return (
    <div className="auth-wrap card">
      <h2 style={{ marginBottom: 18 }}>Create your account</h2>
      {err && <div className="banner bad">{err}</div>}
      <div className="field"><label>Full name</label><input value={form.name} onChange={set("name")} /></div>
      <div className="field"><label>Email</label><input type="email" value={form.email} onChange={set("email")} /></div>
      <div className="field"><label>Aadhaar number</label><input inputMode="numeric" maxLength={12} value={form.adharno} onChange={set("adharno")} /></div>
      <div className="field"><label>Address</label><input value={form.addr} onChange={set("addr")} /></div>
      <div className="field"><label>Password</label><input type="password" value={form.password} onChange={set("password")} /></div>
      <button className="btn primary" style={{ width: "100%" }} disabled={busy} onClick={submit}>{busy ? "Creating account…" : "Register"}</button>
      <p style={{ marginTop: 14, fontSize: ".88rem" }} className="muted">Already registered? <button className="link-btn" onClick={() => go("/login")}>Log in</button></p>
    </div>
  );
}