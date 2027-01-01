import { useState } from "react";
import { Link } from "react-router-dom";
import { calculatorCss, DateInput, formatPounds, MoneyInput, readAmount, ResultRow, styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateLatePenalties } from "../lib/taxCalculations";
import { LATE_TAX_RETURN, RATES_CHECKED_ON } from "../lib/taxRates";

const ACCENT = "#b91c1c";
const FIRST_DATE = "2026-04-06";
const LAST_DATE = "2030-12-31";
const isUsableDate = (date) => date >= FIRST_DATE && date <= LAST_DATE;
const interestPercent = `${LATE_TAX_RETURN.interestRate * 100}%`;

export default function LatePenalty() {
  const [taxDue, setTaxDue] = useState("2,500");
  const [taxPaidOnTime, setTaxPaidOnTime] = useState("");
  const [dateSent, setDateSent] = useState("2027-03-15");
  const [datePaid, setDatePaid] = useState("2027-03-15");

  const hasDates = isUsableDate(dateSent) && isUsableDate(datePaid);
  const taxPaidLate = Math.max(readAmount(taxDue) - readAmount(taxPaidOnTime), 0);
  const result = hasDates
    ? calculateLatePenalties({ taxDue: readAmount(taxDue), taxPaidLate, dateSent, datePaid })
    : null;

  return (
    <div style={styles.page}>
      <PageMeta
        title="Late Tax Return Penalty Calculator 2025/26 | UKTaxCalcs.co.uk"
        description="Missed the 31 January 2027 deadline? Work out the HMRC penalties and interest for sending your 2025/26 Self Assessment tax return late, or paying late."
        path="/late-tax-return-penalty"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>2025/26 TAX RETURNS</div>
          <h1 style={styles.title}>Late Tax Return Penalty Calculator</h1>
          <p style={styles.subtitle}>See what it costs to send your online tax return, or pay your bill, after 31 January 2027.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="Your 2025/26 tax bill" hint="After tax taken through a job, but before any payments on account. Leave out payments towards next year." value={taxDue} onChange={setTaxDue} accentColor={ACCENT} />
          <MoneyInput label="How much you'll have paid by 31 January 2027" hint="Include payments on account you made for 2025/26." value={taxPaidOnTime} onChange={setTaxPaidOnTime} accentColor={ACCENT} />
          <DateInput label="The day you send your return" value={dateSent} min={FIRST_DATE} max={LAST_DATE} onChange={setDateSent} />
          <DateInput label="The day you pay the rest" value={datePaid} min={FIRST_DATE} max={LAST_DATE} onChange={setDatePaid} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Extra to pay HMRC</div>
            <div style={styles.headlineValue}>{result ? formatPounds(result.total) : "Pick both dates"}</div>
            {result && (
              <div style={styles.headlineSplit}>
                <div>
                  <div style={styles.headlineLabel}>For sending late</div>
                  <div style={styles.headlineSmall}>{formatPounds(result.sendingPenalties)}</div>
                </div>
                <div>
                  <div style={styles.headlineLabel}>For paying late</div>
                  <div style={styles.headlineSmall}>{formatPounds(result.payingPenalties + result.interest)}</div>
                </div>
              </div>
            )}
          </div>

          {result && (
            <>
              <div style={styles.breakdown}>
                <h2 style={styles.breakdownTitle}>Sending your return late</h2>
                <ResultRow label="First penalty" amount={result.firstPenalty} />
                {result.dailyPenaltyDays > 0 && <ResultRow label={`£10 a day for ${result.dailyPenaltyDays} ${result.dailyPenaltyDays === 1 ? "day" : "days"}`} amount={result.dailyPenalties} />}
                {result.furtherPenalties > 0 && <ResultRow label="6 and 12 month penalties" amount={result.furtherPenalties} />}
                <ResultRow label="Total for sending late" amount={result.sendingPenalties} isTotal />
              </div>
              <div style={styles.breakdown}>
                <h2 style={styles.breakdownTitle}>Paying late</h2>
                <ResultRow label="Tax paid late" amount={taxPaidLate} />
                <ResultRow label={`5% penalties: ${result.latePaymentCount} of 3`} amount={result.payingPenalties} />
                <ResultRow label={`Interest at ${interestPercent} for ${result.daysOfInterest} ${result.daysOfInterest === 1 ? "day" : "days"}`} amount={result.interest} />
                <ResultRow label="Total for paying late" amount={result.payingPenalties + result.interest} isTotal />
              </div>
            </>
          )}
          <p data-save="note" style={styles.notice}>
            <strong>Can't pay it all?</strong> Send your return anyway, as the two sets of penalties are separate. Then ask HMRC about <a href="https://www.gov.uk/difficulties-paying-hmrc">paying in instalments</a>.
          </p>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>How late penalties work</h2>
          <h3 style={styles.infoHeading}>If you send your return late</h3>
          <ul style={styles.list}>
            <li>From 1 February 2027: £100, even if you have no tax to pay</li>
            <li>From 1 May 2027: £10 a day for up to 90 days, so up to £900</li>
            <li>From 1 August 2027: 5% of the tax due, or £300 if that's more</li>
            <li>From 1 February 2028: another 5% of the tax due, or £300 if that's more</li>
          </ul>
          <h3 style={styles.infoHeading}>If you pay late</h3>
          <ul style={styles.list}>
            <li>From 1 February 2027: interest, currently {interestPercent} a year</li>
            <li>From 3 March 2027: 5% of the tax still unpaid</li>
            <li>From 3 August 2027: another 5% of what's unpaid</li>
            <li>From 3 February 2028: another 5% of what's unpaid</li>
          </ul>
          <h3 style={styles.infoHeading}>If you had a good reason</h3>
          <p style={styles.infoText}>
            You can appeal if something stopped you meeting the deadline, such as a serious illness or a death in the family. See <a href="https://www.gov.uk/tax-appeals/reasonable-excuses">what counts as a reasonable excuse on GOV.UK</a>.
          </p>
          <h3 style={styles.infoHeading}>If you use Making Tax Digital</h3>
          <p style={styles.infoText}>
            These rules still apply to your 2025/26 return. A new system with penalty points starts with the first tax year you join. <Link to="/making-tax-digital">Check when you need to join</Link>.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            You were asked to send an online return by 31 January 2027, HMRC starts daily penalties as soon as it can, and interest stays at {interestPercent}. The interest rate follows the Bank of England, so it can change. We don't include interest on the penalties themselves, late payments on account, or the higher penalties for hiding information on purpose. Paper returns were due on 31 October 2026, so their penalties start earlier.
          </p>
          <p style={styles.infoText}>
            Don't know your bill yet? <Link to="/self-assessment">Work it out first</Link>. You can also use <a href="https://www.gov.uk/estimate-self-assessment-penalties">HMRC's own penalty estimator</a>.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. HMRC decides the final amount. Rules checked {RATES_CHECKED_ON}.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
