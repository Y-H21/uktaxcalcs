import { useState } from "react";
import { Link } from "react-router-dom";
import { calculatorCss, formatPounds, MoneyInput, readAmount, ResultRow, styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { checkMakingTaxDigital } from "../lib/taxCalculations";

const ACCENT = "#be185d";

export default function MakingTaxDigital() {
  const [selfEmployedIncome, setSelfEmployedIncome] = useState("24,000");
  const [rentReceived, setRentReceived] = useState("9,000");

  const result = checkMakingTaxDigital(readAmount(selfEmployedIncome), readAmount(rentReceived));

  let answer = "No, not on this income";
  if (result.mustJoinIn2027) answer = "Yes, from 6 April 2027";
  else if (result.stage) answer = "Not yet, but likely in April 2028";

  return (
    <div style={styles.page}>
      <PageMeta
        title="Do I Need Making Tax Digital in April 2027? | UKTaxCalcs.co.uk"
        description="Check if you need Making Tax Digital for Income Tax from 6 April 2027. Enter your 2025/26 self-employed income and rent to see your start date and deadlines."
        path="/making-tax-digital"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>APRIL 2027 RULES</div>
          <h1 style={styles.title}>Do I need Making Tax Digital?</h1>
          <p style={styles.subtitle}>For sole traders and landlords. Use the figures from your 2025/26 tax return, the one due by 31 January 2027.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="Self-employed income, before expenses" hint="Everything you were paid from all your businesses, not your profit." value={selfEmployedIncome} onChange={setSelfEmployedIncome} accentColor={ACCENT} />
          <MoneyInput label="Rent you received, before expenses" hint="Only your share if you own the property with someone else." value={rentReceived} onChange={setRentReceived} accentColor={ACCENT} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Do you need it?</div>
            <div style={{ ...styles.headlineValue, fontSize: 30 }}>{answer}</div>
          </div>

          {result.mustJoinIn2027 && (
            <p data-save="note" style={styles.notice}>
              <strong>Your first update is due by {result.stage.firstUpdate}.</strong> You'll need to keep digital records from 6 April 2027 and sign up before then.
              {result.mayAlreadyBeIn && " If your 2024/25 income was over £50,000 too, you should already be using it, as your start date was 6 April 2026."}
            </p>
          )}
          {result.stage && !result.mustJoinIn2027 && (
            <p data-save="note" style={styles.notice}>
              You're under the £30,000 limit for April 2027. The limit drops to £20,000 on 6 April 2028, based on your 2026/27 income, so you'd join then if you earn about the same.
            </p>
          )}

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>How we worked it out</h2>
            <ResultRow label="Self-employed income" amount={readAmount(selfEmployedIncome)} />
            <ResultRow label="Rent received" amount={readAmount(rentReceived)} />
            <ResultRow label="Your qualifying income" amount={result.qualifyingIncome} isTotal />
            <ResultRow label="Limit for April 2027 (you must be over it)" amount={30000} />
          </div>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>Making Tax Digital explained</h2>
          <h3 style={styles.infoHeading}>It's your income that counts, not your profit</h3>
          <p style={styles.infoText}>
            If you took {formatPounds(32000)} and spent {formatPounds(12000)}, you made {formatPounds(20000)} but you still count as {formatPounds(32000)}. Self-employed income and rent are added together, so two small amounts can take you over.
          </p>
          <h3 style={styles.infoHeading}>What doesn't count</h3>
          <p style={styles.infoText}>Your salary from a job, pensions, dividends, and your share of profit from a partnership.</p>
          <h3 style={styles.infoHeading}>What you'll have to do</h3>
          <ul style={styles.list}>
            <li>Keep digital records of your income and expenses.</li>
            <li>Send HMRC an update every three months using compatible software.</li>
            <li>Still send one tax return a year, and pay your tax as normal.</li>
          </ul>
          <h3 style={styles.infoHeading}>Dates if you start in April 2027</h3>
          <ul style={styles.list}>
            <li>7 August 2027</li>
            <li>7 November 2027</li>
            <li>7 February 2028</li>
            <li>7 May 2028</li>
          </ul>
          <p style={styles.infoText}>
            There are no penalty points for late quarterly updates in your first year. You can still be charged for a late tax return or a late payment.
          </p>
          <h3 style={styles.infoHeading}>Who might not have to join</h3>
          <p style={styles.infoText}>
            Some people are exempt, for example if you can't use digital tools because of your age, health, disability or where you live, if you claim Blind Person's Allowance or Married Couple's Allowance, or if you're a foster carer. Check <a href="https://www.gov.uk/guidance/find-out-if-you-can-get-an-exemption-from-making-tax-digital-for-income-tax">the full list on GOV.UK</a>.
          </p>
          <h3 style={styles.infoHeading}>Check your answer</h3>
          <p style={styles.infoText}>
            If you started or stopped part-way through the year, HMRC may adjust your figure to cover 12 months. Use <a href="https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax">HMRC's own checker</a> before you sign up. You can also work out <Link to="/self-assessment">your Self Assessment bill</Link>.
          </p>
        </section>

        <footer style={styles.footer}>A guide only, not tax advice. We're not part of HMRC or GOV.UK. Rules checked December 2026.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
