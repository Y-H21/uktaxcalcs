import { Link } from "react-router-dom";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { CALCULATORS, CATEGORIES } from "../lib/sitePages";
import { TAX_YEAR } from "../lib/taxRates";

export default function Homepage() {
  return (
    <div style={S.page}>
      <PageMeta
        title="Free UK Tax Calculators 2026/27 | UKTaxCalcs.co.uk"
        description="Free UK calculators for take-home pay, Self Assessment, dividends, capital gains, student loans, stamp duty and landlord tax. 2026/27 rates from GOV.UK. No sign-up."
        path="/"
      />
      <style>{css}</style>

      {/* NAV */}
      <nav aria-label="Main" style={S.nav}>
        <div style={S.navInner}>
          <img src="/logo.webp" alt="UKTaxCalcs" width="155" height="38" style={{ display: "block", width: "clamp(126px, 40vw, 155px)", height: "auto" }} />
          <div style={S.navRight}>
            <a href="#tools" style={S.navLink}>Calculators</a>
            <Link to="/about" style={S.navLink}>About</Link>
          </div>
        </div>
      </nav>

      <main id="main">
      {/* HERO */}
      <section style={S.hero}>
        <div>
          <p style={S.heroEyebrow}>Know your numbers before you commit</p>
        </div>
        <div>
          <h1 style={S.heroTitle}>
            Free UK tax<br />
            <span style={S.heroAccent}>and property calculators</span>
          </h1>
        </div>
        <div>
          <p style={S.heroSub}>
            See what you'll pay in tax, what you'll take home and when it's due. No sign-up, and your numbers stay in your browser.
          </p>
        </div>
        <div>
          <a href="#tools" style={S.heroCta}>See all the calculators</a>
        </div>
      </section>

      {/* TOOLS GRID */}
      <section id="tools" style={S.section}>
        <div>
          <p style={S.sectionEyebrow}>CALCULATORS</p>
          <h2 style={S.sectionTitle}>Pick your calculator.</h2>
        </div>

        {CATEGORIES.map((category) => (
          <div key={category.id} style={S.category}>
            <h3 style={S.categoryTitle}>{category.title}</h3>
            <div style={S.grid}>
              {CALCULATORS.filter((calculator) => calculator.category === category.id).map((calculator) => (
                <Link key={calculator.path} to={calculator.path} style={S.card}>
                  <div style={S.cardTop}>
                    <span aria-hidden="true" style={S.cardIcon}>{calculator.icon}</span>
                    <span style={{ ...S.cardTag, background: `${calculator.color}14`, color: calculator.color }}>{calculator.tag}</span>
                  </div>
                  <h4 style={S.cardTitle}>{calculator.title}</h4>
                  <p style={S.cardDesc}>{calculator.description}</p>
                  <span aria-hidden="true" style={{ ...S.cardLink, color: calculator.color }}>Calculate now →</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* SEO CONTENT */}
      <section id="about" style={S.section}>
        <div>
          <h2 style={S.sectionTitle}>About UKTaxCalcs</h2>
        </div>
        <div style={S.seoContent}>
          <p>
            UKTaxCalcs has free calculators for working out UK tax, take-home pay and property costs. They use {TAX_YEAR} rates from GOV.UK. There's no sign-up, and the numbers you enter stay in your browser.
          </p>
          <p>
            See <Link to="/about" style={S.textLink}>where our rates come from and how we check them</Link>.
          </p>
          <h3 style={S.seoSubtitle}>Common questions</h3>
          <p><strong>How accurate are the results?</strong> They're estimates based on the published rates. Each page explains how it works. Check important figures with HMRC or a qualified adviser.</p>
          <p><strong>Do you cover Scotland and Wales?</strong> The take-home pay, Self Assessment, side hustle, second job and trading allowance calculators include Scottish income tax rates. Wales uses the same income tax rates as England. Stamp duty covers England and Northern Ireland only, because Scotland and Wales have their own property taxes.</p>
          <p><strong>Something looks wrong. What should I do?</strong> Please <Link to="/about#contact" style={S.textLink}>tell us</Link>, and we'll check it.</p>
        </div>
      </section>
      </main>

      {/* FOOTER */}
      <footer style={S.footer}>
        <div style={S.footerInner}>
          <img src="/logo.webp" alt="UKTaxCalcs" width="155" height="38" style={{ display: "block" }} />
          <PageLinks />
          <p style={S.footerCopy}>© 2026 UKTaxCalcs.co.uk. Estimates only, not financial advice.</p>
        </div>
      </footer>
    </div>
  );
}

const css = `
  body { background: #faf8f5; }
`;

const S = {
  page: { fontFamily: "'Karla', sans-serif", background: "#faf8f5", color: "#1a1a1a", overflowX: "hidden" },

  nav: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "3px solid #ffc21a" },
  navInner: { maxWidth: 960, margin: "0 auto", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 },
  navRight: { display: "flex", gap: "clamp(12px, 4vw, 20px)" },
  navLink: { fontSize: 15, fontWeight: 600, color: "#0b3b2e", padding: "10px 0", textDecoration: "none" },

  hero: { maxWidth: 680, margin: "0 auto", padding: "120px 24px 40px", textAlign: "center" },
  heroEyebrow: { fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#0b7a4b", marginBottom: 16 },
  heroTitle: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(32px, 6vw, 52px)", fontWeight: 400, lineHeight: 1.12, color: "#1a1a1a", marginBottom: 20, letterSpacing: "-0.01em" },
  heroAccent: { color: "#0b7a4b" },
  heroSub: { fontSize: 17, lineHeight: 1.65, color: "#5c5c5c", maxWidth: 500, margin: "0 auto 28px" },
  heroCta: { display: "inline-block", textDecoration: "none", padding: "13px 28px", background: "#0b3b2e", color: "#fff", borderRadius: 10, fontSize: 15, fontWeight: 700 },

  section: { maxWidth: 960, margin: "0 auto", padding: "40px 24px" },
  sectionEyebrow: { fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#0b7a4b", marginBottom: 8, textAlign: "center" },
  sectionTitle: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 400, color: "#1a1a1a", textAlign: "center", marginBottom: 36 },

  category: { marginBottom: 36 },
  categoryTitle: { fontFamily: "'Karla', sans-serif", fontSize: 18, fontWeight: 700, color: "#0b3b2e", marginBottom: 14 },
  textLink: { color: "#0b3b2e", fontWeight: 700, textDecoration: "underline" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 },
  card: {
    display: "flex", flexDirection: "column", padding: "24px 22px", background: "#fff",
    borderRadius: 14, border: "1px solid #eae6df", transition: "border-color 0.2s, box-shadow 0.2s",
    cursor: "pointer", textDecoration: "none", color: "inherit", flex: 1,
  },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  cardIcon: { fontSize: 28 },
  cardTag: { fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 100 },
  cardTitle: { fontSize: 18, fontWeight: 700, color: "#1a1a1a", marginBottom: 8, fontFamily: "'Karla', sans-serif" },
  cardDesc: { fontSize: 14, color: "#5c5c5c", lineHeight: 1.6, flex: 1, marginBottom: 14 },
  cardLink: { fontSize: 14, fontWeight: 700 },

  seoContent: { maxWidth: 680, margin: "0 auto", fontSize: 15, color: "#555", lineHeight: 1.8 },
  seoSubtitle: { fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#1a1a1a", margin: "24px 0 12px" },

  footer: { borderTop: "1px solid #eae6df", padding: "32px 24px", marginTop: 32 },
  footerInner: { maxWidth: 960, margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  footerCopy: { fontSize: 12, color: "#6b6b6b", textAlign: "center" },
};
