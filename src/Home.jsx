import { useState } from "react";
import { calcRD, inr, RATE_DEFAULT } from "./api";

export default function Home({ go }) {
  const [monthly, setMonthly] = useState(2000);
  const [rate, setRate] = useState(RATE_DEFAULT);
  const [months, setMonths] = useState(12);
  const [result, setResult] = useState(null);

  function calculate() {
    setResult(calcRD(Number(monthly) || 0, Number(rate) || 0, Math.max(12, Number(months) || 12)));
  }

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <div className="home-copy">
            <p className="home-eyebrow">RECURRING DEPOSITS, MADE CLEAR</p>
            <h1>Build your savings, one month at a time.</h1>
            <p>Choose a monthly deposit, follow a steady plan, and see an estimate of what you are working toward.</p>
            <div className="hero-cta">
              <button className="btn gold" onClick={() => go("/register")}>Open an RD account</button>
              <button className="btn ghost" onClick={() => go("/login")}>I already have an account</button>
            </div>
            <p className="home-note">Estimate before you apply. Minimum term is 12 months.</p>
          </div>

          <aside className="home-facts" aria-label="Recurring deposit terms">
            <div className="home-fact"><span className="home-fact-index">01</span><b>12 months</b><span>minimum term</span></div>
            <div className="home-fact"><span className="home-fact-index">02</span><b>₹50 per day</b><span>late payment fee</span></div>
            <div className="home-fact"><span className="home-fact-index">03</span><b>After 6 payments</b><span>loan eligibility may begin*</span></div>
            <p className="home-facts-note">*Subject to account terms and two guarantors.</p>
          </aside>
        </div>
      </section>

      <section className="home-steps card">
        <div className="home-section-heading">
          <p className="home-eyebrow">A STEADY ROUTINE</p>
          <h2>Simple from the first deposit.</h2>
        </div>
        <ol>
          <li><span>01</span><h3>Choose your amount</h3><p>Set a monthly deposit that works with your budget.</p></li>
          <li><span>02</span><h3>Pick your term</h3><p>Plan for at least 12 months and review your estimate.</p></li>
          <li><span>03</span><h3>Track your progress</h3><p>Follow installments and account status from your dashboard.</p></li>
        </ol>
      </section>

      <section className="calculator-panel" aria-labelledby="calculator-title">
        <div className="calculator-intro">
          <p className="home-eyebrow">PLAN AHEAD</p>
          <h2 id="calculator-title">See what your deposits could grow to.</h2>
          <p>Adjust the monthly amount, interest rate, and term to estimate your maturity value.</p>
        </div>
        <div className="calculator-tool">
          <div className="calculator-fields">
            <div className="field"><label htmlFor="estimate-monthly">Monthly deposit (₹)</label><input id="estimate-monthly" type="number" min="1" value={monthly} onChange={e => setMonthly(e.target.value)} /></div>
            <div className="field"><label htmlFor="estimate-rate">Interest rate (% per year)</label><input id="estimate-rate" type="number" min="0" step="0.1" value={rate} onChange={e => setRate(e.target.value)} /></div>
            <div className="field"><label htmlFor="estimate-months">Term (months)</label><input id="estimate-months" type="number" min="12" value={months} onChange={e => setMonths(e.target.value)} /></div>
          </div>
          <button className="btn primary" onClick={calculate}>Calculate estimate</button>
          {result && (
            <div className="calculator-result" aria-live="polite">
              <div><span>Total deposits</span><b>{inr(result.totalDeposit)}</b></div>
              <div><span>Estimated interest</span><b>{inr(result.interest)}</b></div>
              <div className="result-total"><span>Estimated maturity</span><b>{inr(result.maturityAmount)}</b></div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}