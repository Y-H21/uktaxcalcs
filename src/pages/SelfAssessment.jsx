import { useState } from "react";
import { Link } from "react-router-dom";
import {
  calculatorCss, formatPounds, MoneyInput, readAmount, ResultRow, styles, ToggleGroup, YES_NO,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateSelfAssessment } from "../lib/taxCalculations";
import { SELF_ASSESSMENT_YEARS } from "../lib/taxRates";

const ACCENT = "#92400e";

const TAX_YEARS = [
  { id: "2025/26", label: "2025/26 (due Jan 2027)" },
  { id: "2026/27", label: "2026/27 (plan ahead)" },
];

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

export default function SelfAssessment() {
  const [taxYear, setTaxYear] = useState("2025/26");
  const [region, setRegion] = useState("ruk");
  const [tradingIncome, setTradingIncome] = useState("30,000");
  const [tradingExpenses, setTradingExpenses] = useState("4,000");
  const [employmentSalary, setEmploymentSalary] = useState("");
  const [payeTax, setPayeTax] = useState("");
  const [rentalProfit, setRentalProfit] = useState("");
  const [dividends, setDividends] = useState("");
  const [loanPlan, setLoanPlan] = useState("none");
  const [postgraduateLoan, setPostgraduateLoan] = useState("no");
  const [paymentsAlreadyMade, setPaymentsAlreadyMade] = useState("");

  const yearDetails = SELF_ASSESSMENT_YEARS[taxYear];
  const availableLoanPlans = LOAN_PLANS.filter(
    (plan) => plan.id === "none" || yearDetails.studentLoanThresholds[plan.id] !== undefined
  );

  const changeTaxYear = (newTaxYear) => {
    setTaxYear(newTaxYear);
    if (loanPlan !== "none" && SELF_ASSESSMENT_YEARS[newTaxYear].studentLoanThresholds[loanPlan] === undefined) {
      setLoanPlan("none");
    }
  };

  const result = calculateSelfAssessment({
    taxYear,
    region,
    tradingIncome: readAmount(tradingIncome),
    tradingExpenses: readAmount(tradingExpenses),
    rentalProfit: readAmount(rentalProfit),
    employmentSalary: readAmount(employmentSalary),
    taxPaidThroughPaye: payeTax === "" ? null : readAmount(payeTax),
    dividends: readAmount(dividends),
    loanPlan,
    hasPostgraduateLoan: postgraduateLoan === "yes",
    paymentsAlreadyMade: readAmount(paymentsAlreadyMade),
  });

  const isRefund = Math.round(result.dueInJanuary) < 0;

  return (
    <div style={styles.page}>
      <PageMeta
        title="Self Assessment Tax Calculator 2025/26 | UKTaxCalcs.co.uk"
        description="Work out your Self Assessment bill for 31 January 2027, including payments on account, Class 4 National Insurance, dividends, student loans and Scottish rates."
        path="/self-assessment"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>DUE {yearDetails.january.toUpperCase()}</div>
          <h1 style={styles.title}>Self Assessment Calculator</h1>
          <p style={styles.subtitle}>Find out what you need to pay HMRC, and when, including payments on account.</p>
        </header>

        <div style={styles.card}>
          <ToggleGroup label="Tax year" options={TAX_YEARS} selected={taxYear} onSelect={changeTaxYear} />
          <ToggleGroup label="Where you lived that year" options={REGIONS} selected={region} onSelect={setRegion} />
          <MoneyInput label="Self-employed income" hint="Everything you were paid, before expenses." value={tradingIncome} onChange={setTradingIncome} accentColor={ACCENT} />
          <MoneyInput
            label="Business expenses" value={tradingExpenses} onChange={setTradingExpenses} accentColor={ACCENT}
            hint={result.usesTradingAllowance ? "We've used the £1,000 trading allowance instead, as it saves you more." : undefined}
          />
          <MoneyInput label="Salary from a job" hint="Before tax, from your P60. Include any bonus." value={employmentSalary} onChange={setEmploymentSalary} accentColor={ACCENT} />
          {readAmount(employmentSalary) > 0 && (
            <MoneyInput
              label="Income tax already paid through your job" hint="From your P60. Leave blank and we'll estimate it."
              value={payeTax} onChange={setPayeTax} accentColor={ACCENT}
              placeholder={Math.round(result.payeTax).toLocaleString("en-GB")}
            />
          )}
          <MoneyInput label="Rental profit" hint="Rent after allowable costs." value={rentalProfit} onChange={setRentalProfit} accentColor={ACCENT} />
          <MoneyInput label="Dividends" hint="Not including any from an ISA." value={dividends} onChange={setDividends} accentColor={ACCENT} />
          <ToggleGroup label="Student loan" options={availableLoanPlans} selected={loanPlan} onSelect={setLoanPlan} />
          <ToggleGroup label="Master's or doctoral loan" options={YES_NO} selected={postgraduateLoan} onSelect={setPostgraduateLoan} />
          <MoneyInput
            label="Payments on account you've already made" hint="For this tax year. Leave blank if it's your first return."
            value={paymentsAlreadyMade} onChange={setPaymentsAlreadyMade} accentColor={ACCENT}
          />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>{isRefund ? "HMRC may owe you" : `To pay by ${yearDetails.january}`}</div>
            <div style={styles.headlineValue}>{formatPounds(Math.abs(result.dueInJanuary))}</div>
            {result.dueInJuly > 0 && (
              <div style={styles.headlineSplit}>
                <div>
                  <div style={styles.headlineLabel}>Then by {yearDetails.july}</div>
                  <div style={styles.headlineSmall}>{formatPounds(result.dueInJuly)}</div>
                </div>
              </div>
            )}
          </div>

          {result.needsPaymentsOnAccount && (
            <p data-save="note" style={styles.notice}>
              <strong>This includes a payment towards next year.</strong> HMRC wants {formatPounds(result.paymentOnAccount)} in January and again in July towards next year. If you expect to earn less, you can ask HMRC to reduce these.
            </p>
          )}

          {result.class4Saving >= 1 && (
            <p data-save="note" style={styles.notice}>
              <strong>You may be able to pay {formatPounds(result.class4Saving)} less.</strong> There's a yearly limit on National Insurance when you have a job and work for yourself. We show the full amount, because HMRC may charge it first. Ask HMRC about the "annual maximum" for Class 4.
            </p>
          )}

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>Your {taxYear} tax bill</h2>
            {result.tradingProfit > 0 && <ResultRow label="Self-employed profit" amount={result.tradingProfit} />}
            <ResultRow label="Total income" amount={result.totalIncome} />
            <ResultRow label="Income tax" amount={result.incomeTax} />
            {result.class4NI > 0 && <ResultRow label="Class 4 National Insurance" amount={result.class4NI} />}
            {result.studentLoan > 0 && <ResultRow label="Student loan" amount={result.studentLoan} />}
            {result.postgraduateLoan > 0 && <ResultRow label="Master's loan" amount={result.postgraduateLoan} />}
            {result.payeTax > 0 && <ResultRow label="Tax already paid through your job" amount={-result.payeTax} />}
            <ResultRow label={`Bill for ${taxYear}`} amount={result.totalBill} isTotal />
          </div>

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>What makes up the January payment</h2>
            <ResultRow label={`Bill for ${taxYear}`} amount={result.totalBill} />
            {readAmount(paymentsAlreadyMade) > 0 && <ResultRow label="Payments already made" amount={-readAmount(paymentsAlreadyMade)} />}
            {result.needsPaymentsOnAccount && <ResultRow label="First payment on account for next year" amount={result.paymentOnAccount} />}
            <ResultRow label={isRefund ? "Possible refund" : "Total in January"} amount={result.dueInJanuary} isTotal />
          </div>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>Self Assessment explained</h2>
          <h3 style={styles.infoHeading}>Key dates for 2025/26</h3>
          <p style={styles.infoText}>
            File online and pay what you owe by 11:59pm on 31 January 2027. If you make payments on account, the second one is due by 31 July 2027. If you're going to be late, see <Link to="/late-tax-return-penalty">what the penalties and interest come to</Link>.
          </p>
          <h3 style={styles.infoHeading}>What payments on account are</h3>
          <p style={styles.infoText}>
            They are advance payments towards next year's bill. Each one is half of this year's tax and Class 4 National Insurance. You don't make them if you owe less than £1,000, or if more than 80% of your tax was already collected, for example through your job.
          </p>
          <h3 style={styles.infoHeading}>Who needs to file</h3>
          <p style={styles.infoText}>
            The most common reason is earning more than £1,000 from self-employment before expenses. You can check whether you need to send a return on <a href="https://www.gov.uk/check-if-you-need-tax-return">GOV.UK</a>.
          </p>
          <h3 style={styles.infoHeading}>If you live in Scotland</h3>
          <p style={styles.infoText}>
            Scottish rates apply to your salary, self-employed profit and rent. Dividends are taxed at the same rates as the rest of the UK, and National Insurance is the same too. If you moved during the year, choose where your main home was for most of it. When you file online, tick the box that says you pay Scottish Income Tax.
          </p>
          <h3 style={styles.infoHeading}>What this doesn't cover</h3>
          <p style={styles.infoText}>
            Savings interest, capital gains, pension or Gift Aid relief, the High Income Child Benefit Charge, and tax relief on mortgage interest for landlords. If any of these apply, your bill will be different. We assume your employer has already taken any student or master's loan due on your salary.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. HMRC works out your final bill from your tax return.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
