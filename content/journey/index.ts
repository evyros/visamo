import type { Locale } from "@/i18n/config";
import type { CaseDetails } from "@/lib/case-options";
import { profileOf } from "@/lib/documents/facts";
import type { Stage } from "@/lib/stages";
import { VISA_EXEMPT, VISA_EXEMPT_BIOMETRIC_ONLY } from "@/lib/visa-exempt";
import { firstName } from "@/lib/first-name";
import { journeyEn } from "./en";
import { journeyHe } from "./he";
import type { Couple, JourneyTexts, StageText } from "./types";

// One entry per locale; adding a language means adding its file here.
const texts: Record<Locale, JourneyTexts> = { en: journeyEn, he: journeyHe };

/** The files in lib/knowledge the texts come from (journey.test.ts). */
export const journeySources = [
  "process.md",
  "application.md",
  "both-abroad.md",
  "children.md",
  "deposit.md",
  "entry-permit.md",
  "first-appointment.md",
  "former-ussr.md",
  "interview.md",
];

/** A stage's text, for this couple. */
export function stageText(stage: Stage, couple: Couple, locale: Locale): StageText {
  return texts[locale][stage](couple);
}

export function coupleOf(details: CaseDetails, { branch, filed }: Pick<Couple, "branch" | "filed">): Couple {
  const { relationship, israeli, foreign } = details;
  const { facts, countries } = profileOf({ relationship, people: [israeli, foreign] });
  const person = (p: CaseDetails["israeli"]) => ({ name: firstName(p.name) ?? p.name, female: p.gender === "female" });
  return {
    married: facts.married,
    marriedOutsideIsrael: facts.marriedAbroad || facts.marriedOnline,
    sameSex: israeli.gender === foreign.gender,
    permanentResident: facts.israeliPermanentResident,
    start: !facts.foreignAbroad ? "inIsrael" : facts.israeliAbroad ? "bothAbroad" : "partnerAbroad",
    noValidVisa: facts.foreignInIsraelWithoutVisa,
    visaExempt: VISA_EXEMPT_BIOMETRIC_ONLY.has(countries.nationality)
      ? "biometric"
      : VISA_EXEMPT.has(countries.nationality)
        ? "yes"
        : "no",
    nativ: facts.foreignFromFormerUSSR,
    otherParent: facts.otherParentInvolved,
    branch,
    filed,
    israeli: person(israeli),
    foreign: person(foreign),
  };
}
