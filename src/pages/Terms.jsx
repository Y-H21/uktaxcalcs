import { Link } from "react-router-dom";
import { styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { CONTACT_EMAIL } from "../siteConfig";

export default function Terms() {
  return (
    <div style={styles.page}>
      <PageMeta
        title="Terms of Use | UKTaxCalcs.co.uk"
        description="The terms for using the free calculators on UKTaxCalcs.co.uk, including what the results are and aren't."
        path="/terms"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>Terms of use</h1>
          <p style={styles.subtitle}>Last updated December 2026. By using the site, you agree to these terms.</p>
        </header>

        <section>
          <h2 style={styles.infoHeading}>What the results are</h2>
          <p style={styles.infoText}>
            The calculators give estimates based on published UK rates and on what you enter. They aren't financial, tax, mortgage or legal advice. We don't know your full circumstances, and HMRC or your lender may reach a different figure.
          </p>

          <h2 style={styles.infoHeading}>Checking before you act</h2>
          <p style={styles.infoText}>
            Check important figures with HMRC or a qualified adviser before you file a return, make a payment, buy a property or make another big decision.
          </p>

          <h2 style={styles.infoHeading}>Our responsibility to you</h2>
          <p style={styles.infoText}>
            We work to keep the calculators right and the site running, but we can't promise that either will always be free of errors. As far as the law allows, we aren't responsible for losses that come from relying on an estimate. Nothing in these terms limits any responsibility or right that the law says can't be limited.
          </p>

          <h2 style={styles.infoHeading}>Using the site fairly</h2>
          <p style={styles.infoText}>
            You can use the calculators for yourself or your work, and link to any page. Please don't copy the site, present it as your own, or try to damage or overload it.
          </p>

          <h2 style={styles.infoHeading}>Links to other sites</h2>
          <p style={styles.infoText}>
            We link to other sites, such as GOV.UK, but we don't control them. If a link earns us money, we'll say so next to it.
          </p>

          <h2 style={styles.infoHeading}>Changes and contact</h2>
          <p style={styles.infoText}>
            We may update these terms, and the date above will change when we do. The law of England and Wales applies. If you live in Scotland or Northern Ireland, you keep the protections of the law there. Questions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Also see <Link to="/privacy">how we handle your data</Link>.
          </p>
        </section>

        <PageLinks />
      </main>
    </div>
  );
}
