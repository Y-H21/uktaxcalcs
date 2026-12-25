// Runs after "vite build". Writes one HTML file per page, with its own title, description and text,
// so search engines and link previews see the right details before any JavaScript runs.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { renderPage } from "../dist-server/renderPage.js";

const template = readFileSync("dist/index.html", "utf8");
const sitemap = readFileSync("public/sitemap.xml", "utf8");
const paths = [...sitemap.matchAll(/<loc>https:\/\/uktaxcalcs\.co\.uk(.*?)<\/loc>/g)].map((match) => match[1]);

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function replaceOnce(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`index.html is missing ${pattern}`);
  return html.replace(pattern, () => replacement);
}

function createPage(path, fileName) {
  const { html, details } = renderPage(path);
  if (!details) throw new Error(`No PageMeta found for ${path}`);
  const title = escapeHtml(details.title);
  const description = escapeHtml(details.description);
  let page = template;
  page = replaceOnce(page, /<title>.*?<\/title>/, `<title>${title}</title>`);
  page = replaceOnce(page, /<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`);
  page = replaceOnce(page, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${details.url}" />`);
  page = replaceOnce(page, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`);
  page = replaceOnce(page, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`);
  page = replaceOnce(page, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${details.url}" />`);
  if (fileName === "404.html") {
    page = replaceOnce(page, /<link rel="canonical"[^>]*>/, `<meta name="robots" content="noindex" />`);
  }
  page = replaceOnce(page, /<div id="root"><\/div>/, `<div id="root">${html}</div>`);
  writeFileSync(`dist/${fileName}`, page);
}

for (const path of paths) createPage(path, path === "/" ? "index.html" : `${path.slice(1)}.html`);
createPage("/page-not-found", "404.html");
rmSync("dist-server", { recursive: true });
console.log(`Created ${paths.length} pages and a 404 page`);
