import { inr, fmtDate } from "./api";

export default function Receipt({ payment, rd, userName, onClose }) {
  if (!payment) return null;
  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="receipt">
          <h3>Payment Receipt</h3>
          <div className="row"><span>Receipt No.</span><span>RCPT-{String(payment.id).toUpperCase()}</span></div>
          <div className="row"><span>Customer</span><span>{userName}</span></div>
          <div className="row"><span>RD Account No.</span><span>{rd.acctNo}</span></div>
          <div className="row"><span>Payment Date</span><span>{fmtDate(payment.paidDate)}</span></div>
          <div className="row"><span>Installment No.</span><span>{payment.installmentNo} / {rd.tenureMonths}</span></div>
          <div className="row"><span>Installment Amount</span><span>{inr(payment.amount)}</span></div>
          <div className="row"><span>Late Fee</span><span>{inr(payment.lateFee)}</span></div>
          <div className="row total"><span>Total Amount</span><span>{inr(payment.total)}</span></div>
          <div className="row"><span>Status</span><span>{payment.status}</span></div>
        </div>
        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose}>Close</button>
          <button className="btn primary" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
      </div>
    </div>
  );
}