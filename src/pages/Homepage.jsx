import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { TAX_YEAR } from "../lib/taxRates";

const TOOLS = [
  {
    slug: "/income-tax",
    title: "Income Tax Calculator",
    desc: "See your take-home pay after income tax, National Insurance, pension and student loans. Includes bonuses, master's loans and Scotland.",
    icon: "💷",
    tag: "Employees",
    color: "#0f766e",
  },
  {
    slug: "/self-assessment",
    title: "Self Assessment Calculator",
    desc: "Work out what you'll owe HMRC on 31 January and 31 July, including payments on account.",
    icon: "🧾",
    tag: "Due 31 January",
    color: "#b45309",
  },
  {
    slug: "/making-tax-digital",
    title: "Making Tax Digital Checker",
    desc: "Self-employed or a landlord? Find out if you have to join in April 2027, and when your first update is due.",
    icon: "📱",
    tag: "New for 2027",
    color: "#be185d",
  },
  {
    slug: "/landlord-register",
    title: "Landlord Register Checker",
    desc: "Find your region's deadline to register your rental property in England, and your exact first payment.",
    icon: "🗝️",
    tag: "Landlords",
    color: "#4338ca",
  },
  {
    slug: "/landlord-tax-2027",
    title: "Landlord Tax Rise Calculator",
    desc: "See how much more tax you'll pay on your rent from April 2027, with mortgage interest included.",
    icon: "📈",
    tag: "Landlords",
    color: "#15803d",
  },
  {
    slug: "/stamp-duty",
    title: "Stamp Duty Calculator",
    desc: "Calculate SDLT for England & Northern Ireland. Covers standard, first-time buyer, and additional property rates.",
    icon: "🏠",
    tag: "Home buyers",
    color: "#0b7a4b",
  },
  {
    slug: "/mortgage",
    title: "Mortgage Affordability Calculator",
    desc: "See how much you can borrow based on your salary. Uses the standard 4.5x lender multiplier with monthly payment breakdown.",
    icon: "🏦",
    tag: "Borrowing",
    color: "#2d6a4f",
  },
  {
    slug: "/contractor",
    title: "Contractor Take-Home Pay",
    desc: "Inside or outside IR35? See your real take-home pay as a UK contractor with Ltd company optimisation.",
    icon: "💼",
    tag: "Contractors",
    color: "#1e40af",
  },
  {
    slug: "/rental-yield",
    title: "Rental Yield Calculator",
    desc: "Calculate gross yield, net yield, and monthly cashflow for any UK buy-to-let property investment.",
    icon: "📊",
    tag: "Landlords",
    color: "#065f46",
  },
  {
    slug: "/side-hustle-tax",
    title: "Side Hustle Tax Calculator",
    desc: "Earning extra alongside your job? See exactly how much tax you owe HMRC on your side hustle profits.",
    icon: "⚡",
    tag: "Side income",
    color: "#9333ea",
  },
];

const UPCOMING = [
  "Dividend Tax Calculator",
  "Capital Gains Tax Calculator",
  "Student Loan Repayment Calculator",
  "Pension Calculator (SIPP vs Workplace)",
  "VAT Threshold Calculator",
];


export default function Homepage() {
  return (
    <div style={S.page}>
      <PageMeta
        title="Free UK Tax Calculators 2026/27 | UKTaxCalcs.co.uk"
        description="Free UK calculators for income tax, Self Assessment, stamp duty, mortgage affordability, contractor take-home pay, rental yield and side hustle tax. No sign-up."
        path="/"
      />
      <style>{css}</style>

      {/* NAV */}
      <nav style={S.nav}>
        <div style={S.navInner}>
          <img src="/logo.webp" alt="UKTaxCalcs" width="155" height="38" style={{ display: "block" }} />
          <div style={S.navRight}>
            <a href="#tools" style={S.navLink}>Tools</a>
            <a href="#about" style={S.navLink}>About</a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={S.hero}>
        <div>
          <p style={S.heroEyebrow}>Free UK tax & property calculators</p>
        </div>
        <div>
          <h1 style={S.heroTitle}>
            Know your numbers<br />
            <span style={S.heroAccent}>before you commit.</span>
          </h1>
        </div>
        <div>
          <p style={S.heroSub}>
            Income tax, Self Assessment, stamp duty, mortgage affordability, contractor pay, rental yields, and side hustle tax — calculated in seconds. No sign-up. No nonsense.
          </p>
        </div>
        <div>
          <a href="#tools" style={S.heroCta}>Explore calculators ↓</a>
        </div>
      </section>

      {/* TOOLS GRID */}
      <section id="tools" style={S.section}>
        <div>
          <p style={S.sectionEyebrow}>CALCULATORS</p>
          <h2 style={S.sectionTitle}>Pick your calculator.</h2>
        </div>

        <div style={S.grid}>
          {TOOLS.map((tool, i) => (
            <div key={i} style={{ display: "flex" }}>
              <a href={tool.slug} style={S.card}>
                <div style={S.cardTop}>
                  <span style={S.cardIcon}>{tool.icon}</span>
                  <span style={{ ...S.cardTag, background: `${tool.color}14`, color: tool.color }}>{tool.tag}</span>
                </div>
                <h3 style={S.cardTitle}>{tool.title}</h3>
                <p style={S.cardDesc}>{tool.desc}</p>
                <span style={{ ...S.cardLink, color: tool.color }}>
                  Calculate now →
                </span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* COMING SOON */}
      <section style={{ ...S.section, background: "#f9f7f4", maxWidth: "100%", padding: "64px 24px" }}>
        <div>
          <p style={S.sectionEyebrow}>COMING SOON</p>
          <h2 style={S.sectionTitle}>More calculators on the way.</h2>
        </div>
        <div style={S.upcoming}>
          {UPCOMING.map((item, i) => (
            <div key={i}>
              <div style={S.upcomingItem}>
                <span style={S.upcomingDot} />
                {item}
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* SEO CONTENT */}
      <section id="about" style={S.section}>
        <div>
          <h2 style={S.sectionTitle}>About UKTaxCalcs</h2>
        </div>
        <div style={S.seoContent}>
          <div>
            <p>
              UKTaxCalcs.co.uk provides free, accurate financial calculators for anyone navigating the UK tax system. Whether you're buying your first home, working as a contractor, investing in buy-to-let property, or earning extra income from a side hustle — our tools help you understand exactly what you'll pay and what you'll keep.
            </p>
          </div>
          <div>
            <p>
              All calculators are updated for the {TAX_YEAR} tax year using rates published on GOV.UK. We cover income tax and take-home pay across the UK, Self Assessment for England, Wales and Northern Ireland, Stamp Duty Land Tax (SDLT) for England and Northern Ireland, mortgage affordability based on standard lender criteria, contractor take-home pay for both inside and outside IR35 arrangements, rental yield analysis for buy-to-let investors, and self-employment tax for side hustles and freelance work.
            </p>
          </div>
          <div>
            <p>
              Our tools are designed to be simple, fast, and mobile-friendly. No sign-up required, and the numbers you enter stay in your browser. Just enter your numbers and get instant results with full breakdowns. While our calculators provide helpful estimates, they should not be treated as financial advice — always consult a qualified professional for decisions involving significant sums.
            </p>
          </div>
          <div>
            <h3 style={S.seoSubtitle}>Frequently Asked Questions</h3>
            <p><strong>Are these calculators free?</strong> Yes, completely free with no sign-up required.</p>
            <p><strong>How accurate are the results?</strong> Our calculators use {TAX_YEAR} rates from GOV.UK and standard lender criteria. Results are estimates — for exact figures, consult a tax professional or mortgage adviser.</p>
            <p><strong>Do you cover Scotland and Wales?</strong> Currently our stamp duty calculator covers England and Northern Ireland (SDLT). Scotland (LBTT) and Wales (LTT) calculators are coming soon.</p>
            <p><strong>Can I use these on mobile?</strong> Yes, all calculators are fully responsive and work on any device.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={S.footer}>
        <div style={S.footerInner}>
          <img src="/logo.webp" alt="UKTaxCalcs" width="155" height="38" style={{ display: "block" }} />
          <PageLinks />
          <p style={S.footerCopy}>© 2026 UKTaxCalcs.co.uk — Free UK tax calculators. Not financial advice.</p>
        </div>
      </footer>
    </div>
  );
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Karla:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { background: #faf8f5; }
  a { text-decoration: none; }
`;

const S = {
  page: { fontFamily: "'Karla', sans-serif", background: "#faf8f5", color: "#1a1a1a", overflowX: "hidden" },

  nav: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "3px solid #ffc21a" },
  navInner: { maxWidth: 960, margin: "0 auto", padding: "14px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  navRight: { display: "flex", gap: 20 },
  navLink: { fontSize: 14, fontWeight: 600, color: "#0b3b2e" },

  hero: { maxWidth: 680, margin: "0 auto", padding: "140px 24px 64px", textAlign: "center" },
  heroEyebrow: { fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#0b7a4b", marginBottom: 16 },
  heroTitle: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(32px, 6vw, 52px)", fontWeight: 400, lineHeight: 1.12, color: "#1a1a1a", marginBottom: 20, letterSpacing: "-0.01em" },
  heroAccent: { color: "#0b7a4b" },
  heroSub: { fontSize: 17, lineHeight: 1.65, color: "#5c5c5c", maxWidth: 500, margin: "0 auto 28px" },
  heroCta: { display: "inline-block", padding: "13px 28px", background: "#0b3b2e", color: "#fff", borderRadius: 10, fontSize: 15, fontWeight: 700 },

  section: { maxWidth: 960, margin: "0 auto", padding: "64px 24px" },
  sectionEyebrow: { fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#0b7a4b", marginBottom: 8, textAlign: "center" },
  sectionTitle: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 400, color: "#1a1a1a", textAlign: "center", marginBottom: 36 },

  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 },
  card: {
    display: "flex", flexDirection: "column", padding: "24px 22px", background: "#fff",
    borderRadius: 14, border: "1px solid #eae6df", transition: "border-color 0.2s, box-shadow 0.2s",
    cursor: "pointer", textDecoration: "none", color: "inherit", flex: 1,
  },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  cardIcon: { fontSize: 28 },
  cardTag: { fontSize: 10, fontWeight: 700, letterSpacing: "0.04em", padding: "3px 8px", borderRadius: 100, textTransform: "uppercase" },
  cardTitle: { fontSize: 18, fontWeight: 700, color: "#1a1a1a", marginBottom: 8, fontFamily: "'Karla', sans-serif" },
  cardDesc: { fontSize: 14, color: "#5c5c5c", lineHeight: 1.6, flex: 1, marginBottom: 14 },
  cardLink: { fontSize: 14, fontWeight: 700 },

  upcoming: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, maxWidth: 600, margin: "0 auto 32px" },
  upcomingItem: { display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "#fff", borderRadius: 100, border: "1px solid #eae6df", fontSize: 14, color: "#555", fontWeight: 500 },
  upcomingDot: { width: 6, height: 6, borderRadius: "50%", background: "#ffc21a" },


  seoContent: { maxWidth: 680, margin: "0 auto", fontSize: 15, color: "#555", lineHeight: 1.8 },
  seoSubtitle: { fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#1a1a1a", margin: "24px 0 12px" },


  footer: { borderTop: "1px solid #eae6df", padding: "32px 24px", marginTop: 32 },
  footerInner: { maxWidth: 960, margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  footerCopy: { fontSize: 12, color: "#6b6b6b", textAlign: "center" },
};
