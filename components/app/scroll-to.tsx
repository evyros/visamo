"use client";

import { useEffect, useRef } from "react";

/**
 * Glides to an element when a link asks for it (#id), for a page with a
 * skeleton: the browser and Next.js can look for the element before it's
 * there. And again whenever `at` changes, as the element is then elsewhere.
 */
export function ScrollTo({ id, at }: { id: string; at: string }) {
  const last = useRef(at);

  useEffect(() => {
    const moved = last.current !== at;
    last.current = at;
    const element = document.getElementById(id);
    if (!element) return;
    const glide = () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    };
    if (moved) return onceSettled(element, glide);
    if (window.location.hash === `#${id}`) glide();
  }, [id, at]);

  return null;
}

/**
 * Runs `then` once the element has stayed in place for a moment: what opens
 * and closes above it (.unfold in globals.css) moves it, and a glide that
 * starts before that ends in the wrong place. The browser doesn't list those
 * transitions, so this looks at where the element is. Returns a cancel.
 */
function onceSettled(element: Element, then: () => void) {
  let top = NaN;
  let since = 0;
  let frame = requestAnimationFrame(function check(now) {
    const next = element.getBoundingClientRect().top;
    if (next !== top) {
      top = next;
      since = now;
    } else if (now - since > 100) {
      then();
      return;
    }
    frame = requestAnimationFrame(check);
  });
  return () => cancelAnimationFrame(frame);
}
