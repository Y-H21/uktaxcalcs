import { useState } from "react";
import { formatPounds, MoneyInput, readAmount, ResultRow, styles, ToggleGroup } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateCapitalGainsTax } from "../lib/taxCalculations";
import { CAPITAL_GAINS_TAX, TAX_YEAR } from "../lib/taxRates";

const ACCENT = "#9f1239";
const ASSET_TYPES = [
  { id: "other", label: "Shares, crypto or other" },
  { id: "property", label: "Home you don't live in" },
];

export default function CapitalGainsTax() {
  const [assetType, setAssetType] = useState("other");
  const [salePrice, setSalePrice] = useState("40,000");
  const [purchasePrice, setPurchasePrice] = useState("25,000");
  const [costs, setCosts] = useState("");
  const [losses, setLosses] = useState("");
  const [otherIncome, setOtherIncome] = useState("35,000");

  const result = calculateCapitalGainsTax({
    salePrice: readAmount(salePrice), purchasePrice: readAmount(purchasePrice), costs: readAmount(costs),
    losses: readAmount(losses), otherIncome: readAmount(otherIncome),
  });
  const isProperty = assetType === "property";
  const hasTax = Math.round(result.tax) > 0;

  return (
    <div style={styles.page}>
      <PageMeta
        title="Capital Gains Tax Calculator 2026/27 | UKTaxCalcs.co.uk"
        description="Work out Capital Gains Tax on shares, crypto or a second home in 2026/27, after the £3,000 allowance, at 18% and 24%. See when you need to pay."
        path="/capital-gains-tax"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>{TAX_YEAR} TAX YEAR</div>
          <h1 style={styles.title}>Capital Gains Tax Calculator</h1>
          <p style={styles.subtitle}>Selling something that's gone up in value? See the tax on your profit, and when it's due.</p>
        </header>

        <div style={styles.card}>
          <ToggleGroup label="What you're selling" options={ASSET_TYPES} selected={assetType} onSelect={setAssetType} />
          <MoneyInput label="What you sold it for" hint={isProperty ? "Only your share if you own it with someone else." : undefined} value={salePrice} onChange={setSalePrice} accentColor={ACCENT} />
          <MoneyInput label="What you paid for it" value={purchasePrice} onChange={setPurchasePrice} accentColor={ACCENT} />
          <MoneyInput
            label="Costs you can take off"
            hint={isProperty ? "Stamp duty, legal and estate agent fees, and improvements such as an extension. Not repairs or mortgage interest." : "Fees for buying and selling, such as broker fees."}
            value={costs} onChange={setCosts} accentColor={ACCENT}
          />
          <MoneyInput label="Losses from other sales this tax year (optional)" value={losses} onChange={setLosses} accentColor={ACCENT} />
          <MoneyInput label="Your income this tax year, before tax" hint="Salary, self-employed profit, rent and pensions. It decides which rate you pay." value={otherIncome} onChange={setOtherIncome} accentColor={ACCENT} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Capital Gains Tax to pay</div>
            <div style={styles.headlineValue}>{formatPounds(result.tax)}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>{result.profit < 0 ? "Your loss" : "Your profit"}</div>
                <div style={styles.headlineSmall}>{formatPounds(Math.abs(result.profit))}</div>
              </div>
              {result.profit >= 0 && (
                <div>
                  <div style={styles.headlineLabel}>Left after tax</div>
                  <div style={styles.headlineSmall}>{formatPounds(result.kept)}</div>
                </div>
              )}
            </div>
          </div>

          {hasTax && isProperty && (
            <p data-save="note" style={styles.notice}>
              <strong>You have {CAPITAL_GAINS_TAX.propertyReportingDays} days from completion to report and pay.</strong> You can be charged interest and a penalty if you're late. <a href="https://www.gov.uk/report-and-pay-your-capital-gains-tax/if-you-sold-a-property-in-the-uk-on-or-after-6-april-2020">Report it on GOV.UK</a>.
            </p>
          )}
          {hasTax && !isProperty && (
            <p data-save="note" style={styles.notice}>
              <strong>Report this gain and pay by 31 January 2028.</strong> That's the deadline for sales between 6 April 2026 and 5 April 2027. <a href="https://www.gov.uk/report-and-pay-your-capital-gains-tax">See how on GOV.UK</a>.
            </p>
          )}

          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>How we worked it out</h2>
            <ResultRow label="Sold for" amount={readAmount(salePrice)} />
            <ResultRow label="Paid" amount={readAmount(purchasePrice)} isDeduction />
            {readAmount(costs) > 0 && <ResultRow label="Costs" amount={readAmount(costs)} isDeduction />}
            {readAmount(losses) > 0 && <ResultRow label="Losses from other sales" amount={readAmount(losses)} isDeduction />}
            <ResultRow label="Tax-free allowance used" amount={result.allowanceUsed} isDeduction />
            <ResultRow label="Taxable gain" amount={result.taxableGain} />
            {result.atBasicRate > 0 && <ResultRow label={`Taxed at 18%: ${formatPounds(result.atBasicRate)}`} amount={result.atBasicRate * CAPITAL_GAINS_TAX.basicRate} />}
            {result.atHigherRate > 0 && <ResultRow label={`Taxed at 24%: ${formatPounds(result.atHigherRate)}`} amount={result.atHigherRate * CAPITAL_GAINS_TAX.higherRate} />}
            <ResultRow label="Tax to pay" amount={result.tax} isTotal />
          </div>

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>How Capital Gains Tax works</h2>
          <h3 style={styles.infoHeading}>You only pay on the profit</h3>
          <p style={styles.infoText}>
            Take what you paid and your costs away from what you sold it for. The first £3,000 of profit each tax year is tax-free. That covers all your sales together, not each one.
          </p>
          <h3 style={styles.infoHeading}>18% or 24%</h3>
          <p style={styles.infoText}>
            Your gain is added on top of your taxable income. The part that fits in the basic rate band is taxed at 18%, and the rest at 24%. The band covers £37,700 of income after your personal allowance, so a big gain can be taxed at both rates.
          </p>
          <h3 style={styles.infoHeading}>Selling your own home</h3>
          <p style={styles.infoText}>
            You don't usually pay this tax when you sell the home you live in. If you only lived there for part of the time, or let it out, you may owe some. This calculator doesn't work that out. See <a href="https://www.gov.uk/tax-sell-home">GOV.UK on selling your home</a>.
          </p>
          <h3 style={styles.infoHeading}>What this leaves out</h3>
          <p style={styles.infoText}>
            Reliefs, including the 18% rate for selling all or part of a business, losses carried forward from earlier years, and trusts. If you bought the same shares or crypto at different times, use the average cost worked out under HMRC's rules. Gifts to a husband, wife or civil partner are treated differently.
          </p>
        </section>

        <footer style={styles.footer}>Estimates only, not tax advice. Rates for sales in {TAX_YEAR}, checked December 2026.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
