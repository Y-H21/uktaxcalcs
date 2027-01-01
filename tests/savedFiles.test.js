import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crc32 } from "node:zlib";
import { makeExcelFile, toCell } from "../src/lib/excelFile.js";
import { makePdfFile, textWidth, wrapText } from "../src/lib/pdfFile.js";
import { CALCULATORS } from "../src/lib/sitePages.js";

const results = {
  title: "Example <Calculator> & more", savedOn: "1 January 2027", address: "https://uktaxcalcs.co.uk/example", smallPrint: "Estimates only.",
  sections: [{ title: "Results", rows: [["Tax (now)", "-£1,234"], ["Rate – today’s", "5.76%"]] }],
  notes: ["You’ll pay £10."],
};

function readZip(bytes) {
  const buffer = Buffer.from(bytes);
  const files = {};
  let position = 0;
  while (buffer.readUInt32LE(position) === 0x04034b50) {
    const [crc, size, nameLength] = [buffer.readUInt32LE(position + 14), buffer.readUInt32LE(position + 18), buffer.readUInt16LE(position + 26)];
    const start = position + 30 + nameLength;
    const data = buffer.subarray(start, start + size);
    assert.equal(crc32(data), crc);
    files[buffer.toString("utf8", position + 30, start)] = data.toString("utf8");
    position = start + size;
  }
  return files;
}

test("excel: amounts become real numbers and everything else stays as text", () => {
  assert.equal(toCell("£3,492").value, 3492);
  assert.equal(toCell("-£146").value, -146);
  assert.equal(toCell("£-50").value, -50);
  assert.ok(Object.is(toCell("-£0").value, 0));
  assert.equal(toCell("£8.36").value, 8.36);
  assert.equal(toCell("5.76%").value, 0.0576);
  assert.equal(toCell("47").value, 47);
  for (const text of ["14 March 2027", "£65 a year", "Left blank", "Plan 1", "£500/day", "=1+1"]) assert.equal(toCell(text).text, text);
});

test("excel: the file is a valid zip with the results inside", () => {
  const files = readZip(makeExcelFile(results));
  const sheet = files["xl/worksheets/sheet1.xml"];
  assert.match(sheet, /Example &lt;Calculator&gt; &amp; more/);
  assert.match(sheet, /<v>-1234<\/v>/);
  assert.match(sheet, /You’ll pay £10\./);
  assert.ok(files["[Content_Types].xml"]);
});

test("pdf: every object is where the file says it is, and long results run on to more pages", () => {
  const rows = Array.from({ length: 80 }, (_, index) => [`Row ${index}`, `£${index}`]);
  const file = Buffer.from(makePdfFile({ ...results, sections: [{ title: "Results", rows }] })).toString("latin1");
  const table = file.slice(Number(file.match(/startxref\n(\d+)/)[1]));
  const offsets = [...table.matchAll(/^(\d{10}) 00000 n/gm)].map((match) => Number(match[1]));
  offsets.forEach((offset, index) => assert.ok(file.startsWith(`${index + 1} 0 obj`, offset)));
  assert.equal(file.match(/\/Type \/Page /g).length, 4 - 1);
  assert.equal(file.match(/Tj ET/g).length > 160, true);
});

test("pdf: text wraps inside the page", () => {
  const lines = wrapText("A fairly long note that has to go over several lines to fit. ".repeat(5).trim(), 10, 200);
  assert.ok(lines.length > 3);
  for (const line of lines) assert.ok(textWidth(line, 10) <= 200, line);
});

test("every calculator has the download buttons", () => {
  const app = readFileSync("src/App.jsx", "utf8");
  for (const { path } of CALCULATORS) {
    const page = app.match(new RegExp(`path="${path}" element={<(\\w+)`))[1];
    assert.match(readFileSync(`src/pages/${page}.jsx`, "utf8"), /<SaveResults \/>/, path);
  }
});
