import { useState } from "react";
import {
  calculatorCss, formatPounds, MoneyInput, PAY_VIEWS, PercentInput, readAmount, ResultRow, styles, ToggleGroup, YES_NO,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateTakeHomePay } from "../lib/taxCalculations";
import { TAX_YEAR } from "../lib/taxRates";

const ACCENT = "#115e59";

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

function PayBreakdown({ title, payLabel, amounts }) {
  return (
    <div style={styles.breakdown}>
      <h2 style={styles.breakdownTitle}>{title}</h2>
      <ResultRow label={payLabel} amount={amounts.pay} />
      {amounts.bonus > 0 && <ResultRow label="Bonus" amount={amounts.bonus} />}
      <ResultRow label="Pension" amount={amounts.pension} isDeduction />
      <ResultRow label="Income tax" amount={amounts.incomeTax} isDeduction />
      <ResultRow label="National Insurance" amount={amounts.employeeNI} isDeduction />
      {amounts.studentLoan > 0 && <ResultRow label="Student loan" amount={amounts.studentLoan} isDeduction />}
      {amounts.postgraduateLoan > 0 && <ResultRow label="Master's loan" amount={amounts.postgraduateLoan} isDeduction />}
      <ResultRow label="Take-home pay" amount={amounts.net} isTotal />
    </div>
  );
}

function SmallResult({ label, amount }) {
  return (
    <div>
      <div style={styles.headlineLabel}>{label}</div>
      <div style={styles.headlineSmall}>{formatPounds(amount)}</div>
    </div>
  );
}

export default function IncomeTax() {
  const [salary, setSalary] = useState("35,000");
  const [bonus, setBonus] = useState("");
  const [bonusPension, setBonusPension] = useState("no");
  const [region, setRegion] = useState("ruk");
  const [pensionPercent, setPensionPercent] = useState("5");
  const [pensionType, setPensionType] = useState("sacrifice");
  const [loanPlan, setLoanPlan] = useState("none");
  const [postgraduateLoan, setPostgraduateLoan] = useState("no");
  const [payView, setPayView] = useState("monthly");

  const result = calculateTakeHomePay({
    salary: readAmount(salary),
    bonus: readAmount(bonus),
    isBonusPensionable: bonusPension === "yes",
    pensionPercent: readAmount(pensionPercent),
    pensionType,
    region,
    loanPlan,
    hasPostgraduateLoan: postgraduateLoan === "yes",
  });

  const hasBonus = result.bonus > 0;
  const isMonthly = payView === "monthly";
  const yearlyAmounts = { ...result, pay: result.salary, net: result.netAnnual };
  const bonusMonthAmounts = { ...result.bonusMonth, pay: result.normalMonth.pay, bonus: result.bonus };

  return (
    <div style={styles.page}>
      <PageMeta
        title={`Income Tax Calculator ${TAX_YEAR}: Take-Home Pay | UKTaxCalcs.co.uk`}
        description="Work out your UK take-home pay a month and a year, after income tax, National Insurance, pension, student and master's loans. Includes bonuses and Scotland."
        path="/income-tax"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>{TAX_YEAR} TAX YEAR</div>
          <h1 style={styles.title}>Income Tax Calculator</h1>
          <p style={styles.subtitle}>See what you take home after income tax, National Insurance, pension and student loans, with or without a bonus.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="Yearly salary before tax" value={salary} onChange={setSalary} accentColor={ACCENT} />
          <MoneyInput label="Bonus this year (optional)" hint="Before tax. We assume it's paid in one go." value={bonus} onChange={setBonus} accentColor={ACCENT} />
          <ToggleGroup label="Where you live" options={REGIONS} selected={region} onSelect={setRegion} />
          <PercentInput label="Your pension contribution" value={pensionPercent} onChange={setPensionPercent} accentColor={ACCENT} />
          <ToggleGroup label="Pension type" options={PENSION_TYPES} selected={pensionType} onSelect={setPensionType} />
          {hasBonus && (
            <ToggleGroup label="Does your pension come out of your bonus too?" options={YES_NO} selected={bonusPension} onSelect={setBonusPension} />
          )}
          <ToggleGroup label="Student loan" options={LOAN_PLANS} selected={loanPlan} onSelect={setLoanPlan} />
          <ToggleGroup label="Master's or doctoral loan" options={YES_NO} selected={postgraduateLoan} onSelect={setPostgraduateLoan} />
          <ToggleGroup label="Show my pay" options={PAY_VIEWS} selected={payView} onSelect={setPayView} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>
              {isMonthly ? (hasBonus ? "You take home in a normal month" : "You take home each month") : "You take home this year"}
            </div>
            <div style={styles.headlineValue}>{formatPounds(isMonthly ? result.normalMonth.net : result.netAnnual)}</div>
            <div style={styles.headlineSplit}>
              {hasBonus && <SmallResult label="Bonus month" amount={result.bonusMonth.net} />}
              {isMonthly
                ? <SmallResult label="A year" amount={result.netAnnual} />
                : <SmallResult label={hasBonus ? "Normal month" : "A month"} amount={result.normalMonth.net} />}
              {!hasBonus && <SmallResult label="A week" amount={result.netAnnual / 52} />}
            </div>
          </div>

          {hasBonus && (
            <p data-save="note" style={styles.notice}>
              <strong>You keep about {formatPounds(result.bonusKept)} of your {formatPounds(result.bonus)} bonus.</strong> The rest goes on tax, National Insurance{bonusPension === "yes" ? ", pension" : ""} and any loans.
            </p>
          )}

          {!isMonthly && <PayBreakdown title="Your year in full" payLabel="Salary" amounts={yearlyAmounts} />}
          {isMonthly && (
            <PayBreakdown title={hasBonus ? "A normal month" : "Your month in full"} payLabel="Monthly salary" amounts={result.normalMonth} />
          )}
          {isMonthly && hasBonus && (
            <PayBreakdown title="The month your bonus is paid" payLabel="Monthly salary" amounts={bonusMonthAmounts} />
          )}

          {result.personalAllowance < 12570 && (
            <p data-save="note" style={styles.notice}>
              You earn over £100,000, so your tax-free allowance drops to {formatPounds(result.personalAllowance)}. Paying more into a pension can win some of it back.
            </p>
          )}

          <SaveResults />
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
          <h3 style={styles.infoHeading}>How your bonus is taxed</h3>
          <p style={styles.infoText}>
            A bonus is taxed like the rest of your pay. There's no special bonus rate, but it can push part of your income into a higher band. National Insurance and loan repayments are worked out on each month's pay, so they jump in the month you're paid it. Your payslip may show a bit more or less tax that month, depending on when in the year it lands, but it evens out by April.
          </p>
          <h3 style={styles.infoHeading}>Master's and doctoral loans</h3>
          <p style={styles.infoText}>
            You repay 6% of what you earn over £21,000 a year. This is on top of any other student loan, so with both you could repay 15% on part of your pay. Scottish postgraduate loans are usually repaid through Plan 4 instead.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            You have the standard 1257L tax code, are under State Pension age, and get the same salary every month. It does not include company benefits or Marriage Allowance.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates for the {TAX_YEAR} tax year.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
