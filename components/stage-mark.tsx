import type { Stage } from "@/lib/stages";
import { Icon } from "./icons";

// A stage's circle on the timeline: the app's stage card
// (components/app/stage-card.tsx) and the home page's example of it
// (components/home/features.tsx).

type StageState = "done" | "here" | "ahead";

/**
 * The stages where a visa is issued, marked with an icon. A married couple gets
 * two: the B/1 on the way and the A/5 at the end. The one at the end is bigger
 * and green from the start, so it's clear which way the process goes.
 */
const visaStages: ReadonlySet<Stage> = new Set<Stage>(["b1", "approvedB1", "approvedA5"]);

/**
 * The one stage that's about the couple and not the authorities: a heart, an
 * outline until they get there and filled from then on. Keep it the only one.
 */
const togetherStage: Stage = "arrived";

/** A stage's circle. They're all 24px but the last, which is bigger; the negative margin keeps it centered on the line. */
function circleClass(state: StageState, visa: boolean, last: boolean) {
  const size = last ? "-m-1.5 size-9" : "size-6";
  if (state === "done") return `${size} bg-teal-600 text-white`;
  // The last stage has nothing to point to: a circle with the marker's halo. The rest are drawn by HereMarker.
  if (state === "here") return last ? `${size} bg-teal-600 text-white shadow-[0_0_0_5px_var(--color-teal-100)]` : `${size} text-white`;
  // An icon on the way is the line's gray, darker: its strokes are too thin to show in the same one.
  return `${size} bg-white ring-2 ring-inset ${visa && last ? "text-teal-700 ring-teal-600" : "text-[#bdbab1] ring-line-200"}`;
}

/**
 * Where they are now: the stage's circle, drawn out to a point toward the next
 * one, with a halo. Down the list it points down; across, along the line as it
 * leaves the circle, which on the wave is a little up from a dip and down from
 * a peak. It fills the circle's box at twice its size, for the point and halo.
 */
function HereMarker({ leaves, hollow }: { leaves: "up" | "level" | "down"; hollow: boolean }) {
  const turn = {
    up: "across:-rotate-[10deg] rtl:across:rotate-[190deg]",
    level: "across:rotate-0 rtl:across:rotate-180",
    down: "across:rotate-[10deg] rtl:across:rotate-[170deg]",
  }[leaves];
  const shape = "M17.25 0 7.34 8.53A11.25 11.25 0 1 1 7.34-8.53Z";
  return (
    <svg
      viewBox="-24 -24 48 48"
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
      className={`pointer-events-none absolute top-1/2 left-1/2 size-[200%] max-w-none -translate-1/2 rotate-90 ${turn}`}
    >
      <path d={shape} strokeWidth="11.5" className="fill-teal-100 stroke-teal-100" />
      <path d={shape} strokeWidth="1.5" className="fill-teal-600 stroke-teal-600" />
      {hollow && <circle r="7" className="fill-white" />}
    </svg>
  );
}

export function StageMark({
  stage,
  state,
  last,
  leaves = "level",
  className = "",
}: {
  stage: Stage;
  state: StageState;
  last: boolean;
  /** Which way the line leaves the circle, when the stages are across. */
  leaves?: "up" | "level" | "down";
  className?: string;
}) {
  const visa = visaStages.has(stage);
  const together = stage === togetherStage;
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center rounded-full ${circleClass(state, visa, last)} ${className}`}
    >
      {state === "here" && !last && <HereMarker leaves={leaves} hollow={!visa && !together} />}
      {visa ? (
        <Icon name="visa" className={`relative ${last ? "size-5" : "size-3.5"}`} />
      ) : together ? (
        <Icon
          name="heart"
          className="relative size-3.5"
          {...(state === "ahead" ? { strokeWidth: 2 } : { fill: "currentColor", strokeWidth: 1.2 })}
        />
      ) : (
        state === "done" && <Icon name="check" className="size-4" />
      )}
    </span>
  );
}
