import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { takePageDetails } from "./components/PageMeta";

// Used at build time by scripts/createPages.js to write a real HTML file for each page.
export function renderPage(path) {
  const html = renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>
  );
  return { html, details: takePageDetails() };
}
