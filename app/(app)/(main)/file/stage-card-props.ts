import "server-only";
import { getAppDictionary, getAppLocale } from "@/i18n/app-locale";
import { getCaseDetails } from "@/lib/case-documents";
import { shownDates } from "@/lib/stage-dates";
import { trackOf, type Stage } from "@/lib/stages";

/** What the overview's stage card shows, for the page and for its placeholder, which takes the card's size (loading.tsx). */
export async function stageCardProps(caseId: string) {
  const [{ row, details }, messages, locale] = await Promise.all([getCaseDetails(caseId), getAppDictionary(), getAppLocale()]);
  const t = messages.app.overview.stage;
  const stage = row.stage as Stage;
  const track = trackOf(details);
  return { t, track, stage, shown: shownDates({ stage, dates: row.stageDates, track }, t, locale).shown, linked: true };
}
