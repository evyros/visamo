"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";

/**
 * The arrow on the overview's documents button. It nudges forward a few times
 * (globals.css), starting once it's in view: on a phone the button is below
 * the stage card, and by the time they scroll to it, it would have stopped.
 */
export function NudgeArrow({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const arrow = ref.current;
    if (!arrow) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 1 },
    );
    observer.observe(arrow);
    return () => observer.disconnect();
  }, []);

  // The observer watches the span, which stays put; only the icon moves.
  return (
    <span ref={ref} aria-hidden className="inline-flex shrink-0">
      <Icon name="arrow" className={`${seen ? "animate-nudge " : ""}${className}`} />
    </span>
  );
}
