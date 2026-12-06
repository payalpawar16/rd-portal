export const API_BASE = "http://localhost:8080";
export const RATE_DEFAULT = 6.5;
export const LATE_FEE_PER_DAY = 50;

/* ---- real backend calls ---- */
export async function apiRegister(body) {
  const r = await fetch(`${API_BASE}/save`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("This Aadhaar number or email may already be registered.");
  return r.json();
}
export async function apiLogin(email, password) {
  const r = await fetch(`${API_BASE}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (!r.ok) throw new Error("Incorrect email or password.");
  return r.json();
}
export async function apiListAllUsers() {
  const r = await fetch(`${API_BASE}/rduser`);
  if (!r.ok) throw new Error("Could not load customers.");
  return r.json();
}
export async function apiCreateRd(body) {
  const r = await fetch(`${API_BASE}/rdaccount/create`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("Could not create the RD account. Check the backend console for details.");
  return r.json();
}
export async function apiListUserRd(rid) {
  const r = await fetch(`${API_BASE}/rdaccount/user/${rid}`);
  if (!r.ok) throw new Error("Could not load RD accounts.");
  return r.json();
}
export async function apiListAllRd() {
  const r = await fetch(`${API_BASE}/rdaccount/all`);
  if (!r.ok) throw new Error("Could not load RD accounts.");
  return r.json();
}
export async function apiApproveRd(id) {
  const r = await fetch(`${API_BASE}/rdaccount/approve/${id}`, { method: "PUT" });
  if (!r.ok) throw new Error("Could not approve this RD account.");
  return r.json();
}
export async function apiRejectRd(id) {
  const r = await fetch(`${API_BASE}/rdaccount/reject/${id}`, { method: "PUT" });
  if (!r.ok) throw new Error("Could not reject this RD account.");
  return r.json();
}

/* ---- RD maths (client-side mirror of the backend formula) ---- */
export function calcRD(monthly, ratePct, months) {
  const totalDeposit = monthly * months;
  const interest = Math.round(monthly * months * (months + 1) / 2 * (ratePct / 1200));
  const maturityAmount = totalDeposit + interest;
  return { totalDeposit, interest, maturityAmount };
}
export function addMonths(dateStr, k) {
  const d = new Date(dateStr + "T00:00:00");
  d.setMonth(d.getMonth() + k);
  return d;
}
export function fmtDate(d) {
  if (typeof d === "string") d = new Date(d + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
export function inr(n) { return "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN"); }
export function todayISO() { return new Date().toISOString().slice(0, 10); }
export function nextDueInfo(rd) {
  const n = rd.installmentsPaid || 0;
  if (n >= rd.tenureMonths) return null;
  return { installmentNo: n + 1, due: addMonths(rd.startDate, n) };
}