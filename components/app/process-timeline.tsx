import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Block, BranchWait, StageText } from "@/content/journey/types";
import type { Messages } from "@/i18n/messages";
import type { Stage } from "@/lib/stages";
import { Icon, type IconName } from "@/components/icons";
import { SealedDocuments } from "./overview-cards";
import { ChatArt, isApproval, StageArt, VisaPassport } from "./stage-art";

// The process page's timeline: a path down the page through the couple's
// stages, each with a drawing, that opens to what happens there. From `md` up
// the path winds from side to side; on a phone it runs straight down. An open
// stage's details sit beside the path, which stretches down to their end. The
// stages are native <details>, so there's nothing to load for them. The one
// they're at starts open.

export type TimelineStage = {
  stage: Stage;
  name: string;
  state: "done" | "here" | "ahead";
  text: StageText;
  /** Under the summary: the stage's date, or what to know before opening it. */
  facts: { icon: IconName; text: string }[];
  /** The appointment's date for its calendar, and for its details with how far ahead it is. */
  date?: { page: { day: string; month: string }; text: string; note?: string };
};

/** The current stage's id, for links that open the page at it. */
export const hereId = "here";

type Labels = Messages["app"]["process"];

export function ProcessTimeline({
  t,
  stages,
  branch,
  chooseBranch,
  branchFelt,
  branchesUrl,
  update,
}: {
  t: Labels;
  stages: TimelineStage[];
  /** Their branch, as it's shown, or null while it isn't chosen. */
  branch: string | null;
  /** The button that opens the branches, for while it isn't chosen. */
  chooseBranch: ReactNode;
  /** How couples felt about their branch, charted, for the question about it. */
  branchFelt: ReactNode;
  /** The website's branches page, which that question links to. */
  branchesUrl: string;
  /** The button that moves the stage, at the end of the current one's details. */
  update: ReactNode;
}) {
  return (
    <ol className="isolate mt-8 md:mt-11">
      {stages.map((s, i) => {
        const done = s.state === "done";
        const here = s.state === "here";
        const last = i === stages.length - 1;
        // On the end side of the page. On a phone they're all on the start side.
        const end = i % 2 === 1;
        return (
          <li
            key={s.stage}
            id={here ? hereId : undefined}
            aria-current={here ? "step" : undefined}
            className="scroll-mt-10"
          >
            {/* Over the path that leaves it, so the ring stays whole. */}
            <div className={`relative z-1 flow-root ${last ? "" : "max-md:pb-16"}`}>
              {/*
                From the circle down to the end of the details, swaying as it
                goes. From `md` up it only sways beside open details: closed,
                there's next to nothing of it to see.
              */}
              {!last && (
                <span
                  aria-hidden
                  className={`absolute start-[18px] top-[76px] bottom-0 flex w-10 justify-center md:top-16 ${
                    end ? "md:start-auto md:end-[55px]" : "md:start-[55px]"
                  }`}
                >
                  <PathLine
                    d="M50 0C50 12 100 14 100 28C100 44 0 56 0 72C0 86 50 88 50 100"
                    done={done}
                    className="w-3 transition-[width] duration-300 md:w-px md:in-[:has(>.unfold[open])]:w-9"
                  />
                </span>
              )}
              <details open={here} className="unfold group/stage">
                <summary
                  className={`group/head relative grid cursor-pointer list-none grid-cols-[76px_minmax(0,1fr)] items-start gap-[18px] rounded-3xl focus-visible:outline-offset-8 md:items-center md:gap-[26px] [&::-webkit-details-marker]:hidden ${
                    end ? "md:grid-cols-[minmax(0,1fr)_150px]" : "md:grid-cols-[150px_minmax(0,1fr)]"
                  }`}
                >
                  <Medallion stage={s} doneLabel={t.done} className={end ? "md:order-2" : ""} />
                  <span className={`block max-w-[560px] ${end ? "md:justify-self-end md:text-end" : ""}`}>
                    {here && <span className="mb-0.5 block text-[15px] font-semibold text-teal-700">{t.here}</span>}
                    {/* The arrow keeps to the title's last word, and from `md` up it's on the title's outer side. */}
                    <h2
                      className={`font-display font-semibold tracking-[-0.01em] text-balance md:flex md:items-center md:gap-3.5 ${
                        end ? "md:flex-row-reverse" : ""
                      } ${
                        here
                          ? "text-2xl leading-[30px] text-navy-900 md:text-[34px] md:leading-[41px]"
                          : "text-[21px] leading-[27px] md:text-[29px] md:leading-9"
                      } ${s.state === "ahead" && !last ? "text-slate-700" : "text-navy-900"}`}
                    >
                      <span>{s.name}{"\u2060"}</span>
                      <span
                        aria-hidden
                        className="ms-2 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-[#dcd8cd] bg-white align-middle text-teal-700 transition-colors group-hover/head:border-teal-600 group-hover/head:bg-teal-600 group-hover/head:text-white md:ms-0 md:size-[34px]"
                      >
                        <Icon name="chevronDown" className="size-[18px] transition-transform group-open/stage:rotate-180" />
                      </span>
                    </h2>
                    <span className="mt-1 block text-[15.5px] leading-[23px] text-pretty text-slate-600 md:mt-1.5 md:text-[17px] md:leading-[26px]">
                      {s.text.summary}
                    </span>
                    {s.facts.length > 0 && (
                      <span
                        className={`mt-2 flex flex-col items-start gap-x-[22px] gap-y-1.5 text-[15px] leading-[22px] md:mt-2.5 md:flex-row md:flex-wrap md:items-center ${
                          end ? "md:justify-end" : ""
                        }`}
                      >
                        {s.facts.map((fact) => (
                          <span key={fact.text} className="inline-flex items-start gap-[7px] font-medium text-navy-900">
                            <Icon name={fact.icon} className="mt-0.5 size-[18px] text-teal-600" />
                            {fact.text}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </summary>
                <div
                  className={`relative mt-5 mb-1 rounded-[18px] border border-line-200 bg-white text-base leading-[25px] text-slate-600 md:mt-7 md:mb-2 md:rounded-3xl ${
                    end ? "md:me-[156px]" : "md:ms-[156px]"
                  }`}
                >
                  <div className="px-5 py-[26px] md:p-8 xl:px-11 xl:py-10">
                    {s.text.blocks.map((block, k) => (
                      <BlockView
                        key={k}
                        block={block}
                        first={k === 0}
                        t={t}
                        branch={branch}
                        chooseBranch={chooseBranch}
                        branchFelt={branchFelt}
                        branchesUrl={branchesUrl}
                        date={s.date}
                      />
                    ))}
                  </div>
                  {/* The card's footer, like the overview's stage card. */}
                  {here && (
                    <div className="footer-dots flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-b-[17px] border-t border-line-200 bg-teal-100/40 px-5 py-4 font-medium text-navy-900 md:rounded-b-[23px] md:px-8 xl:px-11">
                      {!last && t.movedOn}
                      {update}
                    </div>
                  )}
                </div>
              </details>
            </div>
            {!last && <Crossing done={done} back={end} />}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * A piece of the path, stretched to its box: green up to where they are, and
 * the gray of the circles ahead from there on, like the overview's line. It
 * keeps its width however it's stretched.
 */
function PathLine({ d, done, className }: { d: string; done: boolean; className: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`h-full overflow-visible ${className}`}
    >
      <path
        d={d}
        vectorEffect="non-scaling-stroke"
        strokeWidth={3.5}
        strokeLinecap="round"
        className={done ? "stroke-teal-600" : "stroke-[#dcd8cd]"}
      />
    </svg>
  );
}

/**
 * The path across the page to the next stage, from one circle's center to the
 * other's: it dips, rises and runs into the next one, like a river. Drawn from
 * left to right, and mirrored on the way back.
 */
function Crossing({ done, back }: { done: boolean; back: boolean }) {
  return (
    <div
      dir="ltr"
      className={`mx-[75px] hidden h-[220px] md:block ${
        back ? "in-[[dir=ltr]_main]:-scale-x-100" : "in-[[dir=rtl]_main]:-scale-x-100"
      }`}
    >
      <PathLine d="M0 0C0 40 9 64 25 64C44 64 56 36 75 36C91 36 100 60 100 100" done={done} className="block w-full" />
    </div>
  );
}

/** A stage's drawing in its circle, with a check once it's done and a ring where they are. The last one is the passport, as tall as the circles. */
function Medallion({
  stage: { stage, state, date },
  doneLabel,
  className,
}: {
  stage: TimelineStage;
  doneLabel: string;
  className: string;
}) {
  const hover = "justify-self-center transition-transform duration-200 group-hover/head:scale-[1.035]";
  if (isApproval(stage)) {
    return <VisaPassport approved={state === "here"} className={`w-[57px] stroke-[1.5] md:w-24 ${hover} ${className}`} />;
  }
  const ring =
    state === "here"
      ? "shadow-[0_0_0_3px_var(--color-teal-600),0_0_0_8px_#dbebe7] md:shadow-[0_0_0_4px_var(--color-teal-600),0_0_0_14px_#dbebe7]"
      : state === "done"
        ? "shadow-[0_0_0_2.5px_var(--color-teal-600)]"
        : "shadow-[0_0_0_2px_#dcd8cd]";
  return (
    <span
      className={`relative flex size-[76px] items-center justify-center rounded-full bg-white md:size-32 ${ring} ${hover} ${className}`}
    >
      <StageArt stage={stage} gray={state === "ahead"} date={date?.page} className="size-[74%]" />
      {state === "done" && (
        <span className="absolute -end-[3px] -top-0.5 flex size-[25px] items-center justify-center rounded-full bg-teal-600 text-white shadow-[0_0_0_3px_var(--color-sand-50)] md:end-0.5 md:top-1 md:size-8 md:shadow-[0_0_0_4px_var(--color-sand-50)]">
          <Icon name="check" className="size-[15px] md:size-[18px]" />
          <span className="sr-only">{doneLabel}</span>
        </span>
      )}
    </span>
  );
}

// ── The parts of an open stage ──────────────────────────────────────────────

type BranchLook = {
  /** Its part of the scale. */
  bar: string;
  /** The marks the bar lies over, which it hides. */
  covers: number[];
  /** The label over the bar. */
  tag: string;
  tagFill: string;
  /** The icon's circle. */
  badge: string;
  text: string;
};

/** A branch's part of the wait's scale and its color, by how busy it is: the branches page's colors, with an amber dark enough to read. */
const branchLook: Record<BranchWait["load"], BranchLook> = {
  lessBusy: {
    bar: "start-[14%] end-[70%] bg-teal-600",
    covers: [0],
    tag: "start-[22%]",
    tagFill: "bg-teal-600",
    badge: "bg-teal-100 text-teal-700",
    text: "text-teal-700",
  },
  typical: {
    bar: "start-[30%] end-[55%] bg-slate-500",
    covers: [1],
    tag: "start-[37.5%]",
    tagFill: "bg-slate-500",
    badge: "bg-slate-100 text-slate-600",
    text: "text-slate-600",
  },
  busier: {
    bar: "start-[45%] end-[17%] bg-amber-500",
    covers: [1, 2],
    tag: "start-[64%]",
    tagFill: "bg-[#96611a]",
    badge: "bg-amber-100 text-[#96611a]",
    text: "text-[#96611a]",
  },
};

/** The branch's name and how busy it is, over how long the wait is there. */
function BranchHead({ branch: { load, title, level, text, wait } }: { branch: BranchWait }) {
  const at = text.indexOf(wait);
  return (
    <>
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden
          className={`inline-flex size-[52px] shrink-0 items-center justify-center rounded-full ${branchLook[load].badge}`}
        >
          <Icon name="building" className="size-[27px]" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-[30px] font-semibold text-balance text-navy-900 md:text-[27px] md:leading-8">
            {/* A dash or slash stays with the word before it. */}
            {title.replace(/ (?=[/–-] )/g, "\u00a0")}
          </h3>
          <p className={`font-medium ${branchLook[load].text}`}>{level}</p>
        </div>
      </div>
      <p className="mt-[18px] text-pretty">
        {text.slice(0, at)}
        <strong className="font-semibold text-navy-900">{wait}</strong>
        {text.slice(at + wait.length)}
      </p>
    </>
  );
}

/** How couples felt about their branch: the chart, and under it where the numbers come from, with a link to the branches page, and how to read them. */
function BranchFelt({
  answer,
  link,
  note,
  branchesUrl,
  chart,
}: {
  answer: string;
  link: string;
  note: string;
  branchesUrl: string;
  chart: ReactNode;
}) {
  const at = answer.indexOf(link);
  return (
    <>
      <div className="pt-1 pb-4 md:pe-10">{chart}</div>
      <ul className="list-disc space-y-1 ps-5 pb-[18px] marker:text-teal-600 text-sm leading-[22px] md:pe-10">
        <li>
          {answer.slice(0, at)}
          <a href={branchesUrl} target="_blank" rel="noopener" className="font-medium text-teal-700 underline underline-offset-2">
            {link}
          </a>
          {answer.slice(at + link.length)}
        </li>
        <li>{note}</li>
      </ul>
    </>
  );
}

function BlockView({
  block,
  first,
  t,
  branch,
  chooseBranch,
  branchFelt,
  branchesUrl,
  date,
}: {
  block: Block;
  first: boolean;
  t: Labels;
  branch: string | null;
  chooseBranch: ReactNode;
  branchFelt: ReactNode;
  branchesUrl: string;
  date?: TimelineStage["date"];
}) {
  const section = (title: string, children: ReactNode) => (
    <section className={first ? "" : "mt-9 md:mt-11"}>
      <h3 className="font-display text-xl leading-7 font-semibold text-navy-900 md:text-[21px]">{title}</h3>
      {children}
    </section>
  );

  switch (block.kind) {
    case "lead":
      return <p className="text-lg leading-7 text-pretty text-navy-900 md:text-xl md:leading-[31px]">{block.text}</p>;

    case "appointment": {
      const facts = [
        ...(date ? [{ label: t.when, value: date.text, note: date.note }] : []),
        { label: t.who, value: block.who, note: block.whoNote },
        { label: t.where, value: t.office, note: branch ?? t.yourBranch },
      ];
      return (
        <dl className={`grid gap-3.5 md:gap-0 ${facts.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="grid grid-cols-[76px_minmax(0,1fr)] items-baseline border-line-200 md:block md:border-s md:px-5 md:first:border-s-0 md:first:ps-0 md:last:pe-0"
            >
              <dt className="text-sm leading-5 text-slate-500">{fact.label}</dt>
              <dd className="leading-[23px] font-semibold wrap-anywhere text-navy-900 md:mt-[3px] md:text-lg md:leading-[25px]">
                {fact.value}
                {fact.note && <span className="block text-[15px] leading-[22px] font-normal text-slate-500">{fact.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      );
    }

    case "tiles":
      return section(
        block.title,
        <ul
          className={`mt-5 grid ${
            block.short ? "gap-x-2.5 gap-y-4 min-[350px]:grid-cols-2 xl:grid-cols-3" : "gap-5 md:grid-cols-2 md:gap-x-8 md:gap-y-[26px]"
          }`}
        >
          {block.items.map((item) => (
            <li key={item.title} className={`flex ${block.short ? "items-center gap-2.5 md:gap-3.5" : "items-start gap-4"}`}>
              <Badge icon={item.icon} small={block.short} />
              <span className={`min-w-0 ${item.text || block.short ? "" : "flex min-h-[46px] items-center"}`}>
                <Item title={item.title} text={item.text} />
              </span>
            </li>
          ))}
        </ul>,
      );

    case "steps":
      return section(
        block.title,
        <ol className="mt-5 grid gap-5 md:grid-cols-3 md:gap-7">
          {block.items.map((item) => (
            // A dashed line leads from each step's icon to the next one's.
            <li
              key={item.title}
              className="relative flex gap-4 before:absolute before:start-[22px] before:top-[50px] before:-bottom-4 before:border-s-2 before:border-dashed before:border-[#cfe0dc] last:before:hidden md:block md:before:start-[58px] md:before:-end-4 md:before:top-[22px] md:before:bottom-auto md:before:border-s-0 md:before:border-t-2"
            >
              <Badge icon={item.icon} />
              <span className="block min-w-0 md:mt-3.5">
                <Item title={item.title} text={item.text} />
              </span>
            </li>
          ))}
        </ol>,
      );

    case "fork":
      return section(
        block.title,
        <div className="mt-5 md:mt-[18px]">
          <div
            aria-hidden
            className="relative hidden h-[42px] before:absolute before:start-1/2 before:top-0 before:h-5 before:border-s-2 before:border-[#cfe0dc] md:block"
          >
            <span className="absolute start-[calc(25%-9px)] end-[calc(25%-9px)] top-[18px] bottom-0 rounded-t-2xl border-2 border-b-0 border-[#cfe0dc]" />
          </div>
          <ul className="grid gap-[22px] md:grid-cols-2 md:gap-9 md:text-center">
            {block.items.map((item, i) => (
              <li key={item.title} className="flex gap-4 md:block">
                <Badge icon={item.icon} amber={i === 1} />
                <span className="block min-w-0 md:mt-3 md:text-balance">
                  <Item title={item.title} text={item.text} />
                </span>
              </li>
            ))}
          </ul>
        </div>,
      );

    case "range": {
      // The shortest, the usual and the longest wait, about to scale.
      const at = ["start-[14%]", "start-[45%]", "start-[83%]"];
      const look = block.branch && branchLook[block.branch.load];
      const scale = (
        <div className={`relative h-[94px] md:h-24 ${look ? "mt-[62px]" : "mt-7"}`}>
          <div aria-hidden className="absolute inset-x-0 top-[9px] border-t-4 border-dotted border-[#cfe0dc]" />
          <div aria-hidden className={`absolute start-[14%] end-[17%] top-[9px] h-1 ${look ? "bg-[#cfe0dc]" : "bg-teal-600"}`} />
          {look && (
            <>
              <div aria-hidden className={`absolute top-1 h-3.5 rounded-full ${look.bar}`} />
              <p aria-hidden className={`absolute -top-[39px] flex w-0 justify-center ${look.tag}`}>
                <span className={`rounded-full px-[13px] py-1 text-[15px] leading-5 font-semibold whitespace-nowrap text-white ${look.tagFill}`}>
                  {t.yourBranch}
                </span>
                <span className={`absolute -bottom-1 size-2.5 rotate-45 ${look.tagFill}`} />
              </p>
            </>
          )}
          <ul>
            {block.items.map((item, i) => (
              <li key={item.title} className={`absolute top-0 ${at[i]}`}>
                {!look?.covers.includes(i) && (
                  <span
                    aria-hidden
                    className={`absolute rounded-full ${
                      look
                        ? "-start-[7px] top-1 size-3.5 border-[3px] border-[#a9c9c3] bg-white"
                        : i === 1
                          ? "-start-[13px] -top-0.5 size-[26px] bg-teal-600 shadow-[0_0_0_6px_var(--color-teal-100)]"
                          : "-start-2 top-[3px] size-4 border-[3px] border-teal-600 bg-white"
                    }`}
                  />
                )}
                <span className="absolute -start-[46px] top-9 w-[92px] text-center text-sm leading-[19px] md:-start-[90px] md:w-[180px] md:text-[15px] md:leading-[23px]">
                  <span className="block text-[15px] leading-5 font-semibold text-navy-900 md:text-[17px] md:leading-6">
                    {item.title}
                  </span>
                  <span className="text-slate-500 max-[359px]:text-xs">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
      if (block.branch) {
        return (
          <section className={first ? "" : "mt-9 md:mt-11"}>
            <BranchHead branch={block.branch} />
            {scale}
          </section>
        );
      }
      return section(
        block.title,
        <>
          {scale}
          {!branch && <div className="mt-6 md:mt-3">{chooseBranch}</div>}
        </>,
      );
    }

    case "road":
      return section(
        block.title,
        <>
          <div
            style={{ "--parts": block.parts.map((part) => `minmax(0,${part.years}fr)`).join(" ") } as CSSProperties}
            className="mt-5 grid grid-cols-[var(--parts)] gap-1 overflow-hidden rounded-xl text-center text-[15px] leading-6 font-medium md:grid-cols-[var(--parts)_auto]"
          >
            {block.parts.map((part) => (
              <span key={part.label} className="flex items-center justify-center bg-teal-100 px-1 py-3 text-teal-700">
                {part.label}
              </span>
            ))}
            <span className="col-span-full flex items-center justify-center gap-2 bg-teal-600 px-5 py-3 font-semibold text-white md:col-auto">
              <Icon name="home" className="size-[18px]" />
              {block.end}
            </span>
          </div>
          <p className="mt-4">{block.text}</p>
        </>,
      );

    case "note":
      return (
        <div className={`flex gap-3.5 ${first ? "" : "mt-7 border-t border-line-200 pt-6 md:mt-8"}`}>
          <Icon name={block.icon} className="mt-0.5 size-[22px] text-amber-500" />
          <div className="min-w-0">
            <p>
              <span className="block font-semibold text-navy-900">{block.title}</span>
              {block.text}
            </p>
            {block.ask && (
              <Link
                href="/chat"
                className="mt-2 inline-flex items-center gap-1.5 font-semibold text-teal-700 underline-offset-4 hover:underline"
              >
                <Icon name="chat" className="size-5" />
                {t.ask.action}
              </Link>
            )}
          </div>
        </div>
      );

    case "faq":
      return section(
        t.questions,
        <div className="mt-2 divide-y divide-line-200">
          {block.items.map((item) => (
            <details key={item.q} className="unfold group/question">
              <summary className="flex cursor-pointer list-none items-start gap-4 rounded-lg py-[15px] font-medium text-navy-900 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">{item.q}</span>
                <Icon
                  name="chevronDown"
                  className="mt-0.5 size-5 text-slate-500 transition-transform group-open/question:rotate-180"
                />
              </summary>
              {item.felt ? (
                <BranchFelt answer={item.a} link={item.felt.link} note={item.felt.note} branchesUrl={branchesUrl} chart={branchFelt} />
              ) : (
                <p className="pb-[18px] md:pe-10">{item.a}</p>
              )}
            </details>
          ))}
        </div>,
      );

    case "documents":
      return (
        <Link
          href="/file/documents"
          className="group/link mt-7 flex items-center gap-3 rounded-2xl bg-teal-100/60 px-3 py-3.5 transition-colors hover:bg-teal-100 md:mt-8 md:gap-5 md:ps-5 md:pe-4"
        >
          {/* The overview's drawing for the same page. */}
          <SealedDocuments className="flip-rtl h-11 w-auto shrink-0 md:h-[54px]" />
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] leading-6 font-semibold text-navy-900">{block.label}</span>
            <span className="mt-0.5 block text-[15px] leading-[22px] text-slate-600">{block.text}</span>
          </span>
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white md:size-10 text-teal-700 transition-colors group-hover/link:bg-teal-600 group-hover/link:text-white"
          >
            <Icon name="arrow" className="size-5" />
          </span>
        </Link>
      );
  }
}

function Item({ title, text }: { title: string; text?: string }) {
  return (
    <>
      <span className="block font-semibold text-navy-900">{title}</span>
      {text && <span className="mt-0.5 block text-[15px] leading-[23px] text-slate-500">{text}</span>}
    </>
  );
}

function Badge({ icon, amber = false, small = false }: { icon: IconName; amber?: boolean; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${small ? "size-[38px] md:size-[46px]" : "size-[46px]"} ${
        amber ? "bg-amber-100 text-[#96611a]" : "bg-teal-100 text-teal-700"
      }`}
    >
      <Icon name={icon} className={small ? "size-5 md:size-[22px]" : "size-[22px]"} />
    </span>
  );
}

/** The page's end: where to ask what it didn't answer. */
export function AskChatFooter({ title, action }: { title: string; action: string }) {
  return (
    <section className="footer-dots mt-14 flex flex-col items-center gap-5 rounded-3xl bg-teal-100 px-6 py-8 text-center md:mt-20 md:flex-row md:gap-7 md:px-10 md:text-start">
      <ChatArt className="h-20 w-auto shrink-0 md:h-[88px]" />
      <h2 className="font-display text-[22px] leading-[29px] font-semibold text-balance text-navy-900 md:flex-1 md:text-[26px] md:leading-[34px]">
        {title}
      </h2>
      <Link
        href="/chat"
        className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-xl bg-teal-600 px-6 text-[17px] font-semibold text-white transition-colors hover:bg-teal-700"
      >
        <Icon name="chat" className="size-[22px]" />
        {action}
      </Link>
    </section>
  );
}
