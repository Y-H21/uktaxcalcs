import { Link, useLocation } from "react-router-dom";

export default function SiteHeader() {
  const { pathname } = useLocation();
  if (pathname === "/") return null; // The home page has its own menu bar

  return (
    <header style={styles.bar}>
      <Link to="/" aria-label="UKTaxCalcs home" style={styles.link}>
        <img src="/logo.webp" alt="UKTaxCalcs" width="155" height="38" style={styles.logo} />
      </Link>
      <Link to="/" style={styles.allLink}>All calculators</Link>
    </header>
  );
}

const styles = {
  bar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "10px 16px", background: "#fff", borderBottom: "3px solid #ffc21a" },
  link: { display: "flex", padding: "3px 0" },
  logo: { display: "block" },
  allLink: { fontFamily: "'Karla', sans-serif", fontSize: 14, fontWeight: 700, color: "#0b3b2e", padding: "12px 0", textDecoration: "none", whiteSpace: "nowrap" },
};
