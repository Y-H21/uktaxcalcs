import { useState } from "react";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { handleAmountChange, keepNumber, readAmount } from "../lib/amounts";
import { calculateContractorPay } from "../lib/taxCalculations";
import { TAX_YEAR } from "../lib/taxRates";

const fmt = (amount) => "£" + Math.round(amount).toLocaleString("en-GB");

export default function ContractorCalc() {
  const [dayRate, setDayRate] = useState("500");
  const [daysPerWeek, setDaysPerWeek] = useState("5");
  const [weeksWorked, setWeeksWorked] = useState("46");
  const [ir35, setIr35] = useState("outside");
  const [studentLoan, setStudentLoan] = useState("none");
  const [postgraduateLoan, setPostgraduateLoan] = useState("no");
  const [payView, setPayView] = useState("yearly");
  const [payRoute, setPayRoute] = useState("umbrella");
  const [umbrellaFee, setUmbrellaFee] = useState("25");
  const [expenses, setExpenses] = useState("200");

  const dr = readAmount(dayRate);
  const dpw = Math.min(readAmount(daysPerWeek), 7);
  const ww = Math.min(readAmount(weeksWorked), 52);
  const exp = readAmount(expenses);

  const result = calculateContractorPay({
    dayRate: dr,
    daysPerWeek: dpw,
    weeksPerYear: ww,
    ir35Status: ir35,
    loanPlan: studentLoan,
    hasPostgraduateLoan: postgraduateLoan === "yes",
    monthlyExpenses: exp,
    isUmbrella: payRoute === "umbrella",
    weeklyUmbrellaFee: readAmount(umbrellaFee),
  });

  const isOutside = ir35 === "outside";
  const isUmbrella = !isOutside && payRoute === "umbrella";
  const isMonthly = payView === "monthly";
  const show = (yearlyAmount) => fmt(isMonthly ? yearlyAmount / 12 : yearlyAmount);

  return (
    <div style={S.page}>
      <PageMeta
        title="Contractor and Umbrella Pay Calculator 2026/27 | UKTaxCalcs.co.uk"
        description="Work out take-home pay from your day rate, inside or outside IR35. Includes umbrella company fees, employer NI, corporation tax and dividend tax."
        path="/contractor"
      />
      <style>{css}</style>
      <main id="main" style={S.container}>
        <div style={S.header}>
          <div style={S.badge}>{TAX_YEAR} TAX YEAR</div>
          <h1 style={S.title}>Contractor and Umbrella Pay Calculator</h1>
          <p style={S.sub}>See what you'll take home from your day rate through a limited company or an umbrella company.</p>
        </div>

        <div style={S.card}>
          <label htmlFor="contractor-1" style={S.label}>Day Rate</label>
          <div style={S.inputWrap}>
            <span style={S.pfx}>£</span>
            <input id="contractor-1" type="text" inputMode="decimal" value={dayRate} onChange={(e) => handleAmountChange(e, setDayRate)} style={S.input} placeholder="500" />
            <span style={S.sfx}>/day</span>
          </div>

          <div style={S.row}>
            <div style={S.field}>
              <label htmlFor="contractor-2" style={S.label}>Days/Week</label>
              <div style={S.inputWrap}>
                <input id="contractor-2" type="text" inputMode="decimal" value={daysPerWeek} onChange={(e) => setDaysPerWeek(keepNumber(e.target.value))} style={S.input} />
              </div>
            </div>
            <div style={S.field}>
              <label htmlFor="contractor-3" style={S.label}>Weeks/Year</label>
              <div style={S.inputWrap}>
                <input id="contractor-3" type="text" inputMode="decimal" value={weeksWorked} onChange={(e) => setWeeksWorked(keepNumber(e.target.value))} style={S.input} />
              </div>
            </div>
            {isOutside && <div style={S.field}>
              <label htmlFor="contractor-4" style={S.label}>Monthly Expenses</label>
              <div style={S.inputWrap}>
                <span style={S.pfx}>£</span>
                <input id="contractor-4" type="text" inputMode="decimal" value={expenses} onChange={(e) => handleAmountChange(e, setExpenses)} style={S.input} />
              </div>
            </div>}
          </div>

          <span style={S.label}>IR35 Status</span>
          <div role="group" aria-label="IR35 Status" style={S.toggleRow}>
            {[["outside", "Outside IR35 (Ltd)"], ["inside", "Inside IR35 (PAYE)"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={ir35 === id} onClick={() => setIr35(id)} style={{ ...S.toggle, ...(ir35 === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          {!isOutside && (
            <>
              <span style={S.label}>How You're Paid</span>
              <div role="group" aria-label="How You're Paid" style={S.toggleRow}>
                {[["umbrella", "Umbrella company"], ["payroll", "Client or agency payroll"]].map(([id, lbl]) => (
                  <button key={id} type="button" aria-pressed={payRoute === id} onClick={() => setPayRoute(id)} style={{ ...S.toggle, ...(payRoute === id ? S.toggleActive : {}) }}>{lbl}</button>
                ))}
              </div>
            </>
          )}
          {isUmbrella && (
            <>
              <label htmlFor="contractor-5" style={S.label}>Umbrella Company Fee (Weekly)</label>
              <div style={S.inputWrap}>
                <span style={S.pfx}>£</span>
                <input id="contractor-5" type="text" inputMode="decimal" value={umbrellaFee} onChange={(e) => handleAmountChange(e, setUmbrellaFee)} style={S.input} />
              </div>
            </>
          )}

          <span style={S.label}>Student Loan</span>
          <div role="group" aria-label="Student Loan" style={S.toggleRow}>
            {[["none", "None"], ["plan1", "Plan 1"], ["plan2", "Plan 2"], ["plan4", "Plan 4"], ["plan5", "Plan 5"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={studentLoan === id} onClick={() => setStudentLoan(id)} style={{ ...S.toggle, ...(studentLoan === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <span style={S.label}>Master's or Doctoral Loan</span>
          <div role="group" aria-label="Master's or Doctoral Loan" style={S.toggleRow}>
            {[["no", "No"], ["yes", "Yes"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={postgraduateLoan === id} onClick={() => setPostgraduateLoan(id)} style={{ ...S.toggle, ...(postgraduateLoan === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <div style={S.bigResult} aria-live="polite">
            <div data-save="skip" style={S.bigLabel}>Your Take-Home Pay</div>
            <div style={S.bigRow}>
              <div>
                <div data-save-label="Take-home pay per month" style={S.bigVal}>{fmt(result.netMonthly)}</div>
                <div data-save="skip" style={S.bigSub}>per month</div>
              </div>
              <div style={S.bigDivider} />
              <div>
                <div data-save-label="Take-home pay per year" style={S.bigVal}>{fmt(result.netAnnual)}</div>
                <div data-save="skip" style={S.bigSub}>per year</div>
              </div>
            </div>
          </div>

          <span style={S.label}>Show Breakdown</span>
          <div role="group" aria-label="Show Breakdown" style={S.toggleRow}>
            {[["monthly", "Monthly"], ["yearly", "Yearly"]].map(([id, lbl]) => (
              <button key={id} type="button" aria-pressed={payView === id} onClick={() => setPayView(id)} style={{ ...S.toggle, ...(payView === id ? S.toggleActive : {}) }}>{lbl}</button>
            ))}
          </div>

          <div style={S.breakdown}>
            <div style={S.bRow}><span>{isUmbrella ? "Assignment Income" : "Gross Income"}{isMonthly ? " (monthly average)" : ""}</span><span style={{ fontWeight: 700 }}>{show(result.grossAnnual)}</span></div>
            {ir35 === "outside" && <div style={S.bRow}><span>Director's Salary</span><span>{show(result.salary || 0)}</span></div>}
            {ir35 === "outside" && <div style={S.bRow}><span>Business Expenses</span><span>-{show(result.expenses || 0)}</span></div>}
            {isUmbrella && <>
              <div style={S.bRow}><span>Umbrella Fee</span><span style={{ color: "#dc2626" }}>-{show(result.umbrellaFee)}</span></div>
              <div style={S.bRow}><span>Employer NI</span><span style={{ color: "#dc2626" }}>-{show(result.employerNI)}</span></div>
              <div style={S.bRow}><span>Apprenticeship Levy</span><span style={{ color: "#dc2626" }}>-{show(result.apprenticeshipLevy)}</span></div>
              <div style={S.bRow}><span>Your Gross Pay</span><span style={{ fontWeight: 700 }}>{show(result.grossPay)}</span></div>
            </>}
            <div style={S.bRow}><span>Income Tax</span><span style={{ color: "#dc2626" }}>-{show(result.incomeTax)}</span></div>
            <div style={S.bRow}><span>{ir35 === "outside" ? "Employee NI" : "National Insurance"}</span><span style={{ color: "#dc2626" }}>-{show(result.employeeNI)}</span></div>
            {isOutside && result.employerNI > 0 && <div style={S.bRow}><span>Employer NI (paid by your company)</span><span style={{ color: "#dc2626" }}>-{show(result.employerNI)}</span></div>}
            {result.corporationTax > 0 && <div style={S.bRow}><span>Corporation Tax</span><span style={{ color: "#dc2626" }}>-{show(result.corporationTax)}</span></div>}
            {result.dividendTax > 0 && <div style={S.bRow}><span>Dividend Tax</span><span style={{ color: "#dc2626" }}>-{show(result.dividendTax)}</span></div>}
            {result.studentLoan > 0 && <div style={S.bRow}><span>Student Loan</span><span style={{ color: "#dc2626" }}>-{show(result.studentLoan)}</span></div>}
            {result.postgraduateLoan > 0 && <div style={S.bRow}><span>Master's Loan</span><span style={{ color: "#dc2626" }}>-{show(result.postgraduateLoan)}</span></div>}
            <div style={{ ...S.bRow, borderTop: "2px solid #1a1a1a", fontWeight: 700, paddingTop: 10 }}>
              <span>Net Take-Home</span><span style={{ color: "#15803d" }}>{show(result.netAnnual)}</span>
            </div>
          </div>

          <div data-save="note" style={S.effRate}>
            Tax and NI as a share of income: {result.grossAnnual > 0 ? (((result.totalDeductions - result.umbrellaFee - result.studentLoan - result.postgraduateLoan) / result.grossAnnual) * 100).toFixed(1) : "0"}%
          </div>

          <SaveResults />
        </div>

        <div style={S.info}>
          <h2 style={S.infoTitle}>Understanding IR35 and Contractor Tax</h2>
          <p style={S.infoText}>IR35 is tax legislation that determines whether a contractor is genuinely self-employed or should be taxed as an employee. If your contract is "inside IR35," you pay tax and NI as if you were employed. "Outside IR35" means you can operate through a limited company, paying yourself a small salary and taking the rest as dividends, which usually leaves you with more.</p>
          <p style={S.infoText}>For outside IR35, this calculator assumes one director who takes a £12,570 salary and all remaining profit as dividends. The company pays 15% employer NI on salary above £5,000. </p>
          <h3 style={{ fontSize: 16, margin: "16px 0 6px" }}>Umbrella companies</h3>
          <p style={S.infoText}>The day rate you agree is usually the assignment rate, not your pay. The umbrella company takes its fee, 15% employer NI and the 0.5% apprenticeship levy out of it first. What's left is your gross pay, and your own tax and NI then come out of that. Pick "Client or agency payroll" if you've been quoted a PAYE rate, where the employer pays those costs on top.</p>
          <p style={S.infoText}>Your gross pay here includes holiday pay. We don't include pension payments, which would lower your take-home pay. GOV.UK explains <a href="https://www.gov.uk/guidance/working-through-an-umbrella-company">how umbrella companies work out your pay</a>.</p>
        </div>

        <div style={S.footer}>For illustrative purposes only. Consult an accountant for personalised tax advice. Rates for the {TAX_YEAR} tax year in England, Wales and Northern Ireland. Scottish income tax is different.</div>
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
  container: { maxWidth: 600, margin: "0 auto" },
  header: { textAlign: "center", marginBottom: 28 },
  badge: { display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "#1e40af", background: "rgba(30,64,175,0.08)", padding: "4px 12px", borderRadius: 100, marginBottom: 14 },
  title: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(26px, 5vw, 36px)", fontWeight: 400, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontSize: 14, color: "#6b6b6b", lineHeight: 1.6, maxWidth: 500, margin: "0 auto" },
  card: { background: "#fff", borderRadius: 16, padding: "24px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)" },
  label: { display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "#6b6b6b", textTransform: "uppercase", marginBottom: 6, marginTop: 16 },
  inputWrap: { display: "flex", alignItems: "center", background: "#f9f7f4", borderRadius: 10, border: "2px solid #e8e4de" },
  pfx: { padding: "0 0 0 12px", fontSize: 18, fontWeight: 700, color: "#1e40af" },
  sfx: { padding: "0 12px 0 0", fontSize: 14, fontWeight: 600, color: "#6b6b6b" },
  input: { flex: 1, minWidth: 0, width: "100%", padding: "12px", fontSize: 18, fontWeight: 700, border: "none", background: "transparent", fontFamily: "'Karla', sans-serif" },
  row: { display: "flex", alignItems: "flex-end", gap: 10 },
  field: { flex: 1, minWidth: 0 },
  toggleRow: { display: "flex", gap: 8 },
  toggle: { flex: 1, padding: "10px 6px", fontSize: 12, fontWeight: 600, border: "2px solid #e8e4de", borderRadius: 10, background: "#f9f7f4", color: "#6b6b6b", cursor: "pointer", fontFamily: "'Karla', sans-serif" },
  toggleActive: { background: "#0b3b2e", color: "#fff", border: "2px solid #0b3b2e" },
  bigResult: { marginTop: 24, padding: 20, background: "#0b3b2e", borderRadius: 14, textAlign: "center" },
  bigLabel: { fontSize: 12, color: "#cfe0d9", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 },
  bigRow: { display: "flex", justifyContent: "center", alignItems: "center", gap: 24 },
  bigVal: { fontFamily: "'Instrument Serif', serif", fontSize: 32, color: "#fff" },
  bigSub: { fontSize: 12, color: "#cfe0d9", marginTop: 2 },
  bigDivider: { width: 1, height: 40, background: "#2f5c4e" },
  breakdown: { marginTop: 18 },
  bRow: { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0ede8", fontSize: 14, color: "#555" },
  effRate: { textAlign: "center", marginTop: 14, fontSize: 13, color: "#1e40af", fontWeight: 600 },
  info: { marginTop: 28, padding: "20px 0" },
  infoTitle: { fontFamily: "'Instrument Serif', serif", fontSize: 22, marginBottom: 12 },
  infoText: { fontSize: 14, color: "#555", lineHeight: 1.75, marginBottom: 10 },
  footer: { marginTop: 20, padding: "14px 0", borderTop: "1px solid #e0dbd4", fontSize: 12, color: "#6b6b6b", textAlign: "center", lineHeight: 1.6 },
};
