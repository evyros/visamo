import { Fragment, type CSSProperties, type ReactNode } from "react";
import { getGuides, type FigureIcon, type GuideFigure as Figure } from "@/content/guides";
import type { Confirmer, ForkArt, LanguageScript } from "@/content/guides/types";
import type { Locale } from "@/i18n/config";
import { GuideText } from "./guide";
import { Icon } from "./icons";

// The guides' drawings. The drawings carry no words: the labels around them
// are HTML from the guide's text, so a drawing serves both languages, and
// anything with a direction mirrors in RTL (flip-rtl). Colors are the theme's.

const C = {
  navy: "#0f2a44",
  navy800: "#17385a",
  teal: "#2f7f76",
  teal700: "#25665f",
  teal100: "#e3f0ed",
  sage: "#d6e4da",
  amber: "#c98a2b",
  amber100: "#f7ecd9",
  terracotta: "#a84b36",
  slate300: "#cbd5e1",
  line: "#e2e0da",
};

/** A five-pointed star centered on (cx, cy): symmetric, so it reads the same mirrored. */
function star(cx: number, cy: number, r: number) {
  const points = Array.from({ length: 10 }, (_, k) => {
    const radius = k % 2 ? r * 0.42 : r;
    const angle = -Math.PI / 2 + (k * Math.PI) / 5;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
}

/** Lists drawn without a frame sit in the text's own spacing; framed drawings get room around them. */
const unframed = new Set<Figure["figure"]>(["languages", "detour", "fork"]);

export function GuideFigure({ figure, locale }: { figure: Figure; locale: Locale }) {
  return (
    <figure className={unframed.has(figure.figure) ? undefined : "my-8"}>
      {figure.figure === "path" ? (
        <PathFigure figure={figure} />
      ) : figure.figure === "trip" ? (
        <TripFigure figure={figure} />
      ) : figure.figure === "years" ? (
        <YearsFigure figure={figure} locale={locale} />
      ) : figure.figure === "routes" ? (
        <RoutesFigure figure={figure} />
      ) : figure.figure === "loop" ? (
        <LoopFigure figure={figure} />
      ) : figure.figure === "renewals" ? (
        <RenewalsFigure figure={figure} locale={locale} />
      ) : figure.figure === "split" ? (
        <SplitFigure figure={figure} />
      ) : figure.figure === "triage" ? (
        <TriageFigure figure={figure} locale={locale} />
      ) : figure.figure === "journey" ? (
        <JourneyFigure figure={figure} />
      ) : figure.figure === "fork" ? (
        <ForkFigure figure={figure} locale={locale} />
      ) : figure.figure === "languages" ? (
        <LanguagesFigure figure={figure} locale={locale} />
      ) : figure.figure === "detour" ? (
        <DetourFigure figure={figure} locale={locale} />
      ) : figure.figure === "affidavit" ? (
        <AffidavitFigure figure={figure} locale={locale} />
      ) : (
        <MapFigure figure={figure} />
      )}
      {figure.caption && (
        <figcaption className="mt-3 text-center text-sm leading-6 text-slate-500">
          <GuideText text={figure.caption} locale={locale} />
        </figcaption>
      )}
    </figure>
  );
}

// ── The path: B/1, A/5, permanent status ─────────────────────────────────────

const pathTiles = [PassportTile, IdCardTile, HomeTile];

function PathFigure({ figure }: { figure: Extract<Figure, { figure: "path" }> }) {
  return (
    <div
      className={`rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 px-3 sm:px-8 ${
        // Room above for the pin on the current stage.
        figure.current === undefined ? "py-7 sm:py-9" : "pt-10 pb-7 sm:pt-11 sm:pb-9"
      }`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-start">
        {figure.stages.map((stage, i) => {
          const Tile = pathTiles[Math.min(i, pathTiles.length - 1)];
          const current = i === figure.current;
          return [
            i > 0 && (
              <div key={`to-${i}`} aria-hidden="true" className="flex h-[72px] items-center sm:h-24">
                <PathConnector last={i === figure.stages.length - 1} />
              </div>
            ),
            <div key={i} className="flex flex-col items-center px-1 text-center">
              <div className="relative">
                {current && <YouAreHere />}
                <Tile />
              </div>
              <p
                className={`mt-3 font-display text-[16px] leading-tight font-semibold sm:text-lg ${current ? "text-teal-700" : "text-navy-900"}`}
              >
                {stage.title}
              </p>
              <p className="mt-1 text-[13px] leading-5 text-balance text-slate-500 sm:text-[15px] sm:leading-6">
                {stage.text}
              </p>
            </div>,
          ];
        })}
      </div>
    </div>
  );
}

/** The stage the guide is about: a ring around its tile, and a pin dropped on it. */
function YouAreHere() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[7px] rounded-[25px] border-2 border-dashed border-teal-600/60 sm:rounded-[31px]"
      />
      <svg
        viewBox="0 0 24 30"
        aria-hidden="true"
        className="pointer-events-none absolute start-1/2 -top-[31px] h-[26px] w-[21px] -translate-x-1/2 select-none drop-shadow-[0_3px_5px_rgb(15_42_68_/_0.22)] rtl:translate-x-1/2 sm:-top-[34px] sm:h-[29px] sm:w-6"
      >
        <path d="M12 28.5S2.5 19.6 2.5 12a9.5 9.5 0 0 1 19 0c0 7.6-9.5 16.5-9.5 16.5Z" fill={C.teal} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="3.6" fill="#fff" />
      </svg>
    </>
  );
}

function PathConnector({ last }: { last: boolean }) {
  return (
    <svg viewBox="0 0 48 12" className="flip-rtl pointer-events-none w-6 select-none sm:w-12" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h33" stroke={C.slate300} strokeWidth={2} strokeDasharray="0.1 5" />
      <path d="m38 2 5 4-5 4" stroke={last ? C.navy : C.teal} strokeWidth={2.2} />
    </svg>
  );
}

const tileClass = "pointer-events-none size-[72px] shrink-0 select-none drop-shadow-[0_6px_14px_rgb(15_42_68_/_0.12)] sm:size-24";

/** B/1: a passport, its partner visa stamped in. */
function PassportTile() {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={tileClass}>
      <defs>
        <linearGradient id="gf-passport-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#edf6f3" />
          <stop offset="1" stopColor={C.teal100} />
        </linearGradient>
        <linearGradient id="gf-passport-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.navy800} />
          <stop offset="1" stopColor={C.navy} />
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="24" fill="url(#gf-passport-bg)" />
      <rect x="0.5" y="0.5" width="95" height="95" rx="23.5" fill="none" stroke={C.teal} strokeOpacity="0.14" />
      <g transform="rotate(-8 46 47)">
        {/* The pages, peeking out behind the cover. */}
        <rect x="31" y="21" width="36" height="50" rx="5" fill="#fff" stroke={C.line} />
        <rect x="27" y="19" width="36" height="50" rx="5" fill="url(#gf-passport-cover)" />
        <path d="M31 19v50" stroke="#fff" strokeOpacity="0.08" strokeWidth="2" />
        <g fill="none" stroke={C.amber} strokeWidth="1.6">
          <circle cx="45" cy="38" r="8" />
          <ellipse cx="45" cy="38" rx="3.4" ry="8" />
          <path d="M37 38h16" />
        </g>
        <rect x="38" y="54" width="14" height="2" rx="1" fill={C.amber} fillOpacity="0.75" />
        <rect x="40" y="59" width="10" height="2" rx="1" fill={C.amber} fillOpacity="0.45" />
      </g>
      {/* The visa stamp. */}
      <g transform="rotate(-14 65 64)">
        <circle cx="65" cy="64" r="15" fill="#fff" />
        <circle cx="65" cy="64" r="13" fill="none" stroke={C.teal} strokeWidth="2.2" />
        <circle cx="65" cy="64" r="9.5" fill="none" stroke={C.teal} strokeWidth="1.2" strokeDasharray="1.6 2.2" />
        <path d="m60.5 64.3 3.2 3.2 6.3-6.6" fill="none" stroke={C.teal} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A/5: an Israeli ID card, with the health insurance that comes with it. */
function IdCardTile() {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={tileClass}>
      <defs>
        <linearGradient id="gf-id-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#edf6f3" />
          <stop offset="1" stopColor={C.teal100} />
        </linearGradient>
        <clipPath id="gf-id-card">
          <rect x="14" y="27" width="62" height="42" rx="6" />
        </clipPath>
      </defs>
      <rect width="96" height="96" rx="24" fill="url(#gf-id-bg)" />
      <rect x="0.5" y="0.5" width="95" height="95" rx="23.5" fill="none" stroke={C.teal} strokeOpacity="0.14" />
      <g transform="rotate(-5 45 48)">
        <rect x="14" y="27" width="62" height="42" rx="6" fill="#fff" stroke={C.line} />
        <g clipPath="url(#gf-id-card)">
          <rect x="14" y="27" width="62" height="9" fill={C.navy} />
          <rect x="14" y="36" width="62" height="1.6" fill={C.teal} />
        </g>
        <circle cx="21" cy="31.5" r="1.5" fill={C.amber} />
        <rect x="26" y="30.6" width="16" height="1.8" rx="0.9" fill="#fff" fillOpacity="0.55" />
        {/* The photo. */}
        <rect x="20" y="42" width="15" height="19" rx="3" fill={C.teal100} />
        <circle cx="27.5" cy="49" r="3.4" fill={C.teal} />
        <path d="M21.5 61a6 6 0 0 1 12 0Z" fill={C.teal} />
        <rect x="40" y="44" width="26" height="3" rx="1.5" fill={C.navy} />
        <rect x="40" y="50.5" width="20" height="2.4" rx="1.2" fill={C.slate300} />
        {/* The ID number. */}
        <g fill={C.slate300}>
          {Array.from({ length: 9 }, (_, k) => (
            <circle key={k} cx={41 + k * 3.1} cy="58" r="1.1" />
          ))}
        </g>
      </g>
      {/* Health insurance. */}
      <circle cx="69" cy="66" r="14" fill="#fff" />
      <circle cx="69" cy="66" r="11.5" fill={C.teal} />
      <path d="M69 60.5v11M63.5 66h11" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Permanent status: a home, the navy destination, with a star for the status. */
function HomeTile() {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={tileClass}>
      <defs>
        <linearGradient id="gf-home-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.navy800} />
          <stop offset="1" stopColor={C.navy} />
        </linearGradient>
        <radialGradient id="gf-home-glow" cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor={C.teal} stopOpacity="0.55" />
          <stop offset="1" stopColor={C.teal} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="96" height="96" rx="24" fill="url(#gf-home-bg)" />
      <circle cx="46" cy="46" r="34" fill="url(#gf-home-glow)" />
      <rect x="57" y="28" width="6" height="16" rx="1.5" fill="#fff" fillOpacity="0.9" />
      <path d="M28 47 46 32l18 15v22a3 3 0 0 1-3 3H31a3 3 0 0 1-3-3Z" fill="#fff" />
      <path d="M22 50 46 30l24 20" fill="none" stroke={C.amber} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 72V61a5 5 0 0 1 10 0v11Z" fill={C.teal} />
      <rect x="33" y="52" width="6" height="6" rx="1.2" fill={C.sage} />
      {/* The status. */}
      <circle cx="68" cy="68" r="14" fill={C.navy} />
      <circle cx="68" cy="68" r="11.5" fill={C.amber} />
      <path d={star(68, 68.6, 6.6)} fill="#fff" stroke="#fff" strokeWidth="0.8" strokeLinejoin="round" />
    </svg>
  );
}

// ── A trip abroad, with the second sticker and without ──────────────────────

function TripFigure({ figure }: { figure: Extract<Figure, { figure: "trip" }> }) {
  return (
    <div className="rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 p-2.5 sm:p-6">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        {(["kept", "ended"] as const).map((way) => (
          <div key={way} className="rounded-xl border border-line-200 bg-white p-1.5 sm:p-2.5">
            <TripScene ended={way === "ended"} />
            <div className="px-1.5 pt-2.5 pb-1.5 sm:px-2 sm:pt-3">
              <p className="text-[14px] leading-5 font-semibold text-navy-900 sm:text-[15px] sm:leading-6">{figure[way].title}</p>
              <p className="mt-1 text-[13px] leading-5 text-slate-600 sm:text-[15px] sm:leading-6">{figure[way].text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A cloud with a flat bottom, its top-left corner at (x, y). */
function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#fff">
      <circle cx="8" cy="7.5" r="5" />
      <circle cx="15" cy="6.5" r="6" />
      <circle cx="21.5" cy="8.5" r="4" />
      <rect x="8" y="7.5" width="13.5" height="5" />
    </g>
  );
}

/** A plane at (x, y), turned `angle` degrees from flying toward +x, on a halo so it sits over the route. */
function Plane({ x, y, angle, scale = 0.72 }: { x: number; y: number; angle: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(-27 -24)`}>
      <g stroke="#fff" strokeWidth="5" strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
        {planeShape}
      </g>
    </g>
  );
}

/** An ink stamp from passport control: an arrow out of the country, or back in. */
function BorderStamp({ x, y, angle, back = false }: { x: number; y: number; angle: number; back?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="-9" y="-5.5" width="18" height="11" rx="2.5" stroke={back ? C.navy : C.teal700} strokeOpacity="0.5" strokeWidth="1.2" />
      <path
        d={back ? "M4 0h-8m2.6-2.6L-4 0l2.6 2.6" : "M-4 0h8M1.4-2.6 4 0l-2.6 2.6"}
        stroke={back ? C.navy : C.teal700}
        strokeOpacity="0.6"
        strokeWidth="1.3"
      />
    </g>
  );
}

/**
 * A visa sticker on a passport page: a colored band, then the photo and the
 * holder's details, or (`roundTrip`) the inter-visa's two arrows.
 */
function VisaSticker({ x, y, band, roundTrip = false, id }: { x: number; y: number; band: string; roundTrip?: boolean; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect width="40" height="31" rx="2.5" />
        </clipPath>
        <linearGradient id={`${id}-holo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.amber} />
          <stop offset="0.5" stopColor="#f2d9a6" />
          <stop offset="1" stopColor={C.teal} />
        </linearGradient>
      </defs>
      <rect width="40" height="31" rx="2.5" fill="#fff" stroke={C.line} strokeWidth="0.8" />
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="40" height="7" fill={band} />
        {/* A faint security pattern across the sticker. */}
        <path
          d="M0 25q5-3 10 0t10 0 10 0 10 0M0 28q5-3 10 0t10 0 10 0 10 0"
          fill="none"
          stroke={band}
          strokeOpacity="0.1"
          strokeWidth="0.8"
        />
      </g>
      <circle cx="4" cy="3.5" r="1.5" fill={C.amber} />
      <rect x="8" y="2.8" width="12" height="1.4" rx="0.7" fill="#fff" fillOpacity="0.6" />
      {roundTrip ? (
        <g fill="none" stroke={C.teal} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.4 16.2a5.6 5.6 0 0 1 10.3-1.8" />
          <path d="m16.3 11.6-.6 2.8-2.8-.5" />
          <path d="M16.2 19.3a5.6 5.6 0 0 1-10.3 1.8" />
          <path d="m5.3 23.9.6-2.8 2.8.5" />
        </g>
      ) : (
        <>
          <rect x="3" y="10" width="10" height="13" rx="1.5" fill={C.teal100} />
          <circle cx="8" cy="14.6" r="2.4" fill={C.teal} />
          <path d="M4.4 23a3.6 3.6 0 0 1 7.2 0Z" fill={C.teal} />
        </>
      )}
      <rect x="16" y="11" width="18" height="2.2" rx="1.1" fill={C.navy} />
      <rect x="16" y="15.5" width="13" height="1.8" rx="0.9" fill={C.slate300} />
      <rect x="16" y="19.5" width="15" height="1.8" rx="0.9" fill={C.slate300} />
      <circle cx="34.5" cy="20" r="3.1" fill={`url(#${id}-holo)`} fillOpacity="0.85" />
      {/* The machine-readable line. */}
      <g fill={C.slate300}>
        {Array.from({ length: 12 }, (_, k) => (
          <circle key={k} cx={3.5 + k * 3} cy="27.5" r="0.6" />
        ))}
      </g>
    </g>
  );
}

/**
 * A passport, open on its visa pages, beside a dotted flight out to a globe.
 * Kept: two stickers, an exit and an entry stamp, and the flight back. Ended:
 * the inter-visa's place is empty, the B/1 is stamped void, and the plane
 * only flies out.
 */
function TripScene({ ended }: { ended: boolean }) {
  const id = ended ? "gf-trip-ended" : "gf-trip-kept";
  const accent = ended ? C.terracotta : C.teal;
  return (
    <svg viewBox="0 0 240 136" aria-hidden="true" className="flip-rtl pointer-events-none block h-auto w-full select-none">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ended ? "#fcf8f1" : "#f1f8f6"} />
          <stop offset="1" stopColor={ended ? C.amber100 : C.teal100} />
        </linearGradient>
        <linearGradient id={`${id}-cover`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.navy800} />
          <stop offset="1" stopColor={C.navy} />
        </linearGradient>
        {/* The fold between the pages. */}
        <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.navy} stopOpacity="0" />
          <stop offset="0.5" stopColor={C.navy} stopOpacity="0.13" />
          <stop offset="1" stopColor={C.navy} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-globe`}>
          <circle cx="210" cy="70" r="15" />
        </clipPath>
      </defs>

      <rect width="240" height="136" rx="10" fill={`url(#${id}-bg)`} />
      <Cloud x={140} y={56} />
      <Cloud x={204} y={20} scale={0.7} />
      {ended && <Cloud x={176} y={104} scale={0.85} />}

      {/* The passport's shadow on the ground. */}
      <ellipse cx="68" cy="118" rx="48" ry="4.5" fill={C.navy} fillOpacity="0.08" />

      <g transform="rotate(-6 66 72)">
        <rect x="13" y="33" width="106" height="78" rx="7" fill={`url(#${id}-cover)`} />
        <rect x="17" y="36.5" width="49" height="71" rx="4" fill="#fff" />
        <rect x="66" y="36.5" width="49" height="71" rx="4" fill="#fdfbf7" />
        <rect x="60" y="36.5" width="12" height="71" fill={`url(#${id}-fold)`} />
        {/* The guilloche printed on every page. */}
        <path
          d="M21 96q4-3 8 0t8 0 8 0 8 0 8 0M21 101q4-3 8 0t8 0 8 0 8 0 8 0"
          fill="none"
          stroke={C.teal}
          strokeOpacity="0.16"
          strokeWidth="0.9"
        />

        <g opacity={ended ? 0.55 : 1}>
          <VisaSticker id={`${id}-b1`} x={21.5} y={42} band={C.teal} />
        </g>
        {ended ? (
          <>
            {/* Where the inter-visa would be. */}
            <rect x="70.5" y="42" width="40" height="31" rx="2.5" fill="none" stroke={C.slate300} strokeWidth="1.1" strokeDasharray="2.6 2.4" />
            <BorderStamp x={82} y={90} angle={-8} />
            {/* The B/1, stamped void. */}
            <g transform="rotate(-16 41.5 57.5)" fill="none" stroke={C.terracotta}>
              <rect x="25" y="49.5" width="33" height="16" rx="3" strokeWidth="1.9" />
              <rect x="27.6" y="52.1" width="27.8" height="10.8" rx="1.8" strokeWidth="0.8" strokeOpacity="0.7" />
              <path d="M31 57.5h21" strokeWidth="2" strokeLinecap="round" strokeDasharray="3.2 1.9" />
            </g>
          </>
        ) : (
          <>
            <VisaSticker id={`${id}-inter`} x={70.5} y={42} band={C.navy} roundTrip />
            <BorderStamp x={82} y={90} angle={-8} />
            <BorderStamp x={102} y={86} angle={9} back />
          </>
        )}
      </g>

      {/* The globe: abroad. */}
      <circle cx="210" cy="70" r="16.5" fill="#fff" />
      <g clipPath={`url(#${id}-globe)`} fill="none" stroke={C.teal} strokeWidth="1.1" strokeOpacity="0.75">
        <circle cx="210" cy="70" r="15" fill={C.teal100} stroke="none" />
        <path d="M203 60.5c3 1.5 5.5.5 7.5 3s-1 5-3.5 6-4.5 4-2.5 7.5" fill={C.sage} stroke="none" />
        <path d="M216 74c2.5-1 5 .5 6 3s-1.5 5-4 5.5-4-1.5-3.5-4" fill={C.sage} stroke="none" />
        <ellipse cx="210" cy="70" rx="6.5" ry="15" />
        <path d="M195 70h30M196 62h28M196 78h28" />
      </g>
      <circle cx="210" cy="70" r="15" fill="none" stroke={C.navy} strokeWidth="1.6" />

      {/* Out: dotted, under the plane, ending in an arrow at the globe. */}
      <path d="M124 46C146 16 182 16 197 54" fill="none" stroke={C.teal} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.1 5.2" />
      <path d="m192.6 51.4 4.6 3.4 1.2-5.6" fill="none" stroke={C.teal} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Plane x={163} y={24.6} angle={5} />

      {!ended && (
        <>
          {/* And back, home to the same visa. */}
          <path d="M198 88C184 120 150 122 133 101" fill="none" stroke={C.teal} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.1 5.2" />
          <path d="m133.6 106.4-.9-5.6 5.6-.5" fill="none" stroke={C.teal} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Plane x={166.5} y={114} angle={171} />
        </>
      )}

      {/* The verdict, pinned to the passport's corner. */}
      <circle cx="113" cy="106" r="12.5" fill="#fff" />
      <circle cx="113" cy="106" r="10.5" fill={accent} />
      {ended ? (
        <path d="M109.2 102.2l7.6 7.6M116.8 102.2l-7.6 7.6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      ) : (
        // A check reads only one way round: turned back when the scene mirrors.
        <path
          d="m108.2 106.3 3.3 3.3 6.4-6.7"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="origin-center [transform-box:fill-box] rtl:-scale-x-100"
        />
      )}
    </svg>
  );
}

// ── The years on each visa, a bar per track ─────────────────────────────────

/** Where a number of months falls on the axis, as a percentage of its width. */
const at = (months: number, axis: number) => `${((months / axis) * 100).toFixed(3)}%`;

function YearsFigure({ figure, locale }: { figure: Extract<Figure, { figure: "years" }>; locale: Locale }) {
  const longest = Math.max(...figure.tracks.map((t) => t.b1 + t.a5));
  const years = Math.ceil(longest / 12);
  // Room past the last year for the star at the end of the longest bar.
  const axis = years * 12 + 6;
  const ticks = Array.from({ length: years + 1 }, (_, y) => y);

  return (
    <div className="rounded-2xl border border-line-200 bg-white px-4 py-6 sm:px-7 sm:py-7">
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-5 rounded-full bg-teal-600" />
          {figure.legend.b1}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-5 rounded-full bg-navy-900" />
          {figure.legend.a5}
        </li>
        <li className="flex items-center gap-2">
          <svg viewBox="-10 -10 20 20" aria-hidden="true" className="pointer-events-none size-4 select-none">
            <circle r="9.5" fill={C.amber} />
            <path d={star(0, 0.6, 5.4)} fill="#fff" />
          </svg>
          {figure.legend.end}
        </li>
      </ul>

      <div className="mt-6 space-y-5">
        {figure.tracks.map((track, i) => {
          const end = track.b1 + track.a5;
          return (
            <div key={i}>
              <p className="flex items-baseline justify-between gap-3 text-[15px] leading-6">
                <span className="font-semibold text-navy-900">{track.name}</span>
                <span className="text-sm text-slate-500">{track.total}</span>
              </p>
              {/* Percentages without a viewBox, so the bar stretches and the circles stay round. */}
              <svg aria-hidden="true" className="flip-rtl pointer-events-none mt-2 h-7 w-full overflow-visible select-none">
                <defs>
                  <clipPath id={`gf-years-${i}`}>
                    <rect x="0" y="7" width={at(end, axis)} height="14" rx="7" />
                  </clipPath>
                  <linearGradient id={`gf-years-a5-${i}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor={C.navy800} />
                    <stop offset="1" stopColor={C.navy} />
                  </linearGradient>
                </defs>
                <rect x="0" y="12.5" width="100%" height="3" rx="1.5" fill={C.line} fillOpacity="0.7" />
                {ticks.slice(1).map((y) => (
                  <circle key={y} cx={at(y * 12, axis)} cy="14" r="2" fill={C.slate300} />
                ))}
                <g clipPath={`url(#gf-years-${i})`}>
                  <rect x="0" y="7" width={at(track.b1, axis)} height="14" fill={C.teal} />
                  <rect x={at(track.b1, axis)} y="7" width={at(track.a5, axis)} height="14" fill={`url(#gf-years-a5-${i})`} />
                  <rect x={at(track.b1, axis)} y="7" width="2.5" height="14" fill="#fff" />
                  <rect x="0" y="7" width="100%" height="5" fill="#fff" fillOpacity="0.12" />
                </g>
                <svg x={at(end, axis)} y="14" overflow="visible">
                  <circle r="12.5" fill="#fff" />
                  <circle r="10.5" fill={C.amber} />
                  <path d={star(0, 0.6, 6)} fill="#fff" stroke="#fff" strokeWidth="0.7" strokeLinejoin="round" />
                </svg>
              </svg>
            </div>
          );
        })}
      </div>

      {/* The years, under the dots on the bars. */}
      <div aria-hidden="true" className="pointer-events-none relative mt-2 h-5 text-xs text-slate-500 tabular-nums select-none">
        {ticks.map((y) => (
          <span
            key={y}
            className={`absolute top-0 ${y === 0 ? "" : "-translate-x-1/2 rtl:translate-x-1/2"}`}
            style={{ insetInlineStart: at(y * 12, axis) }}
          >
            {y.toLocaleString(locale)}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Two routes that join ─────────────────────────────────────────────────────

function RoutesFigure({ figure }: { figure: Extract<Figure, { figure: "routes" }> }) {
  return (
    <div className="rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 p-3 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {figure.routes.map((route, i) => (
          <div key={i} className="rounded-xl border border-line-200 bg-white p-4 sm:p-5">
            {/* The icon stays at the top when the title wraps; a lone title line sits at its middle. */}
            <div className="flex items-start gap-3">
              <IconTile name={route.icon} className="size-11" />
              <div className={`min-w-0 ${route.text ? "" : "pt-2.5"}`}>
                <p className="text-[15px] leading-6 font-semibold text-navy-900">{route.title}</p>
                {route.text && <p className="text-[13px] leading-5 text-slate-500">{route.text}</p>}
              </div>
            </div>
            <ol className="mt-4 space-y-2.5">
              {route.steps.map((step, j) => (
                <li key={j} className="relative flex gap-3 text-[14px] leading-6 text-slate-700 sm:text-[15px]">
                  {/* A dotted line on to the next step's dot. */}
                  {j < route.steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute start-[7px] top-[20px] -bottom-[14px] border-s-2 border-dotted border-slate-300"
                    />
                  )}
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none mt-1 size-4 shrink-0 select-none">
                    <circle cx="8" cy="8" r="5.6" fill="#fff" stroke={C.teal} strokeWidth="2.6" />
                  </svg>
                  <span className="min-w-0">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      {/* The routes join, down into where they lead: a bracket from sm up, an arrow on a phone. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none hidden h-10 w-full overflow-visible select-none sm:block"
        fill="none"
        stroke={C.slate300}
        strokeWidth="2"
        strokeLinecap="round"
      >
        <line x1="25%" y1="0" x2="25%" y2="14" />
        <line x1="75%" y1="0" x2="75%" y2="14" />
        <line x1="25%" y1="14" x2="75%" y2="14" />
        <line x1="50%" y1="14" x2="50%" y2="33" />
        <svg x="50%" y="34" overflow="visible">
          <path d="m-5 -5.5 5 5 5-5" stroke={C.navy} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      </svg>
      <svg
        viewBox="0 0 16 28"
        aria-hidden="true"
        className="pointer-events-none mx-auto my-1 h-7 w-4 select-none sm:hidden"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 2v20" stroke={C.slate300} strokeWidth="2" />
        <path d="m3 19 5 5 5-5" stroke={C.navy} strokeWidth="2.2" />
      </svg>

      <div className="mx-auto flex max-w-md items-center gap-3 rounded-xl bg-navy-900 p-4 text-white shadow-soft">
        <IconTile name={figure.end.icon} className="size-11" />
        <div className="min-w-0">
          <p className="text-[15px] leading-6 font-semibold">{figure.end.title}</p>
          {figure.end.text && <p className="mt-0.5 text-sm leading-5 text-white/75">{figure.end.text}</p>}
        </div>
      </div>
    </div>
  );
}

// ── A loop ───────────────────────────────────────────────────────────────────

function LoopFigure({ figure }: { figure: Extract<Figure, { figure: "loop" }> }) {
  const n = figure.stages.length;
  // Each stage's center along the width, as a share of it (the columns are equal).
  const center = (i: number) => (i + 0.5) / n;
  const first = center(0) * 600;
  const last = center(n - 1) * 600;

  return (
    <div className="rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 px-2 pt-7 pb-5 sm:px-8 sm:pt-9 sm:pb-7">
      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {figure.stages.map((stage, i) => (
          <div key={i} className="flex flex-col items-center px-1.5 text-center">
            <IconTile name={stage.icon} className="size-16 drop-shadow-[0_6px_14px_rgb(15_42_68_/_0.12)] sm:size-20" />
            <p className="mt-3 text-[13px] leading-5 font-semibold text-balance text-navy-900 sm:text-[15px] sm:leading-6">
              {stage.title}
            </p>
          </div>
        ))}
        {figure.stages.slice(1).map((_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="absolute top-8 -translate-x-1/2 -translate-y-1/2 sm:top-10 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${((i + 1) / n) * 100}%` }}
          >
            <PathConnector last={false} />
          </div>
        ))}
      </div>

      {/* The way back: from under the last stage around to the first. Its cost sits on
          the line from sm up, and under it on a phone, where it would hide the line. */}
      <div className="relative mt-3 h-[92px] sm:h-16">
        <svg
          viewBox="0 0 600 64"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="flip-rtl pointer-events-none absolute inset-x-0 top-0 h-16 w-full overflow-visible select-none"
          fill="none"
        >
          <path
            d={`M${last} 2V26Q${last} 44 ${last - 36} 44H${first + 36}Q${first} 44 ${first} 26V9`}
            stroke={C.terracotta}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="0.1 6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <svg
          viewBox="0 0 12 8"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 w-3 -translate-x-1/2 select-none rtl:translate-x-1/2"
          style={{ insetInlineStart: `${center(0) * 100}%` }}
          fill="none"
        >
          <path d="m1.5 6.5 4.5-5 4.5 5" stroke={C.terracotta} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="absolute top-[74px] left-1/2 w-max max-w-[94%] -translate-x-1/2 -translate-y-1/2 sm:top-[44px] sm:max-w-[85%] rounded-full border border-terracotta-600/25 bg-white px-3 py-1 text-center text-xs leading-5 font-semibold text-terracotta-600 shadow-soft sm:px-3.5 sm:text-sm">
          {figure.cost}
        </p>
      </div>
    </div>
  );
}

// ── A visa's stickers, renewed ───────────────────────────────────────────────

/** A renewal: two arrows going around, on an amber badge. Symmetric when turned, so it needs no mirroring. */
function RenewalBadge({ className }: { className: string }) {
  return (
    <svg viewBox="-10 -10 20 20" aria-hidden="true" className={`pointer-events-none shrink-0 select-none ${className}`}>
      <circle r="9.6" fill="#fff" />
      <circle r="8" fill={C.amber} />
      <g fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-4.5 0.4a4.5 4.5 0 0 1 8.2-3" />
        <path d="M4.3-5.4 3.7-2.6 0.9-3.2" />
        <path d="M4.5-0.4a4.5 4.5 0 0 1-8.2 3" />
        <path d="M-4.3 5.4-3.7 2.6-0.9 3.2" />
      </g>
    </svg>
  );
}

function EndStar({ className }: { className: string }) {
  return (
    <svg viewBox="-10 -10 20 20" aria-hidden="true" className={`pointer-events-none shrink-0 select-none ${className}`}>
      <circle r="9.6" fill="#fff" />
      <circle r="8.2" fill={C.amber} />
      <path d={star(0, 0.5, 4.8)} fill="#fff" stroke="#fff" strokeWidth="0.6" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Each way of renewing as a row of stickers, their widths in months, with a
 * renewal between every two and the star at the end. Rows of the same length
 * line up, over the years under them.
 */
function RenewalsFigure({ figure, locale }: { figure: Extract<Figure, { figure: "renewals" }>; locale: Locale }) {
  const years = Math.ceil(Math.max(...figure.rows.map((r) => r.stickers.reduce((sum, s) => sum + s.months, 0))) / 12);
  const ticks = Array.from({ length: years + 1 }, (_, y) => y);

  return (
    <div className="rounded-2xl border border-line-200 bg-white px-4 py-6 sm:px-7 sm:py-7">
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-5 rounded-full bg-navy-900" />
          {figure.legend.visa}
        </li>
        <li className="flex items-center gap-2">
          <RenewalBadge className="size-4" />
          {figure.legend.renewal}
        </li>
        <li className="flex items-center gap-2">
          <EndStar className="size-4" />
          {figure.legend.end}
        </li>
      </ul>

      <div className="mt-6 space-y-5">
        {figure.rows.map((row, i) => (
          <div key={i}>
            <p className="flex items-baseline justify-between gap-3 text-[15px] leading-6">
              <span className="font-semibold text-navy-900">{row.name}</span>
              <span className="text-sm text-slate-500">{row.total}</span>
            </p>
            <div className="mt-2 flex items-center">
              {row.stickers.map((sticker, j) => [
                // The badge overlaps both stickers equally, so it takes no width, and rows stay aligned.
                j > 0 && (
                  <span key={`renewal-${j}`} className="relative z-10 -mx-2.5 flex shrink-0">
                    <RenewalBadge className="size-5" />
                  </span>
                ),
                <span
                  key={j}
                  className="relative flex h-9 min-w-0 items-center justify-center overflow-hidden rounded-md bg-linear-to-b from-navy-800 to-navy-900 px-2 sm:h-10"
                  style={{ flex: `${sticker.months} 1 0%` }}
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-white/10" />
                  <span className="truncate text-[12px] font-semibold text-white tabular-nums sm:text-[13px]">{sticker.label}</span>
                </span>,
              ])}
              <span className="flex w-8 shrink-0 justify-end">
                <EndStar className="size-7" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* The years, under the bars: the star's room at the end isn't part of the axis. */}
      <div aria-hidden="true" className="pointer-events-none relative me-8 mt-2 h-5 text-xs text-slate-500 tabular-nums select-none">
        {ticks.map((y) => (
          <span
            key={y}
            className={`absolute top-0 ${y === 0 ? "" : y === years ? "-translate-x-full rtl:translate-x-full" : "-translate-x-1/2 rtl:translate-x-1/2"}`}
            style={{ insetInlineStart: `${(y / years) * 100}%` }}
          >
            {y.toLocaleString(locale)}
          </span>
        ))}
      </div>
    </div>
  );
}


// ── The journey: the guide's sections as steps ──────────────────────────────

/**
 * Numbered steps in a row from sm up, a column on a phone, each a link to its
 * section. Between two steps, an arrow; where something travels on the way
 * (`handoff`), a plane with its words.
 */
function JourneyFigure({ figure }: { figure: Extract<Figure, { figure: "journey" }> }) {
  const n = figure.steps.length;
  // Steps share the width; the links between them take what they need.
  const columns = { "--journey": Array.from({ length: n }, () => "minmax(0,1fr)").join(" auto ") } as CSSProperties;
  return (
    <div className="rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 p-3 sm:p-4">
      <div className="grid sm:grid-cols-(--journey) sm:items-stretch" style={columns}>
        {figure.steps.map((step, i) => (
          <Fragment key={step.section}>
            <a
              href={`#${step.section}`}
              className="group relative flex items-center gap-3 rounded-xl border border-line-200 bg-white p-3 transition-colors hover:border-teal-600 sm:flex-col sm:gap-2.5 sm:px-3 sm:py-4 sm:text-center"
            >
              <IconTile name={step.icon} className="size-11 sm:size-12" />
              <span className="min-w-0 flex-1 sm:flex-none">
                <span className="flex items-center gap-2 sm:justify-center">
                  {/* Beside the title on a phone; in the card's corner from sm up, so the title has the width. */}
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy-900 text-xs leading-none font-semibold text-white tabular-nums sm:absolute sm:start-2.5 sm:top-2.5">
                    {i + 1}
                  </span>
                  <span className="font-display text-[16px] leading-6 font-semibold text-navy-900 group-hover:text-teal-700">
                    {step.title}
                  </span>
                </span>
                <span className="mt-0.5 block text-[13.5px] leading-5 text-slate-500">{step.text}</span>
              </span>
            </a>
            {i < n - 1 && <JourneyLink handoff={step.handoff} />}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function JourneyLink({ handoff }: { handoff?: string }) {
  if (!handoff) {
    return (
      <div aria-hidden="true" className="pointer-events-none flex items-center justify-center py-1.5 select-none sm:w-9 sm:py-0">
        <svg viewBox="0 0 16 28" className="h-6 w-4 sm:hidden" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 2v19" stroke={C.slate300} strokeWidth="2" strokeDasharray="0.1 4.4" />
          <path d="m3.5 19 4.5 4.5 4.5-4.5" stroke={C.navy} strokeWidth="2.2" />
        </svg>
        <svg viewBox="0 0 28 16" className="flip-rtl hidden h-4 w-7 sm:block" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8h19" stroke={C.slate300} strokeWidth="2" strokeDasharray="0.1 4.4" />
          <path d="m19 3.5 4.5 4.5-4.5 4.5" stroke={C.navy} strokeWidth="2.2" />
        </svg>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 py-1.5 ps-3 sm:w-28 sm:flex-col sm:justify-center sm:gap-1 sm:px-1 sm:py-0">
      {/* Nose down on a phone, along the reading direction from sm up. */}
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="pointer-events-none size-9 shrink-0 rotate-90 select-none sm:size-10 sm:rotate-0 sm:rtl:-scale-x-100"
      >
        <path d="M2 24h10" stroke={C.teal} strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 3.6" />
        {planeShape}
      </svg>
      <span className="text-[12.5px] leading-4 text-slate-500 sm:text-center">{handoff}</span>
    </div>
  );
}

// ── A fork: the cases, one under the other ──────────────────────────────────

/**
 * A row per case, with no box around it, like the language rows: the case's
 * drawing in a tile, then when it applies, what to do, and why, at full width.
 */
function ForkFigure({ figure, locale }: { figure: Extract<Figure, { figure: "fork" }>; locale: Locale }) {
  return (
    <ul className="divide-y divide-line-200">
      {figure.options.map((option, i) => (
        <li key={i} className="flex items-start gap-4 py-5 first:pt-1 last:pb-1">
          {option.art ? (
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#e9f4f1] ring-1 ring-teal-600/15 ring-inset">
              <ForkArtwork art={option.art} />
            </span>
          ) : (
            option.icon && <IconTile name={option.icon} className="size-16" />
          )}
          <div className="min-w-0 flex-1">
            {option.when && (
              <p className="mb-1 text-sm leading-5 text-slate-500">
                <span className="sr-only"> </span>
                {option.when}
                <span className="sr-only">.</span>
              </p>
            )}
            <p className="font-display text-lg leading-snug font-semibold text-balance text-navy-900">
              <span className="sr-only"> </span>
              {option.then}
              <span className="sr-only">. </span>
            </p>
            <p className="mt-1.5 text-[16px] leading-7">
              <GuideText text={option.text} locale={locale} />
            </p>
            {option.by && (
              <ConfirmedBy by={option.by} label={signedBeforeLabel(locale, option.by.length)} className="mt-3.5" />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A paper document, signed and stamped; or a phone showing one, with its QR code. */
function ForkArtwork({ art }: { art: ForkArt }) {
  if (art === "paper") {
    return (
      <svg viewBox="26 0 72 92" aria-hidden="true" className="pointer-events-none h-12 w-auto select-none">
        <rect x="35" y="7" width="58" height="80" rx="4" fill={C.line} />
        <rect x="31" y="4" width="58" height="80" rx="4" fill="#fff" stroke={C.line} strokeWidth="1.2" />
        <rect x="40" y="14" width="30" height="4" rx="2" fill={C.navy} />
        <g fill={C.slate300}>
          <rect x="40" y="24" width="40" height="3" rx="1.5" />
          <rect x="40" y="31" width="34" height="3" rx="1.5" />
          <rect x="40" y="38" width="38" height="3" rx="1.5" />
          <rect x="40" y="45" width="26" height="3" rx="1.5" />
        </g>
        {/* A handwritten signature and a round official stamp. */}
        <path d="M40 70c4-7 6.5 3 10-1s4-5.5 7.5-1 3.5 2.5 6 0" fill="none" stroke={C.navy800} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="76" cy="67" r="10" fill="none" stroke={C.amber} strokeWidth="2.2" />
        <circle cx="76" cy="67" r="6.2" fill="none" stroke={C.amber} strokeWidth="1.1" strokeDasharray="1.4 1.8" />
        <path d={star(76, 67.3, 3)} fill={C.amber} />
      </svg>
    );
  }
  return (
    <svg viewBox="34 0 52 96" aria-hidden="true" className="pointer-events-none h-12 w-auto select-none">
      <rect x="38" y="2" width="44" height="92" rx="8" fill={C.navy} />
      <rect x="41.5" y="9" width="37" height="76" rx="3.5" fill="#fff" />
      <rect x="54" y="4.5" width="12" height="2" rx="1" fill={C.navy800} />
      <rect x="46" y="15" width="20" height="3.2" rx="1.6" fill={C.navy} />
      <rect x="46" y="22" width="28" height="2.4" rx="1.2" fill={C.slate300} />
      {/* The QR code a clerk checks it by. */}
      <g transform="translate(47 31)">
        <rect width="26" height="26" rx="2" fill="#fff" stroke={C.teal} strokeWidth="1.2" />
        {[
          [3, 3],
          [16, 3],
          [3, 16],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="7" height="7" rx="1" fill={C.navy} />
            <rect x={x + 1.6} y={y + 1.6} width="3.8" height="3.8" rx="0.5" fill="#fff" />
            <rect x={x + 2.6} y={y + 2.6} width="1.8" height="1.8" fill={C.navy} />
          </g>
        ))}
        <g fill={C.navy}>
          {[
            [12, 4],
            [12, 8],
            [12, 12],
            [16, 12],
            [20, 13],
            [4, 12],
            [8, 12],
            [12, 17],
            [16, 17],
            [21, 18],
            [12, 21],
            [17, 21],
            [21, 22],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="2.4" height="2.4" />
          ))}
        </g>
      </g>
      <rect x="46" y="63" width="28" height="2.4" rx="1.2" fill={C.slate300} />
      <rect x="46" y="69" width="18" height="2.4" rx="1.2" fill={C.slate300} />
      <circle cx="60" cy="80" r="2.2" fill={C.teal} />
    </svg>
  );
}

// ── Languages: does a document need translating? ─────────────────────────────

/**
 * The verdict's line under the language: a small drawing and the words, in the
 * tile's color. Amber text is darker than the theme's amber-500 so it keeps
 * 4.5:1 on the page (5.4:1 on sand-50).
 */
const toneVerdict = {
  ok: "text-teal-700",
  maybe: "text-[#8a5a12]",
  needed: "text-navy-900",
} as const;

/** A check for no translation, the clerk's question for "if asked", a stamp for notarized. */
function VerdictIcon({ tone }: { tone: "ok" | "maybe" | "needed" }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="pointer-events-none size-[18px] shrink-0 select-none" fill="none">
      {tone === "ok" ? (
        <>
          <circle cx="10" cy="10" r="9" className="fill-teal-100" />
          <path d="m6.4 10.3 2.5 2.5 4.8-5.1" className="stroke-teal-600" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : tone === "maybe" ? (
        <>
          <path
            d="M3.5 5.5a2.5 2.5 0 0 1 2.5-2.5h8a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5H9.2l-3.4 2.8V14H6a2.5 2.5 0 0 1-2.5-2.5Z"
            className="fill-amber-100 stroke-amber-500"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M8.4 6.9a1.7 1.7 0 1 1 2.4 1.6c-.5.2-.8.6-.8 1.1v.3" className="stroke-amber-500" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="11.6" r="0.9" className="fill-amber-500" />
        </>
      ) : (
        <>
          <circle cx="10" cy="4.6" r="2.6" className="fill-navy-900" />
          <path d="M8.7 6.8h2.6l.5 4.2H8.2Z" className="fill-navy-900" />
          <rect x="4.2" y="10.8" width="11.6" height="3.6" rx="1.2" className="fill-navy-900" />
          <rect x="3.6" y="15.6" width="12.8" height="1.8" rx="0.9" className="fill-amber-500" />
        </>
      )}
    </svg>
  );
}

/** Each row's letters, as a drawing: two glyphs, one over the other. */
const scriptGlyphs: Record<LanguageScript, { glyphs: [string, string]; latin?: boolean }> = {
  "he-ar": { glyphs: ["א", "ع"] },
  en: { glyphs: ["A", "a"], latin: true },
  other: { glyphs: ["Ж", "文"] },
};

/** The letters' tile takes the verdict's color, so the row reads at a glance. */
const toneTile = {
  ok: { tile: "bg-teal-100 ring-teal-600/15", first: "text-navy-900", second: "text-teal-600" },
  maybe: { tile: "bg-amber-100 ring-amber-500/25", first: "text-navy-900", second: "text-amber-500" },
  needed: { tile: "bg-navy-900 ring-navy-900", first: "text-white", second: "text-amber-500" },
} as const;

/** A row per language, with no box around it: the letters' tile, the name, the verdict, and why. */
function LanguagesFigure({ figure, locale }: { figure: Extract<Figure, { figure: "languages" }>; locale: Locale }) {
  return (
    <ul className="divide-y divide-line-200">
      {figure.rows.map((row) => {
        const { glyphs, latin } = scriptGlyphs[row.script];
        const tone = toneTile[row.tone];
        return (
          <li key={row.script} className="flex items-start gap-4 py-4 first:pt-1 last:pb-1">
            <span
              aria-hidden="true"
              dir="ltr"
              className={`relative size-14 shrink-0 overflow-hidden rounded-[14px] ring-1 select-none ring-inset ${tone.tile} ${latin ? "font-[family-name:var(--font-fraunces)]" : ""}`}
            >
              <span className={`absolute top-1 left-2 text-[26px] leading-none font-semibold ${tone.first}`}>{glyphs[0]}</span>
              <span className={`absolute right-2 bottom-1.5 text-[22px] leading-none font-semibold ${tone.second}`}>{glyphs[1]}</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-7 font-semibold text-navy-900">{row.name}</p>
              <p className={`mt-0.5 flex items-center gap-1.5 text-[15px] leading-6 font-semibold ${toneVerdict[row.tone]}`}>
                <VerdictIcon tone={row.tone} />
                {row.verdict}
              </p>
              {row.text && (
                <p className="mt-1.5 text-[16px] leading-7">
                  <GuideText text={row.text} locale={locale} />
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ── A detour: a way around, step by step ─────────────────────────────────────

function DetourFigure({ figure, locale }: { figure: Extract<Figure, { figure: "detour" }>; locale: Locale }) {
  const n = figure.steps.length;
  return (
    <ol className="pt-1">
      {figure.steps.map((step, i) => (
        <li key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
          {/* A dotted line on to the next step. */}
          {i < n - 1 && (
            <span aria-hidden="true" className="absolute start-[13px] top-8 -bottom-0.5 border-s-2 border-dotted border-slate-300" />
          )}
          {/* The <ol> numbers the steps for screen readers; this is the visible one. */}
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-full bg-navy-900 text-[13px] leading-none font-semibold text-white tabular-nums"
          >
            {i + 1}
            <span className="sr-only">. </span>
          </span>
          <p className="min-w-0 flex-1 pt-px text-[16px] leading-7">
            <GuideText text={step} locale={locale} />
          </p>
        </li>
      ))}
    </ol>
  );
}

// ── An affidavit's page, and its parts ───────────────────────────────────────

/**
 * Each part's color, on the page and on its number: teal for what you write,
 * amber for the signature you leave empty, navy for the confirmation. Amber
 * takes a navy number, which keeps its contrast.
 */
const affidavitParts = [
  { tint: C.teal100, pin: C.teal, digit: "#fff", y: 92, numeral: "bg-teal-600 text-white" },
  { tint: C.amber100, pin: C.amber, digit: C.navy, y: 156, numeral: "bg-amber-500 text-navy-900" },
  { tint: "#e8edf2", pin: C.navy, digit: "#fff", y: 211, numeral: "bg-navy-900 text-white" },
] as const;

/**
 * The page on the start side, its parts numbered at its edge, and the parts
 * named beside it in the same numbers and colors. On a phone the page stands
 * over the list.
 */
function AffidavitFigure({ figure, locale }: { figure: Extract<Figure, { figure: "affidavit" }>; locale: Locale }) {
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,224px)_minmax(0,1fr)] sm:gap-9">
      <div className="mx-auto w-full max-w-[224px] rounded-2xl bg-sand-50 px-2.5 py-3.5 ring-1 ring-line-200 ring-inset">
        <AffidavitPage />
      </div>
      <ol className="space-y-5">
        {figure.parts.map((part, i) => (
          <li key={i} className="flex gap-3.5">
            <span
              aria-hidden="true"
              className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-[13px] leading-none font-semibold tabular-nums ${affidavitParts[i].numeral}`}
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-display text-lg leading-7 font-semibold text-navy-900">{part.title}</p>
              <p className="mt-0.5 text-[16px] leading-7">
                <GuideText text={part.text} locale={locale} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * An affidavit: a title, numbered statements, an empty box for the signature
 * (it's signed only in front of whoever confirms it), and under a dashed line,
 * the confirmation, signed and stamped. Mirrored in RTL, with its numbers
 * turned back so they never read backwards.
 */
function AffidavitPage() {
  const [statements, signature, confirmation] = affidavitParts;
  return (
    <svg viewBox="0 0 196 248" aria-hidden="true" className="flip-rtl pointer-events-none w-full select-none" fill="none">
      {/* The page, lifted a little. */}
      <rect x="18" y="15" width="148" height="228" rx="8" fill={C.navy} opacity="0.06" />
      <rect x="14" y="10" width="148" height="228" rx="8" fill="#fff" stroke={C.line} strokeWidth="1.2" />

      {/* Its title. */}
      <rect x="30" y="27" width="62" height="6" rx="3" fill={C.navy} />
      <rect x="30" y="39" width="92" height="3.4" rx="1.7" fill={C.slate300} />

      {/* 1. The statements, numbered. */}
      <rect x="24" y="54" width="128" height="76" rx="6" fill={statements.tint} />
      {[64, 82, 100, 118].map((y, k) => (
        <g key={y}>
          <rect x="30" y={y - 3} width="6" height="6" rx="1.6" fill={C.teal} />
          <rect x="42" y={y - 1.6} width={[96, 82, 90, 64][k]} height="3.2" rx="1.6" fill={C.navy} opacity="0.32" />
        </g>
      ))}

      {/* 2. The signature, left empty, and the date beside it. */}
      <rect x="24" y="137" width="128" height="38" rx="6" fill={signature.tint} />
      <rect x="31" y="145" width="72" height="22" rx="4" fill="#fff" stroke={C.amber} strokeWidth="1.4" strokeDasharray="3.2 2.6" />
      <rect x="112" y="157" width="32" height="2" rx="1" fill={C.slate300} />
      <rect x="112" y="151" width="20" height="2.6" rx="1.3" fill={C.navy} opacity="0.32" />

      {/* 3. Under a dashed line: the confirmation, signed and stamped. */}
      <path d="M24 186h128" stroke={C.slate300} strokeWidth="1.2" strokeDasharray="3 3" />
      <rect x="24" y="192" width="128" height="38" rx="6" fill={confirmation.tint} />
      <rect x="30" y="198" width="52" height="3.4" rx="1.7" fill={C.navy} />
      <rect x="30" y="206" width="64" height="2.6" rx="1.3" fill={C.slate300} />
      <path d="M31 221c3.5-6 5.5 2.6 8.6-.9s3.5-4.8 6.5-.9 3 2.2 5.2 0" stroke={C.navy800} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(-7 125 211)">
        <rect x="105" y="200" width="40" height="22" rx="3" stroke={C.teal} strokeWidth="1.6" />
        <rect x="110" y="205.5" width="30" height="2.4" rx="1.2" fill={C.teal} />
        <rect x="113" y="211" width="24" height="1.8" rx="0.9" fill={C.teal} opacity="0.7" />
        <rect x="110" y="215.5" width="30" height="1.8" rx="0.9" fill={C.teal} opacity="0.7" />
      </g>

      {/* The numbers at the page's edge, each on a short line to its part. */}
      {affidavitParts.map((part, i) => (
        <g key={i}>
          <path d={`M152 ${part.y}h16`} stroke={part.pin} strokeWidth="1.4" />
          <circle cx="178" cy={part.y} r="10" fill={part.pin} />
          <text
            x="178"
            y={part.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={part.digit}
            fontSize="11.5"
            fontWeight="700"
            className="flip-rtl origin-center font-sans [transform-box:fill-box]"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ── The guide's sections as tiles ────────────────────────────────────────────

function MapFigure({ figure }: { figure: Extract<Figure, { figure: "map" }> }) {
  // Four across when that fills every row, three otherwise. Four are too narrow
  // for an icon, a title and an arrow side by side, so from sm up their icon
  // stands over a centered title.
  const four = figure.items.filter((item) => !item.wide).length % 4 === 0;
  return (
    <div className="rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 p-3 sm:p-4">
      <ul className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${four ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
        {figure.items.map((item) => (
          <li key={item.section} className={item.wide ? "col-span-full" : undefined}>
            <a
              href={`#${item.section}`}
              className={`group flex h-full items-center gap-3 rounded-xl border p-2.5 transition-colors hover:border-teal-600 sm:p-3 ${four ? "sm:flex-col sm:justify-center sm:gap-2 sm:py-4 sm:text-center" : ""} ${item.wide || item.apart ? "border-[1.5px] border-dashed border-teal-600/45" : "border-line-200"} ${item.apart ? "bg-teal-100/50" : "bg-white"}`}
            >
              <IconTile name={item.icon} className="size-10 sm:size-11" />
              <span
                className={`min-w-0 flex-1 text-[14px] leading-5 font-semibold text-navy-900 group-hover:text-teal-700 sm:text-[15px] ${four ? "sm:flex-none" : ""}`}
              >
                {item.title}
              </span>
              {!four && (
                <Icon name="chevronDown" className="hidden size-4 text-slate-300 group-hover:text-teal-600 sm:block" strokeWidth={2.2} />
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Who does the work ────────────────────────────────────────────────────────

/** What's yours either way, large and solid, above the smaller, dashed part someone else adds. */
function SplitFigure({ figure }: { figure: Extract<Figure, { figure: "split" }> }) {
  return (
    <div className="rounded-2xl border border-line-200 bg-linear-to-b from-white to-sand-50 p-3 sm:p-5">
      <div className="rounded-xl border border-line-200 bg-white p-4 shadow-soft sm:p-6">
        <p className="inline-flex rounded-full bg-navy-900 px-3 py-1 text-[13px] leading-5 font-semibold text-white">
          {figure.yours.title}
        </p>
        <ul className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {figure.yours.items.map((item, i) => (
            <SplitItem key={i} {...item} />
          ))}
        </ul>
      </div>
      <div className="mt-3 rounded-xl border-2 border-dashed border-slate-300 p-4 sm:mt-4 sm:p-5">
        <p className="inline-flex rounded-full border border-line-200 bg-white px-3 py-1 text-[13px] leading-5 font-semibold text-slate-700">
          {figure.theirs.title}
        </p>
        <ul className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {figure.theirs.items.map((item, i) => (
            <SplitItem key={i} {...item} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function SplitItem({ icon, title, text }: { icon: FigureIcon; title: string; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <IconTile name={icon} className="size-10" />
      <div className="min-w-0">
        <p className="text-[15px] leading-6 font-semibold text-navy-900">{title}</p>
        <p className="mt-0.5 text-[14px] leading-5 text-slate-500">{text}</p>
      </div>
    </li>
  );
}

// ── Sorting situations: the regular process, or a lawyer ────────────────────

function TriageFigure({ figure, locale }: { figure: Extract<Figure, { figure: "triage" }>; locale: Locale }) {
  const groups = [
    {
      ...figure.regular,
      icon: "check" as const,
      box: "border-teal-600/20 bg-teal-100/70",
      badge: "bg-teal-600",
      mark: <Icon name="check" className="mt-1 size-4 text-teal-600" strokeWidth={2.4} />,
    },
    {
      ...figure.lawyer,
      icon: "scale" as const,
      box: "border-terracotta-600/20 bg-terracotta-100/70",
      badge: "bg-terracotta-600",
      mark: <span aria-hidden="true" className="mt-[9px] me-1.5 ms-1 size-1.5 shrink-0 rounded-full bg-terracotta-600" />,
    },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:items-start sm:gap-4">
      {groups.map((group, i) => (
        <div key={i} className={`rounded-2xl border p-5 sm:p-6 ${group.box}`}>
          <div className="flex items-center gap-3">
            <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full text-white ${group.badge}`}>
              <Icon name={group.icon} className="size-5" strokeWidth={2.2} />
            </span>
            <p className="text-[16px] leading-6 font-semibold text-balance text-navy-900">{group.title}</p>
          </div>
          <ul className="mt-4 space-y-2.5">
            {group.items.map((item, j) => (
              <li key={j} className="flex gap-2.5 text-[15px] leading-6 text-slate-700">
                {group.mark}
                <span className="min-w-0">
                  <GuideText text={item} locale={locale} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// ── The small drawings ───────────────────────────────────────────────────────

/** The ones that point somewhere, mirrored in RTL. */
const directional = new Set<FigureIcon>(["plane", "send"]);

/**
 * Who an affidavit is signed in front of, after what it is: a quiet label, then
 * each of them on its own line, with its drawing beside it. Hidden
 * punctuation makes it read as one sentence without its layout (to search
 * engines, AI crawlers and screen readers): "Signed in front of one of these:
 * Israeli notary, Their country's consul in Israel."
 */
export function ConfirmedBy({ by, label, className = "" }: { by: Confirmer[]; label: string; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[13.5px] leading-5 font-medium text-slate-500">
        <span className="sr-only"> </span>
        {label}
      </p>
      <ul className="mt-2 space-y-1.5">
        {by.map((who, i) => (
          <li key={i} className="flex items-center gap-2">
            <IconMark name={who.icon} />
            <span className="text-[15px] leading-6 font-medium text-navy-900">
              <span className="sr-only">{i > 0 ? ", " : " "}</span>
              {who.label}
              {i === by.length - 1 && <span className="sr-only">.</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The words before who an affidavit is signed in front of: for one of them, or a choice. */
export function signedBeforeLabel(locale: Locale, count: number) {
  const words = getGuides(locale).labels.signedBefore;
  return count > 1 ? words.many : words.one;
}

/** A small drawing on its own, without its tile, cropped to the drawing. */
function IconMark({ name }: { name: FigureIcon }) {
  return (
    <svg
      viewBox="6 6 36 36"
      aria-hidden="true"
      className={`pointer-events-none size-6 shrink-0 select-none ${directional.has(name) ? "flip-rtl" : ""}`}
    >
      {icons[name]}
    </svg>
  );
}

export function IconTile({ name, className }: { name: FigureIcon; className: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`pointer-events-none shrink-0 select-none ${directional.has(name) ? "flip-rtl " : ""}${className}`}
    >
      <rect width="48" height="48" rx="13" fill="#e9f4f1" />
      <rect x="0.5" y="0.5" width="47" height="47" rx="12.5" fill="none" stroke={C.teal} strokeOpacity="0.14" />
      {icons[name]}
    </svg>
  );
}

/** A plane seen from above, nose toward +x, centered near (27, 24). */
const planeShape = (
  <>
    <path d="M14 24c0-1.4 1-2.4 2.4-2.4H36c2.2 0 4.4 1.1 4.4 2.4s-2.2 2.4-4.4 2.4H16.4C15 26.4 14 25.4 14 24Z" fill={C.navy} />
    <path d="M29 22 22.5 11.5h-3L24 22ZM29 26l-6.5 10.5h-3L24 26Z" fill={C.navy} />
    <path d="M18.5 22.2 14.5 17h-2l2 5.2ZM18.5 25.8 14.5 31h-2l2-5.2Z" fill={C.navy} />
    <rect x="33" y="23.2" width="3.4" height="1.6" rx="0.8" fill={C.amber} stroke="none" />
  </>
);

const heart = "M22 35.5c-.6-.4-11-6.6-11-14.2A5.9 5.9 0 0 1 22 18.4a5.9 5.9 0 0 1 11 2.9c0 7.6-10.4 13.8-11 14.2Z";

const icons: Record<FigureIcon, ReactNode> = {
  // A lawyer: head and shoulders, a white collar and a tie.
  lawyer: (
    <>
      <circle cx="24" cy="15" r="6" fill={C.navy} />
      <path d="M11 39v-4.5a8.5 8.5 0 0 1 8.5-8.5h9a8.5 8.5 0 0 1 8.5 8.5V39Z" fill={C.navy} />
      <path d="M19.8 26 24 31.2l4.2-5.2Z" fill="#fff" />
      <path d="M23 30.4h2l1 6.2-2 2.2-2-2.2Z" fill={C.amber} />
    </>
  ),
  // A court: the scales of justice.
  court: (
    <>
      <rect x="23" y="12" width="2.2" height="23" rx="1.1" fill={C.navy} />
      <rect x="10" y="14.6" width="28" height="2.2" rx="1.1" fill={C.navy} />
      <circle cx="24.1" cy="11.5" r="2.4" fill={C.amber} />
      <path d="m13 16.6-4.4 10.4M13 16.6l4.4 10.4M35 16.6l-4.4 10.4M35 16.6l4.4 10.4" stroke={C.navy} strokeWidth="1" strokeLinecap="round" />
      <path d="M7.6 27h10.8a5.4 5.4 0 0 1-10.8 0Z" fill={C.amber} />
      <path d="M29.6 27h10.8a5.4 5.4 0 0 1-10.8 0Z" fill={C.teal} />
      <rect x="16" y="35" width="16" height="3.4" rx="1.7" fill={C.navy} />
    </>
  ),
  // A notary's rubber stamp, and its print.
  stamp: (
    <>
      <circle cx="24" cy="10.5" r="4.4" fill={C.navy} />
      <rect x="21.6" y="13.5" width="4.8" height="8.5" rx="1.2" fill={C.navy} />
      <rect x="13" y="21.5" width="22" height="6" rx="2" fill={C.navy} />
      <rect x="14.5" y="27.5" width="19" height="2.8" rx="1" fill={C.amber} />
      <rect x="11" y="33.5" width="26" height="7" rx="1.6" stroke={C.teal} strokeWidth="1.4" fill="none" />
      <rect x="15" y="36.3" width="18" height="1.4" rx="0.7" fill={C.teal} />
    </>
  ),
  // A document as issued: signed, with a stamp.
  document: (
    <>
      <rect x="11" y="8" width="26" height="32" rx="3" fill="#fff" stroke={C.line} strokeWidth="1.2" />
      <rect x="15" y="13" width="17" height="2.4" rx="1.2" fill={C.navy} />
      <g fill={C.slate300}>
        <rect x="15" y="18.5" width="14" height="1.8" rx="0.9" />
        <rect x="15" y="23" width="11" height="1.8" rx="0.9" />
      </g>
      <path d="M15.5 33.5c1.8-2.8 3 1.2 4.8-.5s2.3-1.9 3.8.1" fill="none" stroke={C.navy800} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="30.5" cy="32" r="3.8" fill="none" stroke={C.amber} strokeWidth="1.6" />
    </>
  ),
  // A document with its apostille stapled on behind it.
  attached: (
    <>
      <g transform="rotate(9 30 25)">
        <rect x="19" y="11" width="21" height="28" rx="2.5" fill="#fff" stroke={C.line} strokeWidth="1.2" />
        <circle cx="29.5" cy="30.5" r="5.2" fill={C.amber} />
        <path d={star(29.5, 30.8, 2.9)} fill="#fff" />
      </g>
      <rect x="8.5" y="9" width="21" height="28.5" rx="2.5" fill="#fff" stroke={C.line} strokeWidth="1.2" />
      <rect x="12.5" y="14.5" width="11" height="2.2" rx="1.1" fill={C.navy} />
      <g fill={C.slate300}>
        <rect x="12.5" y="19.5" width="13" height="1.8" rx="0.9" />
        <rect x="12.5" y="24" width="9" height="1.8" rx="0.9" />
        <rect x="12.5" y="28.5" width="11" height="1.8" rx="0.9" />
      </g>
      <path d="M22.5 11.2h8.5" stroke={C.teal} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M22.5 11.2v2.2M31 11.2v2.2" stroke={C.teal700} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  // A parent and a child, side by side.
  family: (
    <>
      <circle cx="18.5" cy="14.5" r="5.2" fill={C.navy} />
      <path d="M9.5 38v-7.5a9 9 0 0 1 18 0V38Z" fill={C.navy} />
      <circle cx="32" cy="21.5" r="4" fill={C.amber} />
      <path d="M25.2 38v-4.8a6.8 6.8 0 0 1 13.6 0V38Z" fill={C.amber} />
      <path d="M8 38.5h32" stroke={C.teal} strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  // An apostille on a screen: the electronic kind.
  screen: (
    <>
      <rect x="7" y="10" width="34" height="23.5" rx="3" fill={C.navy} />
      <rect x="10" y="13" width="28" height="17.5" rx="1.5" fill="#fff" />
      <circle cx="24" cy="21.8" r="5.8" fill={C.amber} />
      <circle cx="24" cy="21.8" r="4" fill="none" stroke="#fff" strokeWidth="0.9" strokeDasharray="1.1 1.3" />
      <path d={star(24, 22, 2.4)} fill="#fff" />
      <path d="M21 33.5h6l1.2 4h-8.4Z" fill={C.navy} />
      <rect x="16" y="37.3" width="16" height="2.6" rx="1.3" fill={C.navy} />
    </>
  ),
  home: (
    <>
      <path d="M15 24.5 24 17l9 7.5V35a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2Z" fill={C.navy} />
      <path d="M11.5 26.5 24 16l12.5 10.5" fill="none" stroke={C.amber} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21.5 37v-5a2.5 2.5 0 0 1 5 0v5Z" fill={C.teal100} />
    </>
  ),
  consulate: (
    <>
      <path d="M24 6.5v6" stroke={C.navy} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M24.7 6.5h6.3l-1.6 2 1.6 2h-6.3Z" fill={C.amber} />
      <path d="M10.5 19.5 24 12.5l13.5 7Z" fill={C.navy} stroke={C.navy} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="12" y="20.5" width="24" height="2.6" rx="0.8" fill={C.navy} />
      {[15, 21, 27, 33].map((x) => (
        <rect key={x} x={x - 1.5} y="24.5" width="3" height="8.5" rx="0.6" fill={C.teal} />
      ))}
      <rect x="10.5" y="34" width="27" height="3.5" rx="1" fill={C.navy} />
    </>
  ),
  seal: (
    <>
      <path d="M18.5 28 15 39.5l4.6-1.8 2.9 3.8 2.3-11Z" fill={C.teal} />
      <path d="M29.5 28 33 39.5l-4.6-1.8-2.9 3.8-2.3-11Z" fill={C.teal700} />
      <circle cx="24" cy="21" r="11.5" fill={C.amber} />
      <circle cx="24" cy="21" r="8.2" fill="none" stroke="#fff" strokeWidth="1.3" strokeDasharray="1.4 1.8" />
      <path d={star(24, 21.5, 5)} fill="#fff" />
    </>
  ),
  chain: (
    <g fill="none" strokeWidth="3.2" transform="rotate(-40 24 24)">
      <rect x="5" y="20" width="15" height="8" rx="4" stroke={C.navy} />
      <rect x="16.5" y="20" width="15" height="8" rx="4" stroke={C.teal} />
      <rect x="28" y="20" width="15" height="8" rx="4" stroke={C.navy} />
    </g>
  ),
  plane: (
    <g transform="rotate(-28 24 24) translate(-3 0)">
      <path d="M5 24h7" stroke={C.teal} strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 3.6" />
      {planeShape}
    </g>
  ),
  translation: (
    <>
      <rect x="8.5" y="9.5" width="19" height="24" rx="3" fill={C.navy} />
      <g fill="#fff" fillOpacity="0.5">
        <rect x="12" y="14" width="12" height="2" rx="1" />
        <rect x="12" y="18.5" width="9" height="2" rx="1" />
        <rect x="12" y="23" width="11" height="2" rx="1" />
      </g>
      <rect x="20.5" y="15.5" width="19" height="24" rx="3" fill="#fff" stroke={C.teal} strokeWidth="1.6" />
      <rect x="24" y="21" width="12" height="2" rx="1" fill={C.teal} />
      <g fill={C.slate300}>
        <rect x="24" y="25.5" width="9" height="2" rx="1" />
        <rect x="24" y="30" width="11" height="2" rx="1" />
        <rect x="24" y="34.5" width="7" height="2" rx="1" />
      </g>
      <path d="M31 6.5a7.5 7.5 0 0 1 7.5 7M35.8 11.6l2.7 2.4 2.4-2.8" fill="none" stroke={C.amber} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  forms: (
    <>
      <rect x="12" y="10" width="24" height="30" rx="3.5" fill={C.navy} />
      <rect x="15" y="14.5" width="18" height="22.5" rx="1.8" fill="#fff" />
      <rect x="19" y="8" width="10" height="5.5" rx="2" fill={C.amber} />
      <path d="m17.6 20.4 1.4 1.4 2.6-2.8M17.6 26.4l1.4 1.4 2.6-2.8" fill="none" stroke={C.teal} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <g fill={C.slate300}>
        <rect x="23.5" y="19.8" width="7" height="1.8" rx="0.9" />
        <rect x="23.5" y="25.8" width="7" height="1.8" rx="0.9" />
        <rect x="17.6" y="31.8" width="13" height="1.8" rx="0.9" />
      </g>
    </>
  ),
  passport: (
    <g transform="rotate(-8 24 24)">
      <rect x="16" y="10" width="19" height="28" rx="3" fill="#fff" stroke={C.line} />
      <rect x="13" y="9" width="19" height="28" rx="3" fill={C.navy} />
      <g fill="none" stroke={C.amber}>
        <circle cx="22.5" cy="19.5" r="4.6" strokeWidth="1.3" />
        <ellipse cx="22.5" cy="19.5" rx="2" ry="4.6" strokeWidth="1.1" />
        <path d="M17.9 19.5h9.2" strokeWidth="1.1" />
      </g>
      <rect x="18.5" y="28" width="8" height="1.6" rx="0.8" fill={C.amber} fillOpacity="0.75" />
    </g>
  ),
  hearts: (
    <>
      <path d={heart} fill={C.teal} transform="translate(-1 1)" />
      <path d={heart} fill={C.amber} stroke="#e9f4f1" strokeWidth="3.6" transform="translate(19 5) scale(0.55)" />
    </>
  ),
  certificate: (
    <>
      <rect x="10" y="9" width="26" height="29" rx="3" fill="#fff" stroke={C.line} strokeWidth="1.2" />
      <rect x="14" y="14" width="18" height="2.4" rx="1.2" fill={C.navy} />
      <g fill={C.slate300}>
        <rect x="14" y="19.5" width="14" height="1.8" rx="0.9" />
        <rect x="14" y="24" width="11" height="1.8" rx="0.9" />
      </g>
      <path d="M31.5 35l-2 7 3-1.3 2 2.3 1-7.4Z" fill={C.teal} />
      <path d="M37.5 35l2 7-3-1.3-2 2.3-1-7.4Z" fill={C.teal700} />
      <circle cx="34.5" cy="32" r="6" fill={C.amber} />
      <path d={star(34.5, 32.3, 3.2)} fill="#fff" />
    </>
  ),
  shield: (
    <>
      <path d="M24 8.5 36 13v9.5c0 8-5.2 13.4-12 16-6.8-2.6-12-8-12-16V13Z" fill={C.navy} />
      <path d="M24 8.5 36 13v9.5c0 8-5.2 13.4-12 16Z" fill="#fff" fillOpacity="0.07" />
      <path d="m18.8 23.6 3.6 3.6 7-7.2" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  rejected: (
    <>
      <rect x="11" y="9" width="22" height="29" rx="3" fill="#fff" stroke={C.line} strokeWidth="1.2" />
      <rect x="15" y="14" width="12" height="2.4" rx="1.2" fill={C.navy} />
      <g fill={C.slate300}>
        <rect x="15" y="19.5" width="14" height="1.8" rx="0.9" />
        <rect x="15" y="24" width="10" height="1.8" rx="0.9" />
      </g>
      <circle cx="33" cy="33" r="8.5" fill="#fff" />
      <circle cx="33" cy="33" r="7" fill={C.terracotta} />
      <path d="M30.2 30.2l5.6 5.6M35.8 30.2l-5.6 5.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  send: (
    <>
      <path d="M6.5 32h5M9.5 37h4" stroke={C.slate300} strokeWidth="2" strokeLinecap="round" />
      <path d="M8 22.5 40 9 22.5 29Z" fill={C.teal} />
      <path d="M22.5 29 40 9 30 38.5Z" fill={C.teal700} />
      <path d="M22.5 29 23 37.5 26.8 33.4Z" fill={C.navy} />
    </>
  ),
  // A document, and a "+" for the ones a couple's own case adds.
  more: (
    <>
      <rect x="11" y="9" width="23" height="29" rx="3" fill="#fff" stroke={C.line} strokeWidth="1.2" />
      <rect x="15" y="14" width="15" height="2.4" rx="1.2" fill={C.navy} />
      <g fill={C.slate300}>
        <rect x="15" y="19.5" width="12" height="1.8" rx="0.9" />
        <rect x="15" y="24" width="9" height="1.8" rx="0.9" />
      </g>
      <circle cx="33.5" cy="33" r="7" fill={C.teal} />
      <path d="M33.5 29.5v7M30 33h7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  talk: (
    <>
      <path d="M9 13.5a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6.5a4 4 0 0 1-4 4h-7.5l-5.2 4.2v-4.4A4 4 0 0 1 9 20Z" fill={C.navy} />
      <g fill="#fff" fillOpacity="0.55">
        <circle cx="14.5" cy="16.8" r="1.5" />
        <circle cx="19" cy="16.8" r="1.5" />
        <circle cx="23.5" cy="16.8" r="1.5" />
      </g>
      <path
        d="M39 23.5a4 4 0 0 0-4-4H24a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4h6.5l5 4v-4.2a4 4 0 0 0 3.5-4Z"
        fill="#fff"
        stroke={C.teal}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="24.5" y="24.6" width="10" height="2" rx="1" fill={C.amber} />
      <rect x="24.5" y="28.6" width="6.5" height="2" rx="1" fill={C.slate300} />
    </>
  ),
  hourglass: (
    <>
      <rect x="13" y="8.5" width="22" height="3.2" rx="1.6" fill={C.navy} />
      <rect x="13" y="36.3" width="22" height="3.2" rx="1.6" fill={C.navy} />
      <path
        d="M16.5 11.7h15c0 6.2-5.2 8.4-5.2 12.3s5.2 6.1 5.2 12.3h-15c0-6.2 5.2-8.4 5.2-12.3s-5.2-6.1-5.2-12.3Z"
        fill="#fff"
        stroke={C.navy}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M19.3 15h9.4c-.7 3-3.3 4.4-4.7 6.6-1.4-2.2-4-3.6-4.7-6.6Z" fill={C.amber} />
      <path d="M18.6 35c.9-3.6 3.7-5.6 5.4-5.6s4.5 2 5.4 5.6Z" fill={C.amber} />
      <path d="M24 23.5v5" stroke={C.amber} strokeWidth="1.2" strokeLinecap="round" strokeDasharray="0.1 2" />
    </>
  ),
};
