import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";
import { languageName, regionInSentence } from "@/i18n/format";
import { format, type Messages } from "@/i18n/messages";
import type { DocumentId } from "./documents/catalog";
import { certificationFor, type Issuer } from "./documents/certification";
import type { Point } from "./documents/points";
import { ARABIC, legalizationOf, USUAL_CHAIN } from "./documents/countries";
import { languagesOf, routeOf, type TranslationRoute } from "./documents/languages";
import type { Step } from "./documents/steps";

// A document's steps (lib/documents/steps.ts) in words: the documents page
// shows them, and the chat and the check get them in English.

type Labels = Messages["app"]["documentsPage"];

/**
 * A step's full text: a lead sentence, points (numbered when their order
 * matters, like a chain of signatures), and a closing sentence. Any can be
 * left out.
 */
export type StepDetailsPart = { lead?: string; points?: string[]; numbered?: boolean; end?: string };

/**
 * A step's full text: one part, or several in a row (`parts`, after it), and
 * what to do otherwise (`otherwise`), set apart under a heading: a
 * translation's, in a language other than the one assumed.
 */
export type StepDetails = StepDetailsPart & { parts?: StepDetailsPart[]; otherwise?: { heading: string; points: string[]; end?: string } };

const prose = (text: string): StepDetails => ({ lead: text });
/** A text written as lines, one point each. */
const pointsOf = (text: string): StepDetails => ({ points: text.split("\n") });

/**
 * What a country's entry in issuers.ts says, in words (app.documentsPage.issuers.<document>.<country>).
 * `detailsEverMarried`: in place of `details`, for a foreign partner who was ever married, where the
 * country issues another document then (the Philippines: an Advisory on Marriages, not a CENOMAR).
 */
type CountryTexts = { office?: string; details?: string; detailsEverMarried?: string; apostilleBy?: string; apostilleDetails?: string };

function countryTexts(t: Labels, id: DocumentId, from: Issuer | undefined): CountryTexts | undefined {
  if (!from) return undefined;
  return (t.issuers as Partial<Record<string, Partial<Record<string, CountryTexts>>>>)[id]?.[from];
}

/** The general text, after what's particular to the country, if there is any. */
const withCountry = (particular: string | undefined, general: string): StepDetails =>
  particular ? { lead: particular, end: general } : prose(general);

/** The issuing country's name, as it reads in a sentence: a region, or Utah for an online marriage. */
function placeName(from: Exclude<Issuer, null>, t: Labels, locale: Locale) {
  return from === "utah" ? t.steps.utah : regionInSentence(from, locale);
}

/** A signature in words: the line under its title, its full text, and the whole requirement as one sentence. */
type Said = { text: string; details: string; sentence: string };

/**
 * The document's own signing line and full text, where it has them: the
 * landlord's, or by its points, where they change who signs (AS/6 without the
 * foreign partner's declaration, which is a document of its own then).
 */
function signingFor(step: Extract<Step, { kind: "sign" }>, id: DocumentId, points: readonly Point[], t: Labels): Said | undefined {
  const own = t.steps.signingFor as Partial<Record<string, Said>>;
  if (step.by === "landlord") return own.landlordAffidavit;
  if (id === "statusApplicationMarried" && !points.includes("as6ForeignDeclaration")) return own[`${id}IsraeliOnly`];
  return own[id];
}

/** A signature's line and its full text: the document's own, or who confirms it. */
function signingText(step: Extract<Step, { kind: "sign" }>, id: DocumentId, points: readonly Point[], t: Labels): Said {
  return (
    signingFor(step, id, points, t) ?? {
      text: t.steps.signing[step.before],
      details: t.steps.signingDetails[step.before],
      sentence: t.steps.signingSentence[step.before],
    }
  );
}

/**
 * What the case adds to a step's words: what the item has to show
 * (points.ts), and the partners' names, for a step they do themselves.
 */
export type StepCase = { points?: readonly Point[]; foreign?: string; israeli?: string; foreignInIsrael?: boolean };

/**
 * Who an affidavit about the civil status is signed in front of, by where the foreign partner is:
 * in Israel, only the options there; abroad (or not known), all of them.
 */
const affidavitWhere = (c: StepCase) => (c.foreignInIsrael ? "inIsrael" : "abroad");

/**
 * What to do with a document an affidavit can replace (`affidavitInstead`), for the couple's case:
 * the card's title for it ("Can't get this document?"), and its text under it.
 */
export const affidavitInsteadText = (t: Labels, c: StepCase = {}) => ({
  title: t.affidavitInstead.title,
  text: t.affidavitInstead[affidavitWhere(c)],
});

/** The same in one line, for the chat's and the check's view of a document. */
export function affidavitInsteadInWords(t: Labels, c: StepCase = {}) {
  const { title, text } = affidavitInsteadText(t, c);
  return `${title} ${text}`;
}

/** What a step is, as the short title over its line: "Where to get it", "Apostille". */
export type StepLabel = keyof Labels["steps"]["labels"];

function labelOf(step: Step): StepLabel {
  switch (step.kind) {
    case "authenticate":
      switch (step.certification.authentication) {
        case "apostille":
        case "utahApostille":
          return "apostille";
        case "legalization":
          return "legalization";
        default:
          return "certification";
      }
    case "signByEmail":
      return "sign";
    default:
      return step.kind;
  }
}

/** The step's title, its line under it, and the full text behind the line. */
export function stepText(
  step: Step,
  id: DocumentId,
  t: Labels,
  locale: Locale,
  c: StepCase = {},
): { label: string; text: string; details?: StepDetails } {
  return { label: t.steps.labels[labelOf(step)], ...stepLine(step, id, t, locale, c) };
}

/** The line goes on from the title, so it says only what the title doesn't: "From Germany" under "Apostille". */
function stepLine(
  step: Step,
  id: DocumentId,
  t: Labels,
  locale: Locale,
  c: StepCase,
): { text: string; details?: StepDetails } {
  const { points = [], foreign = "", israeli = "" } = c;
  const s = t.steps;
  switch (step.kind) {
    case "obtain": {
      // Named after the office that issues it, where the country's is known.
      const c = countryTexts(t, id, step.from);
      // The civil status's points say whether they were ever married: anything but single now.
      const everMarried = points.length > 0 && !points.includes("statusNowSingle");
      const details = (everMarried && c?.detailsEverMarried) || c?.details;
      return {
        text: c?.office
          ? capitalize(format(s.obtainFrom, { office: c.office }), locale)
          : format(s.obtain, { country: placeName(step.from, t, locale) }),
        // A file has no paper original: the general advice about one doesn't apply.
        details: step.electronic && details ? prose(details) : withCountry(details, s.obtainDetails),
      };
    }
    case "authenticate": {
      const { authentication, exemptIfIssuedUntil } = step.certification;
      const country = step.from ? placeName(step.from, t, locale) : "";
      const c = countryTexts(t, id, step.from);
      const said = (() => {
        switch (authentication) {
          case "apostille":
            return {
              text: c?.apostilleBy ? format(s.apostilleFrom, { authority: c.apostilleBy }) : format(s.apostille, { country }),
              details: withCountry(c?.apostilleDetails, s.apostilleDetails),
            };
          case "utahApostille":
            return { text: s.utahApostille, details: prose(s.apostilleDetails) };
          case "legalization": {
            // The line names the country, and the third country it goes through, or the one whose
            // Israeli embassy serves it, if there's one; the full text, its offices in order: the
            // country's own where they're known, the usual ones otherwise.
            const via = step.via ? regionInSentence(step.via, locale) : "";
            const mission = step.mission ? regionInSentence(step.mission, locale) : "";
            const offices = [c?.office ?? s.issuingOffice, ...chainOffices(step, t, locale)];
            return {
              text: via
                ? format(s.legalizationVia, { country, via })
                : mission
                  ? format(s.legalizationMission, { country, mission })
                  : format(s.legalization, { country }),
              details: {
                lead: step.chain ? s.legalizationLead : s.legalizationUsualLead,
                points: offices.map((office) => capitalize(office, locale)),
                numbered: true,
                end: via
                  ? format(s.legalizationViaEnd, { country, via })
                  : mission
                    ? format(s.legalizationMissionEnd, { country, mission })
                    : format(s.legalizationEnd, { country }),
              },
            };
          }
          default:
            return { text: s.dependsOnCountry, details: prose(s.dependsOnCountryDetails) };
        }
      })();
      // The exemption goes in the full text, after the rest, so the line stays short.
      if (!exemptIfIssuedUntil) return said;
      const exemption = { lead: format(s.exemptIfIssuedUntil, { year: exemptIfIssuedUntil }) };
      return { ...said, details: { ...said.details, parts: [...(said.details.parts ?? []), exemption] } };
    }
    case "send":
      return { text: s.send, details: prose(s.sendDetails) };
    case "translate":
      return step.level === "self"
        ? { text: s.translateSelf, details: pointsOf(s.translateSelfDetails) }
        : translationText(step, t, locale);
    case "sign": {
      const { text, details } = signingText(step, id, points, t);
      return { text: format(text, { israeli, foreign }), details: prose(format(details, { israeli, foreign })) };
    }
    case "signByEmail":
      return {
        text: format(s.signByEmail.text, { name: foreign }),
        details: prose(format(s.signByEmail.details, { name: foreign, israeli })),
      };
    case "affidavit":
      // In place of a document the country doesn't issue: what the country has, then who signs it.
      return { text: s.affidavit, details: withCountry(countryTexts(t, id, step.from)?.details, s.affidavitDetails[affidavitWhere(c)]) };
  }
}

/** An office's name as the start of a line: "the registry office" → "The registry office". */
const capitalize = (text: string, locale: Locale) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

type Translate = Extract<Step, { kind: "translate" }>;

/** The document's assumed languages, by how each is translated, in that order: English, a notary in Israel, abroad. */
function byRoute(step: Translate): Map<TranslationRoute, string[]> {
  const routes = new Map<TranslationRoute, string[]>([["english", []], ["notary", []], ["abroad", []]]);
  for (const language of languagesOf(step.from, step.english)) routes.get(routeOf(language))!.push(language);
  for (const [route, languages] of routes) if (languages.length === 0) routes.delete(route);
  return routes;
}

/** Languages by name, as alternatives: "German, French or Italian". */
function languageList(languages: readonly string[], locale: Locale) {
  return new Intl.ListFormat(locales[locale].intlLocale, { type: "disjunction" }).format(
    languages.map((language) => languageName(language, locale)),
  );
}

/**
 * What to do for a document in one of the assumed languages, as a part of the
 * full text: in order, with the reason first. `single`: the only route the
 * card has, whose line already names it.
 */
function routePart(
  route: TranslationRoute,
  languages: readonly string[],
  step: Translate,
  single: boolean,
  t: Labels,
  locale: Locale,
): StepDetailsPart {
  const s = t.steps;
  if (route === "english") return { lead: single ? s.translateEnglishSingle : s.translateEnglishIn };
  const values = { languages: languageList(languages, locale), certification: s.translateCertification[certificationOf(step.from)] };
  if (route === "notary") {
    return {
      lead: format(single ? s.translateNotarySingle : s.translateNotaryIn, values),
      points: [format(s.translateNotaryTranslate, values), s.translateUpload],
      numbered: true,
      end: s.translateNotaryEnd,
    };
  }
  // Where the legalization certifies an English translation with the document (Thailand), it's
  // made before it, and isn't certified on its own.
  const beforeLegalization = !!step.from && step.from !== "utah" && !!legalizationOf(step.from)?.chain.includes("englishTranslation");
  return {
    lead: format(single ? s.translateAbroadSingle : s.translateAbroadIn, values),
    points: beforeLegalization
      ? [s.translateAbroadBeforeLegalization, s.translateUpload]
      : [format(s.translateAbroadTranslate, values), ownCertification(step.from, t), s.translateUpload],
    numbered: true,
    end: s.translateAbroadEnd,
  };
}

/** How the document itself is certified, by its country (certification.ts): what its translation includes. */
const certificationOf = (from: Issuer | undefined): "apostille" | "legalization" =>
  from !== undefined && certificationFor(from).authentication === "legalization" ? "legalization" : "apostille";

/**
 * A notarized translation's line and full text. The app can't see the
 * document's language, so it assumes the issuing country's (languages.ts) and
 * names it: the line says what to do in it, the full text how, step by step,
 * then, set apart, what to do in any other. Where the country can issue it in
 * English, asking for that comes first. Where the country isn't known, or
 * speaks Arabic, each language gets a line instead.
 */
function translationText(step: Translate, t: Labels, locale: Locale): { text: string; details: StepDetails } {
  const s = t.steps;
  const routes = byRoute(step);
  if (routes.size === 0) {
    // No language assumed: the line says what's known (Arabic needs none), the rest is by language.
    const arabic = !!step.from && step.from !== "utah" && ARABIC.has(step.from);
    const points = [s.translateOtherEnglish, s.translateAnyNotary, s.translateOtherAbroad];
    return {
      text: arabic ? s.translateArabicLine : s.translateUnknownLine,
      details: {
        otherwise: arabic
          ? { heading: s.translateOtherHeading, points, end: s.translateUpload }
          : { heading: s.translateByLanguageHeading, points: [s.translateHebrewArabic, ...points], end: s.translateUpload },
      },
    };
  }
  const others = [
    !routes.has("english") && s.translateOtherEnglish,
    !routes.has("notary") && s.translateOtherNotary,
    !routes.has("abroad") && s.translateOtherAbroad,
  ].filter((point): point is string => !!point);
  const otherwise = { heading: s.translateOtherHeading, points: others };
  const part = (route: TranslationRoute, single: boolean) => routePart(route, routes.get(route)!, step, single, t, locale);
  if (step.english === "onRequest") {
    const rest = [...routes.keys()].filter((route) => route !== "english");
    return { text: s.translateInEnglishLine, details: { lead: s.translateInEnglishAsk, parts: rest.map((route) => part(route, false)), otherwise } };
  }
  if (routes.size === 1) {
    const [[route, languages]] = [...routes];
    const text =
      route === "english"
        ? s.translateEnglishLine
        : format(route === "notary" ? s.translateNotarizedLine : s.translateAbroadLine, { languages: languageList(languages, locale) });
    return { text, details: { ...part(route, true), otherwise } };
  }
  return { text: s.translateByLanguageLine, details: { parts: [...routes.keys()].map((route) => part(route, false)), otherwise } };
}

/** A translation made abroad is certified on its own, like the document. */
const ownCertification = (from: Issuer | undefined, t: Labels) =>
  certificationOf(from) === "apostille" ? t.steps.translateAbroadOwnApostille : t.steps.translateAbroadOwnLegalization;

/** A part of a step's full text as one run of sentences. */
const partInWords = (part: StepDetailsPart) => [part.lead, ...(part.points ?? []), part.end].filter(Boolean).join(" ");

/**
 * A notarized translation in words, for the chat's and the check's view of a
 * document: what to do in each assumed language, without the other languages
 * (the check knows the rule for those).
 */
function translationInWords(step: Translate, t: Labels) {
  if (byRoute(step).size === 0) return t.steps.translateAnyFull;
  const { text, details } = translationText(step, t, "en");
  return [`${text}.`, partInWords(details), ...(details.parts ?? []).map(partInWords)].filter(Boolean).join(" ");
}

/**
 * A legalization's offices after the issuing one, in order ("the foreign ministry", "the Israeli
 * embassy"), naming the country and the third country (`via`) where an office is theirs, and where
 * the Israeli embassy is when it's in another country (`mission`).
 */
function chainOffices(step: Extract<Step, { kind: "authenticate" }>, t: Labels, locale: Locale) {
  const country = step.from ? placeName(step.from, t, locale) : "";
  const via = step.via ? regionInSentence(step.via, locale) : "";
  const mission = step.mission ? regionInSentence(step.mission, locale) : "";
  return (step.chain ?? USUAL_CHAIN).map((link) =>
    link === "israeliConsulate" && mission
      ? format(t.steps.israeliConsulateIn, { mission })
      : format(t.steps.chain[link], { country, via }),
  );
}

/**
 * The steps as one line, in English, for the chat's and the check's view of a
 * document: each as its title and line ("Apostille: From Germany"), with the
 * full sentence where the line is short.
 */
export function stepsInWords(steps: readonly Step[], id: DocumentId, t: Labels, c: StepCase = {}): string {
  const say = (step: Step) => {
    const { label, text, details } = stepText(step, id, t, "en", c);
    if (step.kind === "translate") return `${label}: ${step.level === "notarized" ? translationInWords(step, t) : t.steps.translateSelfFull}`;
    if (step.kind === "authenticate" && step.chain) return `${label}: ${text}, in this order: ${chainOffices(step, t, "en").join(t.steps.chainJoin)}`;
    const full = [details?.lead, ...(details?.points ?? []), details?.end].filter(Boolean).join(" ");
    // A signature as the whole requirement in one sentence, then how: split into a title and a line
    // ("Must be signed: In front of an Israeli lawyer."), the check took a lawyer's stamp for a flaw.
    if (step.kind === "sign") {
      const { sentence } = signingText(step, id, c.points ?? [], t);
      return `${format(sentence, { israeli: c.israeli ?? "", foreign: c.foreign ?? "" })}: ${full}`;
    }
    if (step.kind === "signByEmail") return `${format(t.steps.signByEmail.sentence, { name: c.foreign ?? "" })}: ${full}`;
    // Issued only as a file: the line names only the office, so say it, or the check takes the file for a printout.
    if (step.kind === "obtain" && step.electronic) return `${label}: ${text}. ${t.steps.obtainElectronicFull}`;
    // An affidavit's line doesn't say who confirms it: its full text does.
    if (step.kind === "affidavit") return `${label}: ${text}. ${full}`;
    // The former-USSR exemption is in the full text, not the line: say it here too.
    const year = step.kind === "authenticate" ? step.certification.exemptIfIssuedUntil : undefined;
    return year ? `${label}: ${text}. ${format(t.steps.exemptIfIssuedUntil, { year })}` : `${label}: ${text}`;
  };
  return steps.map((step, i) => `${i + 1}. ${say(step)}`).join(" ");
}
