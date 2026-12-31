// Opens every page on the live site and checks it works. Run with: npm run check:live
import { readFileSync } from "node:fs";

const SITE_URL = process.env.SITE_URL ?? "https://uktaxcalcs.co.uk";
const sitemap = readFileSync("public/sitemap.xml", "utf8");
const paths = [...sitemap.matchAll(/<loc>https:\/\/uktaxcalcs\.co\.uk(.*?)<\/loc>/g)].map((match) => match[1]);
const problems = [];

async function openPage(path) {
  try {
    const response = await fetch(SITE_URL + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    return { status: response.status, text: await response.text() };
  } catch (error) {
    return { status: 0, text: "", error: error.message };
  }
}

for (const path of paths) {
  const { status, text, error } = await openPage(path);
  if (status !== 200) problems.push(`${path} answered ${status || error}`);
  else {
    if (!text.includes(`href="https://uktaxcalcs.co.uk${path}"`)) problems.push(`${path} has the wrong canonical address`);
    if (!/<h1/.test(text)) problems.push(`${path} has no main heading`);
    if (!text.includes("ca-pub-6227605365118332")) problems.push(`${path} is missing the AdSense ownership tag`);
  }
}

const missingPage = await openPage("/this-page-should-not-exist");
if (missingPage.status !== 404) problems.push(`A missing page answered ${missingPage.status} instead of 404`);
for (const file of ["/robots.txt", "/sitemap.xml", "/ads.txt"]) {
  const { status } = await openPage(file);
  if (status !== 200) problems.push(`${file} answered ${status}`);
}

if (problems.length > 0) {
  console.log(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}
console.log(`All ${paths.length} pages are working.`);
