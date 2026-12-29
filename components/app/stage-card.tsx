import Link from "next/link";
import type { CSSProperties } from "react";
import type { Messages } from "@/i18n/messages";
import type { ShownDates } from "@/lib/stage-dates";
import type { Stage } from "@/lib/stages";
import { Icon } from "@/components/icons";
import { StageList } from "@/components/stage-list";
import { lightStep, StageLine, StageMark, stageRow, type StageState } from "@/components/stage-mark";
import { cardFooter } from "./card-edit";
import { hereId } from "./process-timeline";

// Where the couple is in the process: their track's stages in order
// (lib/stages.ts), and a link to the process page, which explains each one and
// is where they update their stage (update-stage.tsx).

type Labels = Messages["app"]["overview"]["stage"];

export function StageCard({
  t,
  title = t.title,
  track,
  stage,
  shown,
  linked = false,
}: {
  t: Labels;
  /** Another title, for the admin. */
  title?: string;
  /** The case's stages, in order. */
  track: Stage[];
  stage: Stage;
  /** The dates as shown, worked out on the server. */
  shown: ShownDates;
  /** With the link to the process page, for the couple; the admin only looks. */
  linked?: boolean;
}) {
  const current = track.indexOf(stage);
  // Eight or more need the card's full width, and are a list until then.
  const long = track.length > 7;

  return (
    <section data-track={long ? "long" : "short"} className="rounded-card border border-line-200 bg-white">
      <div className="@container px-5 pt-5 pb-6 sm:px-6 sm:pt-6 across:pb-4">
        <h2 className="font-display text-[22px] leading-tight font-semibold text-navy-900 sm:text-[26px]">{title}</h2>

        {/* A list down the card on a phone. With room for it (the `across` variant in globals.css), one wavy line
            across the card, never two rows: they read as two processes. The names are above its peaks and below its
            dips, so each has the width of two columns. The rows are the names above, the line and the names below;
            each stage spans all three. In the list, the circles have space around them, so it starts before the title's edge. */}
        <StageList
          style={{ "--stages": track.length } as CSSProperties}
          className="-ms-[7px] mt-5 across:ms-0 across:mb-2 across:grid across:grid-cols-[repeat(var(--stages),minmax(0,1fr))] across:grid-rows-[auto_86px_auto] across:px-(--pad) across:[--pad:16px] xl:across:[--pad:24px]"
        >
          {track.map((s, i) => {
            const done = i < current;
            const here = i === current;
            const last = i === track.length - 1;
            const state: StageState = done ? "done" : here ? "here" : "ahead";
            const date = i <= current ? shown[s] : null;
            const peak = i % 2 === 1;
            // Where the line leaves this circle and meets the next one, center to center. The last is a passport, taller
            // than they are, so its center is closer to the middle of the wave.
            const y = peak ? 0 : 44;
            const toLast = i === track.length - 2;
            const nextY = toLast ? (peak ? 12.7 : 31.3) : 44 - y;
            // From where they are it leaves in a straight line, at the angle their circle points.
            const rise = (nextY - y) * 0.33;
            // The last step is 20px further along, as the passport is wider than the circles: so is the end of the line to it.
            const width = toLast ? "w-[calc(100%+20px)]" : "w-full";
            const line = here
              ? `M0 ${y}L44 ${y + rise}C64 ${y + (rise * 64) / 44} 72 ${nextY} 100 ${nextY}`
              : `M0 ${y}C50 ${y} 50 ${nextY} 100 ${nextY}`;
            return (
              <li
                key={s}
                aria-current={here ? "step" : undefined}
                className={`${stageRow(state)} down:items-center across:row-span-3 across:grid across:grid-cols-[minmax(0,1fr)] across:grid-rows-subgrid across:gap-0 across:mb-0 across:text-center`}
              >
                <StageLine state={state} step={i - current} first={i === 0} last={last} className="across:hidden" />
                {/* From this circle's center to the next one's, stretched to the column's width. Ahead of them, a light runs along it once. */}
                {!last && <WaveLine d={line} className={`${width} ${done ? "stroke-teal-600" : "stroke-[#dcd8cd]"}`} />}
                {!last && !done && <WaveLine d={line} className={`${width} line-light`} style={lightStep(i - current)} />}
                {/* The passport is on the other side of the wave from its name, which comes one line into the wave to
                    be as close to it as the others are to their circles. */}
                <StageMark
                  stage={s}
                  state={state}
                  angle={`atan2(${rise}px, ((100cqi - 2 * var(--pad)) / var(--stages) + ${toLast ? 20 : 0}px) * 0.44)`}
                  className={`across:col-start-1 across:row-start-2 across:justify-self-center ${
                    peak === last ? "across:self-end" : "across:self-start"
                  } ${last ? "across:start-5" : ""}`}
                />
                <span
                  className={`block min-w-0 across:col-start-1 across:w-[min(200%-14px,150px)] across:justify-self-center ${
                    peak ? "across:row-start-1 across:self-end across:pb-3" : "across:row-start-3 across:pt-3"
                  } ${last ? `across:relative across:start-5 ${peak ? "across:-mb-5" : "across:-mt-5"}` : ""}`}
                >
                  <span
                    className={`block down:leading-5 across:text-sm across:text-balance ${
                      here ? "font-semibold text-teal-700" : done ? "text-navy-900" : "text-slate-500"
                    }`}
                  >
                    {/* Across, "Approved:" is on its own line, or it wouldn't fit that close to the card's edge. */}
                    {last
                      ? t.steps[s].split(/(?<=:)(?= )/).map((part) => (
                          <span key={part} className="across:block">
                            {part}
                          </span>
                        ))
                      : t.steps[s]}
                  </span>
                  {date && (
                    <>
                      <span className="mt-0.5 block text-sm leading-[18px] text-slate-600 across:hidden">{date.text}</span>
                      <span className="mt-0.5 block text-[13px] leading-[18px] text-slate-500 down:hidden">
                        <span className="whitespace-nowrap">{date.day}</span>
                        {date.note && <span className="block text-balance">{date.note}</span>}
                      </span>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </StageList>
      </div>
      {/* The footer, with faint dots in its corner (globals.css). People kept missing it, so its arrow is in a solid
          circle, like a button, unlike the plain "See all activity". It opens at their stage, except the first, already in view. */}
      {linked && (
        <Link href={current > 0 ? `/file/process#${hereId}` : "/file/process"} className={`group footer-dots ${cardFooter}`}>
          <span className="flex items-center justify-center gap-2">
            {t.process}
            <span
              aria-hidden
              className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-teal-600 text-white transition duration-200 group-hover:translate-x-1 group-hover:bg-teal-700 rtl:group-hover:-translate-x-1"
            >
              <Icon name="arrow" className="size-3.5" />
            </span>
          </span>
        </Link>
      )}
    </section>
  );
}

function WaveLine({ d, className, style }: { d: string; className: string; style?: CSSProperties }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 44"
      preserveAspectRatio="none"
      style={style}
      className={`flip-rtl relative start-1/2 col-start-1 row-start-2 h-11 self-center overflow-visible fill-none down:hidden ${className}`}
    >
      <path d={d} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
