"use client";

import { useRef, useState, type FormEvent } from "react";
import { updateStage } from "@/app/(app)/(main)/file/actions";
import type { Messages } from "@/i18n/messages";
import { dateKind, isDated, type Stage, type StageDates } from "@/lib/stages";
import { Icon } from "@/components/icons";
import { Field, Notice, SubmitButton, describe, inputClass } from "./auth-ui";
import { Dialog } from "./dialog";
import { Choices, type StageAnswers } from "./onboarding-wizard";

// A dialog to move to any of the couple's stages, forward or back, from the
// current one on the process page. The couple reports it; nobody else knows.
// Moving to a stage with a date (stageDefinitions) asks for it.

/** Today's date where the user is, as `yyyy-mm-dd`, for the date inputs' limits. */
function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/**
 * The button that opens the dialog. It asks where they are now, so it offers
 * the stages as answers, like onboarding, and the dates as saved.
 */
export function UpdateStage({
  t,
  answers,
  track,
  stage,
  dates,
  className,
}: {
  t: Messages["app"]["overview"]["stage"];
  answers: StageAnswers;
  track: Stage[];
  stage: Stage;
  dates: StageDates;
  className: string;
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
      <button type="button" onClick={open} className={className}>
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
