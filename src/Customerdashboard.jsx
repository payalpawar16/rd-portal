import { useEffect, useState } from "react";
import { apiCreateRd, apiListUserRd, calcRD, addMonths, fmtDate, inr, todayISO, nextDueInfo, LATE_FEE_PER_DAY, RATE_DEFAULT } from "./api";
import { getLocal, saveLocal, nextLocalId, addNotification, notificationsFor } from "./Store";
import Receipt from "./Receipt";

const TABS = [["overview", "Overview"], ["create", "Create RD"], ["myrds", "My RDs"], ["passbook", "Passbook"], ["notifs", "Notifications"]];

export default function Customerdashboard({ user }) {
  const [tab, setTab] = useState("overview");
  const [rds, setRds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [receiptFor, setReceiptFor] = useState(null);
  const [, forceTick] = useState(0); // re-render after local store writes

  async function reload() {
    setLoading(true); setError(null);
    try { setRds(await apiListUserRd(user.id)); }
    catch (e) { setError(e.message); setRds([]); }
    setLoading(false);
  }
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, [user.id]);

  const rd = rds.find(r => r.id === selectedId) || rds[0];
  useEffect(() => { if (!selectedId && rds.length) setSelectedId(rds[0].id); }, [rds, selectedId]);

  const local = getLocal();
  const myNotifs = notificationsFor(user.id).slice(0, 8);
  const myPayments = rd ? local.payments.filter(p => p.rdId === rd.id).sort((a, b) => a.installmentNo - b.installmentNo) : [];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-kicker">CUSTOMER PORTAL</span>
          <h1>Welcome back, {user.name || "Saver"}</h1>
          <p>Keep track of your deposits, upcoming payments, and account progress.</p>
        </div>
        <button className="btn ghost" onClick={reload} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh accounts"}
        </button>
      </header>

      <div className="tabs dashboard-tabs" role="group" aria-label="Customer dashboard sections">
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? "on" : ""} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      <div className="dashboard-content">
        {tab === "overview" && <Overview rds={rds} notifs={myNotifs} onOpen={id => { setSelectedId(id); setTab("passbook"); }} />}
        {tab === "create" && <CreateRd user={user} onCreated={() => { reload(); setTab("myrds"); }} />}
        {tab === "myrds" && (
          <MyRds rds={rds} loading={loading} error={error}
            onOpen={id => { setSelectedId(id); setTab("passbook"); }} />
        )}
        {tab === "passbook" && (
          loading ? <p className="muted">Loading…</p> :
          !rd ? <p className="empty">Create an RD first to see its passbook.</p> :
          <Passbook rd={rd} rds={rds} payments={myPayments} user={user}
            onSwitch={setSelectedId}
            onPay={() => { payInstallment(rd, user.id); forceTick(x => x + 1); }}
            onReceipt={p => setReceiptFor(p)} />
        )}
        {tab === "notifs" && (
          <div className="card">
            {myNotifs.length ? myNotifs.map(n => (
              <div key={n.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)", fontSize: ".9rem" }}>
                {n.text}<br /><span className="muted" style={{ fontSize: ".78rem" }}>{fmtDate(n.date.slice(0, 10))}</span>
              </div>
            )) : <p className="empty">No notifications yet.</p>}
          </div>
        )}
      </div>

      {receiptFor && rd && <Receipt payment={receiptFor} rd={rd} userName={user.name} onClose={() => setReceiptFor(null)} />}
    </div>
  );
}

function payInstallment(rd, userId) {
  // NOTE: no backend endpoint for recording a payment yet — this updates local demo
  // state only, not the rd_account row in Postgres. Next module to build.
  const d = getLocal();
  const n = nextDueInfo(rd);
  if (!n) return;
  const days = Math.max(0, Math.ceil((new Date() - n.due) / 86400000));
  const fee = days * LATE_FEE_PER_DAY;
  const pay = { id: "p" + nextLocalId(d), rdId: rd.id, installmentNo: n.installmentNo, dueDate: n.due.toISOString().slice(0, 10), paidDate: todayISO(), amount: rd.monthly, lateFee: fee, total: rd.monthly + fee, status: "SUCCESS" };
  d.payments.push(pay);
  rd.installmentsPaid = (rd.installmentsPaid || 0) + 1;
  rd.totalPaid = (rd.totalPaid || 0) + pay.total;
  saveLocal(d);
  addNotification(userId, `Payment of ${inr(pay.total)} received for ${rd.acctNo} (installment ${n.installmentNo}). Receipt emailed.`);
}

function Overview({ rds, notifs, onOpen }) {
  const activeCount = rds.filter(r => r.status === "ACTIVE").length;
  const totalSaved = rds.reduce((s, r) => s + (r.totalPaid || 0), 0);
  const reminders = rds.filter(r => r.status === "ACTIVE").map(r => ({ r, next: nextDueInfo(r) })).filter(x => x.next);
  return (
    <>
      {reminders.map(({ r, next }) => {
        const days = Math.ceil((next.due - new Date()) / 86400000);
        if (days < 0) return <div key={r.id} className="banner bad">Payment overdue for {r.acctNo} since {fmtDate(next.due)} — a late fee of {inr(LATE_FEE_PER_DAY)}/day applies.</div>;
        if (days <= 5) return <div key={r.id} className="banner warn">Installment {next.installmentNo} for {r.acctNo} is due {fmtDate(next.due)}.</div>;
        return null;
      })}
      <div className="grid3 dashboard-stats" style={{ marginBottom: 20 }}>
        <div className="stat"><small>Active RDs</small><b>{activeCount}</b></div>
        <div className="stat"><small>Total deposited</small><b>{inr(totalSaved)}</b></div>
        <div className="stat"><small>Total RD accounts</small><b>{rds.length}</b></div>
      </div>
      <section className="journey-panel" aria-labelledby="journey-title">
        <div className="section-title">
          <div><p className="home-eyebrow">YOUR SAVINGS JOURNEY</p><h3 id="journey-title">Installment progress</h3></div>
          <span className="muted">{rds.length} {rds.length === 1 ? "account" : "accounts"}</span>
        </div>
        {rds.length ? rds.map(account => {
          const term = Math.max(1, Number(account.tenureMonths) || 1);
          const paid = Math.max(0, Math.min(term, Number(account.installmentsPaid) || 0));
          const progress = Math.round((paid / term) * 100);
          return (
            <button className="journey-row" type="button" key={account.id} onClick={() => onOpen(account.id)}>
              <span className="journey-row-heading">
                <b>{account.acctNo}</b>
                <span className={"badge " + account.status.toLowerCase().replace("_", "-")}>{account.status.replace("_", " ")}</span>
              </span>
              <span className="journey-row-meta"><span>{paid} of {term} installments</span><b>{progress}%</b></span>
              <span className="progress-track" role="progressbar" aria-label={`${account.acctNo} installment progress`} aria-valuemin={0} aria-valuemax={term} aria-valuenow={paid}>
                <span className="progress-fill" style={{ width: `${progress}%` }} />
              </span>
            </button>
          );
        }) : <p className="empty journey-empty">Your installment progress will appear here when you open an RD account.</p>}
      </section>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Recent activity</h3>
        {notifs.length ? notifs.map(n => (
          <div key={n.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--line)", fontSize: ".88rem" }}>{n.text} <span className="muted">· {fmtDate(n.date.slice(0, 10))}</span></div>
        )) : <p className="empty">No activity yet. Create your first RD to get started.</p>}
      </div>
    </>
  );
}

function CreateRd({ user, onCreated }) {
  const [monthly, setMonthly] = useState(1000);
  const [rate, setRate] = useState(RATE_DEFAULT);
  const [months, setMonths] = useState(12);
  const [start, setStart] = useState(todayISO());
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function calculate() {
    const m = Math.max(12, Number(months) || 12);
    const r = calcRD(Number(monthly) || 0, Number(rate) || 0, m);
    setPreview({ monthly: Number(monthly), rate: Number(rate), months: m, start, ...r, maturityDate: addMonths(start, m).toISOString().slice(0, 10) });
  }

  async function confirm() {
    if (!preview) return;
    setBusy(true); setErr("");
    try {
      const created = await apiCreateRd({ userRid: Number(user.id), monthly: preview.monthly, rate: preview.rate, tenureMonths: preview.months, startDate: preview.start });
      addNotification(user.id, `RD account ${created.acctNo} created and sent for admin approval.`);
      onCreated();
    } catch (e) { setErr(e.message); setBusy(false); }
  }

  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h3 style={{ marginBottom: 16 }}>Create a new RD account</h3>
      <div className="grid2">
        <div className="field"><label>Monthly deposit (₹)</label><input type="number" min="1" value={monthly} onChange={e => setMonthly(e.target.value)} /></div>
        <div className="field"><label>Interest rate (% per year)</label><input type="number" step="0.1" value={rate} onChange={e => setRate(e.target.value)} /></div>
        <div className="field"><label>Tenure (months)</label><input type="number" min="12" value={months} onChange={e => setMonths(e.target.value)} /></div>
        <div className="field"><label>Start date</label><input type="date" value={start} onChange={e => setStart(e.target.value)} /></div>
      </div>
      <button className="btn ghost" onClick={calculate}>Calculate</button>
      {preview && (
        <div style={{ margin: "16px 0" }}>
          <div className="grid3">
            <div className="stat"><small>Total deposit</small><b>{inr(preview.totalDeposit)}</b></div>
            <div className="stat"><small>Interest</small><b>{inr(preview.interest)}</b></div>
            <div className="stat"><small>Maturity amount</small><b style={{ color: "var(--teal)" }}>{inr(preview.maturityAmount)}</b></div>
          </div>
          <p className="muted" style={{ marginTop: 10 }}>Matures on {fmtDate(preview.maturityDate)}.</p>
        </div>
      )}
      {err && <div className="banner bad">{err}</div>}
      <button className="btn primary" disabled={!preview || busy} onClick={confirm}>{busy ? "Creating…" : "Confirm & create RD"}</button>
    </div>
  );
}

function MyRds({ rds, loading, error, onOpen }) {
  return (
    <>
      {loading && <p className="muted">Loading your RD accounts…</p>}
      {error && <div className="banner bad">{error} — is the backend running?</div>}
      <div className="table-wrap card">
        <table>
          <thead><tr><th>Account</th><th>Monthly</th><th>Rate</th><th>Tenure</th><th>Paid</th><th>Maturity amount</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rds.length ? rds.map(r => (
              <tr key={r.id}>
                <td>{r.acctNo}</td><td>{inr(r.monthly)}</td><td>{r.rate}%</td><td>{r.tenureMonths} mo</td>
                <td>{r.installmentsPaid || 0}/{r.tenureMonths}</td><td>{inr(r.maturityAmount)}</td>
                <td><span className={"badge " + r.status.toLowerCase().replace("_", "-")}>{r.status.replace("_", " ")}</span></td>
                <td><button className="btn ghost sm" onClick={() => onOpen(r.id)}>Open passbook</button></td>
              </tr>
            )) : (!loading && <tr><td colSpan={8} className="empty">No RD accounts yet.</td></tr>)}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Passbook({ rd, rds, payments, user, onSwitch, onPay, onReceipt }) {
  const next = nextDueInfo(rd);
  const local = getLocal();
  const req = local.maturityRequests.find(m => m.rdId === rd.id);

  let payAction = null;
  if (rd.status === "PENDING_APPROVAL") {
    payAction = <div className="banner warn">This RD is waiting for admin approval. You'll be able to pay installments once it's approved.</div>;
  } else if (rd.status === "REJECTED") {
    payAction = <div className="banner bad">This RD account was rejected by the admin.</div>;
  } else if (next && rd.status === "ACTIVE") {
    const days = Math.ceil((new Date() - next.due) / 86400000);
    const late = Math.max(0, days);
    const fee = late * LATE_FEE_PER_DAY;
    payAction = (
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="section-title"><h3>Installment {next.installmentNo} of {rd.tenureMonths}</h3><span className="muted">Due {fmtDate(next.due)}</span></div>
        {late > 0 && <div className="banner bad">This payment is {late} day(s) late. A fee of {inr(fee)} applies.</div>}
        <p>Amount due: <b>{inr(rd.monthly + fee)}</b>{fee > 0 && ` (${inr(rd.monthly)} installment + ${inr(fee)} late fee)`}</p>
        <button className="btn primary" onClick={onPay}>Pay now</button>
      </div>
    );
  } else if (rd.status !== "CLOSED") {
    if (!req) {
      payAction = <div className="card" style={{ marginBottom: 18 }}><h3>All installments complete</h3><p>Your RD is ready for maturity processing.</p>
        <button className="btn gold" onClick={() => requestMaturity(rd, user.id)}>Request maturity</button></div>;
    } else if (req.status === "PENDING") {
      payAction = <div className="banner warn">Maturity request submitted on {fmtDate(req.requestedDate)}. Awaiting admin review.</div>;
    } else if (req.status === "REJECTED") {
      payAction = <><div className="banner bad">Your maturity request was rejected. You can submit it again.</div>
        <button className="btn gold" onClick={() => requestMaturity(rd, user.id)}>Request maturity again</button></>;
    }
  } else {
    payAction = <div className="banner ok">This RD has matured and been closed. Payout of {inr(rd.maturityAmount)} processed.</div>;
  }

  return (
    <>
      <div className="section-title">
        <h3>{rd.acctNo} <span className={"badge " + rd.status.toLowerCase().replace("_", "-")}>{rd.status.replace("_", " ")}</span></h3>
        <select value={rd.id} onChange={e => onSwitch(Number(e.target.value))}>
          {rds.map(r => <option key={r.id} value={r.id}>{r.acctNo}</option>)}
        </select>
      </div>
      {payAction}
      <div className="table-wrap card">
        <table>
          <thead><tr><th>#</th><th>Due date</th><th>Paid on</th><th>Amount</th><th>Late fee</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {payments.length ? payments.map(p => (
              <tr key={p.id}>
                <td>{p.installmentNo}</td><td>{fmtDate(p.dueDate)}</td><td>{fmtDate(p.paidDate)}</td>
                <td>{inr(p.amount)}</td><td>{inr(p.lateFee)}</td><td>{inr(p.total)}</td>
                <td><span className={"badge " + p.status.toLowerCase()}>{p.status}</span></td>
                <td><button className="btn ghost sm" onClick={() => onReceipt(p)}>Receipt</button></td>
              </tr>
            )) : <tr><td colSpan={8} className="empty">No payments recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

function requestMaturity(rd, userId) {
  const d = getLocal();
  let req = d.maturityRequests.find(m => m.rdId === rd.id);
  if (req) { req.status = "PENDING"; req.requestedDate = todayISO(); }
  else d.maturityRequests.push({ id: "m" + nextLocalId(d), rdId: rd.id, status: "PENDING", requestedDate: todayISO() });
  saveLocal(d);
  addNotification(userId, `Maturity requested for ${rd.acctNo}. Awaiting admin approval.`);
}