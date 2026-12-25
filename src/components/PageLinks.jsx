import { Link } from "react-router-dom";

const LINKS = [
  { path: "/", label: "All calculators" },
  { path: "/income-tax", label: "Income tax" },
  { path: "/self-assessment", label: "Self Assessment" },
  { path: "/stamp-duty", label: "Stamp duty" },
  { path: "/mortgage", label: "Mortgage" },
  { path: "/contractor", label: "Contractor pay" },
  { path: "/rental-yield", label: "Rental yield" },
  { path: "/side-hustle-tax", label: "Side hustle tax" },
  { path: "/making-tax-digital", label: "Making Tax Digital" },
  { path: "/landlord-register", label: "Landlord register" },
  { path: "/landlord-tax-2027", label: "Landlord tax 2027" },
  { path: "/privacy", label: "Privacy" },
];

export default function PageLinks() {
  return (
    <nav aria-label="Site pages" style={styles.nav}>
      {LINKS.map((link) => (
        <Link key={link.path} to={link.path} style={styles.link}>{link.label}</Link>
      ))}
    </nav>
  );
}

const styles = {
  nav: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 16px", marginTop: 20 },
  link: { fontSize: 14, color: "#5c5c5c", padding: "8px 0", textDecoration: "underline" },
};
