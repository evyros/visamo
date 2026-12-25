"use client";

import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { updateStage } from "@/app/(app)/(main)/file/actions";
import type { Messages } from "@/i18n/messages";
import type { ShownDates } from "@/lib/stage-dates";
import { dateKind, isDated, type Stage, type StageDates } from "@/lib/stages";
import { Icon } from "@/components/icons";
import { Field, Notice, SubmitButton, describe, inputClass } from "./auth-ui";
import { cardFooter } from "./card-edit";
import { Dialog } from "./dialog";
import { Choices, type StageAnswers } from "./onboarding-wizard";

// Where the couple is in the process: their track's stages in order
// (lib/stages.ts), and a dialog to move to any of them, forward or back. The
// couple reports it; nobody else knows. Moving to a stage with a date
// (stageDefinitions) asks for it.

type Labels = Messages["app"]["overview"]["stage"];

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

/** A stage's circle. The visas' are bigger than the 24px of the rest; the negative margin keeps them centered on the line. */
function circleClass(state: "done" | "here" | "ahead", visa: boolean, last: boolean) {
  const size = !visa ? "size-6" : last ? "-m-1.5 size-9" : "-m-[3px] size-[30px]";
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

/** Today's date where the user is, as `yyyy-mm-dd`, for the date inputs' limits. */
function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function StageCard({
  t,
  title = t.title,
  track,
  stage,
  shown,
  update,
}: {
  t: Labels;
  /** Another title, for the admin. */
  title?: string;
  /** The case's stages, in order. */
  track: Stage[];
  stage: Stage;
  /** The dates as shown, worked out on the server. */
  shown: ShownDates;
  /**
   * For the couple, the footer that moves the stage; the admin only looks. The
   * dialog asks where they are now, so it offers the stages as answers, like
   * onboarding, and the dates as saved.
   */
  update?: { answers: StageAnswers; dates: StageDates };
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
            const visa = visaStages.has(s);
            const together = s === togetherStage;
            // Down the list, the marker's point needs more room when its own circle is a visa's, or the next one is the last, the biggest.
            const roomy = here && (visa || i === track.length - 2);
            return (
              <li
                key={s}
                aria-current={here ? "step" : undefined}
                className={`relative flex gap-3 ${roomy ? "pb-6" : "pb-4"} last:pb-0 across:pb-0 across:text-center ${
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
                <span
                  aria-hidden
                  className={`relative flex shrink-0 items-center justify-center rounded-full ${circleClass(
                    done ? "done" : here ? "here" : "ahead",
                    visa,
                    last,
                  )} ${
                    wave ? `across:col-start-1 across:row-start-2 across:justify-self-center ${peak ? "across:self-start" : "across:self-end"}` : ""
                  }`}
                >
                  {here && !last && (
                    <HereMarker leaves={!wave ? "level" : peak ? "down" : "up"} hollow={!visa && !together} />
                  )}
                  {visa ? (
                    <Icon name="visa" className={`relative ${last ? "size-5" : "size-4"}`} />
                  ) : together ? (
                    <Icon
                      name="heart"
                      className="relative size-3.5"
                      {...(done || here ? { fill: "currentColor", strokeWidth: 1.2 } : { strokeWidth: 2 })}
                    />
                  ) : (
                    done && <Icon name="check" className="size-4" />
                  )}
                </span>
                <span
                  className={`block min-w-0 pt-px ${
                    wave
                      ? `across:col-start-1 across:w-[min(200%-14px,150px)] across:justify-self-center ${
                          peak ? "across:row-start-1 across:self-end across:pt-0 across:pb-3" : "across:row-start-3 across:pt-3"
                        }`
                      : "across:max-w-full across:pt-3"
                  }`}
                >
                  <span
                    className={`block text-[15px] across:text-sm across:text-balance ${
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
      {update && <UpdateStage t={t} track={track} stage={stage} {...update} />}
    </section>
  );
}

function UpdateStage({
  t,
  answers,
  track,
  stage,
  dates,
}: {
  t: Labels;
  answers: StageAnswers;
  track: Stage[];
  stage: Stage;
  dates: StageDates;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chosen, setChosen] = useState<Stage>(stage);
  const [day, setDay] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  const dated = isDated(chosen) ? chosen : null;
  const scheduled = !!dated && dateKind(dated) === "scheduled";
  // A date saved for that stage before comes back.
  const savedDate = (s: Stage) => (isDated(s) && dates[s]) || "";

  function open() {
    setChosen(stage);
    setDay(savedDate(stage));
    setError(undefined);
    dialog.current?.showModal();
  }

  function choose(next: Stage) {
    setChosen(next);
    setDay(savedDate(next));
    setError(undefined);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (scheduled && !day) {
      setError(t.errors.dateRequired);
      return;
    }
    setPending(true);
    const result = await updateStage(chosen, dated ? day || null : null);
    setPending(false);
    if (result.error) setError(t.errors[result.error]);
    else dialog.current?.close();
  }

  return (
    <>
      {/* The card's footer, all of it a button, with faint dots in its corner (globals.css). */}
      <button
        type="button"
        onClick={open}
        className={`footer-dots ${cardFooter}`}
      >
        <Icon name="pen" className="me-1.5 inline-block size-4 align-[-0.15em]" />
        {t.update}
      </button>
      <Dialog ref={dialog} title={t.dialogTitle} closeLabel={t.close}>
        <form noValidate onSubmit={onSubmit} className="space-y-5">
          <Choices
            id="stage"
            legend={<span className="sr-only">{t.dialogTitle}</span>}
            options={track.map((s) => ({ value: s, label: answers[s] }))}
            value={chosen}
            onChange={choose}
          />
          {dated && (
            <Field id="stageDate" label={t.dates[dated].label} hint={scheduled ? undefined : t.pastHint} error={error}>
              <input
                id="stageDate"
                type="date"
                value={day}
                max={scheduled ? undefined : localToday()}
                onChange={(e) => {
                  setDay(e.target.value);
                  setError(undefined);
                }}
                className={inputClass}
                {...describe("stageDate", error, !scheduled)}
              />
            </Field>
          )}
          {!dated && error && <Notice>{error}</Notice>}
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton pending={pending} pendingLabel={t.saving} className="sm:w-auto">
              {t.save}
            </SubmitButton>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="px-3 text-[15px] font-semibold text-slate-600 hover:underline"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
