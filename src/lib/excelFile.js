// Makes a small Excel file (.xlsx) without any extra software. An .xlsx is a zip of XML files.

const encoder = new TextEncoder();

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Each number is [value, size in bytes], written smallest byte first.
const pack = (...numbers) =>
  Uint8Array.from(numbers.flatMap(([value, size]) => Array.from({ length: size }, (_, index) => (value >>> (index * 8)) & 0xff)));

function joinBytes(parts) {
  const all = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let position = 0;
  for (const part of parts) {
    all.set(part, position);
    position += part.length;
  }
  return all;
}

// Files are stored without compression, which every spreadsheet app accepts.
function makeZip(files) {
  const parts = [];
  const directory = [];
  let offset = 0;
  const firstDate = (1 << 5) | 1; // 1 January 1980, the earliest date a zip allows
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(text);
    const shared = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [firstDate, 2], [crc32(data), 4], [data.length, 4], [data.length, 4], [nameBytes.length, 2], [0, 2]];
    const entry = joinBytes([pack([0x04034b50, 4], ...shared), nameBytes, data]);
    directory.push(pack([0x02014b50, 4], [20, 2], ...shared, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]), nameBytes);
    parts.push(entry);
    offset += entry.length;
  }
  const directoryBytes = joinBytes(directory);
  const count = Object.keys(files).length;
  const end = pack([0x06054b50, 4], [0, 2], [0, 2], [count, 2], [count, 2], [directoryBytes.length, 4], [offset, 4], [0, 2]);
  return joinBytes([...parts, directoryBytes, end]);
}

const escapeXml = (text) =>
  text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Positions in the cellXfs list below.
const STYLE = { plain: 0, title: 1, heading: 2, pounds: 3, pence: 4, percent: 5, wrapped: 6, number: 7 };

// Money, percentages and plain numbers become real numbers, so people can add them up in Excel.
export function toCell(text) {
  const match = text.match(/^(-?)(£?)(-?)([\d,]+)(\.\d+)?(%?)$/);
  if (!match) return { text, style: STYLE.plain };
  const [, minus, pound, minusAfterPound, whole, decimals = "", percent] = match;
  const size = Number(whole.replace(/,/g, "") + decimals);
  const value = (minus || minusAfterPound) && size !== 0 ? -size : size;
  if (percent) return { value: Number((value / 100).toFixed(8)), style: STYLE.percent };
  if (pound) return { value, style: decimals ? STYLE.pence : STYLE.pounds };
  return { value, style: STYLE.number };
}

function cellXml(address, cell) {
  if (cell.value !== undefined) return `<c r="${address}" s="${cell.style}"><v>${cell.value}</v></c>`;
  return `<c r="${address}" s="${cell.style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(cell.text)}</t></is></c>`;
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const RELATIONSHIPS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";

const STYLES_XML = `${XML}<styleSheet xmlns="${MAIN}">
<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;£&quot;#,##0;-&quot;£&quot;#,##0"/><numFmt numFmtId="165" formatCode="&quot;£&quot;#,##0.00;-&quot;£&quot;#,##0.00"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF0B3B2E"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0B3B2E"/><name val="Calibri"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="8">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

export function makeExcelFile({ title, savedOn, address, sections, notes, smallPrint }) {
  const rows = [];
  const merges = [];
  const addRow = (cells, height) => {
    const number = rows.length + 1;
    const cellsXml = cells.map((cell, index) => cellXml(`${"AB"[index]}${number}`, cell)).join("");
    rows.push(`<row r="${number}"${height ? ` ht="${height}" customHeight="1"` : ""}>${cellsXml}</row>`);
  };
  // Excel doesn't grow merged rows by itself, so the height is worked out from the length.
  const addWideText = (text) => {
    merges.push(`A${rows.length + 1}:B${rows.length + 1}`);
    addRow([{ text, style: STYLE.wrapped }], 15 * Math.ceil(text.length / 75));
  };

  addRow([{ text: title, style: STYLE.title }], 24);
  addWideText(`Saved on ${savedOn} from ${address}`);
  for (const section of sections) {
    addRow([]);
    addRow([{ text: section.title, style: STYLE.heading }]);
    for (const [label, value] of section.rows) addRow([{ text: label, style: STYLE.plain }, toCell(value)]);
  }
  if (notes.length > 0) {
    addRow([]);
    addRow([{ text: "Notes", style: STYLE.heading }]);
    notes.forEach(addWideText);
  }
  addRow([]);
  addWideText(smallPrint);

  return makeZip({
    "[Content_Types].xml": `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels": `${XML}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${RELATIONSHIPS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${XML}<workbook xmlns="${MAIN}" xmlns:r="${RELATIONSHIPS}"><sheets><sheet name="Your results" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${XML}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${RELATIONSHIPS}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${RELATIONSHIPS}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": STYLES_XML,
    "xl/worksheets/sheet1.xml": `${XML}<worksheet xmlns="${MAIN}"><cols><col min="1" max="1" width="52" customWidth="1"/><col min="2" max="2" width="30" customWidth="1"/></cols><sheetData>${rows.join("")}</sheetData><mergeCells count="${merges.length}">${merges.map((range) => `<mergeCell ref="${range}"/>`).join("")}</mergeCells></worksheet>`,
  });
}
