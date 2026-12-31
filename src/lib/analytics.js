import { GA_MEASUREMENT_ID } from "../siteConfig.js";

const CHOICE_KEY = "uktaxcalcs-analytics-choice";
let hasLoaded = false;

// Private browsing can block storage, so every read and write is allowed to fail.
export function readChoice() {
  try {
    return window.localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
}

export function saveChoice(choice) {
  try {
    window.localStorage.setItem(CHOICE_KEY, choice);
  } catch {
    // The visitor will be asked again next time.
  }
}

export function loadAnalytics() {
  if (!GA_MEASUREMENT_ID || hasLoaded) return;
  hasLoaded = true;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  // Pages are counted by trackPageView, so moving between calculators is counted too.
  window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

export function stopAnalytics() {
  if (!GA_MEASUREMENT_ID) return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  hasLoaded = false;
  window.gtag = undefined;
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    const mainDomain = window.location.hostname.replace(/^www\./, "");
    for (const domain of ["", `; domain=${window.location.hostname}`, `; domain=.${mainDomain}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

// Never pass the amounts people type. Only which calculator or link was used.
export function trackEvent(eventName, details = {}) {
  if (hasLoaded) window.gtag?.("event", eventName, details);
}

export const trackPageView = (path) =>
  trackEvent("page_view", { page_path: path, page_location: window.location.origin + path, page_title: document.title });
