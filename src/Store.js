/* Local-only data: payments, maturity requests, notifications, deactivated flags.
   None of this reaches the backend yet — it exists so the full flow can be demoed
   until the payments/maturity endpoints are built. Users and RD accounts are real. */
const KEY = "srdms_local_v1";
const SESSION_KEY = "srdms_session_v1";

function seed() { return { payments: [], maturityRequests: [], notifications: [], inactiveUsers: [], nextId: 1 }; }
export function getLocal() {
  const raw = localStorage.getItem(KEY);
  if (!raw) { const d = seed(); localStorage.setItem(KEY, JSON.stringify(d)); return d; }
  return JSON.parse(raw);
}
export function saveLocal(d) { localStorage.setItem(KEY, JSON.stringify(d)); }
export function nextLocalId(d) { const id = d.nextId++; saveLocal(d); return id; }

export function addNotification(userId, text) {
  const d = getLocal();
  d.notifications.unshift({ id: nextLocalId(d), userId: String(userId), text, date: new Date().toISOString() });
  saveLocal(d);
}
export function notificationsFor(userId) {
  return getLocal().notifications.filter(n => n.userId === String(userId));
}

export function getSession() {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}
export function setSession(s) { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); }