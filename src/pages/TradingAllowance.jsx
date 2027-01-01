import { useState } from "react";
import { Link } from "react-router-dom";
import { calculatorCss, formatPounds, MoneyInput, readAmount, ResultRow, styles, ToggleGroup } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { compareTradingAllowances } from "../lib/taxCalculations";
import { RATES_CHECKED_ON, TAX_YEAR } from "../lib/taxRates";

const ACCENT = "#a16207";
const REGIONS = [
  { id: "ruk", label: "England, Wales or NI" },
  { id: "scotland", label: "Scotland" },
];

function describeReporting({ now, from2027 }) {
  if (from2027.hasToReport) return "You'd still need to send a tax return, because you're paid more than £3,000.";
  if (now.hasToReport) return "You usually wouldn't need to tell HMRC about this income from April 2027. For money you earn before then, you still do.";
  return "You're under £1,000, so you usually don't need to tell HMRC about this income now either.";
}

export default function TradingAllowance() {
  const [tradingIncome, setTradingIncome] = useState("4,500");
  const [expenses, setExpenses] = useState("400");
  const [otherIncome, setOtherIncome] = useState("30,000");
  const [region, setRegion] = useState("ruk");

  const result = compareTradingAllowances({
    tradingIncome: readAmount(tradingIncome),
    expenses: readAmount(expenses),
    otherIncome: readAmount(otherIncome),
    region,
  });
  const { now, from2027, saving } = result;
  const deductionLabel = (year) => (year.usesAllowance ? "Trading allowance" : "Your expenses");

  return (
    <div style={styles.page}>
      <PageMeta
        title="£3,000 Trading Allowance Calculator: April 2027 | UKTaxCalcs.co.uk"
        description="The trading allowance is due to rise from £1,000 to £3,000 on 6 April 2027. See how much less tax you'd pay on side income, and if you'd still need a tax return."
        path="/trading-allowance-2027"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: "#854d0e", background: `${ACCENT}14` }}>PLANNED FOR 6 APRIL 2027</div>
          <h1 style={styles.title}>£3,000 Trading Allowance Calculator</h1>
          <p style={styles.subtitle}>The tax-free amount for side income is due to go up from £1,000 to £3,000. See what it means for you.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="What you're paid from your side income a year" hint="Before taking off any costs. Selling things you make, gig work, freelancing and so on." value={tradingIncome} onChange={setTradingIncome} accentColor={ACCENT} />
          <MoneyInput label="Your costs for that work a year" hint="Materials, tools, platform fees and so on." value={expenses} onChange={setExpenses} accentColor={ACCENT} />
          <MoneyInput label="Your other income a year" hint="Salary, pensions and rent, before tax." value={otherIncome} onChange={setOtherIncome} accentColor={ACCENT} />
          <ToggleGroup label="Where you live" options={REGIONS} selected={region} onSelect={setRegion} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Tax you'd save a year</div>
            <div style={styles.headlineValue}>{formatPounds(saving)}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>Tax with £1,000</div>
                <div style={styles.headlineSmall}>{formatPounds(now.tax)}</div>
              </div>
              <div>
                <div style={styles.headlineLabel}>Tax with £3,000</div>
                <div style={styles.headlineSmall}>{formatPounds(from2027.tax)}</div>
              </div>
            </div>
          </div>

          <p data-save="note" style={styles.notice}>
            <strong>This isn't law yet.</strong> It was announced in the October 2026 Budget, and Parliament still has to approve it.
          </p>
          {readAmount(tradingIncome) > 0 && <p data-save="note" style={styles.notice}>{describeReporting(result)}</p>}
          {!from2027.usesAllowance && (
            <p data-save="note" style={styles.notice}>Your costs are £3,000 or more, so taking off your costs is at least as good as the allowance. The change won't save you any tax.</p>
          )}

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>Now, with the £1,000 allowance</h2>
            <ResultRow label="Side income" amount={readAmount(tradingIncome)} />
            <ResultRow label={deductionLabel(now)} amount={now.deduction} isDeduction />
            <ResultRow label="Taxable profit" amount={now.taxableProfit} />
            <ResultRow label="Income tax" amount={now.incomeTax} />
            {now.class4NI > 0 && <ResultRow label="Class 4 National Insurance" amount={now.class4NI} />}
            <ResultRow label="Tax on your side income" amount={now.tax} isTotal />
          </div>
          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>From April 2027, with the £3,000 allowance</h2>
            <ResultRow label="Side income" amount={readAmount(tradingIncome)} />
            <ResultRow label={deductionLabel(from2027)} amount={from2027.deduction} isDeduction />
            <ResultRow label="Taxable profit" amount={from2027.taxableProfit} />
            <ResultRow label="Income tax" amount={from2027.incomeTax} />
            {from2027.class4NI > 0 && <ResultRow label="Class 4 National Insurance" amount={from2027.class4NI} />}
            <ResultRow label="Tax on your side income" amount={from2027.tax} isTotal />
          </div>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>The £3,000 trading allowance explained</h2>
          <h3 style={styles.infoHeading}>When it starts</h3>
          <p style={styles.infoText}>
            It's planned for the 2027/28 tax year, which starts on 6 April 2027. Money you earn before then still has the £1,000 allowance. That includes your 2025/26 return, due on 31 January 2027, and your 2026/27 return, due a year later.
          </p>
          <h3 style={styles.infoHeading}>The allowance or your costs, not both</h3>
          <p style={styles.infoText}>
            You can take the allowance off what you're paid, or take off your actual costs. You can't do both, so we use whichever saves you more. If you spend £3,000 or more a year, the higher allowance makes no difference.
          </p>
          <h3 style={styles.infoHeading}>Will you still need a tax return?</h3>
          <p style={styles.infoText}>
            The level where you have to report self-employed income is due to rise to £3,000 at the same time. It's based on what you're paid before costs, not your profit. You may still need a return for other reasons, such as rental income, or if you want to claim a loss.
          </p>
          <h3 style={styles.infoHeading}>Who can't use it</h3>
          <p style={styles.infoText}>
            You can't use the trading allowance on income from your own company, a partnership you're in, or your employer or your partner's employer. Rent has its own separate £1,000 allowance. See <a href="https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income">the current rules on GOV.UK</a>.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            We use {TAX_YEAR} tax rates for both sides, so the difference comes only from the allowance. It leaves out student loans, dividends and savings. For your full bill this year, use the <Link to="/side-hustle-tax">side hustle calculator</Link>.
          </p>
          <h3 style={styles.infoHeading}>Where this comes from</h3>
          <p style={styles.infoText}>
            <a href="https://www.gov.uk/government/publications/income-tax-increasing-the-trading-allowance/increasing-the-trading-allowance">HMRC's paper on increasing the trading allowance</a>, published on 28 October 2026.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rules checked {RATES_CHECKED_ON}.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
