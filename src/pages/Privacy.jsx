import { styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import { CONTACT_EMAIL, GA_MEASUREMENT_ID } from "../siteConfig";

const openCookieChoices = () => window.dispatchEvent(new Event("open-cookie-choices"));

export default function Privacy() {
  return (
    <div style={styles.page}>
      <PageMeta
        title="Privacy and Cookies | UKTaxCalcs.co.uk"
        description="What UKTaxCalcs.co.uk does and doesn't collect, how cookies and advertising work, and your rights over your data."
        path="/privacy"
      />
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>Privacy and cookies</h1>
          <p style={styles.subtitle}>Last updated January 2027.</p>
        </header>

        <section>
          <h2 style={styles.infoHeading}>The numbers you enter</h2>
          <p style={styles.infoText}>The calculators run in your browser. The figures you type aren't sent to us or saved. If you download your results, the file is made in your browser and only saved on your device.</p>

          <h2 style={styles.infoHeading}>Hosting</h2>
          <p style={styles.infoText}>
            Our hosting company, Cloudflare, receives basic technical details when you open a page, such as your IP address and browser type. It needs these to send you the page and keep the site secure. Our legal reason for this is our legitimate interest in running a safe, working website. Cloudflare may handle this data outside the UK. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare's privacy policy</a>.
          </p>

          <h2 style={styles.infoHeading}>Analytics cookies</h2>
          {GA_MEASUREMENT_ID ? (
            <>
              <p style={styles.infoText}>
                If you agree, we use Google Analytics to count visits and see which calculators, links and download buttons people use. It sets cookies whose names start with _ga, which can last up to two years. It doesn't receive the numbers you enter. If you say no, it doesn't load. Our legal reason for using it is your consent. Google may handle this data outside the UK. See <a href="https://policies.google.com/privacy">Google's privacy policy</a>.
              </p>
              <p style={styles.infoText}>
                We remember your choice in your browser. <button type="button" onClick={openCookieChoices} style={buttonStyle}>Change my choice</button>
              </p>
            </>
          ) : (
            <p style={styles.infoText}>We don't use analytics cookies. If that changes, we'll ask you first and update this page.</p>
          )}

          <h2 style={styles.infoHeading}>Visitor counts without cookies</h2>
          <p style={styles.infoText}>
            We also use Cloudflare Web Analytics to see how many people visit, which pages they open, which site they came from and how fast pages load. It runs whatever you choose in our cookie message. Cloudflare says it doesn't use cookies, doesn't store anything on your device, doesn't build a profile of you, and discards your IP address without storing it. It doesn't receive the numbers you enter.
          </p>
          <p style={styles.infoText}>
            Our legal reason is our legitimate interest in knowing which pages are useful and working properly. You can object by emailing us, and a content blocker in your browser will stop it. See <a href="https://www.cloudflare.com/web-analytics/">how Cloudflare describes it</a>.
          </p>

          <h2 style={styles.infoHeading}>Advertising</h2>
          <p style={styles.infoText}>
            We don't show adverts at the moment. We've applied to show Google adverts to help pay for the site. We'll ask for your cookie choices before any adverts start. If they do start:
          </p>
          <ul style={styles.list}>
            <li>Google and other companies will use cookies to show adverts based on your visits to this site and others.</li>
            <li>Google's advertising cookies let it and its partners choose adverts for you in this way.</li>
            <li>You can turn off personalised adverts in <a href="https://adssettings.google.com">Google's Ads Settings</a>, or at <a href="https://www.aboutads.info">aboutads.info</a>.</li>
            <li>You can read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites like ours</a>.</li>
          </ul>

          <h2 style={styles.infoHeading}>If you email us</h2>
          <p style={styles.infoText}>
            Emails to us also pass through Cloudflare, which forwards them to our Gmail inbox. We use your email address and message only to reply and to fix problems, because it's in both our interests to answer you. We delete emails when we no longer need them. Please don't send your National Insurance number or bank details.
          </p>

          <h2 style={styles.infoHeading}>Your rights</h2>
          <p style={styles.infoText}>
            You can ask for a copy of any personal data we hold about you, or ask us to correct or delete it, limit how we use it, or stop. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. If you're not happy with our answer, you can complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner's Office</a>.
          </p>
        </section>

        <PageLinks />
      </main>
    </div>
  );
}

const buttonStyle = { background: "none", border: "none", padding: 0, font: "inherit", color: "#0b3b2e", textDecoration: "underline", cursor: "pointer" };
