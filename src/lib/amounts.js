// Turns "35,000.50" into 35000.5 and an empty box into 0.
export const readAmount = (typedText) => parseFloat(String(typedText).replace(/,/g, "")) || 0;

// Adds commas while someone types, and keeps any pence. "£35000.50" becomes "35,000.50".
export function formatTypedAmount(typedText) {
  const [pounds, ...afterPoint] = typedText.replace(/[^0-9.]/g, "").split(".");
  const poundsWithCommas = pounds ? Number(pounds.slice(0, 12)).toLocaleString("en-GB") : "";
  if (afterPoint.length === 0) return poundsWithCommas;
  return `${poundsWithCommas || "0"}.${afterPoint.join("").slice(0, 2)}`;
}

// For boxes that aren't money, such as a percentage or a number of days.
export const keepNumber = (typedText) => typedText.replace(/[^0-9.]/g, "");
