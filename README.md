# UKTaxCalcs

Free UK tax and property calculators at https://uktaxcalcs.co.uk. Everything runs in the visitor's browser. There's no backend, database or login.

## How it works

```mermaid
flowchart LR
  rates[taxRates.js<br>every rate and its GOV.UK source] --> sums[taxCalculations.js<br>all the formulas]
  sums --> pages[src/pages<br>one file per calculator]
  list[sitePages.js<br>list of calculators] --> pages
  pages --> build[npm run build<br>a real HTML file for each page]
  build --> github[Push to main on GitHub]
  github --> cloudflare[Cloudflare puts it live]
```

- **Built with:** React, React Router and Vite.
- **Hosting:** Cloudflare Workers, set up in `wrangler.jsonc` and `public/_headers`. A push to `main` goes live. Cloudflare also runs the domain's DNS and forwards contact@uktaxcalcs.co.uk. Vercel still builds a copy, kept as a fallback, using `vercel.json`.
- **Search engines:** `scripts/createPages.js` gives each page its own HTML, title, description and structured data.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site on your computer |
| `npm run build` | Builds the site into `dist` |
| `npm test` | Checks the calculations, pages and links. Build first to include the page checks |
| `npm run check:live` | Checks every page on the live site |
| `npm run check:rates` | Shows GOV.UK pages that changed since the rates were last checked |

## Common jobs

**New tax year or Budget.** Open the GOV.UK link above each figure in `src/lib/taxRates.js`, update the figure, then `RATES_CHECKED_ON` and `checkedOn` in `scripts/rateSources.json`. Search `src/pages` for figures written in the text. Update the tests from GOV.UK, not from the calculator's own answer.

**New calculator.** Add the formula to `taxCalculations.js` with tests, the page to `src/pages`, an entry in `src/lib/sitePages.js`, a route in `App.jsx` and a line in `public/sitemap.xml`. A test fails if any of these is missing.

**PDF and Excel downloads.** Put `<SaveResults />` last inside the calculator's white card. It copies what's on screen, using the rules at the top of `src/lib/readResults.js`.

**New affiliate partner.** Fill in `url` and set `approved: true` in `src/lib/partners.js`. Links are labelled as ads automatically. Also update "How the site is paid for" on the About page.

**Google Analytics.** Put the measurement ID in `src/siteConfig.js`. Visitors are asked before it loads. Events: `page_view`, `calculator_used`, `results_saved`, `affiliate_click` and `outbound_click`. Amounts people type are never sent.

**AdSense.** Don't remove the `google-adsense-account` tag in `index.html` or `public/ads.txt`. Before adding ads, set up Google's consent message and replace our own cookie banner with it, so visitors aren't asked twice. Update the Privacy and About pages on the same day.

## Weekly check

`.github/workflows/weekly-check.yml` runs every Monday and opens a GitHub issue if a page is down, a GOV.UK source changed, or a new tax year is close. It never edits the site. GitHub can pause scheduled checks on a public repository after about two months with no commits. If that happens, turn it back on in the Actions tab.
