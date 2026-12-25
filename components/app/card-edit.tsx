import { Icon } from "@/components/icons";

// The small button in an overview card's corner for changing what's in it,
// "Edit details": quiet, so it doesn't compete with the button to the
// documents. Links that only go somewhere stay text links. The stage card's
// is its footer (stage-card.tsx): the last stage's name is under that corner.

const base =
  // The pseudo-element makes the tap area taller than the button, which is small.
  "relative inline-flex h-8 shrink-0 items-center rounded-lg px-2.5 text-sm font-semibold whitespace-nowrap after:absolute after:-inset-1.5";

export const cardEditButton = `${base} text-navy-900 transition-colors hover:bg-navy-900/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600`;

/** In place, but not available: `aria-disabled`, not `disabled`, where it still says why. */
export const cardEditButtonOff = `${base} cursor-not-allowed text-slate-400`;

/** A card's footer, all of it a button or a link: "Update stage", which has dots too, and "See all activity". The card has no padding of its own. */
export const cardFooter =
  "block w-full rounded-b-[11px] border-t border-line-200 px-5 py-3.5 text-center text-[15px] font-semibold text-teal-700 transition-colors hover:bg-teal-100/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600";

/** The pencil and the label. On a phone the label is shorter, so the card's title keeps its line; screen readers get the full one. */
export function CardEditLabel({ label, short }: { label: string; short: string }) {
  return (
    // The pencil is inline, not a flex item: the button's baseline is then the label's, for lining up with the card's title.
    <span>
      <Icon
        name="pen"
        className="me-1.5 inline-block size-3.5 align-[-0.125em] text-teal-700 in-aria-disabled:text-slate-400"
      />
      <span aria-hidden className="sm:hidden">
        {short}
      </span>
      <span className="max-sm:sr-only">{label}</span>
    </span>
  );
}
