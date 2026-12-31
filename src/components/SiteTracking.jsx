import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { loadAnalytics, readChoice, saveChoice, stopAnalytics, trackEvent, trackPageView } from "../lib/analytics";
import { findCalculator } from "../lib/sitePages";
import { GA_MEASUREMENT_ID } from "../siteConfig";

// Does nothing at all until GA_MEASUREMENT_ID is set in siteConfig.js.
export default function SiteTracking() {
  return GA_MEASUREMENT_ID ? <ConsentAndEvents /> : null;
}

function ConsentAndEvents() {
  const { pathname } = useLocation();
  // Starts hidden so the page matches the HTML made at build time.
  const [isBannerOpen, setIsBannerOpen] = useState(false);
  const [hasAgreed, setHasAgreed] = useState(false);
  const usedCalculator = useRef("");

  useEffect(() => {
    const choice = readChoice();
    if (choice === "yes") {
      loadAnalytics();
      setHasAgreed(true);
    } else if (choice === null) {
      setIsBannerOpen(true);
    }
    const reopenBanner = () => setIsBannerOpen(true);
    window.addEventListener("open-cookie-choices", reopenBanner);
    return () => window.removeEventListener("open-cookie-choices", reopenBanner);
  }, []);

  useEffect(() => {
    usedCalculator.current = "";
    if (hasAgreed) trackPageView(pathname);
  }, [pathname, hasAgreed]);

  useEffect(() => {
    if (!hasAgreed) return undefined;

    // Counted once per visit to a page, the first time someone changes an answer.
    const noteCalculatorUse = (event) => {
      if (!findCalculator(pathname) || usedCalculator.current === pathname) return;
      const isAnswer = event.type === "input" || event.target.closest?.("button[aria-pressed]");
      if (!isAnswer) return;
      usedCalculator.current = pathname;
      trackEvent("calculator_used", { calculator: pathname });
    };
    const noteLinkClick = (event) => {
      const link = event.target.closest?.("a[href]");
      if (!link) return;
      if (link.dataset.partner) {
        trackEvent("affiliate_click", { partner: link.dataset.partner, calculator: pathname });
      } else if (link.protocol.startsWith("http") && link.origin !== window.location.origin) {
        trackEvent("outbound_click", { link_domain: link.hostname, calculator: pathname });
      }
    };

    document.addEventListener("input", noteCalculatorUse);
    document.addEventListener("click", noteCalculatorUse);
    document.addEventListener("click", noteLinkClick);
    return () => {
      document.removeEventListener("input", noteCalculatorUse);
      document.removeEventListener("click", noteCalculatorUse);
      document.removeEventListener("click", noteLinkClick);
    };
  }, [pathname, hasAgreed]);

  const choose = (choice) => {
    saveChoice(choice);
    setIsBannerOpen(false);
    setHasAgreed(choice === "yes");
    if (choice === "yes") loadAnalytics();
    else stopAnalytics();
  };

  if (!isBannerOpen) return null;
  return (
    <section aria-label="Cookie choices" style={styles.banner}>
      <p style={styles.text}>
        Can we use analytics cookies to see which calculators people use? We never collect the numbers you enter. <Link to="/privacy" style={styles.link}>Read more</Link>
      </p>
      <div style={styles.buttons}>
        <button type="button" onClick={() => choose("no")} style={styles.button}>No thanks</button>
        <button type="button" onClick={() => choose("yes")} style={styles.button}>Yes, that's fine</button>
      </div>
    </section>
  );
}

const styles = {
  banner: { position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 150, background: "#fff", borderTop: "3px solid #ffc21a", padding: "14px 16px", fontFamily: "'Karla', sans-serif" },
  text: { maxWidth: 560, margin: "0 auto 10px", fontSize: 15, lineHeight: 1.5, color: "#1a1a1a" },
  link: { color: "#0b3b2e", textDecoration: "underline" },
  buttons: { display: "flex", gap: 10, maxWidth: 560, margin: "0 auto" },
  button: { flex: 1, padding: 12, fontSize: 15, fontWeight: 700, borderRadius: 10, border: "2px solid #0b3b2e", background: "#fff", color: "#0b3b2e", cursor: "pointer", fontFamily: "'Karla', sans-serif" },
};
