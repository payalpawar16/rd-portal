import { useEffect, useState } from "react";
import { apiListAllUsers, apiListAllRd, apiApproveRd, apiRejectRd, inr, fmtDate } from "./api";
import { getLocal, saveLocal, addNotification } from "./Store";

const TABS = [["customers", "Customers"], ["rds", "RD Accounts"], ["payments", "Payments"], ["maturity", "Maturity Requests"]];
const RD_FILTERS = ["ALL", "PENDING_APPROVAL", "ACTIVE", "REJECTED"];

export default function Admindashboard() {
  const [tab, setTab] = useState("customers");
  const [users, setUsers] = useState([]);
  const [rds, setRds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [, forceTick] = useState(0);

  async function reload() {
    setLoading(true); setError(null);
    try {
      const [u, r] = await Promise.all([apiListAllUsers(), apiListAllRd()]);
      setUsers(u); setRds(r);
    } catch (e) { setError(e.message); }
    setLoading(false);
  }
  useEffect(() => { reload(); }, []);

  const local = getLocal();
  const pendingMaturity = local.maturityRequests.filter(m => m.status === "PENDING").length;
  const pageCopy = {
    customers: ["Customer overview", "Monitor customer accounts and their recurring deposits."],
    rds: ["RD account review", "Review account applications and keep approvals moving."],
    payments: ["Payment activity", "Review installment activity recorded in this browser."],
    maturity: ["Maturity requests", "Review completed deposits and customer payout requests."],
  }[tab];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-kicker">ADMIN WORKSPACE</span>
          <h1>{pageCopy[0]}</h1>
          <p>{pageCopy[1]}</p>
        </div>
        <button className="btn ghost" onClick={reload} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh data"}
        </button>
      </header>

      <div className="tabs dashboard-tabs" role="group" aria-label="Admin dashboard sections">
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? "on" : ""} aria-pressed={tab === key} onClick={() => setTab(key)}>
            {label}{key === "maturity" && pendingMaturity ? ` (${pendingMaturity})` : ""}
          </button>
        ))}
      </div>

      <div className="dashboard-content">
        {error && <div className="banner bad">{error} — is the backend running?</div>}
        {loading && <p className="muted">Loading…</p>}

        {!loading && tab === "customers" && <Customers users={users} rds={rds} onToggle={() => forceTick(x => x + 1)} />}
        {!loading && tab === "rds" && <RdAccounts rds={rds} users={users} onChanged={reload} />}
        {!loading && tab === "payments" && <Payments rds={rds} users={users} />}
        {!loading && tab === "maturity" && <Maturity rds={rds} users={users} onChanged={() => forceTick(x => x + 1)} />}
      </div>
    </div>
  );
}

function Customers({ users, rds, onToggle }) {
  const local = getLocal();
  function toggle(rid) {
    const d = getLocal();
    const i = d.inactiveUsers.indexOf(String(rid));
    if (i >= 0) d.inactiveUsers.splice(i, 1); else d.inactiveUsers.push(String(rid));
    saveLocal(d); onToggle();
  }
  const activeRds = rds.filter(r => r.status === "ACTIVE").length;
  const pendingRds = rds.filter(r => r.status === "PENDING_APPROVAL").length;
  return (
    <>
      <div className="grid3 dashboard-stats" style={{ marginBottom: 18 }}>
        <div className="stat"><small>Total customers</small><b>{users.length}</b></div>
        <div className="stat"><small>Active RDs</small><b>{activeRds}</b></div>
        <div className="stat"><small>Pending approval</small><b>{pendingRds}</b></div>
      </div>
      <div className="table-wrap card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Aadhaar</th><th>RDs</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.length ? users.map(c => {
              const inactive = local.inactiveUsers.includes(String(c.rid));
              return (
                <tr key={c.rid}>
                  <td>{c.name}</td><td>{c.email}</td><td>{c.adharno}</td>
                  <td>{rds.filter(r => r.userRid === c.rid).length}</td>
                  <td><span className={"badge " + (inactive ? "closed" : "active")}>{inactive ? "Inactive" : "Active"}</span></td>
                  <td><button className={"btn sm " + (inactive ? "primary" : "danger")} onClick={() => toggle(c.rid)}>{inactive ? "Reactivate" : "Deactivate"}</button></td>
                </tr>
              );
            }) : <tr><td colSpan={6} className="empty">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

function RdAccounts({ rds, users, onChanged }) {
  const [filter, setFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);
  const rows = rds.filter(r => filter === "ALL" || r.status === filter);

  async function act(fn, id) {
    setBusyId(id);
    try { await fn(id); await onChanged(); } catch (e) { alert(e.message); }
    setBusyId(null);
  }

  return (
    <>
      <div className="chip-row">
        {RD_FILTERS.map(f => (
          <button key={f} className={"chip" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
            {f === "ALL" ? "All" : f[0] + f.slice(1).toLowerCase().replace("_", " ")}
          </button>
        ))}
      </div>
      <div className="table-wrap card">
        <table>
          <thead><tr><th>Account</th><th>Customer</th><th>Monthly</th><th>Paid</th><th>Maturity</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map(r => {
              const cust = users.find(u => u.rid === r.userRid);
              return (
                <tr key={r.id}>
                  <td>{r.acctNo}</td><td>{cust ? cust.name : "rid " + r.userRid}</td><td>{inr(r.monthly)}</td>
                  <td>{r.installmentsPaid || 0}/{r.tenureMonths}</td><td>{inr(r.maturityAmount)}</td>
                  <td><span className={"badge " + r.status.toLowerCase().replace("_", "-")}>{r.status.replace("_", " ")}</span></td>
                  <td>
                    {r.status === "PENDING_APPROVAL" && (
                      <>
                        <button className="btn primary sm" disabled={busyId === r.id} onClick={() => act(apiApproveRd, r.id)}>Approve</button>{" "}
                        <button className="btn danger sm" disabled={busyId === r.id} onClick={() => act(apiRejectRd, r.id)}>Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              );
            }) : <tr><td colSpan={7} className="empty">No RD accounts.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Payments({ rds, users }) {
  const local = getLocal();
  const payments = local.payments.slice().reverse();
  return (
    <>
      <p className="banner warn">The backend has no payments endpoint yet — this list only reflects demo payments made in this browser, not real data.</p>
      <div className="table-wrap card">
        <table>
          <thead><tr><th>Account</th><th>Customer</th><th>#</th><th>Paid on</th><th>Amount</th><th>Late fee</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {payments.length ? payments.map(p => {
              const rd = rds.find(r => r.id === p.rdId);
              const cust = rd && users.find(u => u.rid === rd.userRid);
              return (
                <tr key={p.id}>
                  <td>{rd ? rd.acctNo : "—"}</td><td>{cust ? cust.name : "—"}</td><td>{p.installmentNo}</td>
                  <td>{fmtDate(p.paidDate)}</td><td>{inr(p.amount)}</td><td>{inr(p.lateFee)}</td><td>{inr(p.total)}</td>
                  <td><span className={"badge " + p.status.toLowerCase()}>{p.status}</span></td>
                </tr>
              );
            }) : <tr><td colSpan={8} className="empty">No payments recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Maturity({ rds, users, onChanged }) {
  const local = getLocal();
  const reqs = local.maturityRequests.slice().reverse();

  function approve(m) {
    const d = getLocal();
    const req = d.maturityRequests.find(x => x.id === m.id);
    req.status = "APPROVED";
    const rd = rds.find(r => r.id === m.rdId);
    saveLocal(d);
    if (rd) addNotification(rd.userRid, `Your RD ${rd.acctNo} matured. Payout of ${inr(rd.maturityAmount)} processed and the account is now closed.`);
    onChanged();
  }
  function reject(m) {
    const d = getLocal();
    const req = d.maturityRequests.find(x => x.id === m.id);
    req.status = "REJECTED";
    const rd = rds.find(r => r.id === m.rdId);
    saveLocal(d);
    if (rd) addNotification(rd.userRid, `Your maturity request for ${rd.acctNo} was rejected. Please contact support or submit again.`);
    onChanged();
  }

  return (
    <>
      <p className="banner warn">Maturity requests are still demo-only, matched against the real RD accounts above.</p>
      <div className="table-wrap card">
        <table>
          <thead><tr><th>Account</th><th>Customer</th><th>Requested</th><th>Maturity amount</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {reqs.length ? reqs.map(m => {
              const rd = rds.find(r => r.id === m.rdId);
              const cust = rd && users.find(u => u.rid === rd.userRid);
              return (
                <tr key={m.id}>
                  <td>{rd ? rd.acctNo : "—"}</td><td>{cust ? cust.name : "—"}</td><td>{fmtDate(m.requestedDate)}</td>
                  <td>{inr(rd ? rd.maturityAmount : 0)}</td>
                  <td><span className={"badge " + m.status.toLowerCase()}>{m.status}</span></td>
                  <td>{m.status === "PENDING" && (
                    <>
                      <button className="btn primary sm" onClick={() => approve(m)}>Approve</button>{" "}
                      <button className="btn danger sm" onClick={() => reject(m)}>Reject</button>
                    </>
                  )}</td>
                </tr>
              );
            }) : <tr><td colSpan={6} className="empty">No maturity requests yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}