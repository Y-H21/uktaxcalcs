import { getPartnersForPage } from "../lib/partners";

// Shows nothing until a partner in lib/partners.js is approved and has a tracking link.
export default function PartnerSuggestions({ path }) {
  const partners = getPartnersForPage(path);
  if (partners.length === 0) return null;

  return (
    <aside aria-label="Paid recommendations" style={styles.box}>
      <p style={styles.disclosure}><strong>Ad.</strong> These are affiliate links. We earn money if you sign up, and it doesn't cost you any more.</p>
      {partners.map((partner) => (
        <a
          key={partner.id}
          href={partner.url}
          target="_blank"
          rel="sponsored nofollow noopener"
          data-partner={partner.id}
          style={styles.link}
        >
          <strong>{partner.name}</strong> (ad): {partner.text}
        </a>
      ))}
    </aside>
  );
}

const styles = {
  box: { marginTop: 24, padding: "14px 16px", background: "#fff", border: "1px solid #eae6df", borderRadius: 12 },
  disclosure: { fontSize: 13, color: "#5c5c5c", lineHeight: 1.5, marginBottom: 6 },
  link: { display: "block", padding: "10px 0", fontSize: 15, lineHeight: 1.5, color: "#0b3b2e" },
};
