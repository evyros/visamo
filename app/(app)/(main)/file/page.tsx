import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getAppDictionary, getAppLocale } from "@/i18n/app-locale";
import type { Locale } from "@/i18n/config";
import { branchNameParts, regionName } from "@/i18n/format";
import { format, type Messages } from "@/i18n/messages";
import { caseOptions } from "@/i18n/options";
import type { BranchCode, CaseDetails } from "@/lib/case-options";
import { otherMembers, pendingInvite } from "@/lib/case";
import { caseFiles, getCaseDetails, listOf } from "@/lib/case-documents";
import { FREE_CHECK_DISMISSED_COOKIE, FREE_CHECK_SEEN_COOKIE, INVITE_DISMISSED_COOKIE } from "@/lib/device-flags";
import { caseChecks, hasOwnCheck, latestRun } from "@/lib/checks/store";
import { checkFirst } from "@/lib/documents/check-priority";
import {
  checkedProgressByGroup,
  checkedProgressOf,
  progressByGroup,
  progressOf,
  standingOf,
  uploadedKeys,
  type CheckedProgress,
  type Group,
} from "@/lib/documents/progress";
import { documentTitle } from "@/lib/documents/titles";
import { countedEdits, recentEvents } from "@/lib/events";
import { firstName } from "@/lib/first-name";
import { requireCase } from "@/lib/session";
import {
  ActivityCard,
  AskChat,
  DetailsAction,
  DetailsCard,
  DocumentsCard,
  type DetailsSection,
} from "@/components/app/overview-cards";
import { standingCounts, type ProgressValue } from "@/components/app/document-progress";
import { InviteBanner } from "@/components/app/invite-banner";
import { FreeCheckBanner } from "@/components/app/free-check-banner";
import { BranchChange } from "@/components/app/branch-change";
import { StageCard } from "@/components/app/stage-card";
import { activityItem } from "./activity-items";
import { stageCardProps } from "./stage-card-props";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getAppDictionary()).app.meta.file };
}

/** How many events the activity card shows; the rest are on the activity page. */
const ACTIVITY_LIMIT = 2;

// The file at a glance: where the couple is in the process, how far along
// their documents are, the details their list is built from, and what
// either of them did lately.
export default async function FileOverviewPage() {
  const { user, caseId } = await requireCase();
  const [{ row, people, details }, stageCard, files, events, edits, messages, locale, invite, cookieJar] = await Promise.all([
    getCaseDetails(caseId),
    stageCardProps(caseId),
    caseFiles(caseId),
    // One more than shown, to know whether there are older ones to link to.
    recentEvents(caseId, ACTIVITY_LIMIT + 1),
    countedEdits(caseId),
    getAppDictionary(),
    getAppLocale(),
    askToInvite(caseId, user.id),
    cookies(),
  ]);
  const t = messages.app.overview;
  const o = messages.app.onboarding;
  const branch = row.branch as BranchCode | null;

  // Documents: counted by upload, or with Full file check, by where each stands, as on the documents page.
  const list = listOf(details);
  const uploaded = uploadedKeys(files);
  const g = messages.app.documentsPage.groups;
  // First names: the titles are short, beside their counts.
  const nameOf = (person: CaseDetails["israeli"]) => firstName(person.name) ?? person.name;
  const groupTitle: Record<Group, string> = {
    couple: g.couple,
    israeli: format(g.israeli, { name: nameOf(details.israeli) }),
    foreign: format(g.foreign, { name: nameOf(details.foreign) }),
    children: g.children,
    afterArrival: details.israeli.residence === "abroad" ? g.afterArrivalBoth : format(g.afterArrival, { name: nameOf(details.foreign) }),
  };
  const [checks, checkedBefore] = row.fileCheck ? await Promise.all([caseChecks(caseId), hasOwnCheck(caseId)]) : [];
  const documents = checks
    ? checkedDocuments(list, uploaded, checks, messages, locale)
    : uploadedDocuments(list, uploaded, messages);
  const groups = documents.groups.map(({ group, ...rest }) => ({
    href: `/file/documents#${group}`,
    title: groupTitle[group],
    ...rest,
  }));

  // The invite banner's drawing has both partners' initials; it's about the other one, by first name.
  const you = people.find((p) => p.userId === user.id)?.name ?? "";
  const partner = people.find((p) => p.userId !== user.id)?.name ?? "";
  const partnerName = firstName(partner) ?? partner;

  // The free-check box, under the invite banner when both show. Without Full file check:
  // while the free check is left ("waiting"), it recommends the uploaded document
  // most likely to need fixing (none before any upload). Once the admin's first approved result
  // is shown in full ("ready", lib/checks/free.ts), it links to it, while that result still
  // applies: once its files or the couple's details change, there's nothing ready to see. When
  // the couple's own free check found something to fix ("found"), it links to it, while it applies
  // too. With Full file check ("bought"), as while waiting, until either of them first checks a document.
  // Dismissing it on this device hides that state only, so the others still show.
  const names = { israeli: details.israeli.name, foreign: details.foreign.name };
  const fullKey = row.freeFullKey;
  // Only without Full file check, once a result is shown in full: whose check it was, and what they all say now.
  const [fullRun, freeChecks] =
    !row.fileCheck && fullKey ? await Promise.all([latestRun(caseId, fullKey), caseChecks(caseId)]) : [];
  const fullCheck = fullKey ? freeChecks?.get(fullKey) : undefined;
  const ownState = fullCheck?.result?.rating === "needsFixing" ? "found" : null;
  const resultState = fullRun?.approval === "approved" ? "ready" : ownState;
  const checkedState = fullCheck?.fresh ? resultState : null;
  const waitingState = !fullKey && row.checksLeft > 0 ? "waiting" : checkedState;
  const boughtState = checkedBefore ? null : "bought";
  const freeState = row.fileCheck ? boughtState : waitingState;
  const freeCheck = freeState && cookieJar.get(FREE_CHECK_DISMISSED_COOKIE)?.value !== freeState ? freeState : null;
  const linkTo = (key: string) => ({
    title: documentTitle(key, messages.app.documents, locale, names) ?? key,
    href: `/file/documents#doc-${encodeURIComponent(key)}`,
  });
  // One the admin already checked, whose result still applies, isn't where to start.
  const toCheck = list.filter((d) => !checks?.get(d.key)?.fresh);
  const recommends = freeCheck === "waiting" || freeCheck === "bought";
  const [first] = recommends ? checkFirst(toCheck, uploaded, 1) : [];
  // As the documents page counts them: with the admin's checks of other documents, there can be more than theirs.
  const fixing = list.filter((d) => {
    const check = freeChecks?.get(d.key);
    return check?.fresh && check.result?.rating === "needsFixing";
  }).length;
  const linkKey = recommends ? first?.key : fullKey;
  const freeLink =
    freeCheck === "found" && fixing > 1
      ? { title: t.documentsButton.action, href: "/file/documents" }
      : linkKey
        ? linkTo(linkKey)
        : null;
  const findings = messages.app.documentsPage.freeFindings;
  const freeCheckText = {
    waiting: { title: t.freeCheck.title, body: t.freeCheck.body },
    ready: { title: t.freeCheck.readyTitle, body: t.freeCheck.readyBody },
    found: {
      title: findings.titleFix,
      body: format(new Intl.PluralRules(locale).select(fixing) === "one" ? findings.fix.one : findings.fix.other, { count: fixing }),
    },
    bought: { title: t.freeCheck.boughtTitle, body: freeLink ? t.freeCheck.boughtBodyUploaded : t.freeCheck.boughtBody },
  };

  // Details.
  const editsLeft = Math.max(0, row.detailEditsAllowed - edits);

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <h1 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">{messages.app.file.overview}</h1>

      {invite && (
        <InviteBanner
          title={t.invite.title}
          body={format(t.invite.body, { name: partnerName })}
          action={format(t.invite.action, { name: partnerName })}
          dismiss={t.invite.dismiss}
          you={you}
          partner={partnerName}
        />
      )}
      {freeCheck && (
        <FreeCheckBanner
          key={freeCheck}
          state={freeCheck}
          {...freeCheckText[freeCheck]}
          linkLabel={recommends ? t.freeCheck.startWith : null}
          link={freeLink}
          dismiss={t.freeCheck.dismiss}
          see={t.freeCheck.see}
          demo={{
            ...t.freeCheck.demo,
            close: messages.app.documentsPage.file.close,
            upload: messages.app.documentsPage.choose,
            drop: messages.app.documentsPage.drop,
            needsFixing: messages.app.documentsPage.check.ratings.needsFixing,
            action: t.documentsButton.action,
          }}
          firstTime={cookieJar.get(FREE_CHECK_SEEN_COOKIE)?.value !== freeCheck}
        />
      )}

      {/* One card under the other, each the page's width: their heights vary with the couple, so side by side they left holes. */}
      <div className="mt-6 space-y-6">
        <StageCard {...stageCard} />
        <DocumentsCard
          title={t.documentsButton.title}
          subtitle={t.documentsButton.subtitle}
          action={t.documentsButton.action}
          value={documents.value}
          summary={documents.summary}
          counts={documents.counts}
          complete={documents.complete}
          groups={groups}
        />
        <AskChat title={t.ask.title} action={t.ask.action} />
        <DetailsCard
          title={t.details.title}
          intro={t.details.intro}
          sections={detailSections(details, messages, locale, {
            label: t.branch.label,
            // Without the street, which the dialog has: the area stays, as Jerusalem has a few.
            value: branch ? branchNameParts(o.branches[branch]).city : t.branch.none,
            action: <BranchChange t={t.branch} branch={branch} branches={caseOptions(locale, o).branches} />,
            wide: true,
          })}
          action={
            <DetailsAction
              canEdit={editsLeft > 0}
              edit={t.details.edit}
              short={t.details.editShort}
              noEditsLeft={t.details.noEditsLeft}
            />
          }
        />
        <ActivityCard
          title={t.activity.title}
          empty={t.activity.empty}
          items={events.slice(0, ACTIVITY_LIMIT).map((e) => activityItem(e, messages, locale, names))}
          all={events.length > ACTIVITY_LIMIT ? t.activity.all : undefined}
        />
      </div>
    </div>
  );
}

type DocumentList = ReturnType<typeof listOf>;

/** The documents' progress, counting uploads: without Full file check. */
function uploadedDocuments(list: DocumentList, uploaded: ReadonlySet<string>, messages: Messages) {
  const t = messages.app.overview.progress;
  const progress = progressOf(list, uploaded);
  return {
    value: { kind: "uploads", progress } satisfies ProgressValue,
    summary: format(t.summary, progress),
    counts: undefined,
    complete: progress.total > 0 && progress.done === progress.total ? t.allDone : null,
    groups: progressByGroup(list, uploaded).map((g) => ({
      group: g.group,
      summary: format(t.summary, g.progress),
      short: format(t.short, g.progress),
      value: { kind: "uploads", progress: g.progress } satisfies ProgressValue,
    })),
  };
}

/** The documents' progress with Full file check: each document by where it stands, ready only once a check passed it. */
function checkedDocuments(
  list: DocumentList,
  uploaded: ReadonlySet<string>,
  checks: Awaited<ReturnType<typeof caseChecks>>,
  messages: Messages,
  locale: Locale,
) {
  const t = messages.app.overview.progress;
  const standing = new Map(
    list.map((d) => {
      const check = checks.get(d.key);
      const rating = check?.fresh && check.result ? check.result.rating : null;
      return [d.key, standingOf(uploaded.has(d.key), check?.checkable ?? false, rating)] as const;
    }),
  );
  const progress = checkedProgressOf(list, standing);
  const counts = standingCounts(progress, messages.app.documentsPage.progressChecked, locale);
  const readySummary = (p: CheckedProgress) => format(t.readySummary, { done: p.ready, total: p.total });
  return {
    value: { kind: "checks", progress } satisfies ProgressValue,
    summary: counts.map((c) => c.text).join(", "),
    counts,
    complete: progress.total > 0 && progress.ready === progress.total ? t.allReady : null,
    groups: checkedProgressByGroup(list, standing).map((g) => ({
      group: g.group,
      summary: readySummary(g.progress),
      // "Ready" stays: the counts above it are of more than one kind.
      short: readySummary(g.progress),
      value: { kind: "checks", progress: g.progress } satisfies ProgressValue,
    })),
  };
}

/**
 * Whether to show the invite banner: the partner hasn't joined, no invite is
 * out, and it wasn't dismissed on this device.
 */
async function askToInvite(caseId: string, userId: string) {
  if ((await cookies()).has(INVITE_DISMISSED_COOKIE)) return false;
  const [members, invite] = await Promise.all([otherMembers(caseId, userId), pendingInvite(caseId)]);
  return members.length === 0 && !invite;
}

/** The answers the document list is built from, as short rows. */
function detailSections(
  { relationship: r, israeli, foreign }: CaseDetails,
  messages: Messages,
  locale: Locale,
  branch: DetailsSection["rows"][number],
) {
  const t = messages.app.overview.details;
  const o = messages.app.onboarding;
  const yesNo = (value: boolean | null) => (value ? t.yes : t.no);
  const country = (code: string) => regionName(code, locale);

  const place =
    r.marriagePlace === "abroad" && r.marriageCountry
      ? country(r.marriageCountry)
      : r.marriagePlace === "israel"
        ? country("IL")
        : r.marriagePlace && o.marriagePlaces[r.marriagePlace];
  const together = r.livingTogether ? format(t.livingSince, { year: r.togetherSince ?? "" }) : t.notLiving;

  const sections: DetailsSection[] = [
    {
      icon: "heart",
      title: t.couple,
      rows: [
        {
          label: t.relationship,
          value: r.relationship === "married" ? `${t.married} · ${place}` : t.commonLaw,
          more: together,
          wide: true,
        },
        { label: t.childrenTogether, value: yesNo(r.childrenTogether) },
        branch,
      ],
    },
    {
      icon: "user",
      title: israeli.name,
      rows: [
        { label: t.status, value: israeli.israeliStatus ? o.israeliStatuses[israeli.israeliStatus] : "" },
        { label: t.previousMarriages, value: o.previousMarriageOptions[israeli.previousMarriages] },
        { label: t.residence, value: israeli.residence ? o.residences[israeli.residence] : "" },
      ],
    },
    {
      icon: "user",
      title: foreign.name,
      rows: [
        { label: t.nationality, value: foreign.nationality ? country(foreign.nationality) : "" },
        ...(foreign.birthCountry && foreign.birthCountry !== foreign.nationality
          ? [{ label: t.bornIn, value: country(foreign.birthCountry) }]
          : []),
        { label: t.location, value: foreign.location ? o.locations[foreign.location] : "" },
        {
          label: t.countriesLived,
          value: foreign.countriesLived?.length ? foreign.countriesLived.map(country).join(", ") : t.none,
        },
        { label: t.previousMarriages, value: o.previousMarriageOptions[foreign.previousMarriages] },
        { label: t.nameChanged, value: yesNo(foreign.nameChanged) },
        { label: t.childrenMoving, value: yesNo(foreign.childrenMoving) },
      ],
    },
  ];
  return sections;
}
