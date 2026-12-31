// Turns "35,000.50" into 35000.5 and an empty box into 0.
export const readAmount = (typedText) => parseFloat(String(typedText).replace(/,/g, "")) || 0;

// Adds commas while someone types, and keeps any pence. "£35000.50" becomes "35,000.50".
export function formatTypedAmount(typedText) {
  const [pounds, ...afterPoint] = typedText.replace(/[^0-9.]/g, "").split(".");
  const poundsWithCommas = pounds ? Number(pounds.slice(0, 12)).toLocaleString("en-GB") : "";
  if (afterPoint.length === 0) return poundsWithCommas;
  return `${poundsWithCommas || "0"}.${afterPoint.join("").slice(0, 2)}`;
}

// Updates a money box and keeps the cursor where it was, as commas come and go.
export function handleAmountChange(event, setValue) {
  const box = event.target;
  const countKeys = (text) => text.replace(/,/g, "").length;
  const keysAfterCursor = countKeys(box.value.slice(box.selectionEnd));
  const newValue = formatTypedAmount(box.value);
  setValue(newValue);
  requestAnimationFrame(() => {
    if (document.activeElement !== box || box.value !== newValue) return;
    let position = newValue.length;
    while (position > 0 && countKeys(newValue.slice(position)) < keysAfterCursor) position -= 1;
    if (newValue[position - 1] === ",") position -= 1;
    box.setSelectionRange(position, position);
  });
}

// For boxes that aren't money, such as a percentage or a number of days.
export const keepNumber = (typedText) => typedText.replace(/[^0-9.]/g, "");
