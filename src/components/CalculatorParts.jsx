import { useId } from "react";

export const formatPounds = (amount) => {
  const rounded = Math.round(amount);
  return (rounded < 0 ? "-£" : "£") + Math.abs(rounded).toLocaleString("en-GB");
};

// Turns "35,000" into 35000 and an empty box into 0.
export const readAmount = (typedText) => parseFloat(typedText.replace(/,/g, "")) || 0;

const addCommas = (typedText) => {
  const digits = typedText.replace(/[^0-9]/g, "");
  return digits ? Number(digits).toLocaleString("en-GB") : "";
};

export function MoneyInput({ label, hint, value, onChange, placeholder = "0", accentColor }) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} style={styles.label}>{label}</label>
      <div className="money-box" style={styles.inputWrap}>
        <span style={{ ...styles.prefix, color: accentColor }}>£</span>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(addCommas(event.target.value))}
          placeholder={placeholder}
          style={styles.input}
        />
      </div>
      {hint && <p style={styles.hint}>{hint}</p>}
    </div>
  );
}

export function PercentInput({ label, value, onChange, accentColor }) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} style={styles.label}>{label}</label>
      <div className="money-box" style={styles.inputWrap}>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="0"
          style={styles.input}
        />
        <span style={{ ...styles.suffix, color: accentColor }}>%</span>
      </div>
    </div>
  );
}

export function SelectInput({ label, options, value, onChange }) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} style={styles.label}>{label}</label>
      <div style={{ position: "relative" }}>
        <select id={inputId} value={value} onChange={(event) => onChange(event.target.value)} style={{ ...styles.select, paddingRight: 40, textOverflow: "ellipsis" }}>
          {options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
        <span aria-hidden="true" style={styles.selectArrow}>▾</span>
      </div>
    </div>
  );
}

export function DateInput({ label, hint, value, onChange, min, max }) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} style={styles.label}>{label}</label>
      <input id={inputId} type="date" value={value} min={min} max={max} onChange={(event) => onChange(event.target.value)} style={styles.select} />
      {hint && <p style={styles.hint}>{hint}</p>}
    </div>
  );
}

export function ToggleGroup({ label, options, selected, onSelect }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <span id={labelId} style={styles.label}>{label}</span>
      <div style={styles.toggleRow}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected === option.id}
            onClick={() => onSelect(option.id)}
            style={{ ...styles.toggle, ...(selected === option.id ? styles.toggleActive : {}) }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export const YES_NO = [
  { id: "no", label: "No" },
  { id: "yes", label: "Yes" },
];

export const PAY_VIEWS = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

export function ResultRow({ label, amount, isDeduction = false, isTotal = false }) {
  return (
    <div style={{ ...styles.resultRow, ...(isTotal ? styles.totalRow : {}) }}>
      <span>{label}</span>
      <span style={{ color: isDeduction ? "#dc2626" : "inherit", whiteSpace: "nowrap" }}>
        {isDeduction && Math.round(amount) > 0 ? "-" : ""}{formatPounds(amount)}
      </span>
    </div>
  );
}

export const calculatorCss = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Karla:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #f5f0eb; }
  input { outline: none; }
  .money-box:focus-within, button:focus-visible, select:focus-visible, input[type="date"]:focus-visible { outline: 2px solid #1a1a1a; outline-offset: 2px; }
`;

export const styles = {
  page: { fontFamily: "'Karla', sans-serif", background: "#f5f0eb", minHeight: "100vh", color: "#1a1a1a", padding: "24px 16px" },
  container: { maxWidth: 560, margin: "0 auto" },
  header: { textAlign: "center", marginBottom: 28 },
  badge: { display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", padding: "4px 12px", borderRadius: 100, marginBottom: 14 },
  title: { fontFamily: "'Instrument Serif', serif", fontSize: "clamp(26px, 5vw, 36px)", fontWeight: 400, lineHeight: 1.15, marginBottom: 8 },
  subtitle: { fontSize: 15, color: "#5c5c5c", lineHeight: 1.6, maxWidth: 480, margin: "0 auto" },
  card: { background: "#fff", borderRadius: 16, padding: "8px 20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)" },
  label: { display: "block", fontSize: 13, fontWeight: 700, color: "#5c5c5c", marginBottom: 6, marginTop: 16 },
  hint: { fontSize: 13, color: "#6b6b6b", lineHeight: 1.5, marginTop: 6 },
  inputWrap: { display: "flex", alignItems: "center", background: "#f9f7f4", borderRadius: 10, border: "2px solid #e8e4de" },
  prefix: { padding: "0 0 0 12px", fontSize: 18, fontWeight: 700 },
  suffix: { padding: "0 12px 0 0", fontSize: 18, fontWeight: 700 },
  input: { flex: 1, minWidth: 0, width: "100%", padding: 12, fontSize: 18, fontWeight: 700, border: "none", background: "transparent", fontFamily: "'Karla', sans-serif", color: "#1a1a1a" },
  select: { display: "block", width: "100%", minWidth: 0, minHeight: 50, padding: 12, fontSize: 16, fontWeight: 700, borderRadius: 10, border: "2px solid #e8e4de", background: "#f9f7f4", fontFamily: "'Karla', sans-serif", color: "#1a1a1a", WebkitAppearance: "none", appearance: "none" },
  selectArrow: { position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 18, pointerEvents: "none" },
  list: { paddingLeft: 20, fontSize: 15, color: "#4a4a4a", lineHeight: 1.7, marginBottom: 10 },
  toggleRow: { display: "flex", gap: 8 },
  toggle: { flex: 1, padding: "12px 6px", fontSize: 13, fontWeight: 600, border: "2px solid #e8e4de", borderRadius: 10, background: "#f9f7f4", color: "#5c5c5c", cursor: "pointer", fontFamily: "'Karla', sans-serif" },
  toggleActive: { background: "#0b3b2e", color: "#fff", border: "2px solid #0b3b2e" },
  headline: { marginTop: 24, padding: 20, background: "#0b3b2e", borderRadius: 14, color: "#fff", textAlign: "center" },
  headlineLabel: { fontSize: 13, color: "#cfe0d9", fontWeight: 600, marginBottom: 4 },
  headlineValue: { fontFamily: "'Instrument Serif', serif", fontSize: 40, lineHeight: 1.1, color: "#ffc21a" },
  headlineSplit: { display: "flex", justifyContent: "center", gap: 32, marginTop: 14, paddingTop: 14, borderTop: "1px solid #2f5c4e" },
  headlineSmall: { fontFamily: "'Instrument Serif', serif", fontSize: 24 },
  notice: { marginTop: 14, padding: "12px 14px", background: "#fef3c7", borderRadius: 10, fontSize: 14, color: "#7a3a0c", lineHeight: 1.55 },
  breakdown: { marginTop: 20 },
  breakdownTitle: { fontSize: 15, fontWeight: 700, marginBottom: 6 },
  resultRow: { display: "flex", justifyContent: "space-between", gap: 16, padding: "9px 0", borderBottom: "1px solid #f0ede8", fontSize: 15, color: "#4a4a4a" },
  totalRow: { borderTop: "2px solid #1a1a1a", fontWeight: 700, color: "#1a1a1a" },
  info: { marginTop: 28, padding: "20px 0" },
  infoTitle: { fontFamily: "'Instrument Serif', serif", fontSize: 24, fontWeight: 400, marginBottom: 12 },
  infoHeading: { fontSize: 16, fontWeight: 700, marginTop: 16, marginBottom: 6 },
  infoText: { fontSize: 15, color: "#4a4a4a", lineHeight: 1.7, marginBottom: 10 },
  footer: { marginTop: 8, padding: "14px 0", borderTop: "1px solid #e0dbd4", fontSize: 13, color: "#6b6b6b", textAlign: "center", lineHeight: 1.6 },
};
