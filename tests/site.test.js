import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { getPartnersForPage, isLivePartner, PARTNERS } from "../src/lib/partners.js";
import { CALCULATORS, CATEGORIES, findCalculator, OTHER_PAGES } from "../src/lib/sitePages.js";

const sitemap = readFileSync("public/sitemap.xml", "utf8");
const routes = [...readFileSync("src/App.jsx", "utf8").matchAll(/<Route path="(\/[^"]*)"/g)].map((match) => match[1]);
const allPaths = ["/", ...CALCULATORS.map((calculator) => calculator.path), ...OTHER_PAGES.map((page) => page.path)];

test("every page has a route, a menu entry and a sitemap entry", () => {
  const sitemapPaths = [...sitemap.matchAll(/<loc>https:\/\/uktaxcalcs\.co\.uk(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual([...sitemapPaths].sort(), [...allPaths].sort());
  assert.deepEqual([...routes].sort(), [...allPaths].sort());
});

test("related calculators and categories exist", () => {
  const categoryIds = CATEGORIES.map((category) => category.id);
  for (const calculator of CALCULATORS) {
    assert.ok(categoryIds.includes(calculator.category), calculator.path);
    for (const relatedPath of calculator.related) {
      assert.ok(findCalculator(relatedPath), `${calculator.path} links to ${relatedPath}`);
      assert.notEqual(relatedPath, calculator.path);
    }
  }
});

test("partners stay hidden until approved with a real link", () => {
  const partner = { id: "example", pages: ["/income-tax"], approved: false, url: "https://example.com/track" };
  assert.equal(isLivePartner(partner), false);
  assert.equal(isLivePartner({ ...partner, approved: true, url: "" }), false);
  assert.equal(isLivePartner({ ...partner, approved: true, url: "javascript:alert(1)" }), false);
  assert.equal(getPartnersForPage("/income-tax", [{ ...partner, approved: true }]).length, 1);
  assert.equal(getPartnersForPage("/mortgage", [{ ...partner, approved: true }]).length, 0);
  for (const { pages } of PARTNERS) for (const path of pages) assert.ok(findCalculator(path), path);
});

test("AdSense ownership details are untouched", () => {
  assert.match(readFileSync("index.html", "utf8"), /<meta name="google-adsense-account" content="ca-pub-6227605365118332" \/>/);
  assert.equal(readFileSync("public/ads.txt", "utf8").trim(), "google.com, pub-6227605365118332, DIRECT, f08c47fec0942fa0");
});

test("built pages have their own title, description, address and heading", { skip: !existsSync("dist/about.html") }, () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of allPaths) {
    const html = readFileSync(`dist/${path === "/" ? "index" : path.slice(1)}.html`, "utf8");
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="(.*?)"/)[1];
    titles.add(title);
    descriptions.add(description);
    assert.ok(html.includes(`<link rel="canonical" href="https://uktaxcalcs.co.uk${path}"`), path);
    assert.equal(html.match(/<h1/g).length, 1, `${path} needs one main heading`);
    assert.match(html, /google-adsense-account/);
    assert.doesNotMatch(html, /fonts\.googleapis/);
    JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    for (const [, link] of html.matchAll(/<a [^>]*href="(\/[^"#]*)/g)) assert.ok(allPaths.includes(link), `${path} links to ${link}`);
  }
  assert.equal(titles.size, allPaths.length);
  assert.equal(descriptions.size, allPaths.length);
});
