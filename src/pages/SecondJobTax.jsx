import { useState } from "react";
import {
  formatPounds, MoneyInput, PAY_VIEWS, readAmount, ResultRow, styles, ToggleGroup, YES_NO,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateSecondJob } from "../lib/taxCalculations";
import { TAX_YEAR } from "../lib/taxRates";

const ACCENT = "#a21caf";
const REGIONS = [
  { id: "ruk", label: "England, Wales or NI" },
  { id: "scotland", label: "Scotland" },
];
const LOAN_PLANS = [
  { id: "none", label: "None" },
  { id: "plan1", label: "Plan 1" },
  { id: "plan2", label: "Plan 2" },
  { id: "plan4", label: "Plan 4" },
  { id: "plan5", label: "Plan 5" },
];

export default function SecondJobTax() {
  const [firstSalary, setFirstSalary] = useState("30,000");
  const [secondSalary, setSecondSalary] = useState("8,000");
  const [region, setRegion] = useState("ruk");
  const [loanPlan, setLoanPlan] = useState("none");
  const [postgraduateLoan, setPostgraduateLoan] = useState("no");
  const [payView, setPayView] = useState("monthly");

  const result = calculateSecondJob({
    firstSalary: readAmount(firstSalary), secondSalary: readAmount(secondSalary),
    region, loanPlan, hasPostgraduateLoan: postgraduateLoan === "yes",
  });
  const isMonthly = payView === "monthly";
  const show = (yearlyAmount) => (isMonthly ? yearlyAmount / 12 : yearlyAmount);
  const period = isMonthly ? "a month" : "a year";
  const basicCode = region === "scotland" ? "SBR" : "BR";
  const difference = Math.round(result.basicCodeDifference);

  return (
    <div style={styles.page}>
      <PageMeta
        title="Second Job Tax Calculator 2026/27: What You'll Keep | UKTaxCalcs.co.uk"
        description="See how much you'll keep from a second job after tax, National Insurance and student loans, and whether tax code BR is taking too much or too little."
        path="/second-job-tax"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>{TAX_YEAR} TAX YEAR</div>
          <h1 style={styles.title}>Second Job Tax Calculator</h1>
          <p style={styles.subtitle}>See what you'll really keep from a second job, and check your tax code is right.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="Main job: yearly pay before tax" value={firstSalary} onChange={setFirstSalary} accentColor={ACCENT} />
          <MoneyInput label="Second job: yearly pay before tax" value={secondSalary} onChange={setSecondSalary} accentColor={ACCENT} />
          <ToggleGroup label="Where you live" options={REGIONS} selected={region} onSelect={setRegion} />
          <ToggleGroup label="Student loan" options={LOAN_PLANS} selected={loanPlan} onSelect={setLoanPlan} />
          <ToggleGroup label="Master's or doctoral loan" options={YES_NO} selected={postgraduateLoan} onSelect={setPostgraduateLoan} />
          <ToggleGroup label="Show my pay" options={PAY_VIEWS} selected={payView} onSelect={setPayView} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>You keep from your second job, {period}</div>
            <div style={styles.headlineValue}>{formatPounds(show(result.kept))}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>Both jobs together</div>
                <div style={styles.headlineSmall}>{formatPounds(show(result.totalTakeHome))}</div>
              </div>
            </div>
          </div>

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>Your second job, {period}</h2>
            <ResultRow label="Pay" amount={show(readAmount(secondSalary))} />
            <ResultRow label="Income tax" amount={show(result.incomeTax)} isDeduction />
            <ResultRow label="National Insurance" amount={show(result.employeeNI)} isDeduction />
            {result.studentLoan > 0 && <ResultRow label="Student and master's loans" amount={show(result.studentLoan)} isDeduction />}
            <ResultRow label="You keep" amount={show(result.kept)} isTotal />
          </div>

          {readAmount(secondSalary) > 0 && (
            <p data-save="note" style={styles.notice}>
              <strong>If your second job uses tax code {basicCode}:</strong>{" "}
              {difference === 0 && "it takes about the right amount of tax."}
              {difference > 0 && `it takes about ${formatPounds(difference)} too much tax a year. You can ask HMRC to split your tax-free allowance between your jobs, or claim it back.`}
              {difference < 0 && `it takes about ${formatPounds(-difference)} too little tax a year. HMRC will ask for the rest later, so put it aside or ask them to change your code.`}
            </p>
          )}

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>How a second job is taxed</h2>
          <h3 style={styles.infoHeading}>There's no extra tax for having two jobs</h3>
          <p style={styles.infoText}>
            Your income tax depends on what you earn in total. It can feel like more because your tax-free £12,570 is normally all used on your main job, so your second job is taxed from the first pound.
          </p>
          <h3 style={styles.infoHeading}>National Insurance is worked out separately</h3>
          <p style={styles.infoText}>
            Each job is looked at on its own. You pay nothing on a job that pays under £12,570 a year (£1,048 a month), even if your total is higher. This doesn't apply if both jobs are with the same employer or linked ones.
          </p>
          <h3 style={styles.infoHeading}>What tax code BR means</h3>
          <p style={styles.infoText}>
            BR takes 20% from everything you earn in that job, and SBR does the same in Scotland. It takes too much if your main job pays less than £12,570. In England, Wales and Northern Ireland, it takes too little if your total pay is over £50,270. In Scotland it's rarely exact, because there are more tax bands. You can check and change your codes in your <a href="https://www.gov.uk/check-income-tax-current-year">personal tax account on GOV.UK</a>.
          </p>
          <h3 style={styles.infoHeading}>Student loans</h3>
          <p style={styles.infoText}>
            Each employer also looks only at what they pay you. If each job is under your plan's limit, nothing comes out. If you send a tax return, HMRC works out repayments on everything you earn, so you may owe more.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            You're employed in both jobs, are paid about the same each month, have the standard tax-free allowance and don't pay into a pension. If you work for yourself on the side, use the <a href="/side-hustle-tax">side hustle calculator</a>.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates for the {TAX_YEAR} tax year.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
