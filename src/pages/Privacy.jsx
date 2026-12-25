import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { CONTACT_EMAIL } from "../siteConfig";

export default function Privacy() {
  return (
    <div style={styles.page}>
      <PageMeta
        title="Privacy and terms | UKTaxCalcs.co.uk"
        description="How UKTaxCalcs.co.uk handles your data, and the terms for using our calculators."
        path="/privacy"
      />
      <style>{css}</style>
      <main style={styles.container}>
        <h1 style={styles.title}>Privacy and terms</h1>

        <h2 style={styles.heading}>The numbers you enter</h2>
        <p style={styles.text}>The calculators run in your browser. The figures you type are not sent to us or saved.</p>

        <h2 style={styles.heading}>Cookies and advertising</h2>
        <p style={styles.text}>
          We use Google AdSense to show adverts. Google and its partners may use cookies or similar technology to show and measure ads.
          You can read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites like this one</a> and
          manage your choices in <a href="https://myadcenter.google.com/">Google's My Ad Centre</a>.
        </p>

        <h2 style={styles.heading}>Hosting and fonts</h2>
        <p style={styles.text}>
          The site is hosted by Vercel and loads fonts from Google. Both receive basic technical details, such as your IP address, when you open a page.
        </p>

        <h2 style={styles.heading}>Using the results</h2>
        <p style={styles.text}>
          Results are estimates based on published UK rates. They are not financial, tax or legal advice. Check important figures with HMRC or a
          qualified adviser before relying on them.
        </p>

        {CONTACT_EMAIL && (
          <>
            <h2 style={styles.heading}>Contact</h2>
            <p style={styles.text}>Questions about this page: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          </>
        )}

        <PageLinks />
      </main>
    </div>
  );
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Karla:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
`;

const styles = {
  page: { minHeight: "100vh", background: "#faf8f5", fontFamily: "'Karla', sans-serif", padding: "40px 16px" },
  container: { maxWidth: 600, margin: "0 auto" },
  title: { fontFamily: "'Instrument Serif', serif", fontSize: 36, fontWeight: 400, color: "#1a1a1a", marginBottom: 20 },
  heading: { fontSize: 18, color: "#1a1a1a", margin: "24px 0 6px" },
  text: { fontSize: 16, color: "#555", lineHeight: 1.7 },
};
