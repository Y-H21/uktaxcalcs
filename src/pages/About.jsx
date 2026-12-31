import { Link } from "react-router-dom";
import { styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { RATES_CHECKED_ON, TAX_YEAR } from "../lib/taxRates";
import { CONTACT_EMAIL } from "../siteConfig";

const SOURCES = [
  { name: "Income tax, National Insurance and student loan rates for 2026/27", url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027" },
  { name: "Tax on dividends", url: "https://www.gov.uk/tax-on-dividends" },
  { name: "Capital Gains Tax rates", url: "https://www.gov.uk/capital-gains-tax/rates" },
  { name: "Corporation Tax rates", url: "https://www.gov.uk/corporation-tax-rates" },
  { name: "Stamp Duty Land Tax rates", url: "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates" },
  { name: "Repaying your student loan", url: "https://www.gov.uk/repaying-your-student-loan/what-you-pay" },
  { name: "Making Tax Digital for Income Tax", url: "https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax" },
  { name: "Registering a rental property", url: "https://www.gov.uk/guidance/register-your-rental-property-service-guidance-for-landlords" },
];

export default function About() {
  return (
    <div style={styles.page}>
      <PageMeta
        title="About UKTaxCalcs: How Our Calculators Work | UKTaxCalcs.co.uk"
        description="Who we are, where our tax rates come from, how we check the calculators, how the site is paid for, and how to contact us."
        path="/about"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>About UKTaxCalcs</h1>
          <p style={styles.subtitle}>Free, independent calculators that show you what you'll pay and what you'll keep.</p>
        </header>

        <section>
          <h2 style={styles.infoHeading}>Who we are</h2>
          <p style={styles.infoText}>
            UKTaxCalcs is a small, independent UK website. We're not part of HMRC or GOV.UK, and we're not accountants or financial advisers. You don't need an account, and we never ask for your name, National Insurance number or bank details.
          </p>

          <h2 style={styles.infoHeading}>Where the numbers come from</h2>
          <p style={styles.infoText}>
            Our rates come from GOV.UK and UK law, not from other calculators. We last checked them in {RATES_CHECKED_ON}, for the {TAX_YEAR} tax year. These are the main pages we use:
          </p>
          <ul style={styles.list}>
            {SOURCES.map((source) => <li key={source.url}><a href={source.url}>{source.name}</a></li>)}
          </ul>

          <h2 style={styles.infoHeading}>How we check the calculators</h2>
          <ul style={styles.list}>
            <li>Every rate is kept in one place, so all the calculators use the same figures.</li>
            <li>We compare results with worked examples and with sums done separately from the official rules.</li>
            <li>Automatic tests cover zero income, high income and the points where tax rates change. They run every time we update the site.</li>
            <li>When a change is planned but isn't law yet, we say so.</li>
          </ul>

          <h2 style={styles.infoHeading}>What they can't do</h2>
          <p style={styles.infoText}>
            Results are estimates. The pages explain the main things they assume or leave out. Tax can depend on details we don't ask about, so check anything important with HMRC or a qualified adviser. Our <Link to="/terms">terms</Link> explain this in full.
          </p>

          <h2 style={styles.infoHeading}>How the site is paid for</h2>
          <p style={styles.infoText}>
            The calculators are free. We plan to pay for the site with adverts and with links to services that pay us a commission. Neither is running yet. When they are, we'll label them clearly, and they won't change any result.
          </p>

          <h2 id="contact" style={styles.infoHeading}>Contact us</h2>
          <p style={styles.infoText}>
            Found a mistake, or something that isn't clear? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Tell us which calculator you used, what you entered and what you expected. Please don't send personal details such as your National Insurance number. We can't give advice about your own tax.
          </p>
        </section>

        <PageLinks />
      </main>
    </div>
  );
}
