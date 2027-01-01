// Reads a calculator page so its figures can be saved as a file. It copies what's on screen,
// so a saved copy always matches the page. It finds answers by their labels, results in the
// aria-live box, and any row made of two spans. These attributes help where that isn't enough:
//   data-save="note"        a message to include
//   data-save="skip"        leave this out
//   data-save-label="..."   the label to save with this value

const textOf = (element) => element.textContent.replace(/\s+/g, " ").trim().replace(/^-£0$/, "£0");

function readAnswer(field) {
  const label = textOf(field.labels[0]);
  if (field.tagName === "SELECT") return [label, field.selectedOptions[0]?.textContent ?? ""];
  if (!field.value) return [label, "Left blank"];
  if (field.type === "date") {
    const date = new Date(`${field.value}T00:00:00Z`);
    return [label, date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })];
  }
  const units = [...field.parentElement.children].filter((child) => child.tagName === "SPAN").map(textOf);
  if (field.type === "range") return [label, units[0] ?? field.value];
  const before = units.includes("£") ? "£" : "";
  return [label.replace(/ \(%\)$| %$/, ""), before + field.value + units.filter((unit) => unit !== "£").join("")];
}

function readChoice(group) {
  const label = group.getAttribute("aria-label") ?? textOf(document.getElementById(group.getAttribute("aria-labelledby")));
  return [label, textOf(group.querySelector('[aria-pressed="true"]'))];
}

function readHeadline(box) {
  const rows = [];
  let label = null;
  for (const element of box.querySelectorAll("*")) {
    const text = textOf(element);
    if (element.children.length > 0 || !text || element.dataset.save === "skip") continue;
    if (element.dataset.saveLabel) rows.push([element.dataset.saveLabel, text]);
    else if (label) {
      rows.push([label, text]);
      label = null;
    } else if (text.includes(": ")) rows.push(text.split(": "));
    else label = text;
  }
  return rows;
}

const isResultRow = (element) =>
  element.dataset.saveLabel ||
  (element.children.length === 2 && [...element.children].every((child) => child.tagName === "SPAN"));

export function readResults(card) {
  const answers = [];
  const sections = [{ title: "Results", rows: readHeadline(card.querySelector("[aria-live]")) }];
  const notes = [];

  for (const element of card.querySelectorAll("input, select, [role=group], h2, div, [data-save=note]")) {
    if (element.closest("[aria-live]")) continue;
    if (element.matches("input, select")) answers.push(readAnswer(element));
    else if (element.matches("[role=group]")) answers.push(readChoice(element));
    else if (element.dataset.save === "note") notes.push(textOf(element));
    else if (element.dataset.save === "title" || element.tagName === "H2") sections.push({ title: textOf(element), rows: [] });
    else if (isResultRow(element)) {
      const [first] = element.children;
      sections.at(-1).rows.push([element.dataset.saveLabel ?? textOf(first), textOf(element.lastElementChild)]);
    }
  }
  return { sections: [{ title: "What you entered", rows: answers }, ...sections.filter((section) => section.rows.length > 0)], notes };
}
