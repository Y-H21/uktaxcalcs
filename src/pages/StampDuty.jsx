import { useState } from "react";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { handleAmountChange, readAmount } from "../lib/amounts";
import { calculateStampDuty, getStampDutyBands } from "../lib/taxCalculations";
import { RATES_CHECKED_ON, STAMP_DUTY, TAX_YEAR } from "../lib/taxRates";

export default function StampDutyCalc() {
  const [price, setPrice] = useState("");
  const [type, setType] = useState("residential");
  const parsed = readAmount(price);

  const rates = getStampDutyBands(parsed, type);
  const tax = calculateStampDuty(parsed, type);
  const effective = parsed > 0 ? ((tax / parsed) * 100).toFixed(2) : "0.00";

  const breakdown = rates.map((band) => {
    if (parsed <= band.min) return null;
    const taxable = Math.min(parsed, band.max === Infinity ? parsed : band.max) - band.min;
    const bandTax = taxable * band.rate;
    if (taxable <= 0) return null;
    return {
      range: `£${band.min.toLocaleString("en-GB")} – £${band.max === Infinity ? parsed.toLocaleString("en-GB") : band.max.toLocaleString("en-GB")}`,
      rate: `${(band.rate * 100).toFixed(0)}%`,
      taxable: `£${taxable.toLocaleString("en-GB")}`,
      tax: `£${bandTax.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
    };
  }).filter(Boolean);

  return (
    <div style={S.page}>
      <PageMeta
        title="Stamp Duty Calculator 2026/27 | UKTaxCalcs.co.uk"
        description="Work out Stamp Duty Land Tax in England and Northern Ireland for standard buyers, first-time buyers and additional properties."
        path="/stamp-duty"
      />
      <style>{css}</style>
      <main id="main" style={S.container}>
        <div style={S.header}>
          <div style={S.badge}>RATES CHECKED {RATES_CHECKED_ON.toUpperCase()}</div>
          <h1 style={S.title}>UK Stamp Duty Calculator</h1>
          <p style={S.sub}>Calculate your Stamp Duty Land Tax (SDLT) instantly for England & Northern Ireland.</p>
        </div>

        <div style={S.card}>
          <label htmlFor="stamp-duty-1" style={S.label}>Property Price</label>
          <div style={S.inputWrap}>
            <span style={S.pound}>£</span>
            <input id="stamp-duty-1"
              type="text"
              inputMode="decimal"
              value={price}
              onChange={(e) => handleAmountChange(e, setPrice)}
              placeholder="e.g. 350,000"
              style={S.input}
            />
          </div>

          <span style={S.label}>Buyer Type</span>
          <div role="group" aria-label="Buyer Type" style={S.toggleRow}>
            {[
              { id: "residential", label: "Standard" },
              { id: "ftb", label: "First-Time Buyer" },
              { id: "additional", label: "Additional Property" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={type === t.id}
                onClick={() => setType(t.id)}
                style={{
                  ...S.toggle,
                  ...(type === t.id ? S.toggleActive : {}),
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {type === "ftb" && parsed > STAMP_DUTY.firstTimeBuyerMaxPrice && (
            <div data-save="note" style={S.warning}>
              First-time buyer relief only applies to properties up to £500,000. Standard rates shown instead.
            </div>
          )}

          <div style={S.resultBox} aria-live="polite">
            <div style={S.resultMain}>
              <div style={S.resultLabel}>Stamp Duty to Pay</div>
              <div style={S.resultValue}>
                £{tax.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </div>
              <div style={S.resultEffective}>Effective rate: {effective}%</div>
            </div>
          </div>

          {breakdown.length > 0 && (
            <div style={S.breakdownSection}>
              <div data-save="title" style={S.breakdownTitle}>Tax Breakdown</div>
              <div style={S.breakdownHeader}>
                <span>Band</span><span>Rate</span><span>Taxable</span><span>Tax</span>
              </div>
              {breakdown.map((b, i) => (
                <div key={i} data-save-label={`${b.range} at ${b.rate}`} style={S.breakdownRow}>
                  <span style={S.breakdownCell}>{b.range}</span>
                  <span style={S.breakdownCell}>{b.rate}</span>
                  <span style={S.breakdownCell}>{b.taxable}</span>
                  <span style={{ ...S.breakdownCell, fontWeight: 700 }}>{b.tax}</span>
                </div>
              ))}
            </div>
          )}

          <SaveResults />
        </div>

        <div style={S.infoSection}>
          <h2 style={S.infoTitle}>How Stamp Duty Works in {TAX_YEAR}</h2>
          <p style={S.infoText}>
            Stamp Duty Land Tax (SDLT) is a tax paid when you buy property or land over a certain price in England and Northern Ireland. The tax is calculated on a tiered basis — you only pay each rate on the portion of the price within that band, similar to income tax brackets.
          </p>
          <p style={S.infoText}>
            First-time buyers benefit from relief on properties up to £500,000, paying nothing on the first £300,000 and 5% on the rest. Above £500,000 there is no relief and standard rates apply. Additional properties such as buy-to-let and second homes usually attract a 5% surcharge across all bands, unless you are replacing your main home.
          </p>
          <h3 style={S.infoSubtitle}>Current SDLT Rates ({TAX_YEAR})</h3>
          <p style={S.infoText}>
            Standard residential: 0% up to £125,000, 2% on £125,001–£250,000, 5% on £250,001–£925,000, 10% on £925,001–£1,500,000, and 12% above £1,500,000. Scotland and Wales have their own equivalents (LBTT and LTT respectively).
          </p>
        </div>

        <div style={S.footer}>
          <p>This calculator provides estimates only and should not be treated as financial advice. It does not include the 2% surcharge for buyers who live outside the UK. Scotland (LBTT) and Wales (LTT) have different rates.</p>
        </div>
        <PageLinks />
      </main>
    </div>
  );
}

const css = `
  body { background: #f5f0eb; }
`;

const S = {
  page: {
    fontFamily: "'Karla', sans-serif",
    background: "#f5f0eb",
    minHeight: "100vh",
    color: "#1a1a1a",
    padding: "24px 16px",
  },
  container: { maxWidth: 560, margin: "0 auto" },
  header: { textAlign: "center", marginBottom: 32 },
  badge: {
    display: "inline-block",
    fontSize: 11, fontWeight: 700, letterSpacing: "0.1em",
    color: "#065f46", background: "rgba(11,122,75,0.1)",
    padding: "4px 12px", borderRadius: 100, marginBottom: 16,
  },
  title: {
    fontFamily: "'Instrument Serif', serif",
    fontSize: "clamp(28px, 5vw, 40px)",
    fontWeight: 400, lineHeight: 1.15, marginBottom: 10, color: "#1a1a1a",
  },
  sub: { fontSize: 15, color: "#6b6b6b", lineHeight: 1.5 },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "28px 24px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)",
  },
  label: {
    display: "block", fontSize: 12, fontWeight: 700, letterSpacing: "0.06em",
    color: "#6b6b6b", textTransform: "uppercase", marginBottom: 8, marginTop: 20,
  },
  inputWrap: {
    display: "flex", alignItems: "center", background: "#f9f7f4",
    borderRadius: 10, border: "2px solid #e8e4de", overflow: "hidden",
  },
  pound: {
    padding: "0 0 0 16px", fontSize: 22, fontWeight: 700, color: "#0b7a4b",
  },
  input: {
    flex: 1, minWidth: 0, padding: "14px 16px", fontSize: 22, fontWeight: 700,
    border: "none", background: "transparent",
    fontFamily: "'Karla', sans-serif", color: "#1a1a1a",
  },
  toggleRow: { display: "flex", gap: 8 },
  toggle: {
    flex: 1, minWidth: 0, padding: "10px 4px", fontSize: 13, fontWeight: 600,
    border: "2px solid #e8e4de", borderRadius: 10, background: "#f9f7f4",
    color: "#6b6b6b", cursor: "pointer", transition: "all 0.2s",
    fontFamily: "'Karla', sans-serif",
  },
  toggleActive: {
    background: "#0b3b2e", color: "#fff", border: "2px solid #0b3b2e",
  },
  warning: {
    marginTop: 12, padding: "10px 14px", background: "#fef3c7",
    borderRadius: 8, fontSize: 13, color: "#92400e", lineHeight: 1.5,
  },
  resultBox: {
    marginTop: 24, padding: 24, background: "#0b3b2e", borderRadius: 14,
    textAlign: "center",
  },
  resultLabel: { fontSize: 13, color: "#cfe0d9", marginBottom: 4, fontWeight: 600 },
  resultValue: {
    fontFamily: "'Instrument Serif', serif",
    fontSize: 44, color: "#fff", lineHeight: 1.1,
  },
  resultEffective: { fontSize: 14, color: "#cfe0d9", marginTop: 6, fontWeight: 600 },
  breakdownSection: { marginTop: 20 },
  breakdownTitle: {
    fontSize: 12, fontWeight: 700, letterSpacing: "0.06em",
    color: "#6b6b6b", textTransform: "uppercase", marginBottom: 10,
  },
  breakdownHeader: {
    display: "grid", gridTemplateColumns: "2fr 1fr 1.2fr 1fr",
    fontSize: 11, fontWeight: 700, color: "#6b6b6b", textTransform: "uppercase",
    letterSpacing: "0.05em", padding: "0 0 8px", borderBottom: "1px solid #eee",
  },
  breakdownRow: {
    display: "grid", gridTemplateColumns: "2fr 1fr 1.2fr 1fr",
    padding: "10px 0", borderBottom: "1px solid #f5f5f5", fontSize: 13,
  },
  breakdownCell: { color: "#444" },
  infoSection: {
    marginTop: 32, padding: "24px 0",
  },
  infoTitle: {
    fontFamily: "'Instrument Serif', serif",
    fontSize: 24, marginBottom: 14, color: "#1a1a1a",
  },
  infoSubtitle: {
    fontSize: 16, fontWeight: 700, marginTop: 16, marginBottom: 8, color: "#1a1a1a",
  },
  infoText: {
    fontSize: 14, color: "#555", lineHeight: 1.75, marginBottom: 12,
  },
  footer: {
    marginTop: 24, padding: "16px 0", borderTop: "1px solid #e0dbd4",
    fontSize: 12, color: "#6b6b6b", textAlign: "center", lineHeight: 1.6,
  },
};
