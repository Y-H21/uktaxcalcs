import { useState } from "react";
import { Link } from "react-router-dom";
import {
  calculatorCss, formatPounds, MoneyInput, PAY_VIEWS, readAmount, ResultRow, styles, ToggleGroup,
} from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateLandlordTaxRise } from "../lib/taxCalculations";

const ACCENT = "#166534";

const RATE_CHOICES = [
  { id: "announced", label: "Budget 2026 plan (24/44/49%)" },
  { id: "enacted", label: "Law today (22/42/47%)" },
];

export default function LandlordTax() {
  const [rentReceived, setRentReceived] = useState("15,000");
  const [rentalCosts, setRentalCosts] = useState("3,000");
  const [mortgageInterest, setMortgageInterest] = useState("5,000");
  const [otherIncome, setOtherIncome] = useState("35,000");
  const [rateChoice, setRateChoice] = useState("announced");
  const [payView, setPayView] = useState("yearly");

  const result = calculateLandlordTaxRise({
    rentReceived: readAmount(rentReceived),
    rentalCosts: readAmount(rentalCosts),
    mortgageInterest: readAmount(mortgageInterest),
    otherIncome: readAmount(otherIncome),
    rateChoice,
  });
  const isMonthly = payView === "monthly";
  const show = (yearlyAmount) => (isMonthly ? yearlyAmount / 12 : yearlyAmount);
  const period = isMonthly ? "a month" : "a year";

  return (
    <div style={styles.page}>
      <PageMeta
        title="Landlord Tax Calculator April 2027: Your Extra Tax | UKTaxCalcs.co.uk"
        description="See how much more tax you'll pay on rent from 6 April 2027. Compares today's rates with the 24%, 44% and 49% property rates, including mortgage interest relief."
        path="/landlord-tax-2027"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>FROM 6 APRIL 2027</div>
          <h1 style={styles.title}>Landlord Tax Rise Calculator</h1>
          <p style={styles.subtitle}>Tax on rent is going up in April 2027. See what it means for you.</p>
        </header>

        <div style={styles.card}>
          <MoneyInput label="Rent you receive a year" hint="Only your share if you own it with someone else." value={rentReceived} onChange={setRentReceived} accentColor={ACCENT} />
          <MoneyInput label="Costs a year, not including the mortgage" hint="Repairs, agent fees, insurance and so on." value={rentalCosts} onChange={setRentalCosts} accentColor={ACCENT} />
          <MoneyInput label="Mortgage interest a year" hint="Just the interest, not what you pay off the loan." value={mortgageInterest} onChange={setMortgageInterest} accentColor={ACCENT} />
          <MoneyInput label="Your other income a year" hint="Salary, self-employed profit and pensions, before tax." value={otherIncome} onChange={setOtherIncome} accentColor={ACCENT} />
          <ToggleGroup label="Which 2027 rates" options={RATE_CHOICES} selected={rateChoice} onSelect={setRateChoice} />
          <ToggleGroup label="Show results" options={PAY_VIEWS} selected={payView} onSelect={setPayView} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Extra tax from April 2027</div>
            <div style={styles.headlineValue}>{formatPounds(show(result.extraTax))}</div>
            <div data-save="skip" style={styles.headlineLabel}>{period}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>Tax on rent now</div>
                <div style={styles.headlineSmall}>{formatPounds(show(result.now.tax))}</div>
              </div>
              <div>
                <div style={styles.headlineLabel}>From April 2027</div>
                <div style={styles.headlineSmall}>{formatPounds(show(result.from2027.tax))}</div>
              </div>
            </div>
          </div>

          <p data-save="note" style={styles.notice}>
            {rateChoice === "announced"
              ? "These are the rates announced in the October 2026 Budget. Parliament still has to approve them, so they could change."
              : "These rates are already law. The October 2026 Budget plans to raise them again, to 24%, 44% and 49%, before they start."}
          </p>

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>From April 2027, {period}</h2>
            <ResultRow label="Rent" amount={show(readAmount(rentReceived))} />
            <ResultRow label="Costs" amount={show(readAmount(rentalCosts))} isDeduction />
            <ResultRow label="Mortgage interest" amount={show(readAmount(mortgageInterest))} isDeduction />
            <ResultRow label="Tax before mortgage relief" amount={show(result.from2027.taxBeforeRelief)} isDeduction />
            <ResultRow label="Mortgage interest relief" amount={show(result.from2027.interestRelief)} />
            <ResultRow label="What you keep" amount={show(result.keptFrom2027)} isTotal />
            <ResultRow label="What you keep now" amount={show(result.keptNow)} />
          </div>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>What's changing for landlords</h2>
          <p style={styles.infoText}>
            Rent is taxed at the same rates as your salary today: 20%, 40% or 45%. From 6 April 2027 rent gets its own, higher rates.
          </p>
          <h3 style={styles.infoHeading}>Mortgage interest</h3>
          <p style={styles.infoText}>
            You can't take mortgage interest off your rent before tax. You get part of it back as a tax reduction instead. That's 20% now and goes up with the new basic rate for rent, so it softens the rise.
          </p>
          <h3 style={styles.infoHeading}>What this assumes</h3>
          <p style={styles.infoText}>
            You own the property in your own name and live in England or Northern Ireland. Wales can set its own rates, and Scotland sets its own separately. It leaves out savings, dividends, past losses, pension payments, the £1,000 property allowance and mortgage relief carried forward from earlier years. The mortgage relief is for homes you let, not commercial property.
          </p>
          <p style={styles.infoText}>
            Next, check <Link to="/making-tax-digital">if you need Making Tax Digital</Link>, or find <Link to="/landlord-register">your deadline for the landlord register</Link>.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates checked December 2026.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
