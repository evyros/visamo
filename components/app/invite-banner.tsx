"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DISMISS_MAX_AGE, INVITE_DISMISSED_COOKIE } from "@/lib/device-flags";
import { Icon } from "@/components/icons";

/**
 * Nudges a user whose partner isn't in the file, and hasn't been invited, to
 * invite them. Dismissing it is remembered on this device (a cookie the
 * overview reads), not on the account.
 */
export function InviteBanner({
  title,
  body,
  action,
  dismiss,
  you,
  partner,
}: {
  title: string;
  body: string;
  action: string;
  dismiss: string;
  /** Both names, for their initials in the drawing. */
  you: string;
  partner: string;
}) {
  const [shown, setShown] = useState(true);
  if (!shown) return null;

  function onDismiss() {
    document.cookie = `${INVITE_DISMISSED_COOKIE}=1; path=/; max-age=${DISMISS_MAX_AGE}; samesite=lax`;
    setShown(false);
  }

  return (
    // On a phone: the text, then the drawing and the button in a row (a long name's button gets
    // its own). From `sm`, the drawing beside both, as wide as the free check's picture, so the
    // two banners' texts line up. Once there's room (900px), one row; that
    // breakpoint is in rem because Tailwind puts px ones before `sm`, which would then win.
    <section className="group/invite relative mt-6 flex flex-wrap items-center gap-3 overflow-hidden rounded-card border border-line-200 bg-white px-4 pt-3.5 pb-4 sm:grid sm:grid-cols-[276px_minmax(0,1fr)] sm:gap-0 sm:p-0 min-[56.25rem]:flex min-[56.25rem]:flex-nowrap">
      <div className="max-sm:flex-[999_0_148px] sm:row-span-2 sm:grid sm:place-items-center sm:self-stretch sm:bg-teal-100 min-[56.25rem]:w-[276px] min-[56.25rem]:shrink-0">
        <SharedFile you={you} partner={partner} />
      </div>
      <div className="min-w-0 max-sm:order-first max-sm:basis-full sm:ps-6 sm:pe-5 sm:pt-[18px] min-[56.25rem]:flex-1 min-[56.25rem]:pb-[18px]">
        <h2 className="pe-9 text-[17px] leading-[1.4] font-semibold text-navy-900 min-[56.25rem]:pe-0">{title}</h2>
        <p className="mt-0.5 text-[15px] text-pretty text-slate-700">{body}</p>
      </div>
      <Link
        href="/settings/partner"
        data-invite
        className="inline-flex min-h-11 max-w-full items-center justify-center rounded-[10px] bg-teal-600 px-5 py-2 text-center text-[15px] font-semibold text-white transition-colors hover:bg-teal-700 max-sm:flex-[1_0_auto] sm:ms-6 sm:mt-3 sm:mb-[18px] sm:max-w-[calc(100%-44px)] sm:justify-self-start min-[56.25rem]:ms-0 min-[56.25rem]:me-[60px] min-[56.25rem]:my-3 min-[56.25rem]:max-w-[220px] min-[56.25rem]:shrink-0"
      >
        {/* The partner's name can be long: the button grows with it, and a name with no spaces breaks. */}
        <span className="min-w-0 wrap-anywhere">{action}</span>
      </Link>
      <button
        type="button"
        aria-label={dismiss}
        onClick={onDismiss}
        className="absolute end-1.5 top-1.5 inline-flex size-10 items-center justify-center rounded-lg text-navy-900 hover:bg-navy-900/5 sm:end-3 sm:top-3"
      >
        <Icon name="x" className="size-5" />
      </button>
    </section>
  );
}

/**
 * The couple on both sides of the file they'll share: the user's place taken,
 * the partner's still open. Pointing at the button fills it. Decorative.
 */
function SharedFile({ you, partner }: { you: string; partner: string }) {
  return (
    <span aria-hidden="true" className="flex items-center">
      <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-white sm:size-[47px] sm:text-[19px]">
        <Initial name={you} />
      </span>
      <span className="h-0.5 w-[18px] bg-navy-900 sm:w-[25px]" />
      <svg viewBox="85 6 50 46" className="mx-0.5 w-[34px] shrink-0 sm:mx-1 sm:w-[47px]">
        <g className="stroke-navy-900" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round">
          <path d="M88 46V17a4 4 0 0 1 4-4h9l5 5h22a4 4 0 0 1 4 4v24Z" className="fill-sage-200" />
          <path d="M95 40V10a2.5 2.5 0 0 1 2.5-2.5h25A2.5 2.5 0 0 1 125 10v30Z" className="fill-white" />
          <path d="M101 14.5h11M101 20h17" className="stroke-slate-300" strokeWidth="2.75" />
          <path d="M86.5 26h47l-2 21a4 4 0 0 1-4 3.6h-35a4 4 0 0 1-4-3.6Z" className="fill-coral-400" />
        </g>
      </svg>
      <span className="w-[14px] border-t-2 border-dotted border-teal-600 group-has-[[data-invite]:is(:hover,:focus-visible)]/invite:border-solid sm:w-[22px]" />
      <span className="relative ms-1 grid size-[34px] shrink-0 place-items-center text-sm font-semibold text-teal-700 transition-colors group-has-[[data-invite]:is(:hover,:focus-visible)]/invite:text-white sm:size-[47px] sm:text-[19px]">
        <svg viewBox="0 0 50 50" className="absolute inset-0 size-full">
          <circle
            cx="25"
            cy="25"
            r="23.5"
            strokeWidth="2.25"
            strokeDasharray="5.4 5.15"
            strokeLinecap="round"
            className="fill-white stroke-teal-600 transition-colors group-has-[[data-invite]:is(:hover,:focus-visible)]/invite:fill-teal-600 group-has-[[data-invite]:is(:hover,:focus-visible)]/invite:[stroke-dasharray:none]"
          />
        </svg>
        <span className="relative">
          <Initial name={partner} />
        </span>
        <svg
          viewBox="0 0 20 20"
          className="absolute -end-1 -bottom-0.5 size-3.5 transition group-has-[[data-invite]:is(:hover,:focus-visible)]/invite:scale-50 group-has-[[data-invite]:is(:hover,:focus-visible)]/invite:opacity-0 sm:size-5"
        >
          <circle cx="10" cy="10" r="9" className="fill-teal-600 stroke-white" strokeWidth="2" />
          <path d="M10 6v8M6 10h8" className="stroke-white" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
    </span>
  );
}

/** A name's first letter, or a person when there's no name. */
function Initial({ name }: { name: string }): ReactNode {
  return Array.from(name.trim())[0]?.toUpperCase() ?? <Icon name="user" className="size-1/2 min-w-4" />;
}
