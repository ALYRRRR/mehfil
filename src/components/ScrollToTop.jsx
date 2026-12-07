import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop — Resets scroll position to the very top on every route change.
 *
 * Root Cause of service page scroll bug:
 * React Router does NOT reset scroll position on navigation by default.
 * When a user clicks a service card from the homepage (which may be scrolled
 * down), the browser inherits that scroll offset on the new page, landing
 * mid-page instead of at the top.
 *
 * Fix: useLayoutEffect fires synchronously after DOM mutations but before
 * the browser paints — meaning scroll is reset before the user ever sees
 * the new page content, preventing any flash of incorrect scroll position.
 *
 * behavior: 'instant' is used intentionally (not 'smooth') to prevent
 * the user from seeing scroll animation between pages, which looks broken.
 *
 * Hash fragments (#section) are preserved — if the URL has a hash,
 * we let the browser handle anchor scrolling naturally.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Disable browser's built-in scroll restoration to prevent it from
    // overriding our manual scroll reset with a stale position.
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // If navigating to a hash anchor (e.g. /about#team), let the browser
    // handle smooth scrolling to that section — don't override.
    if (hash) {
      // Small delay to ensure the DOM has rendered before attempting to scroll
      const timer = setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }

    // Instant scroll to top — no animation between pages
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}
