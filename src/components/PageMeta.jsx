import { useEffect } from "react";

export const SITE_URL = "https://uktaxcalcs.co.uk";

let pageDetails = null;

// Hands the title and description of the page just rendered to the build script.
export function takePageDetails() {
  const details = pageDetails;
  pageDetails = null;
  return details;
}

// Gives each page its own title, description and links for search engines and shared links.
export default function PageMeta({ title, description, path }) {
  if (typeof document === "undefined") pageDetails = { title, description, path, url: SITE_URL + path };

  useEffect(() => {
    const setTag = (selector, attribute, value) => document.querySelector(selector)?.setAttribute(attribute, value);
    document.title = title;
    setTag('meta[name="description"]', "content", description);
    setTag('link[rel="canonical"]', "href", SITE_URL + path);
    setTag('meta[property="og:title"]', "content", title);
    setTag('meta[property="og:description"]', "content", description);
    setTag('meta[property="og:url"]', "content", SITE_URL + path);
  }, [title, description, path]);

  return null;
}
