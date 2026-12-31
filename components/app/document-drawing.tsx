/**
 * A document with a folded corner and a coral seal, its apostille. One
 * outlined style, like the overview's other drawings: navy strokes on flat
 * fills. `mark` circles the seal in red, as an issue the check found. The free
 * check banner and the "how it works" window share it, so the document people
 * click is the one that opens. Mirrors in RTL. Decorative.
 */
export function DocumentDrawing({
  className,
  seal = true,
  mark = false,
}: {
  className?: string;
  seal?: boolean;
  mark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 96 120"
      aria-hidden="true"
      focusable="false"
      className={`overflow-visible rtl:-scale-x-100 ${className ?? ""}`}
    >
      <g className="stroke-navy-900" strokeWidth="2.5" strokeLinejoin="round">
        <path
          d="M6 2h60l24 24v86a6 6 0 0 1-6 6H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Z"
          className="fill-white"
        />
        <path d="M66 2v19a5 5 0 0 0 5 5h19" className="fill-sage-200" />
      </g>
      <path d="M14 20h34" className="stroke-navy-900" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M14 33h40M14 48h44M14 63h66M14 75h58M14 87h64M14 101h30"
        className="stroke-slate-300"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {seal && (
        <>
          {mark && (
            <g data-part="mark" className="origin-center [transform-box:fill-box]">
              <rect
                x="55"
                y="86"
                width="30"
                height="30"
                rx="7"
                pathLength="1"
                className="preview-ring fill-crimson-100 stroke-crimson-600"
                strokeWidth="2.5"
              />
            </g>
          )}
          <circle cx="70" cy="101" r="9" className="fill-coral-400 stroke-navy-900" strokeWidth="2" />
          <circle cx="70" cy="101" r="4" className="fill-none stroke-navy-900" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

/** A filled play sign. It never mirrors, like on any player. */
export function PlaySign({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={`fill-current ${className ?? ""}`}>
      <path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12-7.4a1 1 0 0 0 0-1.72l-12-7.4A1 1 0 0 0 7 4.6Z" />
    </svg>
  );
}
