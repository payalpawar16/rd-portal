import { useMemo, useState } from "react";

const TERM = 12;
const LOAN_AFTER = 6;
const LOAN_MULTIPLIER = 10;
const FINE_PER_DAY = 50;

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const fmt = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function addMonths(dateStr, k) {
  const d = new Date(dateStr + "T00:00:00");
  d.setMonth(d.getMonth() + k);
  return d;
}

// Estimated from start date + monthly amount until a real passbook endpoint exists.
function calc(u) {
  const today = new Date();
  const due = Array.from({ length: TERM }, (_, k) => addMonths(u.rddate, k));
  const paid = due.filter((d) => d <= today).length;
  const next = due.find((d) => d > today) || null;
  const deposited = paid * u.rdamt;
  return {
    due, paid, next, deposited,
    total: TERM * u.rdamt,
    left: (TERM - paid) * u.rdamt,
    pct: Math.round((paid / TERM) * 100),
    loan: u.rdamt * LOAN_MULTIPLIER,
    loanReady: paid >= LOAN_AFTER,
    loanIn: Math.max(0, LOAN_AFTER - paid),
    done: paid >= TERM,
  };
}

function Ring({ pct }) {
  const r = 68, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 170 170" className="ring" role="img" aria-label={`${pct}% complete`}>
      <circle cx="85" cy="85" r={r} className="ring-bg" />
      <circle cx="85" cy="85" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} />
      <text x="85" y="82" textAnchor="middle" className="ring-num">{pct}%</text>
      <text x="85" y="104" textAnchor="middle" className="ring-sub">complete</text>
    </svg>
  );
}

export default function Dashboard({ users }) {
  const withDates = users.filter((u) => u.rddate);
  const [sel, setSel] = useState(withDates[0]?.rid ?? null);
  const user = withDates.find((u) => u.rid === sel) || withDates[0];
  const s = useMemo(() => (user ? calc(user) : null), [user]);

  if (!withDates.length) {
    return <div className="panel"><p className="empty">No members with an RD start date yet. Register a member to see progress here.</p></div>;
  }

  return (
    <div className="dash">
      <div className="member-chips">
        {withDates.map((u) => (
          <button key={u.rid} className={"chip" + (u.rid === (user?.rid) ? " on" : "")} onClick={() => setSel(u.rid)}>
            {u.name}
          </button>
        ))}
      </div>

      {user && s && (
        <>
          <div className="hero">
            <Ring pct={s.pct} />
            <div>
              <h2>{user.name}</h2>
              <p>{s.done ? "RD complete. Ready for maturity." : `${s.paid} of ${TERM} monthly payments reached. ${TERM - s.paid} to go.`}</p>
              <p className="muted">Started {fmt(new Date(user.rddate + "T00:00:00"))}{s.next && <> · Next payment due <b>{fmt(s.next)}</b></>}</p>
            </div>
          </div>

          <div className="stats">
            <div><small>Deposited so far</small><b>{inr(s.deposited)}</b></div>
            <div><small>Still to deposit</small><b>{inr(s.left)}</b></div>
            <div><small>Total at end of {TERM} months</small><b>{inr(s.total)}</b></div>
            <div className={s.loanReady ? "good" : ""}><small>Loan you can get</small><b>{s.loanReady ? inr(s.loan) : "Locked"}</b></div>
          </div>

          <section className="card">
            <h3>Payment timeline</h3>
            <div className="months">
              {s.due.map((d, i) => {
                const state = i < s.paid ? "paid" : i === s.paid ? "next" : "later";
                return (
                  <div key={i} className={"m " + state} title={fmt(d)}>
                    <span>{d.toLocaleDateString("en-IN", { month: "short" })}</span>
                    <small>{d.getFullYear()}</small>
                    <b>{state === "paid" ? "✓" : state === "next" ? "Due" : ""}</b>
                  </div>
                );
              })}
            </div>
            <p className="legend"><i className="dot paid" />Paid <i className="dot next" />Next <i className="dot later" />Upcoming</p>
          </section>

          <div className="two">
            <section className="card">
              <h3>Loan eligibility</h3>
              <div className="bar"><div style={{ width: Math.min(100, (s.paid / LOAN_AFTER) * 100) + "%" }} /></div>
              <p>{s.loanReady ? `Eligible. Based on ${inr(user.rdamt)} a month, up to ${inr(s.loan)}. Two guarantors are needed.` : `${s.loanIn} more month${s.loanIn > 1 ? "s" : ""} of payments to unlock a loan of ${inr(s.loan)}.`}</p>
            </section>
            <section className="card">
              <h3>Rules to remember</h3>
              <ul className="rules">
                <li>Pay on the fixed date every month.</li>
                <li>A missed date costs {inr(FINE_PER_DAY)} per day.</li>
                <li>The account can't be closed midway.</li>
                <li>Nominee: {user.nname || "not added"}</li>
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}