// Makes a simple A4 PDF without any extra software, using Helvetica, which every PDF reader has.

const PAGE = { width: 595, height: 842, margin: 56 };
const VALUE_WIDTH = 190;

// Helvetica letter widths from space to ~, in thousandths of the font size.
const WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556,
  556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
// Characters that PDF's standard encoding keeps somewhere other than their usual number.
const SPECIAL = { "–": 0x96, "—": 0x97, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "…": 0x85, "€": 0x80 };

export const textWidth = (text, size) =>
  [...text].reduce((total, letter) => total + (WIDTHS[letter.charCodeAt(0) - 32] ?? (letter === "—" ? 1000 : 556)), 0) * size / 1000;

export function wrapText(text, size, maxWidth) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (lines.at(-1) && textWidth(longer, size) > maxWidth) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

// Written as hex, so brackets and accents can't break the file.
function toPdfText(text) {
  const codes = [...text].map((letter) => {
    const code = SPECIAL[letter] ?? letter.charCodeAt(0);
    return code < 32 || code > 255 || (code > 126 && code < 160 && !SPECIAL[letter]) ? 63 : code;
  });
  return `<${codes.map((code) => code.toString(16).padStart(2, "0")).join("")}>`;
}

export function makePdfFile({ title, savedOn, address, sections, notes, smallPrint }) {
  const pages = [[]];
  let y = PAGE.height - PAGE.margin;
  const fullWidth = PAGE.width - PAGE.margin * 2;
  const draw = (command) => pages.at(-1).push(command);
  const makeRoom = (height) => {
    if (y - height >= PAGE.margin) return;
    pages.push([]);
    y = PAGE.height - PAGE.margin;
  };
  const write = (text, x, size, { bold = false, color = "0.1 0.1 0.1" } = {}) =>
    draw(`BT ${color} rg /${bold ? "F2" : "F1"} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td ${toPdfText(text)} Tj ET`);
  const writeParagraph = (text, size, color) => {
    for (const line of wrapText(text, size, fullWidth)) {
      makeRoom(size * 1.5);
      y -= size * 1.5;
      write(line, PAGE.margin, size, { color });
    }
  };

  write("UKTaxCalcs", PAGE.margin, 11, { bold: true, color: "0.04 0.48 0.29" });
  y -= 28;
  write(title, PAGE.margin, 20, { bold: true, color: "0.04 0.23 0.18" });
  y -= 4;
  writeParagraph(`Saved on ${savedOn} from ${address}`, 9, "0.4 0.4 0.4");

  for (const section of sections) {
    makeRoom(70); // Keeps a heading with its first rows
    y -= 30;
    write(section.title, PAGE.margin, 12, { bold: true, color: "0.04 0.23 0.18" });
    y -= 4;
    for (const [label, value] of section.rows) {
      const labelLines = wrapText(label, 10.5, fullWidth - VALUE_WIDTH - 12);
      const valueLines = wrapText(value, 10.5, VALUE_WIDTH);
      const lineCount = Math.max(labelLines.length, valueLines.length);
      makeRoom(lineCount * 14 + 8);
      for (let index = 0; index < lineCount; index += 1) {
        y -= 15;
        if (labelLines[index]) write(labelLines[index], PAGE.margin, 10.5);
        if (valueLines[index]) write(valueLines[index], PAGE.width - PAGE.margin - textWidth(valueLines[index], 10.5), 10.5);
      }
      y -= 5;
      draw(`0.88 0.86 0.83 RG 0.5 w ${PAGE.margin} ${y.toFixed(2)} m ${PAGE.width - PAGE.margin} ${y.toFixed(2)} l S`);
    }
  }
  if (notes.length > 0) {
    makeRoom(60);
    y -= 30;
    write("Notes", PAGE.margin, 12, { bold: true, color: "0.04 0.23 0.18" });
    for (const note of notes) {
      y -= 3;
      writeParagraph(note, 10, "0.1 0.1 0.1");
    }
  }
  y -= 14;
  writeParagraph(smallPrint, 9, "0.4 0.4 0.4");

  // Objects 1 to 5 are shared. Each page then adds two: the page and what's drawn on it.
  const pageIds = pages.map((_, index) => 6 + index * 2);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R /Lang (en-GB) /ViewerPreferences << /DisplayDocTitle true >> >>",
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Title ${toPdfText(title)} /Creator (UKTaxCalcs) >>`,
    ...pages.flatMap((commands, index) => {
      const content = commands.join("\n");
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageIds[index] + 1} 0 R >>`,
        `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      ];
    }),
  ];

  // Everything here is plain ASCII, so characters and bytes are the same length.
  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const tableStart = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  file += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${tableStart}\n%%EOF\n`;
  return new TextEncoder().encode(file);
}
