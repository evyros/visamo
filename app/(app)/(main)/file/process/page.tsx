import type { Metadata } from "next";
import { branchesPath, getBranchesTexts } from "@/content/branches";
import { coupleOf, stageText } from "@/content/journey";
import { getAppDictionary, getAppLocale } from "@/i18n/app-locale";
import { branchNameParts, calendarPage, formatDaysAhead, todayInIsrael } from "@/i18n/format";
import { format } from "@/i18n/messages";
import { caseOptions } from "@/i18n/options";
import { branchLoad } from "@/lib/branch-load";
import { getBranchStats } from "@/lib/branch-reports";
import { caseDetails } from "@/lib/case-documents";
import { requireCase } from "@/lib/session";
import { localePath, site } from "@/lib/site";
import { shownDates } from "@/lib/stage-dates";
import { dateKind, isDated, trackOf, type Stage } from "@/lib/stages";
import { BranchChange } from "@/components/app/branch-change";
import { AskChatFooter, hereId, ProcessTimeline, type TimelineStage } from "@/components/app/process-timeline";
import { ScrollTo } from "@/components/app/scroll-to";
import { UpdateStage } from "@/components/app/update-stage";
import { SentimentBar, SentimentLegend } from "@/components/branch-stats";
import { Icon } from "@/components/icons";

/** The timeline's two buttons: updating the stage, and choosing a branch. */
const buttonLook =
  "rounded-[10px] border border-[#cfe0dc] bg-white px-[18px] py-2 text-[15px] font-semibold text-teal-700 transition-colors hover:border-teal-600";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getAppDictionary()).app.meta.process };
}

// The couple's whole process, stage by stage: the overview's stage card with
// room to explain. What each stage says is in content/journey, by the
// couple's answers. It only explains: nothing here is ticked off.
export default async function ProcessPage() {
  const { caseId } = await requireCase();
  const [{ row, details, branch }, messages, locale, reports] = await Promise.all([
    caseDetails(caseId),
    getAppDictionary(),
    getAppLocale(),
    getBranchStats(),
  ]);
  const t = messages.app.process;
  const labels = messages.app.overview.stage;
  const stage = row.stage as Stage;
  const track = trackOf(details);
  const current = track.indexOf(stage);
  // Without the street, like on the overview: the area stays, as Jerusalem has a few.
  const city = branch && branchNameParts(messages.app.onboarding.branches[branch]).city;
  // How couples felt about it, as on the website's branches page: only once enough of them reported on it.
  const felt = branch && reports.branches[branch].sentiment ? reports.branches[branch] : null;
  const branchesTexts = getBranchesTexts(locale);
  const couple = coupleOf(details, {
    branch: branch && city ? { name: city, load: branchLoad[branch], felt: !!felt } : null,
    filed: current >= track.indexOf("filed"),
  });
  const { shown } = shownDates({ stage, dates: row.stageDates, track }, labels, locale);
  const today = todayInIsrael();

  const stages = track.map((s, i): TimelineStage => {
    const text = stageText(s, couple, locale);
    const stop = {
      stage: s,
      name: labels.steps[s],
      state: i < current ? ("done" as const) : i === current ? ("here" as const) : ("ahead" as const),
      text,
      facts: text.fact ? [text.fact] : [],
    };
    // A date shows once they've reached its stage, like on the overview: moving back keeps it saved.
    const day = isDated(s) && i <= current ? row.stageDates[s] : undefined;
    const date = shown[s];
    if (!isDated(s) || !day || !date) return stop;
    // "Filed on 3 Aug 2026" goes with how long the answer takes.
    if (dateKind(s) === "past") return { ...stop, facts: [{ icon: "check", text: date.text }, ...stop.facts] };
    const note = day >= today ? formatDaysAhead(day, today, locale) : date.note;
    return {
      ...stop,
      facts: [{ icon: "clock", text: note ? `${date.day}, ${note}` : date.day }],
      date: { page: calendarPage(day, locale), text: date.day, note },
    };
  });

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <h1 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">{t.title}</h1>
      <p className="mt-1.5 text-slate-600">{t.intro}</p>
      <ProcessTimeline
        t={t}
        stages={stages}
        branch={city && format(t.branch, { city })}
        chooseBranch={
          <BranchChange
            t={messages.app.overview.branch}
            branch={branch}
            branches={caseOptions(locale, messages.app.onboarding).branches}
            label={
              <>
                <Icon name="building" className="size-5 shrink-0" />
                {t.chooseBranch}
              </>
            }
            className={`inline-flex items-center gap-2.5 text-start ${buttonLook}`}
          />
        }
        branchFelt={
          felt && (
            <div className="space-y-3">
              <SentimentLegend t={branchesTexts} titleRow />
              <SentimentBar stats={felt} t={branchesTexts} locale={locale} />
            </div>
          )
        }
        branchesUrl={new URL(localePath(locale, branchesPath), site.url).toString()}
        update={
          <UpdateStage
            t={labels}
            answers={messages.app.stages}
            track={track}
            stage={stage}
            dates={row.stageDates}
            className={`shrink-0 ${buttonLook}`}
          />
        }
      />
      {/* From the overview's link, and after they update the stage. */}
      <ScrollTo id={hereId} at={stage} />
      <AskChatFooter title={t.ask.title} action={t.ask.action} />
    </div>
  );
}
