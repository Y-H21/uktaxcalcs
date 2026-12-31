import { Link, useLocation } from "react-router-dom";
import { CALCULATORS, findCalculator, OTHER_PAGES } from "../lib/sitePages";
import PartnerSuggestions from "./PartnerSuggestions";

const LINKS = [{ path: "/", linkLabel: "All calculators" }, ...CALCULATORS, ...OTHER_PAGES];

// Sits at the bottom of every page: useful next steps first, then links to the whole site.
export default function PageLinks() {
  const { pathname } = useLocation();
  const relatedCalculators = (findCalculator(pathname)?.related ?? []).map(findCalculator);

  return (
    <>
      <PartnerSuggestions path={pathname} />
      {relatedCalculators.length > 0 && (
        <section aria-labelledby="related-title" style={styles.related}>
          <h2 id="related-title" style={styles.relatedTitle}>You might also need</h2>
          {relatedCalculators.map((calculator) => (
            <Link key={calculator.path} to={calculator.path} style={styles.relatedCard}>
              <strong style={styles.relatedName}>{calculator.title}</strong>
              <span style={styles.relatedText}>{calculator.description}</span>
            </Link>
          ))}
        </section>
      )}
      <nav aria-label="Site pages" style={styles.nav}>
        {LINKS.map((link) => (
          <Link key={link.path} to={link.path} style={styles.link}>{link.linkLabel}</Link>
        ))}
      </nav>
    </>
  );
}

const styles = {
  related: { marginTop: 24 },
  relatedTitle: { fontFamily: "'Instrument Serif', serif", fontSize: 24, fontWeight: 400, marginBottom: 12 },
  relatedCard: { display: "block", background: "#fff", border: "1px solid #eae6df", borderRadius: 12, padding: "14px 16px", marginBottom: 10, textDecoration: "none" },
  relatedName: { display: "block", fontSize: 16, color: "#0b3b2e", marginBottom: 2 },
  relatedText: { fontSize: 14, color: "#5c5c5c", lineHeight: 1.5 },
  nav: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 16px", marginTop: 20 },
  link: { fontSize: 14, color: "#5c5c5c", padding: "8px 0", textDecoration: "underline" },
};
