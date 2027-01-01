import { useEffect, useState } from "react";
import {
  formatPounds, MoneyInput, PercentInput, readAmount, ResultRow, SelectInput, styles, ToggleGroup,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateLoanPayoff } from "../lib/taxCalculations";
import { LOAN_TERMS, POSTGRADUATE_LOAN, STUDENT_LOANS, TAX_YEAR } from "../lib/taxRates";

const ACCENT = "#0369a1";
const LOAN_PLANS = [
  { id: "plan1", label: "Plan 1" },
  { id: "plan2", label: "Plan 2" },
  { id: "plan4", label: "Plan 4" },
  { id: "plan5", label: "Plan 5" },
  { id: "postgraduate", label: "Master's" },
];
// The first April anyone on each plan could be asked to repay. Older loans have different write-off rules.
const EARLIEST_REPAYMENT_YEAR = { plan1: 2007, plan2: 2013, plan4: 2008, plan5: 2026, postgraduate: 2019 };
// Limits already announced are used in the sums, whatever yearly rise someone types.
const LIMIT_NOTES = {
  plan2: "The Plan 2 limit is frozen at £29,385 until April 2030, so we only use your figure after that.",
  plan5: "The Plan 5 limit goes up to £26,025 in April 2027. We use your figure after that.",
  postgraduate: "This limit stays at £21,000 until at least April 2028. It has often stayed the same, so you may want to try 0%.",
};
const LATEST_REPAYMENT_YEAR = 2033;

const getThreshold = (loanPlan) =>
  loanPlan === "postgraduate" ? POSTGRADUATE_LOAN.threshold : STUDENT_LOANS.thresholds[loanPlan];

export default function StudentLoan() {
  const [loanPlan, setLoanPlan] = useState("plan2");
  const [balance, setBalance] = useState("45,000");
  const [salary, setSalary] = useState("35,000");
  const [firstRepaymentYear, setFirstRepaymentYear] = useState("2023");
  const [payRisePercent, setPayRisePercent] = useState("3");
  const [thresholdRisePercent, setThresholdRisePercent] = useState("2");
  // The page is built ahead of time, so today's date is only filled in once it opens in a browser.
  const [today, setToday] = useState({ year: 2027, month: 0 });
  useEffect(() => {
    const now = new Date();
    setToday({ year: now.getFullYear(), month: now.getMonth() });
  }, []);

  const changePlan = (newPlan) => {
    setLoanPlan(newPlan);
    if (Number(firstRepaymentYear) < EARLIEST_REPAYMENT_YEAR[newPlan]) {
      setFirstRepaymentYear(String(EARLIEST_REPAYMENT_YEAR[newPlan]));
    }
  };

  const yearOptions = [];
  for (let year = EARLIEST_REPAYMENT_YEAR[loanPlan]; year <= LATEST_REPAYMENT_YEAR; year += 1) {
    yearOptions.push({ id: String(year), label: `April ${year}` });
  }

  const threshold = getThreshold(loanPlan);
  const terms = LOAN_TERMS[loanPlan];
  const result = calculateLoanPayoff({
    loanPlan,
    balance: readAmount(balance),
    salary: readAmount(salary),
    payRisePercent: Math.min(readAmount(payRisePercent), 20),
    thresholdRisePercent: Math.min(readAmount(thresholdRisePercent), 20),
    firstRepaymentYear: Number(firstRepaymentYear),
    currentYear: today.year,
    currentMonth: today.month,
  });
  const hasBalance = readAmount(balance) > 0;
  const interestText = terms.lowestInterest === terms.highestInterest
    ? `${(terms.lowestInterest * 100).toFixed(1)}%`
    : `${(terms.lowestInterest * 100).toFixed(1)}% to ${(terms.highestInterest * 100).toFixed(1)}%, depending on your pay`;

  return (
    <div style={styles.page}>
      <PageMeta
        title="Student Loan Repayment Calculator 2026/27 | UKTaxCalcs.co.uk"
        description="See what you'll repay on a Plan 1, 2, 4, 5 or master's loan each month, and roughly when it will be paid off or written off."
        path="/student-loan"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>{TAX_YEAR} TAX YEAR</div>
          <h1 style={styles.title}>Student Loan Repayment Calculator</h1>
          <p style={styles.subtitle}>See what you'll repay each month, and whether you're likely to clear your loan before it's written off.</p>
        </header>

        <div style={styles.card}>
          <ToggleGroup label="Your loan" options={LOAN_PLANS} selected={loanPlan} onSelect={changePlan} />
          <MoneyInput label="How much you owe now" hint="Sign in to your student loan account on GOV.UK to check." value={balance} onChange={setBalance} accentColor={ACCENT} />
          <MoneyInput label="Your yearly salary before tax" value={salary} onChange={setSalary} accentColor={ACCENT} />
          <SelectInput label="The April you were first due to repay" options={yearOptions} value={firstRepaymentYear} onChange={setFirstRepaymentYear} />
          <p style={styles.hint}>This is usually the April after you finished or left your course. It decides when your loan is written off.</p>
          <PercentInput label="How much you expect your pay to rise each year" value={payRisePercent} onChange={setPayRisePercent} accentColor={ACCENT} />
          <PercentInput label="How much the repayment limit might rise each year" value={thresholdRisePercent} onChange={setThresholdRisePercent} accentColor={ACCENT} />
          {LIMIT_NOTES[loanPlan] && <p style={styles.hint}>{LIMIT_NOTES[loanPlan]}</p>}

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>{result.hasStartedRepaying ? "You repay each month" : `Each month from April ${firstRepaymentYear}, on this salary`}</div>
            <div style={styles.headlineValue}>{formatPounds(result.monthlyRepayment)}</div>
            {hasBalance && (
              <div style={styles.headlineSplit}>
                <div>
                  <div style={styles.headlineLabel}>{result.isPaidOff ? "Paid off around" : "Written off in April"}</div>
                  <div style={styles.headlineSmall}>{result.isPaidOff ? result.endYear : result.writeOffYear}</div>
                </div>
                <div>
                  <div style={styles.headlineLabel}>You'll repay about</div>
                  <div style={styles.headlineSmall}>{formatPounds(result.totalRepaid)}</div>
                </div>
              </div>
            )}
          </div>

          {hasBalance && !result.isPaidOff && (
            <p data-save="note" style={styles.notice}>
              <strong>On these figures, you won't clear the loan.</strong> About {formatPounds(result.amountWrittenOff)} would be written off in April {result.writeOffYear}, and you'd have nothing left to pay. Paying extra now may not save you money, so think carefully first. You can't get extra payments back.
            </p>
          )}

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>How we worked it out</h2>
            <ResultRow label="Your salary" amount={readAmount(salary)} />
            <ResultRow label="You repay on pay over" amount={threshold} />
            <ResultRow label={`Repaid a year, at ${loanPlan === "postgraduate" ? 6 : 9}%`} amount={result.monthlyRepayment * 12} isTotal />
          </div>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>How repayments work</h2>
          <h3 style={styles.infoHeading}>It depends on your pay, not what you owe</h3>
          <p style={styles.infoText}>
            You repay 9% of what you earn over your plan's limit, or 6% for a master's or doctoral loan. If your pay drops below the limit, repayments stop.
          </p>
          <h3 style={styles.infoHeading}>Limits and write-off times</h3>
          <ul style={styles.list}>
            {LOAN_PLANS.map((plan) => (
              <li key={plan.id}>{plan.label}: over {formatPounds(getThreshold(plan.id))} a year, written off after {LOAN_TERMS[plan.id].writeOffYears} years</li>
            ))}
          </ul>
          <p style={styles.infoText}>
            The years count from the April you were first due to repay. Older loans can be different: on Plan 1 if your first loan was paid before September 2006, and on Plan 4 if it was before August 2007. This calculator doesn't cover those. See <a href="https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled">the rules on GOV.UK</a>.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            Nobody knows what pay, interest or limits will be in 10 or 30 years, so treat the dates and totals as a rough guide. We keep interest at today's rate for your loan, which is {interestText}. We assume you work every month with no gaps, and make no extra payments.
          </p>
          <p style={styles.infoText}>
            The monthly figure is an average. Your payslip works it out each payday, so a bonus or overtime means a bigger repayment that month. If you have more than one loan, look at each separately here, or use the <a href="/income-tax">income tax calculator</a> to see your full take-home pay.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not financial advice. Limits and interest rates checked December 2026.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
