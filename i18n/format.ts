import { locales, type Locale } from "./config";

// All user-visible numbers, prices and country names go through Intl, so each
// language gets its own symbol position, digits and spacing.

export function formatPrice(amount: number, locale: Locale) {
  return new Intl.NumberFormat(locales[locale].intlLocale, {
    style: "currency",
    currency: "ILS",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** An amount that was paid, to the agora, in its currency (ILS when unknown). */
export function formatAmount(amount: number, currency: string | null, locale: Locale) {
  return new Intl.NumberFormat(locales[locale].intlLocale, {
    style: "currency",
    currency: (currency ?? "ILS").toUpperCase(),
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

/** Country name in the given language, from an ISO 3166 region code. */
export function regionName(region: string, locale: Locale) {
  return (
    new Intl.DisplayNames([locales[locale].intlLocale], { type: "region" }).of(region) ??
    region
  );
}

/**
 * Countries whose English name takes "the" inside a sentence ("for the
 * Philippines"), by the name Intl gives them. A label or title keeps the bare
 * name ("Personal status: Philippines"). Hebrew names carry their own article.
 */
const ENGLISH_WITH_THE = new Set([
  "AE", "BS", "CF", "CK", "DO", "FK", "FO", "GB", "GM", "KM", "KY", "MH", "MP", "MV", "NL", "PH", "PS", "SB",
  "TC", "US", "VG", "VI",
]);

/** A country's name as it reads inside a sentence: with "the" where English needs it ("from the Netherlands"). */
export function regionInSentence(region: string, locale: Locale) {
  const name = regionName(region, locale);
  return locale === "en" && ENGLISH_WITH_THE.has(region) ? `the ${name}` : name;
}

/** A language's name, e.g. "Estonian" (from a BCP 47 code: "et"). */
export function languageName(language: string, locale: Locale) {
  return (
    new Intl.DisplayNames([locales[locale].intlLocale], { type: "language" }).of(language) ??
    language
  );
}

/** A calendar date, e.g. "27 Sept 2026". */
export function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locales[locale].intlLocale, { dateStyle: "medium" }).format(date);
}

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["minute", 60],
  ["hour", 60 * 60],
  ["day", 24 * 60 * 60],
];

/** How long ago, e.g. "5 minutes ago" or "yesterday"; the date itself after a week. */
export function formatAgo(date: Date, locale: Locale, now = new Date()) {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  if (seconds < -7 * 24 * 60 * 60) return formatDate(date, locale);
  const rtf = new Intl.RelativeTimeFormat(locales[locale].intlLocale, { numeric: "auto" });
  if (Math.abs(seconds) < 60) return rtf.format(0, "second");
  const [unit, size] = units.findLast(([, size]) => Math.abs(seconds) >= size)!;
  return rtf.format(Math.round(seconds / size), unit);
}

/** A `yyyy-mm-dd` date as a calendar date, without shifting it by the time zone. */
export function formatDay(day: string, locale: Locale) {
  return new Intl.DateTimeFormat(locales[locale].intlLocale, { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** How far ahead a `yyyy-mm-dd` date is from `today`, e.g. "in 4 days" or "tomorrow". */
export function formatDaysAhead(day: string, today: string, locale: Locale) {
  const days = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  return new Intl.RelativeTimeFormat(locales[locale].intlLocale, { numeric: "auto" }).format(days, "day");
}

/** A `yyyy-mm-dd` date as a calendar page shows it: "30" and "Dec". */
export function calendarPage(day: string, locale: Locale) {
  const date = new Date(`${day}T00:00:00Z`);
  const month = new Intl.DateTimeFormat(locales[locale].intlLocale, { month: "short", timeZone: "UTC" }).format(date);
  return { day: String(date.getUTCDate()), month };
}

/** A moment, e.g. "3 Oct 2026, 14:00", in Israel time: the server runs in UTC, and the couples are in Israel. */
export function formatDateTime(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locales[locale].intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jerusalem",
  }).format(date);
}

/** Today in Israel, `yyyy-mm-dd`, for the models: the server runs in UTC, and the couples are in Israel. */
export function todayInIsrael(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(now);
}

/** A branch's name as the app has it, "Hadera – David Shimoni": the city, then the street. */
export function branchNameParts(name: string) {
  const at = Math.max(name.lastIndexOf(" – "), name.lastIndexOf(" - "));
  return at < 0 ? { city: name, street: "" } : { city: name.slice(0, at), street: name.slice(at + 3) };
}
