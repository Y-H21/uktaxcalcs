import { useState } from "react";
import { Link } from "react-router-dom";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { handleAmountChange, readAmount } from "../lib/amounts";
import { calculateSideHustleTax } from "../lib/taxCalculations";
import { TAX_YEAR } from "../lib/taxRates";

const fmt = (amount) => (Math.round(amount) < 0 ? "-£" : "£") + Math.round(Math.abs(amount)).toLocaleString("en-GB");

export default function SideHustleTaxCalc() {
  const [employment, setEmployment] = useState("35,000");
  const [sideIncome, setSideIncome] = useState("8,000");
  const [expenses, setExpenses] = useState("1,500");
  const [region, setRegion] = useState("ruk");
  const [loanPlan, setLoanPlan] = useState("none");
  const [postgraduateLoan, setPostgraduateLoan] = useState("no");
  const [payView, setPayView] = useState("yearly");

  const emp = readAmount(employment);
  const side = readAmount(sideIncome);
  const exp = readAmount(expenses);

  const r = calculateSideHustleTax(emp, side, exp, loanPlan, postgraduateLoan === "yes", region);
  const repaysLoan = r.studentLoan > 0 || r.postgraduateLoan > 0;
  const isMonthly = payView === "monthly";
  const show = (yearlyAmount) => fmt(isMonthly ? yearlyAmount / 12 : yearlyAmount);

  return (
    <div style={S.page}>
      <PageMeta
        title="Side Hustle Tax Calculator 2026/27 | UKTaxCalcs.co.uk"
        description="Work out the income tax and National Insurance due on side income alongside a job, including the £1,000 trading allowance and Scottish rates."
        path="/side-hustle-tax"
      />
      <style>{css}</style>
      <main id="main" style={S.container}>
        <div style={S.header}>
          <div style={S.badge}>SELF ASSESSMENT</div>
          <h1 style={S.title}>Side Hustle Tax Calculator</h1>
          <p style={S.sub}>Earning extra income alongside your job? See exactly how much tax you'll owe HMRC on your side hustle profits.</p>
        </div>

        <div style={S.card}>
          <label htmlFor="side-hustle-tax-1" style={S.label}>Employment Salary (Annual, With Any Bonus)</label>
          <div style={S.inputWrap}>
            <span style={S.pfx}>£</span>
            <input id="side-hustle-tax-1" type="text" inputMode="decimal" value={employment} onChange={(e) => handleAmountChange(e, setEmployment)} style={S.input} placeholder="35,000" />
          </div>

          <label htmlFor="side-hustle-tax-2" style={S.label}>Side Hustle Gross Income (Annual)</label>
          <div style={S.inputWrap}>
            <span style={S.pfx}>£</span>
            <input id="side-hustle-tax-2" type="text" inputMode="decimal" value={sideIncome} onChange={(e) => handleAmountChange(e, setSideIncome)} style={S.input} placeholder="8,000" />
          </div>

          <label htmlFor="side-hustle-tax-3" style={S.label}>Allowable Expenses (Annual)</label>
          <div style={S.inputWrap}>
            <span style={S.pfx}>£</span>
            <input id="side-hustle-tax-3" type="text" inputMode="decimal" value={expenses} onChange={(e) => handleAmountChange(e, setExpenses)} style={S.input} placeholder="1,500" />
          </div>

          <span style={S.label}>Where You Live</span>
          <div role="group" aria-label="Where You Live" style={S.toggleRow}>
            {[["ruk", "England, Wales or NI"], ["scotland", "Scotland"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={region === id} onClick={() => setRegion(id)} style={{ ...S.toggle, ...(region === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <span style={S.label}>Student Loan</span>
          <div role="group" aria-label="Student Loan" style={S.toggleRow}>
            {[["none", "None"], ["plan1", "Plan 1"], ["plan2", "Plan 2"], ["plan4", "Plan 4"], ["plan5", "Plan 5"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={loanPlan === id} onClick={() => setLoanPlan(id)} style={{ ...S.toggle, ...(loanPlan === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <span style={S.label}>Master's or Doctoral Loan</span>
          <div role="group" aria-label="Master's or Doctoral Loan" style={S.toggleRow}>
            {[["no", "No"], ["yes", "Yes"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={postgraduateLoan === id} onClick={() => setPostgraduateLoan(id)} style={{ ...S.toggle, ...(postgraduateLoan === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <span style={S.label}>Show Results</span>
          <div role="group" aria-label="Show Results" style={S.toggleRow}>
            {[["monthly", "Monthly"], ["yearly", "Yearly"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={payView === id} onClick={() => setPayView(id)} style={{ ...S.toggle, ...(payView === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <div style={S.bigResult} aria-live="polite">
            <div style={S.bigRow}>
              <div>
                <div style={S.bigLabel}>{repaysLoan ? "Tax and Loan to Pay" : "Tax Owed on Side Income"}{isMonthly ? " a Month" : ""}</div>
                <div style={S.bigVal}>{show(r.totalToPay)}</div>
              </div>
              <div style={S.bigDivider} />
              <div>
                <div style={S.bigLabel}>You Keep{isMonthly ? " a Month" : ""}</div>
                <div style={{ ...S.bigVal, color: "#4ade80" }}>{show(r.takeHome)}</div>
              </div>
            </div>
          </div>

          {r.usesTradingAllowance && side > 0 && (
            <div data-save="note" style={S.tip}>
              Using the £1,000 trading allowance instead of expenses (better for you in this case).
            </div>
          )}

          {r.class4Saving >= 1 && (
            <div data-save="note" style={S.tip}>
              <strong>You may be able to pay {fmt(r.class4Saving)} less a year.</strong> There's a yearly limit on National Insurance when you have a job and work for yourself. We show the full amount, because HMRC may charge it first. Ask HMRC about the "annual maximum" for Class 4.
            </div>
          )}

          {r.needsTaxReturn && (
            <div data-save="note" style={S.warn}>
              You need to file a Self Assessment tax return. Side income exceeds the £1,000 trading allowance.
            </div>
          )}

          {!r.needsTaxReturn && side > 0 && (
            <div data-save="note" style={S.good}>
              Your side income is within the £1,000 trading allowance, so you usually don't need a tax return for it.
            </div>
          )}

          <div style={S.breakdown}>
            <div data-save="title" style={S.bTitle}>How It Breaks Down</div>
            <div style={S.bRow}><span>Side Hustle Gross Income</span><span style={{ fontWeight: 700 }}>{show(r.sideIncome)}</span></div>
            <div style={S.bRow}><span>{r.usesTradingAllowance ? "Trading Allowance" : "Expenses"}</span><span>-{show(r.deduction)}</span></div>
            <div style={S.bRow}><span>Taxable Profit</span><span style={{ fontWeight: 700 }}>{show(r.taxableProfit)}</span></div>
            <div style={S.bRow}><span>Your Tax Band (with employment)</span><span>{r.taxBand}</span></div>
            <div style={{ ...S.bRow, borderTop: "1px solid #ddd", paddingTop: 10, marginTop: 4 }} />
            <div style={S.bRow}><span>Income Tax</span><span style={{ color: "#dc2626" }}>-{show(r.incomeTax)}</span></div>
            <div style={S.bRow}><span>Class 4 NI</span><span style={{ color: "#dc2626" }}>-{show(r.class4NI)}</span></div>
            {r.studentLoan > 0 && <div style={S.bRow}><span>Extra Student Loan</span><span style={{ color: "#dc2626" }}>-{show(r.studentLoan)}</span></div>}
            {r.postgraduateLoan > 0 && <div style={S.bRow}><span>Extra Master's Loan</span><span style={{ color: "#dc2626" }}>-{show(r.postgraduateLoan)}</span></div>}
            <div style={{ ...S.bRow, borderTop: "2px solid #1a1a1a", fontWeight: 700, paddingTop: 10 }}>
              <span>{repaysLoan ? "Total to Pay" : "Total Tax"}</span><span style={{ color: "#dc2626" }}>{show(r.totalToPay)}</span>
            </div>
          </div>

          <div data-save="note" style={S.effRate}>
            Effective tax rate on side income: {r.effectiveRate.toFixed(1)}%
          </div>

          <SaveResults />
        </div>

        <div style={S.info}>
          <h2 style={S.infoTitle}>Side Hustle Tax Explained</h2>
          <p style={S.infoText}>If you earn over £1,000 from self-employment alongside a PAYE job, you need to register for Self Assessment and file a tax return. Your side income is taxed on top of your employment income, so it falls into whatever band your salary puts you in.</p>
          <p style={S.infoText}>You can either use the £1,000 trading allowance (no receipts needed) or deduct actual business expenses — whichever gives you a lower tax bill. You'll also pay Class 4 National Insurance on profits above £12,570. You no longer have to pay Class 2.</p>
          <p style={S.infoText}>If you have a student or master's loan, your side profit counts towards your repayments too. HMRC collects the extra through your tax return. There's no monthly bill for side income: the monthly view shows how much to put aside.</p>
          <p style={S.infoText}>From 6 April 2027 the trading allowance is due to rise from £1,000 to £3,000. It was announced in the October 2026 Budget, but Parliament still has to approve it. The income level where you have to send a tax return for self-employment is due to rise with it. This calculator uses today's £1,000. <Link to="/trading-allowance-2027">See what the £3,000 allowance would save you</Link>.</p>
          <h3 style={S.infoSub}>Common Allowable Expenses</h3>
          <p style={S.infoText}>Equipment and tools, software subscriptions, web hosting, marketing costs, phone and internet (business proportion), home office costs (a flat £10 to £26 a month if you work from home 25 hours or more a month), travel, professional development, and accountancy fees.</p>
        </div>

        <div style={S.footer}>For illustrative purposes only. Rates for the {TAX_YEAR} tax year. Consult a tax professional for personalised advice.</div>
        <PageLinks />
      </main>
    </div>
  );
}

const css = `
  body { background: #f5f0eb; }
`;

const S = {
  page: { fontFamily: "'Karla', sans-serif", background: "#f5f0eb", minHeight: "100vh", color: "#1a1a1a", padding: "24px 16px" },
  container: { maxWidth: 560, margin: "0 auto" },
  header: { textAlign: "center", marginBottom: 28 },
  badge: { display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "#7e22ce", background: "rgba(147,51,234,0.08)", padding: "4px 12px", borderRadius: 100, marginBottom: 14 },
  title: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(26px, 5vw, 36px)", fontWeight: 400, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontSize: 14, color: "#6b6b6b", lineHeight: 1.6, maxWidth: 480, margin: "0 auto" },
  card: { background: "#fff", borderRadius: 16, padding: "24px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)" },
  label: { display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "#6b6b6b", textTransform: "uppercase", marginBottom: 6, marginTop: 16 },
  inputWrap: { display: "flex", alignItems: "center", background: "#f9f7f4", borderRadius: 10, border: "2px solid #e8e4de" },
  pfx: { padding: "0 0 0 12px", fontSize: 18, fontWeight: 700, color: "#7e22ce" },
  input: { flex: 1, minWidth: 0, width: "100%", padding: "12px", fontSize: 18, fontWeight: 700, border: "none", background: "transparent", fontFamily: "'Karla', sans-serif" },
  toggleRow: { display: "flex", gap: 8 },
  toggle: { flex: 1, padding: "10px 6px", fontSize: 12, fontWeight: 600, border: "2px solid #e8e4de", borderRadius: 10, background: "#f9f7f4", color: "#6b6b6b", cursor: "pointer", fontFamily: "'Karla', sans-serif" },
  toggleActive: { background: "#0b3b2e", color: "#fff", border: "2px solid #0b3b2e" },
  bigResult: { marginTop: 24, padding: 20, background: "#0b3b2e", borderRadius: 14 },
  bigRow: { display: "flex", justifyContent: "center", alignItems: "center", gap: 24 },
  bigLabel: { fontSize: 11, color: "#cfe0d9", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4, textAlign: "center" },
  bigVal: { fontFamily: "'Instrument Serif', serif", fontSize: 30, color: "#fff", textAlign: "center" },
  bigDivider: { width: 1, height: 48, background: "#2f5c4e" },
  tip: { marginTop: 12, padding: "8px 12px", background: "#eff6ff", borderRadius: 8, fontSize: 12, color: "#1e40af" },
  warn: { marginTop: 12, padding: "8px 12px", background: "#fef3c7", borderRadius: 8, fontSize: 12, color: "#92400e" },
  good: { marginTop: 12, padding: "8px 12px", background: "#ecfdf5", borderRadius: 8, fontSize: 12, color: "#065f46" },
  breakdown: { marginTop: 20 },
  bTitle: { fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", color: "#6b6b6b", textTransform: "uppercase", marginBottom: 8 },
  bRow: { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0ede8", fontSize: 14, color: "#555" },
  effRate: { textAlign: "center", marginTop: 14, fontSize: 13, color: "#7e22ce", fontWeight: 600 },
  info: { marginTop: 28, padding: "20px 0" },
  infoTitle: { fontFamily: "'Instrument Serif', serif", fontSize: 22, marginBottom: 12 },
  infoSub: { fontSize: 15, fontWeight: 700, marginTop: 14, marginBottom: 6 },
  infoText: { fontSize: 14, color: "#555", lineHeight: 1.75, marginBottom: 10 },
  footer: { marginTop: 20, padding: "14px 0", borderTop: "1px solid #e0dbd4", fontSize: 12, color: "#6b6b6b", textAlign: "center", lineHeight: 1.6 },
};
