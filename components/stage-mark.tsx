import type { CSSProperties } from "react";
import type { Stage } from "@/lib/stages";
import { isApproval, StageArt, VisaPassport } from "./app/stage-art";
import { Icon } from "./icons";

// A stage on the timeline, with the process page's drawing in its circle: the
// app's stage card (components/app/stage-card.tsx) and the home page's example
// of it (components/home/features.tsx). The stages go down a list, or across
// the card where it has the `across` variant (globals.css).

export type StageState = "done" | "here" | "ahead";

/** A circle drawn out to a point on its right, in a 48 by 48 box around its center. */
const pointedCircle = "M17.25 0 7.34 8.53A11.25 11.25 0 1 1 7.34-8.53Z";

/**
 * A check once it's done, and where they are, a halo and a point toward the
 * next stage: down the list, or along the line across. The last one is the
 * passport they're going for, with no circle. Down the list they all take up
 * the same width, so the names line up.
 */
export function StageMark({
  stage,
  state,
  angle,
  className = "",
}: {
  stage: Stage;
  state: StageState;
  /** The line's angle as it leaves the circle, when the stages are across: a CSS angle. */
  angle?: string;
  className?: string;
}) {
  if (isApproval(stage)) {
    return <VisaPassport approved={state === "here"} className={`mx-[6.5px] w-[33px] stroke-2 across:mx-0 across:w-[51px] ${className}`} />;
  }
  const ring = {
    done: "shadow-[0_0_0_2px_var(--color-teal-600)]",
    here: "",
    ahead: "shadow-[0_0_0_2px_#dcd8cd]",
  }[state];
  return (
    <span
      aria-hidden
      className={`relative mx-[7px] flex size-8 shrink-0 items-center justify-center rounded-full bg-white across:mx-0 across:size-[42px] ${ring} ${className}`}
    >
      {state === "here" && (
        <svg
          viewBox="-24 -24 48 48"
          strokeLinejoin="round"
          focusable="false"
          style={{ "--angle": angle } as CSSProperties}
          className="absolute top-1/2 left-1/2 size-[200%] max-w-none -translate-1/2 [transform:rotate(90deg)] across:[transform:rotate(var(--angle))] rtl:across:[transform:scaleX(-1)_rotate(var(--angle))]"
        >
          <path d={pointedCircle} strokeWidth="9" className="fill-[#dbebe7] stroke-[#dbebe7]" />
          <path d={pointedCircle} strokeWidth="3.2" className="fill-teal-600 stroke-teal-600" />
          <circle r="11.1" className="fill-white" />
        </svg>
      )}
      <StageArt stage={stage} gray={state === "ahead"} className="relative size-[74%]" />
      {state === "done" && (
        <span className="absolute -end-1 -top-1 flex size-3.5 items-center justify-center rounded-full bg-teal-600 text-white shadow-[0_0_0_2px_#fff] across:size-4">
          <Icon name="check" className="size-[9px] across:size-2.5" />
        </span>
      )}
    </span>
  );
}

/** The light that runs along the line (globals.css) reaches each part in turn: this one is `step` parts from where they are. */
export const lightStep = (step: number) => ({ "--step": step }) as CSSProperties;

/** A stage's row in the list. The marker's point needs more space under it; the smallest phones get what fits a name on one line. */
export const stageRow = (state: StageState) =>
  `relative flex gap-2 text-[15px] max-[350px]:gap-1.5 max-[350px]:text-sm ${state === "here" ? "mb-5" : "mb-3.5"} last:mb-0`;

/** Down the list, the line through a stage's circle: from the row's top, and on to the next row. The light runs down what's ahead. */
export function StageLine({
  state,
  step,
  first,
  last,
  className = "",
}: {
  state: StageState;
  /** How many stages after where they are; negative before it. */
  step: number;
  first: boolean;
  last: boolean;
  className?: string;
}) {
  const line = `absolute start-[21.75px] w-[2.5px] ${className}`;
  return (
    <>
      {!first && (
        <span
          aria-hidden
          style={lightStep(step - 1)}
          className={`top-0 bottom-1/2 ${line} ${state === "ahead" ? "line-light-down bg-[#dcd8cd]" : "bg-teal-600"}`}
        />
      )}
      {!last && (
        <span
          aria-hidden
          style={lightStep(step)}
          className={`top-1/2 ${line} ${state === "here" ? "-bottom-5" : "-bottom-3.5"} ${state === "done" ? "bg-teal-600" : "line-light-down bg-[#dcd8cd]"}`}
        />
      )}
    </>
  );
}
