import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Starts each new page at the top, or at the section named after the # in the link.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const isFirstPage = useRef(true);

  useEffect(() => {
    if (isFirstPage.current && !hash) {
      isFirstPage.current = false;
      return;
    }
    isFirstPage.current = false;
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}
