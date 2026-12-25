import { useEffect } from "react";

const SITE_URL = "https://uktaxcalcs.co.uk";

let pageDetails = null;

// Hands the title and description of the page just rendered to the build script.
export function takePageDetails() {
  const details = pageDetails;
  pageDetails = null;
  return details;
}

// Gives each page its own title, description and canonical link for search engines.
export default function PageMeta({ title, description, path }) {
  if (typeof document === "undefined") pageDetails = { title, description, url: SITE_URL + path };

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE_URL + path);
  }, [title, description, path]);

  return null;
}
