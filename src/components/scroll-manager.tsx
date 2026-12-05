import * as React from "react";
import { useLocation } from "react-router-dom";

export function ScrollManager() {
  const location = useLocation();
  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;
    const timer = window.setTimeout(() => {
      if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) {
          target.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }

      if (!isFirstRender.current) {
        frame = window.requestAnimationFrame(() => {
          document.querySelector<HTMLElement>("main")?.focus({
            preventScroll: true,
          });
        });
      }
      isFirstRender.current = false;
    }, 30);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
    };
  }, [location.hash, location.key, location.pathname]);

  return null;
}
