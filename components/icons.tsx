import type { SVGProps } from "react";

// Line icons, one stroke weight throughout. Directional icons carry the
// `flip-rtl` class so they mirror in right-to-left locales.

const paths = {
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 8-8M16 7l2 2M14 9l2 2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.6 6.6C4.5 7.9 2.9 10 2 12c1 2.5 5 7 10 7 1.8 0 3.4-.6 4.8-1.4" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  building: (
    <>
      <path d="M4 20h16M6 20V9l6-4 6 4v11" />
      <path d="M10 20v-5h4v5M9 11h.01M15 11h.01" />
    </>
  ),
  chat: (
    <path d="M5 18.5 3.5 21l.8-3.6A8 8 0 1 1 7 19.4" />
  ),
  scale: (
    <>
      <path d="M12 4v16M8 20h8M5 8h14" />
      <path d="m5 8-3 6a3 3 0 0 0 6 0L5 8ZM19 8l-3 6a3 3 0 0 0 6 0l-3-6Z" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.8 2.8L16 10" />
    </>
  ),
  /** The logo's "V" in its rounded square, as a line icon: marks the document check. */
  visamo: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M8 9.2 12 15.8l4-6.6" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 2.5 20h19L12 3.5Z" />
      <path d="M12 10v4.5M12 17.5h.01" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6 6 18" />,
  /** An exclamation mark in a circle: `info`'s counterpart for something to act on. */
  alertCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5M12 16h.01" />
    </>
  ),
  minus: <path d="M6 12h12" />,
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  // A page with a filled "PDF" label; the letters are cut out in white.
  pdf: (
    <>
      <path d="M7 11.5V5a2 2 0 0 1 2-2h6.5L20 7.5V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2" />
      <path d="M15.5 3v4.5H20" />
      <rect x="2.5" y="11.5" width="14" height="8" rx="1.5" fill="currentColor" />
      <g stroke="white" strokeWidth={1.1}>
        <path d="M4.6 18v-5h1.3a1.4 1.4 0 0 1 0 2.8H4.6" />
        <path d="M8.4 18v-5h.9a2.5 2.5 0 0 1 0 5Z" />
        <path d="M14.4 13h-2.1v5M12.3 15.5h1.7" />
      </g>
    </>
  ),
  // A link that leaves the site. Not mirrored in RTL: it points out of the page, not along the text.
  external: <path d="M14 4h6v6M20 4l-9 9M18 13.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5.5" />,
  guide: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
      <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5M9 8h7M9 11.5h5" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.4-4.4" />
    </>
  ),
  folder: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M8 14h8" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 14.5a6.5 6.5 0 0 1 3 5.5" />
    </>
  ),
  download: <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />,
  receipt: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" />
      <path d="M8 8h.01" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  /** A list of events: points on a line, an entry by each. */
  timeline: (
    <>
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="12" r="2" />
      <circle cx="6" cy="19" r="2" />
      <path d="M6 7v3M6 14v3M11 5h9M11 12h9M11 19h6" />
    </>
  ),
  refresh: (
    <>
      <path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5" />
      <path d="M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2" />
      <path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" />
    </>
  ),
  pen: <path d="M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L15.5 4.5Z" />,
  arrowDown: <path d="M12 5v14m0 0-5-5m5 5 5-5" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  sparkle: (
    <>
      <path d="M11 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5Z" />
      <path d="M18.5 15v5M16 17.5h5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  compose: (
    <>
      <path d="M11 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13" />
      <path d="M17.6 3.9a1.9 1.9 0 0 1 2.7 2.7L12.5 14.4 9 15l.6-3.5 8-7.6Z" />
    </>
  ),
  more: (
    <>
      <circle cx="5.5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="18.5" cy="12" r="1" />
    </>
  ),
  upload: <path d="M12 15.5V4M7.5 8.5 12 4l4.5 4.5M4.5 15v4.5h15V15" />,
  share: (
    <>
      <path d="M12 14V3.5M8 7.5l4-4 4 4" />
      <path d="M8.5 10.5h-2a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  // The documents page's groups by type (`plane`, below, for the ones done after arriving).
  idCard: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10.5" r="2" />
      <path d="M6 15.5a3 3 0 0 1 6 0M14.5 10h3.5M14.5 13.5h3.5" />
    </>
  ),
  heart: (
    <path d="M12 20.5S3.5 15.5 3.5 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2.5c0 6-8.5 11-8.5 11Z" />
  ),
  /** A certificate with its seal. */
  certificate: (
    <>
      <path d="M13 20H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6" />
      <path d="M8 8h8M8 12h4" />
      <circle cx="17" cy="15" r="2.5" />
      <path d="m15.6 17.1-.6 3.9 2-1 2 1-.6-3.9" />
    </>
  ),
  // The certificate, simpler: one line of text and a solid seal, to read at 16px.
  visa: (
    <>
      <path d="M10.5 19.5H6.5a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V8.5" />
      <path d="M8.5 8.5h6" />
      <circle cx="16.5" cy="14" r="3" fill="currentColor" />
      <path d="m14.8 17-.6 4.5 2.3-1.3 2.3 1.3-.6-4.5Z" fill="currentColor" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M6 9.5V20h12V9.5M10 20v-5.5h4V20" />
    </>
  ),
  /** A wallet, its clasp at the side. */
  wallet: (
    <>
      <path d="M19 8V6.5A1.5 1.5 0 0 0 17.5 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H5.5A1.5 1.5 0 0 1 4 6.5" />
      <path d="M20 12h-3.5a1.5 1.5 0 0 0 0 3H20" />
      <path d="M16.5 13.5h.01" />
    </>
  ),
  /** A form on a clipboard. */
  form: (
    <>
      <rect x="9" y="2.5" width="6" height="3.5" rx="1" />
      <path d="M9 4.5H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-2" />
      <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" />
    </>
  ),
  /** A baby's face, with a curl. */
  child: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 5c0 1.6 1 2.5 2.4 2.5M9.5 12.5h.01M14.5 12.5h.01M9.8 16a3 3 0 0 0 4.4 0" />
    </>
  ),
  gear: (
    <>
      <path d="M10.4 4.9 10.7 2.6 13.3 2.6 13.6 4.9 15.9 5.8 17.7 4.4 19.6 6.3 18.2 8.1 19.1 10.4 21.4 10.7 21.4 13.3 19.1 13.6 18.2 15.9 19.6 17.7 17.7 19.6 15.9 18.2 13.6 19.1 13.3 21.4 10.7 21.4 10.4 19.1 8.1 18.2 6.3 19.6 4.4 17.7 5.8 15.9 4.9 13.6 2.6 13.3 2.6 10.7 4.9 10.4 5.8 8.1 4.4 6.3 6.3 4.4 8.1 5.8Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" />
    </>
  ),
} as const;

const directional = {
  arrow: <path d="M5 12h14m0 0-5-5m5 5-5 5" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  logout: <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 16l4-4-4-4M20 12H10" />,
  /** A winding path to where it ends: the couple's process, like its page. */
  path: (
    <>
      <circle cx="5.5" cy="5" r="2.2" />
      <path d="M7.7 5h8.8a3.5 3.5 0 0 1 0 7h-9a3.5 3.5 0 0 0 0 7h8.8" />
      <circle cx="18.5" cy="19" r="2.4" fill="currentColor" />
    </>
  ),
  /** Flying forward: arriving. */
  plane: (
    <path d="M17.8 4.8 14 8.6 5.5 6.5 4 8l7 4-3 3-2.5-.5L4 16l3.5 1.5L9 21l1.5-1.5L10 17l3-3 4 7 1.5-1.5-2.1-8.5 3.8-3.8a1.6 1.6 0 0 0-2.4-2.4Z" />
  ),
} as const;

export type IconName = keyof typeof paths | keyof typeof directional;

export function Icon({
  name,
  className = "size-5",
  ...props
}: { name: IconName } & SVGProps<SVGSVGElement>) {
  const isDirectional = name in directional;
  const content = isDirectional
    ? directional[name as keyof typeof directional]
    : paths[name as keyof typeof paths];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`${isDirectional ? "flip-rtl " : ""}shrink-0 ${className}`}
      {...props}
    >
      {content}
    </svg>
  );
}

export function isIconName(value: string): value is IconName {
  return value in paths || value in directional;
}
