import Link from "next/link";
import type { ReactNode } from "react";
import {
  ProgressBar,
  StandingCounts,
  type ProgressValue,
  type StandingCount,
} from "@/components/app/document-progress";
import { cardEditButton, cardEditButtonOff, CardEditLabel, cardFooter } from "@/components/app/card-edit";
import { NudgeArrow } from "@/components/app/nudge-arrow";
import { Icon, type IconName } from "@/components/icons";

// The overview's cards. The page works out every text; these only lay it out.

/**
 * The couple's documents: a big button to the documents page, and how far
 * along they are. The documents page is where the work is, and people kept
 * missing it, so this is the page's one filled card, and the button is a
 * button, not a heading with an arrow. The rest of the green goes there too;
 * the progress is on white, where its colors (document-progress.tsx) read.
 */
export function DocumentsCard({
  title,
  subtitle,
  action,
  value,
  summary,
  counts,
  complete,
  groups,
}: {
  title: string;
  subtitle: string;
  /** The button. */
  action: string;
  value: ProgressValue;
  /** The line above the bar, and its label; with counts, the label only. */
  summary: string;
  /** With Full file check: the counts, shown above the bar in place of the summary. */
  counts?: StandingCount[];
  /** Shown once every counted document is done. */
  complete: string | null;
  /** One per whose documents they are, linking to that group on the documents page. `short` is the summary as shown. */
  groups: { href: string; title: string; summary: string; short: string; value: ProgressValue }[];
}) {
  return (
    <section className="relative rounded-card bg-teal-600 p-4 transition-colors has-[[data-documents]:hover]:bg-teal-700 sm:p-6">
      <div className="sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-center gap-3 px-1 pt-1 text-white sm:gap-4 sm:p-0">
          <SealedDocuments className="flip-rtl h-14 w-auto shrink-0 sm:h-[68px]" />
          <div className="min-w-0">
            <h2 className="font-display text-[22px] leading-tight font-semibold sm:text-[26px]">{title}</h2>
            <p className="mt-1 text-[15px] text-balance sm:text-base">{subtitle}</p>
          </div>
        </div>
        {/* The pseudo-element covers the card, under the progress. */}
        <Link
          href="/file/documents"
          data-documents
          className="mt-4 flex min-h-14 shrink-0 items-center justify-center gap-2.5 rounded-xl bg-white px-3 py-2 text-center text-lg font-semibold text-teal-700 shadow-[0_1px_2px_rgb(15_42_68/0.12),0_6px_16px_rgb(15_42_68/0.18)] after:absolute after:inset-0 after:rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:mt-0 sm:gap-3 sm:px-7"
        >
          {action}
          <NudgeArrow className="size-7" />
        </Link>
      </div>
      <div className="relative mt-5 rounded-[10px] bg-white p-4 sm:mt-6 sm:p-5">
        {counts ? <StandingCounts counts={counts} /> : <p className="text-base font-semibold text-navy-900">{summary}</p>}
        <div className="mt-2.5">
          <ProgressBar value={value} label={summary} />
        </div>
        {/* Green only once everything's ready: all uploaded isn't a pass. */}
        {complete && (
          <p className={`mt-3 text-[15px] ${value.kind === "checks" ? "text-teal-700" : "text-slate-700"}`}>
            {complete}
          </p>
        )}
        <ul
          className={`mt-5 grid gap-x-8 gap-y-3.5 ${
            // Five in threes need the full width for their titles.
            groups.length === 3 ? "sm:grid-cols-3" : groups.length > 4 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          {groups.map((g) => (
            <li key={g.href}>
              {/* The bars line up when a title beside them wraps. */}
              <Link
                href={g.href}
                className="group flex h-full flex-col justify-end rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <span className="flex items-baseline justify-between gap-2 text-[15px]">
                  <span className="min-w-0 font-medium wrap-anywhere text-navy-900 group-hover:underline">{g.title}</span>
                  <span className="shrink-0 text-sm text-slate-600">{g.short}</span>
                </span>
                <span className="mt-1.5 block">
                  <ProgressBar value={g.value} label={`${g.title}: ${g.summary}`} thin />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Two sheets of paper, the front one with a seal: a heart on a ribbon. The
 * same style as the free check's drawing (free-check-banner.tsx): navy
 * outlines on flat fills. The seal is coral, as teal is lost on the card.
 * Decorative.
 */
export function SealedDocuments({ className }: { className?: string }) {
  const outline = { strokeWidth: 2, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="6.5 4.5 51 58" aria-hidden="true" focusable="false" className={className}>
      {/* The sheet behind, tilted. */}
      <rect x="12" y="9" width="32" height="44" rx="4" transform="rotate(-11 28 31)" {...outline} className="fill-sage-200 stroke-navy-900" />
      {/* The front sheet, its corner folded, a heading and three lines of text. */}
      <path d="M20 6h19l9 9v33a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" {...outline} className="fill-white stroke-navy-900" />
      <path d="M39 6v6a3 3 0 0 0 3 3h6" {...outline} className="fill-teal-100 stroke-navy-900" />
      <path d="M23 19h10" className="stroke-teal-600" strokeWidth="3" strokeLinecap="round" />
      <path d="M23 26h18M23 32h18M23 38h8" className="fill-none stroke-slate-300" strokeWidth="2.5" strokeLinecap="round" />
      {/* The seal: the ribbon's tails, the disc, the heart. */}
      <path d="M42 49v12l5-3 5 3V49" {...outline} className="fill-coral-400 stroke-navy-900" />
      <circle cx="47" cy="45" r="8.5" {...outline} className="fill-coral-400 stroke-navy-900" />
      <path
        d="M47 49.4c-2.9-2-4.3-3.5-4.3-5.3a2.2 2.2 0 0 1 4.3-.8 2.2 2.2 0 0 1 4.3.8c0 1.8-1.4 3.3-4.3 5.3Z"
        className="fill-white"
      />
    </svg>
  );
}

/** A line between the cards, on the page itself: where to ask, once they've seen their stage and documents. */
export function AskChat({ title, action }: { title: string; action: string }) {
  return (
    <p className="py-2 text-center text-base text-navy-900 max-sm:py-1 max-sm:leading-8 sm:text-lg">
      {title}{" "}
      {/* Inline, not flex: a flex link sits on the icon's baseline, not the text's. */}
      <Link href="/chat" className="font-semibold whitespace-nowrap text-teal-700 underline-offset-4 hover:underline">
        <Icon name="chat" className="me-1.5 inline-block size-5 align-[-0.2em]" />
        {action}
      </Link>
    </p>
  );
}

export type DetailsSection = {
  icon: IconName;
  title: string;
  rows: {
    label: string;
    value: string;
    /** The rest of the value: after a dot, or on a phone, on its own line. */
    more?: string;
    /** Beside the value, like the branch's Change. */
    action?: ReactNode;
    /** Takes two columns. */
    wide?: boolean;
  }[];
};

/** What the couple told us: a row for the two of them and one for each partner, their answers in columns. */
export function DetailsCard({
  title,
  intro,
  sections,
  action,
}: {
  title: string;
  intro: string;
  sections: DetailsSection[];
  /** Edit, or why they can't. */
  action: ReactNode;
}) {
  return (
    <section className="rounded-card border border-line-200 bg-white px-5 pt-5 sm:px-6 sm:pt-6 sm:pb-1">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
        {action}
      </div>
      <p className="mt-2 text-[15px] text-slate-700 sm:mt-1 sm:whitespace-pre-line">{intro}</p>
      <div className="mt-5 divide-y divide-line-200 border-t border-line-200">
        {sections.map((section) => (
          <div
            key={section.title}
            className="grid gap-x-6 gap-y-4 py-5 md:grid-cols-[170px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)]"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-teal-100 text-teal-700"
              >
                <Icon name={section.icon} className="size-[22px]" />
              </span>
              {/* Centered on the icon, or from its top when a name takes more lines. */}
              <h3 className="flex min-h-10 min-w-0 items-center text-base leading-6 font-semibold wrap-anywhere text-navy-900">
                {section.title}
              </h3>
            </div>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3 sm:gap-y-4">
              {section.rows.map((row) => (
                <div key={row.label} className={row.wide ? "sm:col-span-2" : ""}>
                  <dt className="text-sm text-slate-500">{row.label}</dt>
                  <dd className="text-[15px] font-medium wrap-anywhere text-navy-900 sm:mt-0.5">
                    {row.value}
                    {row.more && (
                      <>
                        <span className="max-sm:hidden"> · </span>
                        <span className="max-sm:block sm:inline-block">{row.more}</span>
                      </>
                    )}
                    {row.action && (
                      <>
                        <span aria-hidden className="mx-1.5 text-slate-500">
                          ·
                        </span>
                        {row.action}
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * The link to edit the details. Once no edits are left it stays in place,
 * disabled, and says why on hover or focus. It's aria-disabled rather than
 * disabled so it can still take focus, which is how the reason shows on a phone.
 */
export function DetailsAction({
  canEdit,
  edit,
  short,
  noEditsLeft,
}: {
  canEdit: boolean;
  edit: string;
  /** The label on a phone. */
  short: string;
  noEditsLeft: string;
}) {
  if (canEdit) {
    return (
      <Link href="/file/details" className={cardEditButton}>
        <CardEditLabel label={edit} short={short} />
      </Link>
    );
  }
  return (
    <span className="group relative">
      <button type="button" aria-disabled aria-describedby="details-no-edits" className={cardEditButtonOff}>
        <CardEditLabel label={edit} short={short} />
      </button>
      <span
        id="details-no-edits"
        role="tooltip"
        className="pointer-events-none invisible absolute end-0 top-full z-10 mt-2 w-56 rounded-lg bg-navy-900 px-3 py-2 text-sm text-white opacity-0 shadow-soft transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {noEditsLeft}
      </span>
    </span>
  );
}

export type ActivityItem = { id: string; text: string; detail: string | null; when: string; date: string };

export function ActivityCard({
  title,
  empty,
  items,
  all,
}: {
  title: string;
  empty: string;
  items: ActivityItem[];
  /** The link to the activity page, the card's footer, when there's more than the card shows. */
  all?: string;
}) {
  return (
    <section className="rounded-card border border-line-200 bg-white">
      <div className="p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
        {items.length === 0 ? (
          <p className="mt-4 text-[15px] text-slate-600">{empty}</p>
        ) : (
          <ol className="mt-4 space-y-2.5">
            {items.map((item) => (
              <li key={item.id} className="sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                <span className="min-w-0">
                  <span className="block text-[15px] wrap-anywhere text-navy-900">{item.text}</span>
                  {item.detail && <span className="block text-sm text-slate-600">{item.detail}</span>}
                </span>
                <time dateTime={item.date} className="block shrink-0 text-sm text-slate-500">
                  {item.when}
                </time>
              </li>
            ))}
          </ol>
        )}
      </div>
      {all && (
        <Link href="/file/activity" className={cardFooter}>
          {all}
          <Icon name="arrow" className="ms-1.5 inline-block size-4 align-[-0.15em]" />
        </Link>
      )}
    </section>
  );
}

/** The activity page's list. */
export function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-teal-600" />
          <span className="min-w-0">
            <span className="block text-[15px] wrap-anywhere text-navy-900">{item.text}</span>
            {item.detail && <span className="block text-sm text-slate-600">{item.detail}</span>}
            <time dateTime={item.date} className="block text-sm text-slate-500">
              {item.when}
            </time>
          </span>
        </li>
      ))}
    </ol>
  );
}
