import { useState } from "react";
import {
  calculatorCss, formatPounds, MoneyInput, PercentInput, readAmount, ResultRow, styles, ToggleGroup,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { calculateTakeHomePay } from "../lib/taxCalculations";
import { TAX_YEAR } from "../lib/taxRates";

const ACCENT = "#0f766e";

const REGIONS = [
  { id: "ruk", label: "England, Wales or NI" },
  { id: "scotland", label: "Scotland" },
];

const PENSION_TYPES = [
  { id: "sacrifice", label: "Salary sacrifice" },
  { id: "standard", label: "Other workplace pension" },
];

const LOAN_PLANS = [
  { id: "none", label: "None" },
  { id: "plan1", label: "Plan 1" },
  { id: "plan2", label: "Plan 2" },
  { id: "plan4", label: "Plan 4" },
  { id: "plan5", label: "Plan 5" },
];

export default function IncomeTax() {
  const [salary, setSalary] = useState("35,000");
  const [region, setRegion] = useState("ruk");
  const [pensionPercent, setPensionPercent] = useState("5");
  const [pensionType, setPensionType] = useState("sacrifice");
  const [loanPlan, setLoanPlan] = useState("none");

  const result = calculateTakeHomePay({
    salary: readAmount(salary),
    pensionPercent: readAmount(pensionPercent),
    pensionType,
    region,
    loanPlan,
  });

  return (
    <div style={styles.page}>
      <PageMeta
        title={`Income Tax Calculator ${TAX_YEAR}: Take-Home Pay | UKTaxCalcs.co.uk`}
        description="Work out your UK take-home pay after income tax, National Insurance, pension and student loan. Covers Scotland too."
        path="/income-tax"
      />
      <style>{calculatorCss}</style>
      <main style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>{TAX_YEAR} TAX YEAR</div>
          <h1 style={styles.title}>Income Tax Calculator</h1>
          <p style={styles.subtitle}>See what you take home after income tax, National Insurance, pension and student loan.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="Yearly salary before tax" value={salary} onChange={setSalary} accentColor={ACCENT} />
          <ToggleGroup label="Where you live" options={REGIONS} selected={region} onSelect={setRegion} />
          <PercentInput label="Your pension contribution" value={pensionPercent} onChange={setPensionPercent} accentColor={ACCENT} />
          <ToggleGroup label="Pension type" options={PENSION_TYPES} selected={pensionType} onSelect={setPensionType} />
          <ToggleGroup label="Student loan" options={LOAN_PLANS} selected={loanPlan} onSelect={setLoanPlan} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>You take home each month</div>
            <div style={styles.headlineValue}>{formatPounds(result.netAnnual / 12)}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>A year</div>
                <div style={styles.headlineSmall}>{formatPounds(result.netAnnual)}</div>
              </div>
              <div>
                <div style={styles.headlineLabel}>A week</div>
                <div style={styles.headlineSmall}>{formatPounds(result.netAnnual / 52)}</div>
              </div>
            </div>
          </div>

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>Your year in full</h2>
            <ResultRow label="Salary" amount={result.salary} />
            <ResultRow label="Pension" amount={result.pension} isDeduction />
            <ResultRow label="Income tax" amount={result.incomeTax} isDeduction />
            <ResultRow label="National Insurance" amount={result.employeeNI} isDeduction />
            {result.studentLoan > 0 && <ResultRow label="Student loan" amount={result.studentLoan} isDeduction />}
            <ResultRow label="Take-home pay" amount={result.netAnnual} isTotal />
          </div>

          {result.personalAllowance < 12570 && (
            <p style={styles.notice}>
              You earn over £100,000, so your tax-free allowance drops to {formatPounds(result.personalAllowance)}. Paying more into a pension can win some of it back.
            </p>
          )}
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>How income tax works in {TAX_YEAR}</h2>
          <p style={styles.infoText}>
            Most people pay no tax on the first £12,570 they earn. In England, Wales and Northern Ireland you then pay 20% up to £50,270, 40% up to £125,140, and 45% above that. You only pay each rate on the money inside that band.
          </p>
          <p style={styles.infoText}>
            Scotland has six bands, from 19% to 48%. National Insurance is the same everywhere: 8% on pay between £12,570 and £50,270, and 2% above that.
          </p>
          <h3 style={styles.infoHeading}>Which pension type to pick</h3>
          <p style={styles.infoText}>
            With salary sacrifice, your employer lowers your salary and pays the difference into your pension, so you save National Insurance as well as tax. Your payslip or HR team can tell you which one you have. For other pensions, we assume you get full tax relief. If your pension provider claims the relief for you and you pay 40% tax or more, you may need to claim the rest from HMRC.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            You have the standard 1257L tax code, are under State Pension age, and are paid evenly through the year. It does not include bonuses, company benefits or Marriage Allowance.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates for the {TAX_YEAR} tax year.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
