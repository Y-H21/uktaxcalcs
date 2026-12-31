// Looks for GOV.UK pages that changed since the rates were last checked, and warns before a new
// tax year. It never changes a rate. A person has to read the page and update taxRates.js.
// After checking, set "checkedOn" in rateSources.json to today's date. Run with: npm run check:rates
import { readFileSync } from "node:fs";
import { TAX_YEAR } from "../src/lib/taxRates.js";

const { checkedOn, pages } = JSON.parse(readFileSync(new URL("./rateSources.json", import.meta.url), "utf8"));
const today = process.env.TODAY ?? new Date().toISOString().slice(0, 10);
const warnings = [];

for (const path of pages) {
  try {
    const response = await fetch(`https://www.gov.uk/api/content${path}`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) {
      warnings.push(`https://www.gov.uk${path} answered ${response.status}. It may have moved.`);
      continue;
    }
    const page = await response.json();
    const changedOn = (page.public_updated_at ?? page.updated_at ?? "").slice(0, 10);
    if (!changedOn) warnings.push(`https://www.gov.uk${path} doesn't say when it last changed. Check it by hand.`);
    else if (changedOn > checkedOn) warnings.push(`https://www.gov.uk${path} changed on ${changedOn}.`);
  } catch (error) {
    warnings.push(`Couldn't open https://www.gov.uk${path}: ${error.message}`);
  }
}

// "2026/27" ends on 5 April 2027. Start warning on 1 March.
const endYear = Number(TAX_YEAR.slice(0, 4)) + 1;
if (today >= `${endYear}-04-06`) warnings.push(`The site still uses ${TAX_YEAR} rates, but that tax year is over.`);
else if (today >= `${endYear}-03-01`) warnings.push(`A new tax year starts on 6 April ${endYear}. Get the new rates ready.`);

if (warnings.length > 0) {
  console.log(warnings.map((warning) => `- ${warning}`).join("\n"));
  process.exit(1);
}
console.log(`No changes on ${pages.length} GOV.UK pages since ${checkedOn}.`);
