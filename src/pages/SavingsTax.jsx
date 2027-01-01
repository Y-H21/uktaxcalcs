import { useState } from "react";
import { Link } from "react-router-dom";
import {
  calculatorCss, formatPounds, MoneyInput, PercentInput, readAmount, ResultRow, styles, ToggleGroup,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { compareSavingsTax } from "../lib/taxCalculations";

const ACCENT = "#0f766e";

const INPUT_CHOICES = [
  { id: "savings", label: "My savings and rate" },
  { id: "interest", label: "My yearly interest" },
];
const RATE_CHOICES = [
  { id: "announced", label: "Budget 2026 plan (24/44/49%)" },
  { id: "enacted", label: "Law today (22/42/47%)" },
];

export default function SavingsTax() {
  const [inputChoice, setInputChoice] = useState("savings");
  const [savings, setSavings] = useState("60,000");
  const [interestRate, setInterestRate] = useState("4");
  const [typedInterest, setTypedInterest] = useState("2,400");
  const [otherIncome, setOtherIncome] = useState("35,000");
  const [rateChoice, setRateChoice] = useState("announced");

  const interest = inputChoice === "savings"
    ? (readAmount(savings) * readAmount(interestRate)) / 100
    : readAmount(typedInterest);
  const { now, from2027, extraTax } = compareSavingsTax({ otherIncome: readAmount(otherIncome), interest, rateChoice });

  return (
    <div style={styles.page}>
      <PageMeta
        title="Savings Interest Tax Calculator: April 2027 Rise | UKTaxCalcs.co.uk"
        description="Work out the tax on your savings interest now and from 6 April 2027, when rates are due to rise to 24%, 44% and 49%. Includes your tax-free savings allowances."
        path="/savings-tax-2027"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>FROM 6 APRIL 2027</div>
          <h1 style={styles.title}>Savings Interest Tax Calculator</h1>
          <p style={styles.subtitle}>Tax on savings interest is going up in April 2027. See what you pay now and what you'd pay then.</p>
        </header>

        <div style={styles.card}>
          <ToggleGroup label="What do you know?" options={INPUT_CHOICES} selected={inputChoice} onSelect={setInputChoice} />
          {inputChoice === "savings" ? (
            <>
              <MoneyInput label="Your savings outside ISAs" hint="Only your half of any joint account. Leave out Premium Bonds too, as prizes are tax-free." value={savings} onChange={setSavings} accentColor={ACCENT} />
              <PercentInput label="Interest rate" value={interestRate} onChange={setInterestRate} accentColor={ACCENT} />
            </>
          ) : (
            <MoneyInput label="Interest you earn a year" hint="Leave out ISAs. Count only your half of any joint account." value={typedInterest} onChange={setTypedInterest} accentColor={ACCENT} />
          )}
          <MoneyInput label="Your other income a year" hint="Salary, pensions, self-employed profit and rent, before tax." value={otherIncome} onChange={setOtherIncome} accentColor={ACCENT} />
          <ToggleGroup label="Which 2027 rates" options={RATE_CHOICES} selected={rateChoice} onSelect={setRateChoice} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Extra tax a year from April 2027</div>
            <div style={styles.headlineValue}>{formatPounds(extraTax)}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>Tax now</div>
                <div style={styles.headlineSmall}>{formatPounds(now.tax)}</div>
              </div>
              <div>
                <div style={styles.headlineLabel}>From April 2027</div>
                <div style={styles.headlineSmall}>{formatPounds(from2027.tax)}</div>
              </div>
            </div>
          </div>

          <p data-save="note" style={styles.notice}>
            {rateChoice === "announced"
              ? "These are the rates announced in the October 2026 Budget. Parliament still has to approve them, so they could change."
              : "These rates are already law. The October 2026 Budget plans to raise them again, to 24%, 44% and 49%, before they start."}
          </p>
          {interest > 0 && now.tax === 0 && (
            <p data-save="note" style={styles.notice}>All your interest is covered by your tax-free allowances, so the rise doesn't affect you.</p>
          )}
          {interest > 10000 && (
            <p data-save="note" style={styles.notice}>You earn more than £10,000 in interest, so you need to report it on a Self Assessment tax return.</p>
          )}

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>How we worked it out</h2>
            <ResultRow label="Interest a year" amount={interest} />
            {now.coveredByPersonalAllowance > 0 && <ResultRow label="Covered by your Personal Allowance" amount={now.coveredByPersonalAllowance} isDeduction />}
            {now.coveredByStartingRate > 0 && <ResultRow label="Covered by the starting rate for savings" amount={now.coveredByStartingRate} isDeduction />}
            <ResultRow label="Covered by your Personal Savings Allowance" amount={now.coveredBySavingsAllowance} isDeduction />
            <ResultRow label="Interest that's taxed" amount={now.taxedInterest} isTotal />
            {now.extraTaxOnOtherIncome > 0 && <ResultRow label="Extra tax on your other income" amount={now.extraTaxOnOtherIncome} />}
            <ResultRow label="Interest you keep now" amount={interest - now.tax} />
            <ResultRow label="Interest you keep from April 2027" amount={interest - from2027.tax} />
          </div>
          {now.extraTaxOnOtherIncome > 0 && (
            <p style={styles.hint}>Your interest takes your income over £100,000, which reduces the tax-free amount on your other income.</p>
          )}

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>Tax on savings interest explained</h2>
          <h3 style={styles.infoHeading}>What's changing</h3>
          <p style={styles.infoText}>
            Interest is taxed at 20%, 40% or 45% today. From 6 April 2027 the law already says 22%, 42% and 47%. The October 2026 Budget plans to make that 24%, 44% and 49% instead. The rates are the same across the UK, including Scotland.
          </p>
          <h3 style={styles.infoHeading}>How much interest is tax-free</h3>
          <p style={styles.infoText}>
            Basic rate taxpayers get a £1,000 Personal Savings Allowance, higher rate taxpayers get £500 and additional rate taxpayers get nothing. Your interest counts towards your tax band, so a little more interest can halve your allowance.
          </p>
          <p style={styles.infoText}>
            If your other income is under £17,570, you can also get up to £5,000 of interest taxed at 0%. That's the starting rate for savings. It falls by £1 for every £1 of other income above £12,570. These amounts aren't changing in April 2027.
          </p>
          <h3 style={styles.infoHeading}>ISAs</h3>
          <p style={styles.infoText}>
            Interest in an ISA is tax-free and doesn't count here. You can put in up to £20,000 a tax year. An earlier plan to cut the cash ISA limit to £12,000 for under-65s has been dropped, so the cash limit stays at £20,000 from April 2027.
          </p>
          <h3 style={styles.infoHeading}>How you pay it</h3>
          <p style={styles.infoText}>
            Your bank tells HMRC how much interest you earned. If you have a job or pension, HMRC usually collects the tax through your tax code. If you send a <Link to="/self-assessment">Self Assessment tax return</Link>, put the interest on that.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            It leaves out dividends, pension payments and Gift Aid, which can all change your tax band. It only shows the rise on your interest. If you have rent, see the <Link to="/landlord-tax-2027">landlord tax calculator</Link> for that. If you live in Scotland and your income is over £100,000, the "extra tax on your other income" line won't be exact.
          </p>
          <h3 style={styles.infoHeading}>Where this comes from</h3>
          <p style={styles.infoText}>
            <a href="https://www.gov.uk/apply-tax-free-interest-on-savings">GOV.UK on tax-free interest</a>, <a href="https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income/income-tax-changes-to-tax-rates-for-property-and-savings-income">HMRC's paper on the new savings rates</a> and <a href="https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/budget-2026-overview-of-tax-legislation-and-rates-ootlar">the Budget 2026 tax document</a>, which covers the cash ISA limit.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates checked January 2027.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
