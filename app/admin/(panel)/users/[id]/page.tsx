import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDay, regionName } from "@/i18n/format";
import { format, loadMessages, type Messages } from "@/i18n/messages";
import { requireAdmin } from "@/lib/admin";
import { caseMembers, findUser } from "@/lib/admin-users";
import { pendingInvite } from "@/lib/case";
import { caseDetails } from "@/lib/case-documents";
import type { PersonInput, RelationshipInput } from "@/lib/case-options";
import { shownDates } from "@/lib/stage-dates";
import { isDated, trackOf, type Stage } from "@/lib/stages";
import { formatDateTime, PageHeading } from "@/components/admin/admin-ui";
import { DetailsCard, type DetailsSection } from "@/components/app/overview-cards";
import { StageCard } from "@/components/app/stage-card";

export async function generateMetadata({ params }: PageProps<"/admin/users/[id]">): Promise<Metadata> {
  const user = await findUser((await params).id);
  return { title: user ? `${user.name}: overview` : "Overview" };
}

type Rows = DetailsSection["rows"];

/** An answer the case doesn't have. */
const NONE = "—";

// Who the couple is: every onboarding answer as it stands now, where they are
// in the process, and which of them has a login. The app's overview shows the
// couple a shorter version of the same details.
export default async function AdminUserPage({ params }: PageProps<"/admin/users/[id]">) {
  await requireAdmin();
  const user = await findUser((await params).id);
  if (!user) notFound();

  if (!user.caseId) {
    return (
      <div className="mx-auto w-full max-w-[1000px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeading title="Overview">
          {user.name} hasn’t finished onboarding, so there are no details yet. Signed up {formatDateTime(user.createdAt)}.
        </PageHeading>
      </div>
    );
  }

  const [{ row, people, details, branch }, members, invite, messages] = await Promise.all([
    caseDetails(user.caseId),
    caseMembers(user.caseId),
    pendingInvite(user.caseId),
    loadMessages("en"),
  ]);
  const { relationship, israeli, foreign } = details;
  const o = messages.app.onboarding;

  // Where they are, with the dates they entered up to it, as the app's stage card shows them.
  const steps = messages.app.overview.stage;
  const stage = row.stage as Stage;
  const track = trackOf(details);
  const { shown, waiting } = shownDates({ stage, dates: row.stageDates, track }, steps, "en");
  const dates = track.slice(0, track.indexOf(stage) + 1).flatMap((s) => {
    const day = isDated(s) && row.stageDates[s];
    return day ? [format(steps.dates[s].shown, { date: formatDay(day, "en") })] : [];
  });

  /** The person's login: their email, linked when it isn't the user this page is about. */
  const login = (isIsraeli: boolean): Rows[number] => {
    const userId = people.find((p) => p.isIsraeli === isIsraeli)?.userId;
    const member = members.find((m) => m.id === userId);
    if (!member) return { label: "Login", value: invite ? `Invited: ${invite.email}` : "Hasn’t joined", wide: true };
    return {
      label: "Login",
      value: member.email,
      wide: true,
      action:
        member.id === user.id ? undefined : (
          <Link href={`/users/${member.id}`} className="font-semibold text-teal-700 hover:underline">
            Open
          </Link>
        ),
    };
  };

  const sections: DetailsSection[] = [
    {
      icon: "heart",
      title: "The couple",
      rows: [
        ...relationshipRows(relationship, messages),
        { label: "Misrad Hapnim branch", value: branch ? o.branches[branch] : "Not chosen yet", wide: true },
        { label: "Stage", value: [steps.steps[stage], waiting].filter(Boolean).join(" · ") },
        ...(dates.length ? [{ label: "Dates", value: dates.join(" · "), wide: true }] : []),
      ],
    },
    { icon: "user", title: `${israeli.name} (Israeli)`, rows: [login(true), ...israeliRows(israeli, messages)] },
    { icon: "user", title: `${foreign.name} (foreign partner)`, rows: [login(false), ...foreignRows(foreign, messages)] },
  ];

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageHeading title="Overview">Finished onboarding {formatDateTime(row.createdAt)}.</PageHeading>
      <div className="mt-6 space-y-6">
        {/* The couple's own stage card, without the button that moves the stage. */}
        <StageCard t={steps} title="Where they are" track={track} stage={stage} shown={shown} />
        <DetailsCard
          title="Details"
          intro="Their onboarding answers, with any changes they made since."
          sections={sections}
          action={null}
        />
      </div>
    </div>
  );
}

const yesNo = (value: boolean | null) => (value === null ? NONE : value ? "Yes" : "No");
const country = (code: string | null) => (code ? regionName(code, "en") : NONE);

function relationshipRows(r: RelationshipInput, messages: Messages): Rows {
  const t = messages.app.overview.details;
  const place =
    r.marriagePlace === "abroad"
      ? country(r.marriageCountry)
      : r.marriagePlace === "israel"
        ? country("IL")
        : r.marriagePlace === "online"
          ? "Online"
          : NONE;
  return [
    { label: "Relationship", value: r.relationship === "married" ? t.married : t.commonLaw },
    ...(r.relationship === "married" ? [{ label: "Married in", value: place }] : []),
    {
      label: "Living together",
      value: r.livingTogether ? format(t.livingSince, { year: r.togetherSince ?? NONE }) : t.notLiving,
    },
    { label: "Children together", value: yesNo(r.childrenTogether) },
  ];
}

function israeliRows(p: PersonInput, messages: Messages): Rows {
  const o = messages.app.onboarding;
  return [
    { label: "Gender", value: o.genders[p.gender] },
    { label: "Status", value: p.israeliStatus ? o.israeliStatuses[p.israeliStatus] : NONE },
    { label: "Lives", value: p.residence ? o.residences[p.residence] : NONE },
    { label: "Married before", value: o.previousMarriageOptions[p.previousMarriages] },
  ];
}

function foreignRows(p: PersonInput, messages: Messages): Rows {
  const o = messages.app.onboarding;
  return [
    { label: "Gender", value: o.genders[p.gender] },
    { label: "Nationality", value: country(p.nationality) },
    { label: "Born in", value: country(p.birthCountry) },
    { label: "Where now", value: p.location ? o.locations[p.location] : NONE },
    {
      label: "Other countries lived in",
      value: p.countriesLived ? p.countriesLived.map(country).join(", ") || "None" : NONE,
    },
    { label: "Married before", value: o.previousMarriageOptions[p.previousMarriages] },
    { label: "Name ever changed", value: yesNo(p.nameChanged) },
    { label: "Children from a previous relationship", value: yesNo(p.hasChildren) },
    ...(p.hasChildren ? [{ label: "Under 18 and moving to Israel", value: yesNo(p.childrenMoving) }] : []),
    ...(p.otherParents?.length
      ? [{ label: "The children’s other parent", value: p.otherParents.map((x) => o.otherParentOptions[x]).join(" · ") }]
      : []),
  ];
}
