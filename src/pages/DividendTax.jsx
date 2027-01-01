import { useState } from "react";
import { MoneyInput, formatPounds, readAmount, ResultRow, styles, ToggleGroup } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateDividendTax } from "../lib/taxCalculations";

const ACCENT = "#3f6212";
const TAX_YEARS = [
  { id: "2026/27", label: "2026/27 (this year)" },
  { id: "2025/26", label: "2025/26 (last year)" },
];
const formatRate = (rate) => `${(rate * 100).toFixed(2)}%`;

export default function DividendTax() {
  const [taxYear, setTaxYear] = useState("2026/27");
  const [dividends, setDividends] = useState("10,000");
  const [otherIncome, setOtherIncome] = useState("35,000");

  const result = calculateDividendTax({
    otherIncome: readAmount(otherIncome), dividends: readAmount(dividends), taxYear,
  });
  const coveredAmount = result.coveredByPersonalAllowance + result.coveredByDividendAllowance;
  const taxedAmount = readAmount(dividends) - coveredAmount;

  return (
    <div style={styles.page}>
      <PageMeta
        title="Dividend Tax Calculator 2026/27 | UKTaxCalcs.co.uk"
        description="Work out the tax on your dividends in 2026/27 or 2025/26, on top of your salary. Uses the £500 allowance and the new 10.75%, 35.75% and 39.35% rates."
        path="/dividend-tax"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>{taxYear} TAX YEAR</div>
          <h1 style={styles.title}>Dividend Tax Calculator</h1>
          <p style={styles.subtitle}>See the tax on dividends from shares or your own company, on top of your other income.</p>
        </header>

        <div style={styles.card}>
          <ToggleGroup label="Tax year" options={TAX_YEARS} selected={taxYear} onSelect={setTaxYear} />
          <MoneyInput label="Dividends in the year" hint="Leave out any from an ISA. They're tax-free." value={dividends} onChange={setDividends} accentColor={ACCENT} />
          <MoneyInput label="Your other income in the year" hint="Salary, self-employed profit, rent and pensions, before tax." value={otherIncome} onChange={setOtherIncome} accentColor={ACCENT} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Tax on your dividends</div>
            <div style={styles.headlineValue}>{formatPounds(result.totalTax)}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>You keep</div>
                <div style={styles.headlineSmall}>{formatPounds(result.kept)}</div>
              </div>
            </div>
          </div>

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>How we worked it out</h2>
            <ResultRow label="Dividends" amount={readAmount(dividends)} />
            {result.coveredByPersonalAllowance > 0 && <ResultRow label="Covered by your unused personal allowance" amount={result.coveredByPersonalAllowance} />}
            <ResultRow label="Covered by the £500 dividend allowance" amount={result.coveredByDividendAllowance} />
            {result.atBasicRate > 0 && <ResultRow label={`Taxed at ${formatRate(result.rates.basicRate)}`} amount={result.atBasicRate} />}
            {result.atHigherRate > 0 && <ResultRow label={`Taxed at ${formatRate(result.rates.higherRate)}`} amount={result.atHigherRate} />}
            {result.atAdditionalRate > 0 && <ResultRow label={`Taxed at ${formatRate(result.rates.additionalRate)}`} amount={result.atAdditionalRate} />}
            <ResultRow label="Dividend tax" amount={result.dividendTax} />
            {result.extraTaxOnOtherIncome >= 0.5 && <ResultRow label="Extra tax on your other income" amount={result.extraTaxOnOtherIncome} />}
            <ResultRow label="Total" amount={result.totalTax} isTotal />
          </div>

          {result.extraTaxOnOtherIncome >= 0.5 && (
            <p data-save="note" style={styles.notice}>
              Your dividends take your income over £100,000. That shrinks your tax-free personal allowance, so you pay more on your other income too.
            </p>
          )}
          {taxedAmount > 0 && (
            <p data-save="note" style={styles.notice}>
              <strong>You need to tell HMRC about these dividends.</strong> They're more than your tax-free allowances. See <a href="https://www.gov.uk/tax-on-dividends">how to report them on GOV.UK</a>.
            </p>
          )}

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>How dividend tax works</h2>
          <h3 style={styles.infoHeading}>Rates went up in April 2026</h3>
          <p style={styles.infoText}>
            The basic rate rose from 8.75% to 10.75%, and the higher rate from 33.75% to 35.75%. The additional rate stayed at 39.35%. On £10,000 of taxable dividends, that's £200 more a year at the basic or higher rate.
          </p>
          <h3 style={styles.infoHeading}>Which rate you pay</h3>
          <p style={styles.infoText}>
            Dividends are added on top of your other income. Any part that fits below £50,270 in total is taxed at the basic rate, then the higher rate applies up to £125,140. If your salary is £45,000 and you get £10,000 in dividends, some is taxed at each rate.
          </p>
          <h3 style={styles.infoHeading}>The £500 allowance</h3>
          <p style={styles.infoText}>
            The first £500 of taxable dividends is tax-free, whatever you earn. It still uses up part of your tax band.
          </p>
          <h3 style={styles.infoHeading}>If the dividends are from your own company</h3>
          <p style={styles.infoText}>
            Your company pays corporation tax on its profit before it can pay you a dividend. This page only shows your personal tax. The <a href="/contractor">contractor calculator</a> shows both.
          </p>
          <h3 style={styles.infoHeading}>What this leaves out</h3>
          <p style={styles.infoText}>
            <a href="/savings-tax-2027">Savings interest</a>, pension payments, Gift Aid and student loans. If you live in Scotland, the dividend rates are the same, but the tax on your other income is different, so the "extra tax" line won't be exact.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates checked December 2026.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
