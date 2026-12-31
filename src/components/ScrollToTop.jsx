import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// There is no layout to measure while the pages are being built.
const useBrowserLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

// Starts each new page at the top, or at the section named after the # in the link.
// Back and Forward return people to where they were on the page.
export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const savedPositions = useRef({});
  const isFirstPage = useRef(true);

  useBrowserLayoutEffect(() => {
    const savePosition = () => {
      savedPositions.current[key] = window.scrollY;
    };
    const isFirst = isFirstPage.current;
    isFirstPage.current = false;

    if (navigationType === "POP") {
      const savedPosition = savedPositions.current[key];
      if (!isFirst && savedPosition !== undefined) window.scrollTo({ top: savedPosition, behavior: "instant" });
    } else if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("scroll", savePosition, { passive: true });
    return () => window.removeEventListener("scroll", savePosition);
  }, [pathname, hash, key, navigationType]);

  useEffect(() => {
    if (hash && navigationType !== "POP") document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash, key, navigationType]);

  return null;
}
