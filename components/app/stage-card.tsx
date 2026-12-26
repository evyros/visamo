import Link from "next/link";
import type { CSSProperties } from "react";
import type { Messages } from "@/i18n/messages";
import type { ShownDates } from "@/lib/stage-dates";
import type { Stage } from "@/lib/stages";
import { Icon } from "@/components/icons";
import { StageMark } from "@/components/stage-mark";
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
  // One line across the card, never two rows: they read as two processes. From
  // seven stages it's a wave, with the names above its peaks and below its dips:
  // each has the width of two columns, and the line leads from one to the next.
  const wave = track.length > 6;
  // Eight or more need the card's full width, and are a list until then.
  const long = track.length > 7;

  return (
    <section data-track={long ? "long" : "short"} className="rounded-card border border-line-200 bg-white">
      <div className="px-5 pt-5 pb-6 sm:px-6 sm:pt-6 across:pb-4">
        <h2 className="font-display text-[22px] leading-tight font-semibold text-navy-900 sm:text-[26px]">{title}</h2>

        {/* A list down the card on a phone, a line across it with room for it (the `across` variant in globals.css).
            Across, the columns are equal and every name is centered on its circle, the first and last too. The wave's
            rows are the names above, the line and the names below; each stage spans all three. */}
        <ol
          style={{ "--stages": track.length } as CSSProperties}
          className={`mt-5 across:grid across:grid-cols-[repeat(var(--stages),minmax(0,1fr))] ${
            wave ? "across:mt-7 across:mb-2 across:grid-rows-[auto_56px_auto] across:px-8" : "across:mt-10 across:mb-2"
          }`}
        >
          {track.map((s, i) => {
            const done = i < current;
            const here = i === current;
            const last = i === track.length - 1;
            const date = i <= current ? shown[s] : null;
            const peak = i % 2 === 1;
            // Down the list, the marker's point needs more room when the next circle is the last, the bigger one.
            const roomy = here && i === track.length - 2;
            return (
              <li
                key={s}
                aria-current={here ? "step" : undefined}
                className={`relative flex gap-3 ${roomy ? "pb-[25px]" : "pb-[17px]"} last:pb-0 across:pb-0 across:text-center ${
                  wave
                    ? "across:row-span-3 across:grid across:grid-cols-[minmax(0,1fr)] across:grid-rows-subgrid across:gap-0"
                    : "across:flex-col across:items-center across:gap-0 across:px-[5px]"
                }`}
              >
                {!last && (
                  <span
                    aria-hidden
                    className={`absolute start-[11px] top-6 bottom-0 w-0.5 ${
                      wave
                        ? "across:hidden"
                        : "across:start-1/2 across:top-[11px] across:bottom-auto across:h-0.5 across:w-full"
                    } ${done ? "bg-teal-600" : "bg-line-200"}`}
                  />
                )}
                {/* From this circle's center to the next one's, stretched to the column's width. */}
                {wave && !last && (
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 100 32"
                    preserveAspectRatio="none"
                    className={`flip-rtl relative start-1/2 col-start-1 row-start-2 h-8 w-full self-center overflow-visible fill-none down:hidden ${
                      done ? "stroke-teal-600" : "stroke-line-200"
                    }`}
                  >
                    <path
                      d={peak ? "M0 0C50 0 50 32 100 32" : "M0 32C50 32 50 0 100 0"}
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                )}
                <StageMark
                  stage={s}
                  state={done ? "done" : here ? "here" : "ahead"}
                  last={last}
                  leaves={!wave ? "level" : peak ? "down" : "up"}
                  className={
                    wave ? `across:col-start-1 across:row-start-2 across:justify-self-center ${peak ? "across:self-start" : "across:self-end"}` : ""
                  }
                />
                <span
                  className={`block min-w-0 ${
                    wave
                      ? `across:col-start-1 across:w-[min(200%-14px,150px)] across:justify-self-center ${
                          peak ? "across:row-start-1 across:self-end across:pb-3" : "across:row-start-3 across:pt-3"
                        }`
                      : "across:max-w-full across:pt-3"
                  }`}
                >
                  {/* Down the list, a line as tall as the circle, so the two are centered on each other. */}
                  <span
                    className={`block text-[15px] down:leading-6 across:text-sm across:text-balance ${
                      here ? "font-semibold text-teal-700" : done ? "text-navy-900" : "text-slate-500"
                    }`}
                  >
                    {t.steps[s]}
                  </span>
                  {date && (
                    <>
                      <span className="mt-0.5 block text-sm text-slate-600 across:hidden">{date.text}</span>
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
        </ol>
      </div>
      {/* The footer, with faint dots in its corner (globals.css). It opens at their stage, except the first, already in view. */}
      {linked && (
        <Link href={current > 0 ? `/file/process#${hereId}` : "/file/process"} className={`footer-dots ${cardFooter}`}>
          {t.process}
          <Icon name="arrow" className="ms-1.5 inline-block size-4 align-[-0.15em]" />
        </Link>
      )}
    </section>
  );
}
