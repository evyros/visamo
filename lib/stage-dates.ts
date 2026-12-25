import type { Locale } from "@/i18n/config";
import { formatDay, todayInIsrael } from "@/i18n/format";
import { format, type Messages } from "@/i18n/messages";
import { awaitingDecision, awaitingEntryPermit, type DatedStage, type Stage, type StageDates } from "./stages";

/** A date as the stage card shows it: `text` is "Filed on 3 Aug 2026", "Interview on … · waiting for a decision"; `day` the date alone; `note` what follows it. */
export type ShownDates = Partial<Record<Stage, { text: string; day: string; note?: string }>>;

/**
 * The dates the couple entered, as the stage card shows them (the overview and
 * the admin's), and at an appointment or interview that has passed, what
 * they're waiting for: the decision after the interview, the entry permit
 * after a first appointment that grants it.
 */
export function shownDates(
  { stage, dates, track }: { stage: Stage; dates: StageDates; track: readonly Stage[] },
  t: Messages["app"]["overview"]["stage"],
  locale: Locale,
): { shown: ShownDates; waiting: string | null } {
  const today = todayInIsrael();
  const waiting = awaitingDecision(stage, dates, today)
    ? t.awaitingDecision
    : awaitingEntryPermit(stage, dates, today, track)
      ? t.awaitingEntryPermit
      : null;
  const shown: ShownDates = {};
  for (const [s, value] of Object.entries(dates) as [DatedStage, string][]) {
    const day = formatDay(value, locale);
    const note = (stage === s && waiting) || undefined;
    shown[s] = { text: [format(t.dates[s].shown, { date: day }), note].filter(Boolean).join(" · "), day, note };
  }
  return { shown, waiting };
}
