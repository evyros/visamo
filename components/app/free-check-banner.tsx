"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { DISMISS_MAX_AGE, FREE_CHECK_DISMISSED_COOKIE, FREE_CHECK_SEEN_COOKIE } from "@/lib/device-flags";
import { Icon } from "@/components/icons";
import { CheckDemo, type CheckDemoHandle, type CheckDemoLabels } from "./check-demo";
import { DocumentDrawing, PlaySign } from "./document-drawing";

/** How long the picture's animation runs (.preview-* in globals.css), in ms. */
const PREVIEW_MS = 2500;

/**
 * Tells a couple without Full file check about their free check. While it's
 * left ("waiting"), a picture that opens how the check works (check-demo.tsx),
 * and where to start: the uploaded document most likely to need fixing,
 * linking to its card. Once the admin's first approved result is shown in full
 * ("ready", lib/checks/free.ts), a link to it, with a picture that doesn't tell
 * whether it's good or bad. When their own free check found something to fix
 * ("found"), a link to it, with the marked document. With Full file check, the
 * same as "waiting" until they first check a document ("bought"). Dismissing
 * it is remembered on this device (a cookie the overview reads), not on the
 * account, for this `state` only: the others still show.
 */
export function FreeCheckBanner({
  state,
  title,
  body,
  linkLabel,
  link,
  dismiss,
  see,
  demo,
  firstTime,
}: {
  state: "waiting" | "ready" | "found" | "bought";
  title: string;
  body: string;
  /** The line above the link: "I recommend starting with:"; none for a result. */
  linkLabel: string | null;
  /** The document to check first, or whose result it is about; none before anything's uploaded. */
  link: { title: string; href: string } | null;
  dismiss: string;
  /** "See how it works", which opens the window. */
  see: string;
  demo: CheckDemoLabels;
  /** The first time this device shows this state: the picture plays once. */
  firstTime: boolean;
}) {
  const [shown, setShown] = useState(true);
  // How many times the picture has played; each one is a new copy of it, which starts it over.
  const [plays, setPlays] = useState(firstTime ? 1 : 0);
  // As it was when the page opened: the cookie below changes it on the next refresh.
  const [first] = useState(firstTime);
  const playedAt = useRef(0);
  const demoWindow = useRef<CheckDemoHandle>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!first) return;
    playedAt.current = Date.now();
    document.cookie = `${FREE_CHECK_SEEN_COOKIE}=${state}; path=/; max-age=${DISMISS_MAX_AGE}; samesite=lax`;
  }, [first, state]);

  if (!shown) return null;

  function onDismiss() {
    document.cookie = `${FREE_CHECK_DISMISSED_COOKIE}=${state}; path=/; max-age=${DISMISS_MAX_AGE}; samesite=lax`;
    setShown(false);
  }

  const picture = {
    // Pointing at it plays it again, unless it's still playing.
    onPointerEnter(event: PointerEvent) {
      if (event.pointerType !== "mouse" || Date.now() - playedAt.current < PREVIEW_MS) return;
      playedAt.current = Date.now();
      setPlays((n) => n + 1);
    },
    className:
      "group relative grid w-full shrink-0 place-items-center overflow-hidden bg-navy-900 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sage-200 sm:w-[276px]",
  };
  const play = { "data-play": plays === 0 ? undefined : plays === 1 && first ? "first" : "again" };
  /** It's about a result: there's nothing to explain, so the picture leads to it too. */
  const checked = state === "ready" || state === "found";
  const openDemo = () => demoWindow.current?.open();
  const main =
    "inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-navy-900 px-4 py-2 text-start text-[15px] font-semibold text-white transition-colors hover:bg-navy-800";

  return (
    <section className="relative mt-6 flex flex-col overflow-hidden rounded-card border border-blue-200 bg-blue-50 sm:flex-row">
      {checked && link ? (
        <Link href={link.href} aria-hidden="true" tabIndex={-1} {...picture}>
          {state === "ready" ? (
            <ReadyPicture key={plays} {...play} />
          ) : (
            <MarkedPicture key={plays} label={demo.needsFixing} {...play} />
          )}
        </Link>
      ) : link ? (
        // The window's only opener here, so it has a name and a place in the tab order.
        <button ref={opener} type="button" aria-label={see} onClick={openDemo} {...picture}>
          <MarkedPicture key={plays} label={demo.needsFixing} opens {...play} />
        </button>
      ) : (
        <button type="button" aria-hidden="true" tabIndex={-1} onClick={openDemo} {...picture}>
          <MarkedPicture key={plays} label={demo.needsFixing} opens {...play} />
        </button>
      )}
      <div className="min-w-0 flex-1 self-stretch p-4 sm:self-center sm:py-[18px] sm:ps-6 sm:pe-5">
        <h2 className="text-[17px] leading-[1.4] font-semibold text-navy-900 sm:pe-10">{title}</h2>
        <p className="mt-0.5 text-[15px] text-pretty text-slate-700">{body}</p>
        {link ? (
          <>
            {linkLabel && <p className="mt-3 text-[15px] font-semibold text-navy-900">{linkLabel}</p>}
            <Link href={link.href} className={`${main} ${linkLabel ? "mt-2" : "mt-3"}`}>
              <Icon name="file" className="size-[18px] shrink-0" />
              <span className="min-w-0 wrap-anywhere">{link.title}</span>
            </Link>
          </>
        ) : (
          <button ref={opener} type="button" onClick={openDemo} className={`${main} mt-3 max-sm:w-full max-sm:justify-center`}>
            <PlaySign className="size-[18px] shrink-0" />
            {see}
          </button>
        )}
      </div>
      {/* On the picture on a phone, beside the title from `sm` up. */}
      <button
        type="button"
        aria-label={dismiss}
        onClick={onDismiss}
        className="absolute end-1.5 top-1.5 inline-flex size-10 items-center justify-center rounded-lg text-white hover:bg-white/12 max-sm:outline-sage-200 sm:end-3 sm:top-3 sm:text-navy-900 sm:hover:bg-navy-900/5"
      >
        <Icon name="x" className="size-5" />
      </button>
      {!checked && <CheckDemo handle={demoWindow} t={demo} onClose={() => opener.current?.focus()} />}
    </section>
  );
}

/**
 * What a check does, in one picture: the document, its seal marked, "Needs
 * fixing", and a play sign when it `opens` the window that shows how. With
 * `data-play`, the mark draws itself, the label pops in and the play sign
 * pulses, once (globals.css).
 */
function MarkedPicture({ label, opens = false, ...play }: { label: string; opens?: boolean; "data-play"?: string }) {
  return (
    <span {...play} className="relative my-3.5 block h-[95px] w-[214px] text-start sm:my-5">
      <DocumentDrawing mark className="absolute start-0 top-0 h-[95px] w-[76px]" />
      {/* Lighter than the mark's crimson, to read on navy. */}
      <span className="preview-line absolute start-[68px] top-[79px] h-0.5 w-[22px] origin-left bg-[#e0566a] rtl:origin-right" />
      <span className="preview-label absolute start-[89px] top-16 flex h-8 origin-left items-center gap-[7px] rounded-[9px] bg-white ps-2 pe-[11px] text-[14.5px] font-semibold whitespace-nowrap text-navy-900 rtl:origin-right">
        <svg viewBox="0 0 24 24" className="size-[19px] shrink-0">
          <circle cx="12" cy="12" r="12" className="fill-crimson-600" />
          <path d="M12 6.5v7M12 17.3h.01" className="stroke-white" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        {label}
      </span>
      {opens && (
        <span className="absolute start-32 top-[3px] size-12 transition-transform group-hover:scale-105">
          <span className="preview-pulse absolute inset-0 rounded-full border-[2.5px] border-white opacity-0" />
          <span className="preview-play absolute inset-0 grid place-items-center rounded-full bg-white">
            <PlaySign className="ml-0.5 size-[23px] text-teal-600" />
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * A result that's ready: the document, with a dot like a new message's. Not a
 * tick or a red mark: opening it is what tells. With `data-play`, it rises and
 * the dot pops in, once.
 */
function ReadyPicture(play: { "data-play"?: string }) {
  return (
    <span {...play} className="block h-[122px] w-full sm:h-full">
      <span className="preview-rise absolute top-6 left-1/2 -ml-14 block h-[140px] w-28">
        <DocumentDrawing seal={false} className="size-full" />
        <span className="preview-dot absolute end-px -top-[3px] size-[26px] rounded-full border-4 border-navy-900 bg-coral-400" />
      </span>
    </span>
  );
}
