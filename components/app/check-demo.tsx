"use client";

import Link from "next/link";
import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { Icon } from "@/components/icons";
import { checkDemoTimeline, type CheckDemoTimeline, type DemoState } from "./check-demo-timeline";
import { DocumentDrawing } from "./document-drawing";

export type CheckDemoLabels = {
  title: string;
  close: string;
  /** Upload, the check, the issues. */
  steps: string[];
  /** The whole story in words, for screen readers. */
  description: string;
  /** The example: a document and what the check says about it. */
  document: string;
  fileName: string;
  upload: string;
  drop: string;
  checking: string;
  needsFixing: string;
  finding: { title: string; detail: string };
  pause: string;
  play: string;
  replay: string;
  /** The link to the documents page. */
  action: string;
};

export type CheckDemoHandle = { open: () => void };

/**
 * How the document check works, in a window: a short animation of a document
 * uploaded, checked, and marked with an issue (check-demo-timeline.ts). An
 * example, always the same one. Opened from the free check's banner; for
 * couples who'd like to see what the check does before uploading anything.
 */
export function CheckDemo({ handle, t, onClose }: { handle: Ref<CheckDemoHandle>; t: CheckDemoLabels; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const timeline = useRef<CheckDemoTimeline | null>(null);
  const [{ step, control }, setState] = useState<DemoState>({ step: 0, control: "pause" });

  function stop() {
    timeline.current?.stop();
    timeline.current = null;
  }

  useImperativeHandle(handle, () => ({
    open() {
      if (!dialog.current || !story.current || dialog.current.open) return;
      dialog.current.showModal();
      stop();
      timeline.current = checkDemoTimeline(story.current, setState);
      timeline.current.start();
    },
  }));
  useEffect(() => stop, []);

  return (
    <dialog
      ref={dialog}
      aria-label={t.title}
      onClose={() => {
        stop();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(100%-24px,600px)] max-w-none flex-col overflow-hidden rounded-2xl bg-blue-50 p-0 text-slate-700 shadow-[0_24px_64px_rgb(15_42_68/0.38)] backdrop:bg-navy-900/50 open:flex sm:rounded-[18px]"
    >
      <div className="flex shrink-0 items-center gap-3 ps-4 pe-3 pt-3.5 sm:ps-6 sm:pe-4 sm:pt-5">
        <h2 className="min-w-0 flex-1 font-display text-lg leading-tight font-semibold text-balance text-navy-900 min-[360px]:text-[19px] sm:text-[23px]">
          {t.title}
        </h2>
        <button
          type="button"
          aria-label={t.close}
          onClick={() => dialog.current?.close()}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy-900/7 text-navy-900 transition-colors hover:bg-navy-900/13"
        >
          <Icon name="x" className="size-5" />
        </button>
      </div>

      <div className="min-h-0 overflow-auto">
        <div ref={story} className="px-4 pt-3 sm:px-6 sm:pt-4">
          {/* On a phone each step is as wide as its text needs, so none wraps. */}
          <ol className="mb-3 flex gap-2 sm:mb-4 sm:grid sm:grid-cols-3 sm:gap-2.5">
            {t.steps.map((label, i) => (
              <li key={label} className="flex-auto">
                <button
                  type="button"
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => timeline.current?.goTo(i)}
                  className={`flex min-h-11 w-full flex-col text-start text-[13.5px] leading-snug font-semibold sm:text-[14.5px] ${i === step ? "text-navy-900" : "text-slate-500"}`}
                >
                  <span aria-hidden="true" className="mb-2 block h-1 w-full shrink-0 overflow-hidden rounded-full bg-blue-200">
                    <span
                      data-part="step-bar"
                      className="block h-full origin-left rounded-full bg-teal-600 rtl:origin-right"
                    />
                  </span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
          <p className="sr-only">{t.description}</p>
          <Stage t={t} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-1 bg-white px-3 py-3 min-[360px]:gap-3 min-[360px]:px-4 sm:mt-[22px] sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => timeline.current?.toggle()}
            className="inline-flex min-h-11 items-center gap-[7px] px-1 text-[15px] font-semibold text-teal-700 underline-offset-4 hover:underline"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-[18px] shrink-0"
            >
              {controlIcon[control]}
            </svg>
            {t[control]}
          </button>
          <Link
            href="/file/documents"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-navy-900 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-navy-800 min-[360px]:px-4 min-[360px]:text-[15px] sm:px-5"
          >
            {t.action}
          </Link>
        </div>
      </div>
    </dialog>
  );
}

const controlIcon: Record<DemoState["control"], ReactNode> = {
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path d="M7 4.5v15l12-7.5Z" />,
  replay: <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />,
};

/**
 * The example's card, a simpler version of a document's on the documents page
 * (documents-board.tsx). Laid out as the story ends, which sets its height;
 * what only shows on the way is on top of it, transparent until it's animated.
 */
function Stage({ t }: { t: CheckDemoLabels }) {
  return (
    <div data-part="stage" aria-hidden="true" className="relative overflow-hidden rounded-[14px] select-none">
      <div className="rounded-[14px] border border-blue-200 bg-white">
        <p className="border-b border-line-200 px-3 py-2.5 text-[15px] font-semibold text-navy-900 sm:px-4 sm:py-3 sm:text-base">
          {t.document}
        </p>
        <div data-part="body" className="relative flex flex-col gap-3.5 p-3 sm:flex-row sm:gap-[22px] sm:p-4">
          <div
            data-part="zone"
            className="absolute inset-3 grid place-items-center rounded-[10px] border-[1.5px] border-dashed border-slate-300 bg-white opacity-0 sm:inset-4"
          >
            <span data-part="zone-label" className="flex items-center gap-2 text-[15px]">
              <Icon name="upload" className="size-6 shrink-0 text-teal-700" />
              <span className="font-semibold text-teal-700">{t.upload}</span>
              <span className="text-slate-500 max-sm:hidden">{t.drop}</span>
            </span>
            <span
              data-part="zone-over"
              className="absolute -inset-[1.5px] rounded-[10px] border-2 border-dashed border-teal-600 bg-teal-100/60 opacity-0"
            />
          </div>
          <div
            data-part="tile"
            className="relative h-24 w-[78px] shrink-0 overflow-hidden rounded-[10px] bg-sand-50 ring-1 ring-line-200 ring-inset sm:h-[130px] sm:w-[104px]"
          >
            <span
              data-part="beam"
              className="absolute inset-x-0 top-0 z-10 h-[34px] border-b-[2.5px] border-teal-600 bg-linear-to-b from-teal-600/0 to-teal-600/35 opacity-0"
            />
          </div>
          <div className="min-w-0 flex-1 sm:relative">
            <p
              data-part="name"
              className="absolute start-[104px] top-5 w-[calc(100%-116px)] truncate text-sm opacity-0 sm:start-0 sm:top-0 sm:w-full"
            >
              {t.fileName}
            </p>
            <span
              data-part="upload"
              className="absolute start-[104px] top-12 h-1.5 w-[calc(100%-116px)] overflow-hidden rounded-full bg-line-200 opacity-0 sm:start-0 sm:top-[30px] sm:w-[min(100%,210px)]"
            >
              <span data-part="upload-bar" className="block h-full origin-left rounded-full bg-teal-600 rtl:origin-right" />
            </span>
            <div className="grid">
              <p
                data-part="checking"
                className="col-start-1 row-start-1 flex items-center gap-2 self-start text-[15px] opacity-0 sm:mt-[38px]"
              >
                <span
                  data-part="spinner"
                  className="size-[18px] shrink-0 rounded-full border-[2.5px] border-teal-600 border-t-transparent"
                />
                {t.checking}
              </p>
              <div className="col-start-1 row-start-1">
                <p data-part="result" className="flex items-center gap-2 text-[15px] font-semibold text-navy-900">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-crimson-600 text-white">
                    <Icon name="alertCircle" className="size-4" />
                  </span>
                  {t.needsFixing}
                </p>
                <div
                  data-part="finding"
                  className="mt-2.5 flex origin-left gap-2 rounded-lg border-s-4 border-s-crimson-600 bg-crimson-100 px-3 py-2.5 leading-normal rtl:origin-right"
                >
                  <Icon name="alertCircle" className="mt-px size-[18px] shrink-0 text-crimson-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-navy-900">{t.finding.title}</p>
                    <p className="mt-0.5 text-sm text-pretty">{t.finding.detail}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Drawn in pixels by the timeline, once everything has its place. */}
          <svg className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible">
            <path
              data-part="wire-line"
              pathLength="1"
              strokeDasharray="1"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="fill-none stroke-crimson-600"
            />
          </svg>
        </div>
      </div>
      <div data-part="fly" className="absolute top-0 left-0 z-10 h-[75px] w-[60px] sm:h-[100px] sm:w-20">
        <DocumentDrawing mark className="block size-full" />
      </div>
      {/* What carries it: a pointer, or a fingertip on a phone. */}
      <svg data-part="cursor" viewBox="0 0 44 44" className="absolute top-0 left-0 z-30 size-[34px] overflow-visible opacity-0">
        <path
          d="M8 4v27l6.8-6.2 5 11 5.7-2.5-5-10.7h9.5Z"
          className="fill-navy-900 stroke-white max-sm:hidden"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <g className="sm:hidden">
          <circle cx="10" cy="6" r="19" className="fill-navy-900/14" />
          <circle cx="10" cy="6" r="12" className="fill-white stroke-navy-900" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
