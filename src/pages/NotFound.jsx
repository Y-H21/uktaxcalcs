import { Link } from "react-router-dom";
import { calculatorCss, styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";

export default function NotFound() {
  return (
    <div style={styles.page}>
      <PageMeta title="Page not found | UKTaxCalcs.co.uk" description="We couldn't find that page. Pick a free UK tax calculator instead." path="/" />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>We can't find that page</h1>
          <p style={styles.subtitle}>The link may be old or mistyped. <Link to="/" style={{ color: "#0b3b2e", fontWeight: 700, textDecoration: "underline" }}>See all the calculators</Link> or pick one below.</p>
        </header>
        <PageLinks />
      </main>
    </div>
  );
}
