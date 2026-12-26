import type { ReactNode } from "react";
import type { Messages } from "@/i18n/dictionaries";
import type { Stage } from "@/lib/stages";
import { Icon, isIconName } from "../icons";
import { LogoMark } from "../logo";
import { StageMark } from "../stage-mark";
import { StepGlyph, isStepGlyphName } from "../step-glyph";
import { Container, IconTile, SectionTitle, mobileCenter } from "../ui";
import { FixMark, Line, MockupCard, Paper, Stamp, StatusChip } from "./mockup";

type Features = Messages["home"]["features"];

export function Features({ t }: { t: Messages }) {
  const f = t.home.features;
  return (
    <section id="features" className="relative isolate overflow-hidden py-16 sm:py-24">
      <div aria-hidden="true" className="tilted-dots corner-dots -z-10" />
      <Container>
        <div className={`mx-auto max-w-3xl lg:mx-0 ${mobileCenter}`}>
          <SectionTitle>{f.title}</SectionTitle>
          <p className="mt-4 text-lg text-slate-700">{f.intro}</p>
        </div>

        {/* What couples come back for, shown rather than described; the rest is a list.
            Narrower than the page, so each text is close to its mockup. */}
        <div className="mx-auto mt-14 max-w-[960px] space-y-16 lg:mt-20 lg:space-y-24">
          <Showcase title={f.tracker.title} body={f.tracker.body}>
            <StageMockup mockup={f.tracker.mockup} names={t.app.overview.stage.steps} />
          </Showcase>
          <Showcase title={f.list.title} body={f.list.body} reverse>
            <ListMockup mockup={f.list.mockup} />
          </Showcase>
          <Showcase title={f.check.title} body={f.check.body}>
            <CheckMockup mockup={f.check.mockup} />
          </Showcase>
          <Showcase title={f.assistant.title} body={f.assistant.body} reverse>
            <ChatMockup chat={f.assistant.chat} />
          </Showcase>
        </div>

        <ul className="mt-16 grid gap-x-10 gap-y-8 border-t border-line-200 pt-12 sm:grid-cols-2 lg:mt-24">
          {f.items.map((item) => (
            <li key={item.title} className="flex gap-4">
              {isIconName(item.icon) && <IconTile name={item.icon} />}
              <div>
                <h3 className="text-lg font-semibold text-navy-900">{item.title}</h3>
                <p className="mt-1 text-[15px] leading-7">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** Text beside a product mockup. A line break in the title is kept. `reverse` puts the mockup first from `lg` up, so the rows alternate. */
function Showcase({
  title,
  body,
  reverse = false,
  children,
}: {
  title: string;
  body: string;
  reverse?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={`mx-auto max-w-md lg:mx-0 ${mobileCenter}`}>
        <h3 className="font-display text-2xl font-semibold leading-snug text-balance whitespace-pre-line text-navy-900 sm:text-3xl">
          {title}
        </h3>
        <p className="mt-4 text-lg leading-8">{body}</p>
      </div>
      <div className={`relative ${reverse ? "lg:order-first" : ""}`}>
        {/* A soft glow behind the mockup, like the hero's. */}
        <div aria-hidden="true" className="absolute inset-8 rounded-full bg-teal-600/10 blur-3xl" />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

/**
 * A couple's document list with one document open: where to get it in their
 * country, what it must include, its apostille and translation, drawn as a
 * route of steps, and the way around it when it can't be had.
 */
function ListMockup({ mockup }: { mockup: Features["list"]["mockup"] }) {
  return (
    // An illustration, not text to copy.
    <figure aria-label={mockup.label} className="relative mx-auto w-full max-w-[460px] select-none">
      <div className="rounded-2xl bg-white p-5 shadow-float ring-1 ring-line-200 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-semibold text-navy-900">{mockup.title}</p>
          <p className="text-xs text-slate-500">{mockup.count}</p>
        </div>

        <div className="mt-4 rounded-xl bg-sand-50 p-4 ring-1 ring-line-200">
          <div className="flex items-center gap-3">
            <Flag />
            <p className="min-w-0 flex-1 text-[15px] font-semibold text-navy-900">{mockup.document}</p>
            <Icon name="chevronDown" className="size-4 shrink-0 rotate-180 text-slate-500" aria-hidden="true" />
          </div>

          <ol className="mt-4">
            {mockup.steps.map((step, i) => (
              <li key={step.label} className="relative flex gap-3 pb-3.5">
                {i < mockup.steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute start-[15px] top-8 bottom-0 border-s-2 border-dotted border-teal-600/35"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-teal-700 ring-1 ring-teal-600/25"
                >
                  {isStepGlyphName(step.icon) && <StepGlyph name={step.icon} />}
                </span>
                <span className="min-w-0 pt-0.5">
                  <span className="block text-xs font-medium text-slate-500">{step.label}</span>
                  <span className="block text-sm leading-snug text-navy-900">{step.value}</span>
                </span>
              </li>
            ))}
          </ol>

          {/* The way around it: off the route, so it reads as the other path, not a next step. */}
          <div className="mt-0.5 flex gap-3 rounded-lg border border-dashed border-slate-300 bg-white p-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-500"
            >
              <StepGlyph name="alternative" />
            </span>
            <span className="min-w-0 pt-0.5">
              <span className="block text-sm font-semibold text-navy-900">{mockup.alternative.label}</span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-teal-700">
                {mockup.alternative.value}
                <Icon name="arrow" className="size-3.5" aria-hidden="true" />
              </span>
            </span>
          </div>
        </div>

        {/* The rest of the list, closed. */}
        <ul className="mt-1">
          {mockup.more.map((name) => (
            <li key={name} className="flex items-center gap-3 border-b border-line-200 py-3 last:border-0 last:pb-0">
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center text-slate-300">
                <StepGlyph name="document" />
              </span>
              <span className="min-w-0 flex-1 text-sm text-slate-700">{name}</span>
              <Icon name="chevron" className="size-4 shrink-0 text-slate-300" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/** The example document's country, Germany, as a small flag. */
function Flag() {
  return (
    <span aria-hidden="true" className="block h-3.5 w-[23px] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/5">
      <svg viewBox="0 0 5 3" preserveAspectRatio="none" className="block size-full">
        <path fill="#000" d="M0 0h5v1H0z" />
        <path fill="#d00" d="M0 1h5v1H0z" />
        <path fill="#ffce00" d="M0 2h5v1H0z" />
      </svg>
    </span>
  );
}

/**
 * A check, as an annotated page: the line it found wrong is marked, with a note
 * hanging from it, and what passed gets a quiet chip on the corner.
 */
function CheckMockup({ mockup }: { mockup: Features["check"]["mockup"] }) {
  return (
    <figure aria-label={mockup.label} className="relative mx-auto w-full max-w-[460px] pb-6">
      <Paper title={mockup.title} className="w-[84%]">
        <div className="relative mt-6">
          <div className="-mx-2 rounded-lg bg-crimson-100 px-2 py-2 ring-1 ring-crimson-600/30">
            <p className="text-xs font-semibold text-crimson-600">{mockup.field}</p>
            <Line tone="alert" className="mt-1.5 w-1/2" />
          </div>

          {/* The note, hanging from the marked line and out past the page's edge. */}
          <div className="absolute start-[30%] top-[calc(100%+14px)] z-10 w-[236px] rounded-xl bg-white p-4 shadow-float ring-1 ring-line-200 sm:start-[40%] sm:w-[284px]">
            {/* Physical borders: the caret's two top edges, whatever the direction. */}
            <span
              aria-hidden="true"
              className="absolute -top-[7px] start-6 size-3 rotate-45 border-t border-l border-line-200 bg-white"
            />
            <div className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-crimson-600 text-white"
              >
                <FixMark className="size-4" />
              </span>
              <div>
                <p className="text-[15px] leading-snug font-semibold text-balance text-navy-900">{mockup.finding.title}</p>
                <p className="mt-1 text-sm leading-6 text-pretty text-slate-700">{mockup.finding.detail}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          <Line className="w-full" />
          <Line className="w-3/4" />
        </div>
        <div className="mt-8">
          <Stamp />
        </div>
        {/* What passed, on the page's corner as in the hero, clear of the note at any width.
            Start-aligned, so the checks line up in one column. */}
        <div className="absolute -end-10 -top-3 flex flex-col items-start gap-2">
          {mockup.passed.map((item) => (
            <StatusChip key={item} size="sm">
              {item}
            </StatusChip>
          ))}
        </div>
      </Paper>
    </figure>
  );
}

function ChatMockup({ chat }: { chat: Features["assistant"]["chat"] }) {
  return (
    <figure
      aria-label={chat.label}
      className="mx-auto w-full max-w-[460px] rounded-2xl bg-white p-5 shadow-float ring-1 ring-line-200 sm:p-6"
    >
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-se-md bg-navy-900 px-4 py-3 text-[15px] leading-6 text-white">
          {chat.question}
        </p>
      </div>
      <div className="mt-4 flex items-end gap-2.5">
        <LogoMark className="size-8 shrink-0" />
        <div className="max-w-[85%]">
          <p className="mb-1 text-xs font-medium text-slate-500">{chat.name}</p>
          <p className="rounded-2xl rounded-es-md bg-teal-100 px-4 py-3 text-[15px] leading-6 text-navy-900">
            {chat.answer}
          </p>
        </div>
      </div>
      <div
        className="mt-5 flex items-center gap-2 rounded-full border border-line-200 px-4 py-2.5 text-sm text-slate-500"
        aria-hidden="true"
      >
        <span className="flex-1">…</span>
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-teal-600 text-white">
          <Icon name="send" className="size-3.5" />
        </span>
      </div>
    </figure>
  );
}

/**
 * The example couple's stages, in order, and where they are: common-law, the
 * foreign partner abroad when they filed. In brief: the app's track also has
 * the entry permit before they're together. The names are the app's own.
 */
const exampleTrack = ["preparing", "filed", "firstAppointment", "arrived", "interview", "approvedB1"] as const satisfies Stage[];
const exampleStage: Stage = "firstAppointment";

/** The file overview's stage card (components/app/stage-card.tsx) as on a phone, for an example common-law couple. */
function StageMockup({ mockup, names }: { mockup: Features["tracker"]["mockup"]; names: Record<Stage, string> }) {
  const current = exampleTrack.findIndex((s) => s === exampleStage);
  const dates: Partial<Record<Stage, string>> = mockup.dates;
  return (
    <MockupCard label={mockup.label} title={mockup.title}>
      <ol className="mt-6">
        {exampleTrack.map((s, i) => {
          const done = i < current;
          const here = i === current;
          const last = i === exampleTrack.length - 1;
          // The marker's point needs more room when the next circle is the last, the bigger one.
          const roomy = here && i === exampleTrack.length - 2;
          return (
            <li
              key={s}
              aria-current={here ? "step" : undefined}
              className={`relative flex gap-3 ${roomy ? "pb-[25px] md:pb-6" : "pb-[17px] md:pb-4"} last:pb-0 md:last:pb-0`}
            >
              {!last && (
                <span
                  aria-hidden="true"
                  className={`absolute start-[11px] top-6 bottom-0 w-0.5 ${done ? "bg-teal-600" : "bg-line-200"}`}
                />
              )}
              <StageMark stage={s} state={done ? "done" : here ? "here" : "ahead"} last={last} />
              <span className="min-w-0">
                {/* A line as tall as the circle, so the two are centered on each other. */}
                <span
                  className={`block text-[15px] leading-6 ${
                    here ? "font-semibold text-teal-700" : done ? "text-navy-900" : "text-slate-500"
                  }`}
                >
                  {names[s]}
                </span>
                {dates[s] && <span className="mt-0.5 block text-sm text-slate-600">{dates[s]}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </MockupCard>
  );
}
