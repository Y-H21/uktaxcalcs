import { useState } from "react";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { handleAmountChange, readAmount } from "../lib/amounts";
import { calculateMortgage } from "../lib/taxCalculations";

export default function MortgageCalc() {
  const [salary, setSalary] = useState("55,000");
  const [salary2, setSalary2] = useState("");
  const [bonus, setBonus] = useState("");
  const [bonusShare, setBonusShare] = useState("0.5");
  const [deposit, setDeposit] = useState("40,000");
  const [rate, setRate] = useState("4.5");
  const [term, setTerm] = useState("25");

  const s1 = readAmount(salary);
  const s2 = readAmount(salary2);
  const dep = readAmount(deposit);
  const r = readAmount(rate);
  const t = parseInt(term) || 25;

  const yearlyBonus = readAmount(bonus);
  const totalIncome = s1 + s2 + yearlyBonus * Number(bonusShare);
  const maxBorrow = totalIncome * 4.5;
  const maxProperty = maxBorrow + dep;
  const ltv = maxProperty > 0 ? ((maxBorrow / maxProperty) * 100).toFixed(0) : 0;

  const { monthly, total, interest } = calculateMortgage(maxBorrow, r, t);

  const affordCheck = monthly > 0 ? ((monthly / (totalIncome / 12)) * 100).toFixed(0) : 0;

  const fmt = (n) => n.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  return (
    <div style={S.page}>
      <PageMeta
        title="Mortgage Affordability Calculator | UKTaxCalcs.co.uk"
        description="Estimate how much you could borrow at 4.5 times your income, with monthly payments and total interest."
        path="/mortgage"
      />
      <style>{css}</style>
      <main id="main" style={S.container}>
        <div style={S.header}>
          <div style={S.badge}>4.5X INCOME</div>
          <h1 style={S.title}>Mortgage Affordability Calculator</h1>
          <p style={S.sub}>Find out how much you could borrow based on your income, using the standard 4.5x salary multiplier used by most UK lenders.</p>
        </div>

        <div style={S.card}>
          <div style={S.row}>
            <div style={S.field}>
              <label htmlFor="mortgage-1" style={S.label}>Your Annual Salary</label>
              <div style={S.inputWrap}>
                <span style={S.prefix}>£</span>
                <input id="mortgage-1"
                  type="text" inputMode="decimal"
                  value={salary}
                  onChange={(e) => handleAmountChange(e, setSalary)}
                  style={S.input} placeholder="55,000"
                />
              </div>
            </div>
            <div style={S.field}>
              <label htmlFor="mortgage-2" style={S.label}>Partner's Salary (optional)</label>
              <div style={S.inputWrap}>
                <span style={S.prefix}>£</span>
                <input id="mortgage-2"
                  type="text" inputMode="decimal"
                  value={salary2}
                  onChange={(e) => handleAmountChange(e, setSalary2)}
                  style={S.input} placeholder="0"
                />
              </div>
            </div>
          </div>

          <label htmlFor="mortgage-3" style={{ ...S.label, marginTop: 16 }}>Yearly Bonuses (optional)</label>
          <div style={S.inputWrap}>
            <span style={S.prefix}>£</span>
            <input id="mortgage-3"
              type="text" inputMode="decimal"
              value={bonus}
              onChange={(e) => handleAmountChange(e, setBonus)}
              style={S.input} placeholder="0"
            />
          </div>
          {yearlyBonus > 0 && (
            <>
              <span style={{ ...S.label, marginTop: 16 }}>How Much of It the Lender Counts</span>
              <div role="group" aria-label="How Much of It the Lender Counts" style={S.toggleRow}>
                {[["0", "None"], ["0.5", "Half"], ["1", "All"]].map(([id, lbl]) => (
                  <button key={id} type="button" aria-pressed={bonusShare === id} onClick={() => setBonusShare(id)} style={{ ...S.toggle, ...(bonusShare === id ? S.toggleActive : {}) }}>{lbl}</button>
                ))}
              </div>
            </>
          )}

          <div style={{ ...S.row, marginTop: 16 }}>
            <div style={S.field}>
              <label htmlFor="mortgage-4" style={S.label}>Deposit</label>
              <div style={S.inputWrap}>
                <span style={S.prefix}>£</span>
                <input id="mortgage-4"
                  type="text" inputMode="decimal"
                  value={deposit}
                  onChange={(e) => handleAmountChange(e, setDeposit)}
                  style={S.input} placeholder="40,000"
                />
              </div>
            </div>
            <div style={S.field}>
              <label htmlFor="mortgage-5" style={S.label}>Interest Rate (%)</label>
              <div style={S.inputWrap}>
                <input id="mortgage-5"
                  type="text" inputMode="decimal"
                  value={rate}
                  onChange={(e) => setRate(e.target.value.replace(/[^0-9.]/g, ""))}
                  style={S.input} placeholder="4.5"
                />
                <span style={S.suffix}>%</span>
              </div>
            </div>
          </div>

          <div style={S.field}>
            <label htmlFor="mortgage-6" style={S.label}>Mortgage Term</label>
            <div style={S.sliderRow}>
              <input id="mortgage-6"
                type="range" min="5" max="40" value={term}
                onChange={(e) => setTerm(e.target.value)}
                style={S.slider}
              />
              <span style={S.sliderVal}>{term} years</span>
            </div>
          </div>

          <div style={S.results} aria-live="polite">
            <div style={S.resultCard}>
              <div style={S.rcLabel}>Max Property Price</div>
              <div style={S.rcValue}>£{fmt(maxProperty)}</div>
            </div>
            <div style={S.resultCard}>
              <div style={S.rcLabel}>Max You Can Borrow</div>
              <div style={S.rcValue}>£{fmt(maxBorrow)}</div>
            </div>
            <div style={S.resultCard}>
              <div style={S.rcLabel}>Monthly Payment</div>
              <div style={S.rcValue}>£{fmt(monthly)}</div>
            </div>
            <div style={S.resultCard}>
              <div style={S.rcLabel}>Total Interest Paid</div>
              <div style={S.rcValue}>£{fmt(interest)}</div>
            </div>
          </div>

          <div style={S.metricRow}>
            <div style={S.metric}>
              <span style={S.metricLabel}>LTV Ratio</span>
              <span style={S.metricVal}>{ltv}%</span>
            </div>
            <div style={S.metric}>
              <span style={S.metricLabel}>Income to Payment</span>
              <span style={{
                ...S.metricVal,
                color: affordCheck > 35 ? "#dc2626" : affordCheck > 28 ? "#b45309" : "#15803d"
              }}>{affordCheck}%</span>
            </div>
            <div style={S.metric}>
              <span style={S.metricLabel}>Total Repaid</span>
              <span style={S.metricVal}>£{fmt(total)}</span>
            </div>
          </div>

          {affordCheck > 35 && (
            <div data-save="note" style={S.warning}>
              Your monthly payments would exceed 35% of gross income. Most lenders prefer this to be below 28-35%. Consider a longer term or larger deposit.
            </div>
          )}

          <SaveResults />
        </div>

        <div style={S.info}>
          <h2 style={S.infoTitle}>How Mortgage Affordability Works</h2>
          <p style={S.infoText}>
            Most UK lenders use an income multiplier of 4 to 4.5 times your gross annual salary to determine the maximum amount they'll lend. Some specialist lenders offer up to 5.5x for high earners. This calculator uses the standard 4.5x multiplier.
          </p>
          <p style={S.infoText}>
            Beyond the multiplier, lenders also assess your monthly outgoings, credit score, deposit size, and the property value. They'll also check whether you could still pay if interest rates went up.
          </p>
          <p style={S.infoText}>
            Lenders treat bonuses differently. Some count all of a regular bonus, some count part of it, and some ignore it. Try each option, then check with your lender.
          </p>
          <h3 style={S.infoSub}>Tips to Increase Your Borrowing Power</h3>
          <p style={S.infoText}>
            Reduce existing debts and credit card balances before applying. A larger deposit improves your LTV ratio and unlocks better rates. Joint applications combine both salaries. Some professions (doctors, solicitors, accountants) qualify for enhanced multipliers with certain lenders.
          </p>
        </div>

        <div style={S.footer}>
          <p>For illustrative purposes only. Actual borrowing depends on individual lender criteria, credit score, and affordability assessment.</p>
        </div>
        <PageLinks />
      </main>
    </div>
  );
}

const css = `
  body { background: #f5f0eb; }
  input[type=range] { -webkit-appearance: none; width: 100%; height: 6px; border-radius: 3px; background: #e0dbd4; outline: none; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #1a1a1a; cursor: pointer; border: 3px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.2); }
`;

const S = {
  page: { fontFamily: "'Karla', sans-serif", background: "#f5f0eb", minHeight: "100vh", color: "#1a1a1a", padding: "24px 16px" },
  container: { maxWidth: 600, margin: "0 auto" },
  header: { textAlign: "center", marginBottom: 28 },
  badge: { display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "#2d6a4f", background: "rgba(45,106,79,0.1)", padding: "4px 12px", borderRadius: 100, marginBottom: 14 },
  title: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(26px, 5vw, 38px)", fontWeight: 400, lineHeight: 1.15, marginBottom: 10 },
  sub: { fontSize: 14, color: "#6b6b6b", lineHeight: 1.6, maxWidth: 480, margin: "0 auto" },
  card: { background: "#fff", borderRadius: 16, padding: "24px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)" },
  row: { display: "flex", gap: 12 },
  field: { flex: 1, minWidth: 0, marginBottom: 16 },
  label: { display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "#6b6b6b", textTransform: "uppercase", marginBottom: 6 },
  inputWrap: { display: "flex", alignItems: "center", background: "#f9f7f4", borderRadius: 10, border: "2px solid #e8e4de", overflow: "hidden" },
  prefix: { padding: "0 0 0 12px", fontSize: 18, fontWeight: 700, color: "#2d6a4f" },
  suffix: { padding: "0 12px 0 0", fontSize: 16, fontWeight: 700, color: "#2d6a4f" },
  input: { flex: 1, minWidth: 0, width: "100%", padding: "12px", fontSize: 18, fontWeight: 700, border: "none", background: "transparent", fontFamily: "'Karla', sans-serif", color: "#1a1a1a" },
  sliderRow: { display: "flex", alignItems: "center", gap: 16 },
  slider: { flex: 1 },
  sliderVal: { fontSize: 16, fontWeight: 700, color: "#1a1a1a", minWidth: 70, textAlign: "right" },
  results: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 24 },
  resultCard: { background: "#0b3b2e", borderRadius: 12, padding: "16px 14px", textAlign: "center" },
  rcLabel: { fontSize: 11, color: "#cfe0d9", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 },
  rcValue: { fontFamily: "'Instrument Serif', serif", fontSize: 24, color: "#fff" },
  metricRow: { display: "flex", gap: 10, marginTop: 14 },
  metric: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 8px", background: "#f9f7f4", borderRadius: 10 },
  metricLabel: { fontSize: 10, fontWeight: 700, color: "#6b6b6b", textTransform: "uppercase", letterSpacing: "0.06em" },
  metricVal: { fontSize: 20, fontWeight: 700, color: "#1a1a1a", marginTop: 2 },
  warning: { marginTop: 14, padding: "10px 14px", background: "#fef2f2", borderRadius: 8, fontSize: 13, color: "#dc2626", lineHeight: 1.5 },
  toggleRow: { display: "flex", gap: 8 },
  toggle: { flex: 1, padding: "10px 6px", fontSize: 12, fontWeight: 600, border: "2px solid #e8e4de", borderRadius: 10, background: "#f9f7f4", color: "#6b6b6b", cursor: "pointer", fontFamily: "'Karla', sans-serif" },
  toggleActive: { background: "#0b3b2e", color: "#fff", border: "2px solid #0b3b2e" },
  info: { marginTop: 28, padding: "20px 0" },
  infoTitle: { fontFamily: "'Instrument Serif', serif", fontSize: 22, marginBottom: 12 },
  infoSub: { fontSize: 15, fontWeight: 700, marginTop: 14, marginBottom: 6 },
  infoText: { fontSize: 14, color: "#555", lineHeight: 1.75, marginBottom: 10 },
  footer: { marginTop: 20, padding: "14px 0", borderTop: "1px solid #e0dbd4", fontSize: 12, color: "#6b6b6b", textAlign: "center", lineHeight: 1.6 },
};
