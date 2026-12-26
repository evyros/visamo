import type { CSSProperties, ReactNode, SVGProps } from "react";
import type { Stage } from "@/lib/stages";

// The process page's drawings, one for each stage: navy outlines on flat
// fills, 96 by 96. Their colors are the variables in `tones`, so a stage
// that's still ahead is the same drawing, softer. Decorative.

const tones = {
  full: { "--ink": "#0f2a44", "--tint": "#d3e7e2", "--fill": "#2f7f76", "--accent": "#d99a3c" },
  soft: { "--ink": "#66758a", "--tint": "#e9efeb", "--fill": "#8db7b0", "--accent": "#e5c48f" },
};

const white = { fill: "#fff" };
const tint = { fill: "var(--tint)" };
const fill = { fill: "var(--fill)" };
const accent = { fill: "var(--accent)" };

function Label({ size, children, ...props }: { size: number } & SVGProps<SVGTextElement>) {
  return (
    <text fontSize={size} fontWeight={600} textAnchor="middle" stroke="none" fill="var(--ink)" {...props}>
      {children}
    </text>
  );
}

/** A passport, with the visa on it. */
const visaInPassport = (
  <>
    <rect x="17" y="10" width="50" height="72" rx="6" {...fill} />
    <g stroke="#fff">
      <circle cx="42" cy="31" r="11" />
      <path d="M31 31h22M42 20c-6 7-6 15 0 22M42 20c6 7 6 15 0 22" strokeWidth="1.5" />
    </g>
    <g transform="rotate(-5 58 62)">
      <rect x="34" y="47" width="50" height="31" rx="4" {...white} />
      <path d="M34 54v-3a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4v3Z" {...accent} />
      <Label x="59" y="71.5" size={15}>
        B/1
      </Label>
    </g>
  </>
);

const drawings: Record<Exclude<Stage, "firstAppointment">, ReactNode> = {
  // A folder, with papers in it.
  preparing: (
    <>
      <g transform="rotate(-8 40 40)">
        <rect x="24" y="14" width="34" height="46" rx="3" {...white} />
        <path d="M31 24h20M31 31h14" />
      </g>
      <g transform="rotate(7 58 40)">
        <rect x="42" y="17" width="32" height="44" rx="3" {...white} />
        <circle cx="64" cy="28" r="4.5" {...accent} />
        <path d="M49 26h7M49 33h7" />
      </g>
      <path d="M13 43a4 4 0 0 1 4-4h19l7 7h36a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" {...tint} />
      <path d="M23 72h16" />
    </>
  ),
  // The consulate, and the world it's in.
  consulate: (
    <>
      <path d="M12 38 42 18l30 20Z" {...tint} />
      <circle cx="42" cy="30.5" r="3" {...accent} />
      <path d="M17 38h50v34H17Z" {...white} />
      <path d="M26 45v20M37 45v20M47 45v20M58 45v20" stroke="var(--fill)" strokeWidth="4" />
      <path d="M11 72h62v8H11Z" {...tint} />
      <circle cx="72" cy="66" r="15" {...white} />
      <path d="M57 66h30M72 51c-8 9-8 21 0 30M72 51c8 9 8 21 0 30" strokeWidth="1.7" />
    </>
  ),
  // An envelope that's been sent, and a clock.
  filed: (
    <>
      <path d="M22 34V20a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v14" {...white} />
      <path d="M31 23h24M31 29h14" />
      <path d="M11 38a4 4 0 0 1 4-4h56a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4Z" {...tint} />
      <path d="m13 37 26 21a6 6 0 0 0 8 0l26-21M13 74l20-19" />
      <circle cx="72" cy="68" r="15" {...white} />
      <path d="M72 59v9l6 4" stroke="var(--accent)" strokeWidth="3" />
    </>
  ),
  // A document, stamped as approved.
  entryPermit: (
    <>
      <rect x="18" y="11" width="50" height="68" rx="4" {...white} />
      <path d="M27 23h16" stroke="var(--fill)" strokeWidth="3.5" />
      <path d="M27 34h31M27 42h31M27 50h18" />
      <g transform="rotate(-10 66 66)" stroke="var(--fill)">
        <circle cx="66" cy="66" r="18" strokeWidth="2.5" {...tint} />
        <circle cx="66" cy="66" r="13.5" strokeWidth="1.2" strokeDasharray="2 2.6" />
        <path d="m59.5 66.5 4.8 4.8 8.5-9.6" strokeWidth="3.2" />
      </g>
    </>
  ),
  // The two of them, side by side.
  arrived: (
    <>
      <path
        d="M48 30c-7-5-10-8.5-10-12.5a5.3 5.3 0 0 1 10-2.5 5.3 5.3 0 0 1 10 2.5c0 4-3 7.5-10 12.5Z"
        {...accent}
      />
      <path d="M12 80c0-15 8-23 19-23s19 8 19 23Z" {...tint} />
      <circle cx="31" cy="46" r="9.5" {...white} />
      <path d="M46 80c0-15 8-23 19-23s19 8 19 23Z" {...fill} />
      <circle cx="65" cy="46" r="9.5" {...white} />
      <path d="M7 80h82" />
    </>
  ),
  b1: visaInPassport,
  // The questionnaire, being filled in.
  nativ: (
    <>
      <rect x="17" y="16" width="52" height="68" rx="6" {...tint} />
      <rect x="24" y="25" width="38" height="52" rx="2" {...white} />
      <path d="M33 21v-4a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v4a3 3 0 0 1-3 3H36a3 3 0 0 1-3-3Z" {...fill} />
      <path d="m30 37 3 3 5-6M30 51l3 3 5-6M44 38h11M44 52h11M31 66h11" />
      <path d="m56 70 21-25 8 7-21 25-10 3Z" {...accent} />
      <path d="m71 52 8 7" />
    </>
  ),
  // A question and an answer.
  interview: (
    <>
      <path
        d="M17 14h36a7 7 0 0 1 7 7v19a7 7 0 0 1-7 7H31L19 57V47h-2a7 7 0 0 1-7-7V21a7 7 0 0 1 7-7Z"
        {...tint}
      />
      <path d="M29.5 26a5.5 5.5 0 1 1 7.5 5.1c-1.5.6-2 1.5-2 3" strokeWidth="2.8" />
      <circle cx="35" cy="39" r="1.8" fill="var(--ink)" stroke="none" />
      <path
        d="M45 41h34a7 7 0 0 1 7 7v19a7 7 0 0 1-7 7h-1v10L66 74H45a7 7 0 0 1-7-7V48a7 7 0 0 1 7-7Z"
        {...white}
      />
      <path d="M48 53h28M48 62h18" stroke="var(--accent)" strokeWidth="3" />
    </>
  ),
  approvedB1: visaInPassport,
  // The resident's card, with a rosette.
  approvedA5: (
    <>
      <rect x="9" y="20" width="72" height="48" rx="6" {...white} />
      <path d="M9 32v-6a6 6 0 0 1 6-6h60a6 6 0 0 1 6 6v6Z" {...fill} />
      <rect x="16" y="39" width="17" height="21" rx="2.5" {...tint} />
      <circle cx="24.5" cy="46.5" r="3.5" strokeWidth="1.6" {...white} />
      <path d="M18.5 59c.5-4 2.7-6 6-6s5.5 2 6 6" strokeWidth="1.6" />
      <Label x="50" y="51.5" size={14.5}>
        A/5
      </Label>
      <path d="m66 73-3 15 9-5 9 5-3-15" {...accent} />
      <circle cx="72" cy="65" r="12" {...accent} />
      <path d="m66.5 65.5 4 4 7-8" stroke="#fff" strokeWidth="3" />
    </>
  ),
};

/** A calendar page: the appointment's date once there is one, until then a day marked on it. */
function Calendar({ date }: { date?: { day: string; month: string } }) {
  return (
    <>
      <rect x="15" y="19" width="66" height="62" rx="7" {...white} />
      <path d="M15 38V26a7 7 0 0 1 7-7h52a7 7 0 0 1 7 7v12Z" {...fill} />
      <path d="M31 13v12M65 13v12" strokeWidth="3.5" />
      {date ? (
        <>
          <Label x="48" y="34" size={10} fill="#fff" className="uppercase">
            {date.month}
          </Label>
          <Label x="48" y="70" size={30} className="font-display">
            {date.day}
          </Label>
        </>
      ) : (
        <>
          <path d="M28 50h.01M41.5 50h.01M55 50h.01M68 50h.01M28 68h.01M41.5 68h.01" strokeWidth="5" />
          <circle cx="60" cy="66" r="9" {...accent} />
          <path d="m56 66 3 3 5.5-6" stroke="#fff" strokeWidth="2.6" />
        </>
      )}
    </>
  );
}

export function StageArt({
  stage,
  soft,
  date,
  className,
}: {
  stage: Stage;
  /** For a stage that's still ahead. */
  soft: boolean;
  /** The first appointment's, for its calendar. */
  date?: { day: string; month: string };
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      stroke="var(--ink)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={tones[soft ? "soft" : "full"] as CSSProperties}
      className={className}
    >
      {stage === "firstAppointment" ? <Calendar date={date} /> : drawings[stage]}
    </svg>
  );
}

/** Two speech bubbles, a question and Visamo's answer, for the link to the chat. */
export function ChatArt({ className }: { className: string }) {
  return (
    <svg
      viewBox="4 8 88 80"
      fill="none"
      stroke="var(--ink)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={tones.full as CSSProperties}
      className={className}
    >
      <path d="M15 12h42a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H29L17 58V48h-2a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8Z" {...white} />
      <path d="M19 25h34M19 35h20" stroke="var(--accent)" strokeWidth="3" />
      <path d="M45 40h36a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-1v9l-12-9H45a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8Z" {...fill} />
      <path d="m55 51 8 14 8-14" stroke="#fff" strokeWidth="4.5" />
    </svg>
  );
}
