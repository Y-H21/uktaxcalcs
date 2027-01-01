import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { trackEvent } from "../lib/analytics";
import { readResults } from "../lib/readResults";
import { findCalculator } from "../lib/sitePages";

// The code that makes each file only loads when someone asks for one.
const FORMATS = {
  pdf: { label: "Download PDF", type: "application/pdf", makeFile: async (results) => (await import("../lib/pdfFile")).makePdfFile(results) },
  xlsx: {
    label: "Download Excel",
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    makeFile: async (results) => (await import("../lib/excelFile")).makeExcelFile(results),
  },
};
const SMALL_PRINT = "Estimates only, not tax advice. Figures are rounded as shown on the page, and rates can change. Check important figures with HMRC or a qualified adviser.";

// Goes last inside a calculator's white card. The files are made in the visitor's browser and never sent to us.
export default function SaveResults() {
  const { pathname } = useLocation();
  const container = useRef(null);
  const [message, setMessage] = useState("");

  const save = async (format) => {
    setMessage("");
    try {
      const now = new Date();
      const { type, makeFile } = FORMATS[format];
      const file = await makeFile({
        title: findCalculator(pathname).title,
        savedOn: now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
        address: `https://uktaxcalcs.co.uk${pathname}`,
        smallPrint: SMALL_PRINT,
        ...readResults(container.current.parentElement),
      });
      const fileAddress = URL.createObjectURL(new Blob([file], { type }));
      const link = document.createElement("a");
      link.href = fileAddress;
      link.download = `uktaxcalcs-${pathname.slice(1)}-${now.toLocaleDateString("sv-SE")}.${format}`;
      link.click();
      // Some phones are still reading the file after the click.
      setTimeout(() => URL.revokeObjectURL(fileAddress), 60000);
      trackEvent("results_saved", { format, calculator: pathname });
    } catch {
      setMessage("Sorry, we couldn't make the file. Check your connection and try again.");
    }
  };

  return (
    <div ref={container} style={styles.box}>
      <p style={styles.title}>Keep a copy of your results</p>
      <div style={styles.buttons}>
        {Object.entries(FORMATS).map(([format, { label }]) => (
          <button key={format} type="button" onClick={() => save(format)} style={styles.button}>{label}</button>
        ))}
      </div>
      <p role="status" style={message ? styles.message : undefined}>{message}</p>
    </div>
  );
}

const styles = {
  box: { marginTop: 24, paddingTop: 18, borderTop: "1px solid #e8e4de" },
  title: { fontSize: 15, fontWeight: 700, marginBottom: 10 },
  buttons: { display: "flex", gap: 8 },
  button: { flex: 1, minHeight: 48, padding: "12px 6px", fontSize: 15, fontWeight: 700, borderRadius: 10, border: "2px solid #0b3b2e", background: "#fff", color: "#0b3b2e", cursor: "pointer", fontFamily: "'Karla', sans-serif" },
  message: { marginTop: 10, fontSize: 14, color: "#b91c1c", lineHeight: 1.5 },
};
