import "server-only";
import type { CheckModel } from "@/lib/chat/openrouter";
import { DOCUMENT_ALIASES, type DocumentId } from "./catalog";
import type { Part, Point } from "./points";

// How to check each document: what the document checker (lib/checks) looks
// for in a couple's files. This is Visamo's own knowledge of how documents
// are verified in practice, so it's read by the checker only: never by the
// chat, never in lib/knowledge, never in the browser ("server-only" fails
// the build if a client component imports it).
//
//   required     the minimum requirements. Each one that isn't met is an
//                issue, and the document needs fixing.
//   recommended  what makes the document stronger. These separate "looks
//                good" from "can be improved".
//   maxPages     the most pages one check sends, when the document is
//                usually longer than the default (lib/checks/files.ts).
//   model        "strong" for a document the standard model misreads, such
//                as a scanned form with handwritten ticks and signatures: it
//                costs more a check (lib/chat/openrouter.ts CHECK_MODELS).
//   parts        for a document made of parts uploaded together (form AS/6):
//                each part's own required and recommended lines. Each
//                finding then names its part.
//
// Written in English, for the model. A line can be stricter or more detailed
// than lib/knowledge, but never contradict it. No line checks a document
// against another one (the checker sees one document at a time), or a name
// on it against the name in the file: that's what the couple typed, not
// necessarily the full legal name. Other details from the file are fine.
// Changing this file doesn't change anyone's list, so it needs no catalog
// version.
//
// Every catalog document has an entry, or the build fails. "notYet" is the
// explicit way to put one off: the document has no Check button until its
// check is written. A document whose content depends on the case (points.ts)
// has a function of its points instead.

export type DocumentCheck = {
  required: readonly string[];
  recommended: readonly string[];
  maxPages?: number;
  model?: CheckModel;
  parts?: readonly CheckPart[];
};

/** A part of a document made of several (see points.ts), with its own lines. */
export type CheckPart = {
  part: Part;
  /** What the part is and how to find it, for the model. */
  name: string;
  required: readonly string[];
  recommended: readonly string[];
};

/** Bills of many months, from several providers. */
const BILLS_PAGES = 60;
/** Bank statements of 12 months, from one account or each partner's. */
const STATEMENTS_PAGES = 60;
/** A whole contract with its appendices, or two leases that cover the year. */
const CONTRACT_PAGES = 40;
/** Many documents or single photos, gathered over a year or more. */
const EVIDENCE_PAGES = 40;
/** 12 payslips, with bank statements beside them. */
const INCOME_PAGES = 30;

/**
 * The translation of an official document from abroad (lib/knowledge/certification.md): a
 * notarized translation into Hebrew, by a notary in Israel; or, only for a language no notary in
 * Israel translates, one made abroad into English, with its own certification. The languages
 * notaries in Israel translate are listed in lib/knowledge/translation-languages.md, which every
 * check reads: the line points to it rather than copying it. Any language not on it has none.
 */
const TRANSLATION_REQUIRED =
  "If it isn't in Hebrew, Arabic or English, a translation is uploaded with it, it matches the original, and it translates the document's apostille or legalization too, unless that's in English or includes English. Which translation it needs depends on the document's language, by the knowledge's list of the languages notaries in Israel translate (\"Which languages notaries in Israel translate\"). A language on that list: a notarized translation (תרגום נוטריוני) into Hebrew, made by a notary in Israel, which needs no apostille of its own; a translation made abroad is an issue, even by a notary and with its own apostille. Any other language: no notary in Israel translates it, so the translation is made abroad, into English, by a notary or a certified or sworn translator, and carries its own apostille or, from a country outside the Apostille Convention, its own consular legalization. The apostille or legalization on the original document doesn't cover the translation, even in the same file: one on the document only isn't enough. If a translation made abroad has none of its own, say that in the finding: the document's apostille is there, but it certifies only the original, so the translation needs a second one. A translation's missing certification is a finding of this line, of its own, even when the document's certification is missing too. For such a language, never suggest a translation by a notary in Israel, not even as one option: there's none who can make it. Anything else is an issue: a translation by a translator or a translation agency in Israel, or one a notary only approved; a translation made abroad without its own apostille or legalization, or into any language but English. From Thailand, the foreign ministry's English translation, certified together with the document in its legalization, counts as an English document. An English document needs no translation: offices accept English in practice, and ask for one if they don't.";

/** What an apostille or legalization certifies (lib/knowledge/certification.md, "What's certified"). */
const CERTIFIES_ORIGINAL =
  "Each apostille or legalization certifies the original document it's for, as issued in its own language: it's attached to that document, and certifies the signature of the official or office that issued it. One that certifies only a translation of the document, or a notary's copy of it, isn't enough: the original needs its own. An apostille on a translation made abroad is fine as well, as long as the document has its own.";

/** Where the apostille sits doesn't matter, only that it's with its document (lib/knowledge/certification.md, "Keep them together"). */
const CERTIFICATION_WITH_DOCUMENT =
  "Each apostille or legalization is uploaded with the document it certifies, so it's clear which document each one is for. Whether it comes before or after the document, on top of it or on its back, and whether it's in the same file or a separate photo, doesn't matter: never suggest reordering the pages or merging files.";

/**
 * What to do about a photo that isn't right, whatever it is (lib/knowledge/documents/foreignPhotos.md):
 * new photos from a photo shop or booth, not another try at home or a crop of another photo.
 */
const PHOTO_FIX =
  'When it isn\'t, end the finding with these words: "Misrad Hapnim requires physical passport-format photos taken at a photo shop or photo booth. Upload a scan of the printed photo, or the digital file the shop gives you."';

/** Passport photos, the same for both partners. */
const passportPhoto: DocumentCheck = {
  required: [
    `It is a passport-format photo of one person: the face straight to the camera, head upright, eyes open, with nothing covering the face. A scan of the printed photo and the digital file are both fine. A passport's page, or a photo cropped from one, is not this document: say that it's from the passport. ${PHOTO_FIX}`,
    `It is in color, on a light, plain background. ${PHOTO_FIX}`,
  ],
  recommended: [],
};

/** The line each point adds to a civil-status item's check (see points.ts). */
const civilStatusPoints: Record<Exclude<Point, `as6${string}` | ChildrenPoint>, string> = {
  statusNowSingle:
    "A document of the foreign partner's civil status now, from the country this item is for, issued in the last 6 months, that shows they're single, or that no marriage is registered for them.",
  statusNowDivorced:
    "A document of the foreign partner's civil status now, from the country this item is for, issued in the last 6 months, that shows they're divorced, or that no current marriage is registered for them.",
  statusNowWidowed:
    "A document of the foreign partner's civil status now, from the country this item is for, issued in the last 6 months, that shows they're widowed, or that no current marriage is registered for them.",
  statusNowDivorcedOrWidowed:
    "A document of the foreign partner's civil status now, from the country this item is for, issued in the last 6 months, that shows they're divorced or widowed, or that no current marriage is registered for them.",
  statusNowMarried:
    "A document of the foreign partner's civil status now, from the country this item is for, issued in the last 6 months. It may show them as married, or still as single if the marriage isn't registered in that country: both are fine.",
  statusBeforeSingle:
    "A document of the foreign partner's civil status before the marriage, showing they were single: a civil-status document from before the wedding; a marriage certificate from the foreign partner's country that states their status before the marriage; or a record of the marriages registered for them, issued at any time, that lists no marriage before this one, or none at all. It doesn't have to be from the last 6 months. One document can show both this and their status now.",
  statusBeforeDivorced:
    "A document of the foreign partner's civil status before the marriage, showing they were divorced: a civil-status document from before the wedding; a marriage certificate from the foreign partner's country that states their status before the marriage; or a record of the marriages registered for them, issued at any time, that lists each earlier marriage with a note that it ended in a divorce or an annulment, or was declared void. It doesn't have to be from the last 6 months. One document can show both this and their status now.",
  statusBeforeWidowed:
    "A document of the foreign partner's civil status before the marriage, showing they were widowed: a civil-status document from before the wedding; a marriage certificate from the foreign partner's country that states their status before the marriage; or a record of the marriages registered for them, issued at any time, that lists each earlier marriage. A marriage that ended in the spouse's death carries no note of it on the record: the spouse's death certificate, a document of its own, shows how it ended. It doesn't have to be from the last 6 months. One document can show both this and their status now.",
  statusBeforeDivorcedOrWidowed:
    "A document of the foreign partner's civil status before the marriage, showing they were divorced or widowed: a civil-status document from before the wedding; a marriage certificate from the foreign partner's country that states their status before the marriage; or a record of the marriages registered for them, issued at any time, that lists each earlier marriage, with a note that it ended in a divorce or an annulment, or was declared void. A marriage that ended in the spouse's death needs no note: the spouse's death certificate, a document of its own, shows how it ended. It doesn't have to be from the last 6 months. One document can show both this and their status now.",
};

type ChildrenPoint = Extract<Point, "children" | "noChildren">;

/** The line the children's affidavit's point adds to its check (see points.ts). */
const childrenPoints: Record<ChildrenPoint, string> = {
  noChildren:
    "An affidavit (תצהיר) of the foreign partner stating that they have no children from a previous relationship, signed by them and confirmed in Israel by a lawyer or notary, or abroad by an Israeli consul or a local notary, with the stamp and signature of whoever confirmed it.",
  children:
    "An affidavit (תצהיר) of the foreign partner listing their children from previous relationships, with who has guardianship of each, signed by them and confirmed in Israel by a lawyer or notary, or abroad by an Israeli consul or a local notary, with the stamp and signature of whoever confirmed it.",
};

/** Where the affidavit was confirmed decides its certification (lib/knowledge/certification.md, "Made outside Israel"). */
const childrenAffidavitAbroad =
  "If a local notary abroad confirmed it, it carries that country's apostille or consular legalization, in the same file. One confirmed in Israel, or by an Israeli consul abroad, needs none.";

/** The children from previous relationships, or that there are none: the line for its point. */
function childrenCheck(points: readonly Point[]): DocumentCheck {
  return {
    required: [
      ...points.flatMap((point) => (point in childrenPoints ? [childrenPoints[point as ChildrenPoint]] : [])),
      childrenAffidavitAbroad,
    ],
    recommended: [...(points.includes("children") ? ["Each child is named with their date of birth."] : []), "The affidavit is dated."],
  };
}

/**
 * The civil status: one line for each point the item has to show, whatever
 * the files are split into. One affidavit can declare several points at once.
 */
function civilStatusCheck(points: readonly Point[]): DocumentCheck {
  return {
    required: [
      ...points.flatMap((point) => (point in civilStatusPoints ? [civilStatusPoints[point as keyof typeof civilStatusPoints]] : [])),
      "The civil-status documents are issued by an authority of the country this item is for, as in the document's details: a civil-status certificate, an extract from a population or civil register, a record search showing no marriage is registered, or a certificate of no impediment to marriage. Or, if there's no way to get one, a notarized or consular affidavit of their status: signed in front of a notary in Israel, an Israeli consul abroad, the country's consul in Israel, or a notary in that country.",
      "One affidavit that declares several of the points above covers each of them: they don't need a document each.",
      "If the country can show the status only up to a past date (the foreign partner deregistered or moved away, and the document says so or shows that date), that document, issued in the last 6 months, together with an affidavit of their status from that date until now, covers their status now. Either one alone doesn't.",
      "Each document from abroad carries the certification the file says it needs (an apostille or consular legalization), in the same file. An affidavit signed abroad in front of a local notary carries that country's apostille or legalization; one signed in front of an Israeli consul needs none.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      CERTIFICATION_WITH_DOCUMENT,
      "Each certificate is a paper original issued for use abroad, not a document printed at home from an online service, unless the document's steps say it's issued only as a file, with an electronic apostille: then the file is the original.",
    ],
  };
}

/**
 * The foreign partner's declaration, filled in and signed in front of a lawyer or registrar: a part
 * of form AS/6, or a document of its own when the Israeli partner files the form without it.
 */
const foreignDeclarationRequired = [
  "It is the foreign partner's declaration from form AS/6, titled \"הצהרת בן הזוג המוזמן\", with the whole page: the statements, the explanation lines, the signature line and the confirmation section.",
  "The foreign partner's first and last name are filled in.",
  "Each of the statements is ticked. Any statement that isn't ticked is explained in the lines under the list.",
  "The foreign partner has signed on the signature line (חתימת המוזמן/ת): there's handwriting on the line itself. A filled place or date isn't a signature. The place and the date are filled in too.",
  "The lawyer's or registrar's confirmation (אישור קבלת ההצהרה) is filled in: their name and license number, the declarer's name and ID number, and their stamp and signature.",
];
const foreignDeclarationRecommended = ["The ticks are clear, and the page is scanned straight and readable in full."];

/** Form AS/6's parts, by the points that call for them (see points.ts). */
// Proof of owning the home (as6HomeOwnership) has no part of its own: the landlord's part accepts it.
const as6Parts: Record<Exclude<Extract<Point, `as6${string}`>, "as6HomeOwnership">, CheckPart> = {
  // From the form: the application and the applicants' declaration.
  as6Application: {
    part: "application",
    name: "The application: the sections \"פרטי המזמין/ה\" and \"פרטי המוזמן/ת\", and the applicants' declaration (\"הצהרת המבקשים\")",
    required: [
      "It is form AS/6, \"בקשה לקבלת מעמד בישראל לבן זוג זר הנשוי לישראלי\", with the application (the sections \"פרטי המזמין/ה\" and \"פרטי המוזמן/ת\") and the applicants' declaration (\"הצהרת המבקשים\").",
      // No line for the request boxes (permanent residency or naturalization), on purpose. In the
      // evals (October 2026), no model could tell an empty box from a marked one: they're tiny printed
      // squares, next to a box that says "נא לסמן x". Sonnet missed an empty one in 2 of 3 checks, even
      // told where to look; Gemini 3.1 Pro said marked ones were empty. A line that's wrong that often
      // does more harm than good. Bring it back only with a model that passes evals/checks
      // statusApplicationMarried with a case of an empty request box, 3 of 3.
      "The Israeli partner's details are filled in: status (citizen or permanent resident), ID number, family and first name, date of birth, gender, civil status, address and a phone number.",
      "The foreign partner's details are filled in: passport number and expiry, family and first name, date of birth, gender, civil status, citizenship and a phone number. The address abroad (המען בחו\"ל: country, city, street and number) is filled in too, unless the file says the foreign partner is in Israel: then it can be empty.",
      "If the file says children are moving with the foreign partner, the accompanying minors section (קטינים נלווים) lists them, and whether the other parent's consent is attached is marked.",
      "The applicants' declaration is signed by both partners, each with their name, ID number and the date.",
      "The office's parts (received by, the clerk's name, the receipt, \"לשימוש משרדי\") are empty.",
    ],
    recommended: [
      "The people who can give details about the couple are listed, each with their ID number, relation and phone. Their address is optional: never report it missing.",
      "Both partners' civil status is marked as married, and the date of marriage is filled in.",
      "If the file says the foreign partner is in Israel, the date and place of entry and their status in Israel are filled in.",
      "The details are typed, or handwritten clearly enough to read without guessing.",
    ],
  },
  // From the form, and how it's signed: in front of a lawyer or registrar.
  as6IsraeliDeclaration: {
    part: "israeliDeclaration",
    name: "The Israeli partner's declaration, titled \"הצהרת בן הזוג המזמין\"",
    required: [
      "It is the Israeli partner's declaration from form AS/6, titled \"הצהרת בן הזוג המזמין\", with the whole page: the five statements, the explanation lines, the signature line and the confirmation section.",
      "Each of the five statements is ticked. Any statement that isn't ticked is explained in the lines under the list.",
      "The Israeli partner has signed on the signature line (חתימת המזמין/ה): there's handwriting on the line itself. A filled place or date isn't a signature. The place and the date are filled in too.",
      "The lawyer's or registrar's confirmation (אישור קבלת ההצהרה) is filled in: their name and license number, the declarer's name and ID number, and their stamp and signature.",
    ],
    recommended: ["The ticks are clear, and the page is scanned straight and readable in full."],
  },
  // From the form, and how it's signed: in front of a lawyer or registrar.
  as6ForeignDeclaration: {
    part: "foreignDeclaration",
    name: "The foreign partner's declaration, titled \"הצהרת בן הזוג המוזמן\"",
    required: foreignDeclarationRequired,
    recommended: foreignDeclarationRecommended,
  },
  // From the form, and how it's signed: in front of a lawyer or registrar. Only for couples who
  // rent, which onboarding doesn't ask: a couple who owns their home uploads proof of it instead.
  // A landlord who won't sign it: a signed letter from them in its place.
  as6LandlordAffidavit: {
    part: "landlordAffidavit",
    name: "The landlord's affidavit (נספח אש6), titled \"תצהיר נספח להסכם שכ\"ד - בני זוג\", with a copy of the landlord's Teudat Zehut; or a letter from the landlord in its place; or, for a couple who owns their home, proof that they own it",
    required: [
      "The landlord's affidavit is in the files, with the whole page; or a letter from the landlord in its place; or proof that the couple owns the home, such as a land registry extract (נסח טאבו). If none is, this is the only finding for this part: say that if they rent their home, the landlord's affidavit is needed, signed by the landlord in front of a lawyer, or, if the landlord won't sign it, a letter from the landlord confirming the couple lives in their home, with the landlord's contact details and signature; and that if they own their home, they upload proof that they own it instead. With a letter or proof of ownership in place of the affidavit, the affidavit's lines in this part don't apply: don't report them.",
      "If the affidavit is there: the landlord has signed it (שם וחתימת המצהיר): there's a handwritten signature, not only a name. The date is filled in too.",
      "If the affidavit is there: the lawyer's or registrar's confirmation (אישור קבלת ההצהרה) is filled in: their name, license number and date, the declarer's ID number, and their stamp and signature.",
      "If a letter from the landlord is there instead of the affidavit: it confirms the couple lives in the landlord's home, gives the home's address and the landlord's full name, ID number and contact details, and has the landlord's handwritten signature and a date.",
    ],
    recommended: [
      "The landlord's first name, last name and ID number are filled in.",
      "The tenant whose application it supports is named, with their ID number.",
      "The home's address is filled in, with its size, and the statement that it's rented to the couple.",
      "The bills table is filled in: for electricity, water, phone and arnona, whether the landlord or the tenant pays.",
      "A copy of the landlord's Teudat Zehut is uploaded with it.",
      "The section on who else lives in the home is filled in, or clearly marked that no one else does.",
      "The landlord's civil status, number of children under 18 and occupation are filled in.",
    ],
  },
};

/**
 * Form AS/6, uploaded whole: a part for each point the item has. It comes in
 * two formats, with the pages in a different order: each part is found by
 * its title, never its page number (the checker is told so for every part).
 */
function as6Check(points: readonly Point[]): DocumentCheck {
  return {
    required: [],
    recommended: [],
    // Scanned, with handwritten ticks and signatures: the standard model misread them in the evals.
    model: "strong",
    parts: points.flatMap((point) => (point in as6Parts ? [as6Parts[point as keyof typeof as6Parts]] : [])),
  };
}

export const checks = {
  statusApplicationMarried: as6Check,
  // The page of AS/6 the Israeli partner files without (as6ForeignDeclaration), on its own.
  foreignDeclarationMarried: {
    required: foreignDeclarationRequired,
    recommended: foreignDeclarationRecommended,
    // Scanned, with handwritten ticks and signatures, like the whole form.
    model: "strong",
  },
  // From the form (AS/1, two pages) and lib/knowledge.
  entryPermitApplication: {
    required: [
      "It is form AS/1 (אש/1), \"Application for entry visa to Israel\", with both pages: page 1 with the inviter's and the invitee's details, and page 2 with the addresses and the two declarations.",
      "The visa category at the top (\"category of ___\", מסוג) is B/1 (ב/1), the partner's visa, with or without \"partner\" (בן/בת זוג) next to it. B/2 or anything else here is an issue.",
      "The Israeli partner's details are filled in: first and family name, ID number, relation to the invitee, and cellphone number.",
      "The foreign partner's family name and given name are filled in, in English, on both pages.",
      "The foreign partner's father's name, mother's name, date of birth and occupation are filled in.",
      "The nationality and citizenship fit the foreign partner's nationality in the file, and the country of birth fits their country of birth in the file.",
      "The gender fits the foreign partner's gender in the file.",
      "The family status fits the file: \"married\" for a married couple; for a common-law couple, what the foreign partner's previous marriages make them (single, divorced or widowed).",
      "The travel document is marked (passport or laissez-passer), with its number, where it was issued and until when it's valid. The passport number is the same on both pages.",
      "If the couple is married, the spouse section names the Israeli partner.",
      "The purpose of entry into Israel is filled in.",
      "Both questions about earlier requests (rejected before; filed together with this one) are answered yes or no, and each \"yes\" says when and where.",
      "The permanent address abroad is filled in, in English: country, town, street and house number, and phone number.",
      "The Israeli embassy or consulate to notify when the permit is approved is filled in.",
      "The Israeli partner's declaration on page 2 has the place, the date and their signature, and one option is marked on whether the foreign partner will receive a salary or payment.",
      "The foreign partner's declaration on page 2 has the place, the date and their signature.",
      "The \"For official use only\" box (לשימוש המשרד) is empty.",
    ],
    recommended: [
      "The same visa category is written at the top of page 2.",
      "The company name, company ID and the establishment's stamp are left empty: they're for employers and institutions.",
      "The passport's \"valid until\" date leaves at least 2 more years from today, as the passport itself needs.",
      "The previous stays section is filled in, or clearly marked as none, rather than left blank.",
      "The foreign partner's email address is filled in.",
      "The details are typed, or handwritten clearly enough to read without guessing.",
    ],
  },
  // From the form (AS/3, two pages).
  visaChangeApplication: {
    required: [
      "It is form AS/3 (אש/3), \"בקשה להארכת רשיון ישיבה / להחלפת סוג האשרה\" (Application for the extension of permit of residence / change of visa category), with both pages.",
      "The change of visa category (בקשה להחלפת סוג האשרה) is marked, with the visa asked for written in.",
      "The foreign partner's details are filled in, in Hebrew and English: family and first name, civil status, country and date of birth, nationality and citizenship, and father's and mother's names.",
      "The travel document (passport or laissez-passer) is filled in, with its number, issue date and expiry.",
      "The address in Israel and a phone number are filled in.",
      "The spouse's details (פרטים של בן/בת הזוג) name the Israeli partner, with their ID number and status in Israel.",
      "The declaration has the place, the date and the applicant's signature.",
      "The office's part (לשימוש המשרד) is empty.",
    ],
    recommended: [
      "The permanent address abroad and the email address are filled in.",
      "The details are typed, or handwritten clearly enough to read without guessing.",
    ],
  },
  // From the form (5.2.0009_a). The copy checked is the one sent with the online application, signed by
  // both partners; the clerk may ask them to sign it again at the appointment.
  affidavitCommonLaw: {
    required: [
      "It is the common-law affidavit form, titled \"בקשתי בהתאם לנוהל בני זוג על סמך חיים משותפים - תצהיר\", with the whole page: all 13 statements and the signature section.",
      "The Israeli partner's full name and ID number (תעודת זהות) are filled in.",
      "The foreign partner's full name and passport number are filled in.",
      "Both partners have signed it, each on their own line, with the date: digitally (a signature drawn on the PDF) or by hand on a printout that was scanned. This is the copy sent with the online application.",
      "The office's confirmation section (מאשר החתימה בלשכת רשות האוכלוסין וההגירה) is empty: the clerk fills it in at the appointment.",
      "If the lines for statements they can't declare are filled in, they say which statement and why.",
    ],
    recommended: [
      "The details are typed, or handwritten clearly enough to read without guessing.",
    ],
  },
  relationshipStory: {
    required: [
      "It is a letter about this couple's relationship, and it names both partners.",
      "It tells how and when they met.",
      "It describes their relationship: how it developed, and the main steps in it.",
      "It describes their life together.",
      "It's a finished letter, ready to submit: it's signed, and nothing is left to fill in, such as an empty date line or a placeholder like (ADDRESS) or [date]. A letter that isn't signed at all is a letter not finished yet, not one they forgot to sign. It's one finding of this line, however many things are left: say what's left (the signatures, the date, the placeholders, and any passage repeated by mistake), and to finish it, print it, both sign and date it, and upload the signed copy. Never report the signatures or the date of an unsigned letter in findings of their own.",
      "If it's signed, it's signed by both partners: two signatures are visible.",
      "Nothing in it contradicts the couple's details in the file, such as whether and where they married, or since when they've been together.",
      "It's written in Hebrew: the letter's own text, its sentences, is in Hebrew. English words inside a Hebrew letter are fine and never a finding of this line: names, places, workplaces, a song or a phrase they share, a quote from a message. If the letter itself is written in another language, the finding says: \"Misrad Hapnim strongly requests the letter to be in Hebrew.\", and that if neither of them knows Hebrew, someone they trust can help them write it: no licensed translator is needed.",
    ],
    recommended: [
      "It's at least about 3–4 paragraphs long. This line is only for a letter shorter than that, never for a long one.",
      "It's no longer than 3 pages, counting every page with text on it, the closing and the signatures included. If it's longer, the finding is titled like \"Letter is too long\". It says how long the letter is, that a letter like this is usually about 1-2 pages, and that if they have a lot of important details, they still try to cut it down to at most 3 pages, keeping the main steps and moments. A long letter usually has its reasons: never ask them to cut it shorter than 3 pages.",
      "It isn't written like a legal or official document: it tells the couple's story in plain, personal words, rather than arguing their application. Legal wording that says nothing about the couple is better left out: a legal opening with declarations, \"hereby\", \"we declare\", \"the undersigned\" (הח\"מ), statements about the process itself, and declaring that the letter is true. Report it when such wording appears in more than one place; a plain \"To Misrad Hapnim\" alone is fine. The finding says the letter shouldn't contain legal language, and should only tell their relationship story in their own words: the major events, the timeline and their plans.",
      "It includes anecdotes and major life events the couple shared, not only a summary.",
      "Concrete dates and places for the main steps (meeting, visits, moving in, the wedding), rather than general statements.",
      "If the relationship is relatively short, or they spent long periods apart, the letter explains it openly.",
      "If it's signed, it is dated, typed or clearly handwritten, with each partner's name next to their signature.",
    ],
  },
  securityCv: {
    required: [
      "It is the CV form for the security screening (קורות חיים לאבחון), the bilingual Hebrew and Arabic form, not a job CV or a free-form résumé.",
      "It is filled in: a full history of the foreign partner's employment and life, with no section left empty.",
    ],
    recommended: [
      "Every period is accounted for, with dates, so there are no unexplained gaps.",
      "It is typed, or handwritten clearly enough to read without guessing.",
    ],
  },
  israeliId: {
    required: [
      "It is an Israeli Teudat Zehut (identity card), both sides of the card, readable.",
      "The appendix (ספח) is included, as a paper appendix or a printed or downloaded one.",
      "A driver's license or a passport instead of the Teudat Zehut is an issue: it isn't accepted.",
      "If the couple is married and the appendix is uploaded, the appendix shows the Israeli partner as married. If it shows another civil status, that's an issue. If they married abroad or online: the Israeli partner has to register as married at Misrad Hapnim before submitting the online application; say in the finding that it's an easy and short process. If they married in Israel: the marriage is already registered, so the appendix is out of date; a current one shows it.",
    ],
    recommended: [
      "The appendix is recent, so the address and civil status on it.",
      "Each side is scanned straight, with nothing cut off at the edges.",
    ],
  },
  israeliPhotos: passportPhoto,
  foreignPassport: {
    required: [
      "It is a passport of the foreign partner.",
      "It is valid for at least 2 more years from today. If it's valid for less, it has to be renewed: the visa is given only once it is.",
      "The main (photo) page is included and fully readable.",
      "The pages with visas and border-control stamps are included.",
    ],
    recommended: [
      "Each page is scanned straight, in color, with nothing cut off at the edges.",
    ],
  },
  foreignPhotos: passportPhoto,
  foreignBirthCertificate: {
    required: [
      "It is a birth certificate, and the person it's for is the foreign partner.",
      "It is issued by the foreign partner's country of birth in the file, by today's borders. A certificate from the USSR fits a birth country that was a Soviet republic (Kyiv in the Soviet Union is Ukraine).",
      "The sex on it fits the foreign partner's gender in the file.",
      "The date and place of birth are on it and readable.",
      "It carries the certification the file says it needs (an apostille or consular legalization), in the same file. An original from the former USSR issued up to 1998 needs none; one issued later, including a new copy of an old record, does.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      CERTIFICATION_WITH_DOCUMENT,
      "Every side or page with print or a stamp on it is included, not only the front. Recommend it only when the files show there's more: a page number, a cut-off seal or text, or a reference to the back.",
      "It is scanned straight and in color, readable in full, with nothing cut off at the edges.",
    ],
  },
  foreignNameChange: {
    required: [
      "It is an official public document that shows a change of name: a marriage certificate, a divorce decree that restores a former name, a court order, a deed poll, or a civil registry's name-change certificate. It shows the name before the change and the name after it.",
      "It carries an apostille or consular legalization from the country that issued it, in the same file.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      "If the name changed more than once, there's a document for each change, so together they link the name at birth to today's name.",
      "It is scanned straight and readable in full, with the issuing authority's seal or signature visible.",
    ],
  },
  marriageCertificateIsrael: {
    required: [
      "It is an Israeli marriage certificate (תעודת נישואין) from the rabbinate or another religious court in Israel, naming the two spouses.",
      "It is readable in full, with the issuing body's stamp or signature visible.",
    ],
    recommended: ["It is scanned straight, with nothing cut off at the edges."],
  },
  marriageCertificateAbroad: {
    required: [
      "It is an official marriage certificate from the civil authority that registered the marriage abroad, or, for an online marriage, from a Utah county, naming the two spouses.",
      "It carries the certification the file says it needs, in the same file: an apostille or consular legalization from the country of the marriage, or, for a Utah marriage, an apostille from the Utah Lieutenant Governor's office.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      CERTIFICATION_WITH_DOCUMENT,
      "It is readable in full, with the issuing authority's seal or signature visible.",
    ],
  },
  relationshipEvidence: {
    required: [
      "At least 5 photos show the two partners together, or one partner with the other partner's family or friends (strong evidence, even without the other partner in it), and they're from at least 2 different times or trips. Photos of one partner alone, such as shots the partners took of each other, and title or scenery pictures in a collage, are fine in any number and never an issue.",
      "At least one photo shows one of the partners with other people, such as the other partner's family or friends.",
      "There are at least 10 photos of the partners, not counting title or scenery pictures.",
      "The photos are in color, not black and white.",
    ],
    recommended: [
      "They're from different places and different times, not one event.",
      "At least 2 photos show other people, such as family or friends, not only the couple.",
      "Each photo is clear enough to recognize the people in it.",
      "The photos aren't each in a file of their own: most are in files that hold several, as pages of one PDF or several to a page. Judged as a whole set: a few files of a single photo are fine. When most photos are one to a file, say to put several photos in each file, ideally 4 to 9 photos per page, and say why, in these words: \"the online application of Misrad Hapnim accepts only a limited number of files\". Never say to put them all in one file: each file has a size limit too.",
    ],
    maxPages: EVIDENCE_PAGES,
  },
  messageHistory: {
    required: [
      "It shows messages or calls between two people: screenshots or printouts of chats (WhatsApp, email, social media and the like), or a call log.",
      "The dates of the messages or calls are visible.",
    ],
    recommended: [
      "It is about 10 pages or fewer, chosen, not an entire chat history.",
      "It spans different times in the relationship, from early on to recently, not one day or one week.",
      "If the messages aren't in Hebrew, Arabic or English, the important parts are translated or explained alongside them. A notarized translation isn't needed.",
      "Each page is readable, with the text not cut off.",
    ],
  },
  recommendationLetters: {
    required: [
      "There are at least 3 letters, from different writers.",
      "Each is a letter about the couple's relationship, written in Hebrew by a family member or friend, not by either partner.",
      "Each is signed by its writer, and gives their contact details.",
      "A copy of each writer's Teudat Zehut, driver's license, or any other identification id is uploaded with their letter.",
    ],
    recommended: [
      "All the letters are written by Israelis. In practice, Misrad Hapnim doesn't count a letter from a writer who isn't Israeli: it's only for a couple with no Israeli at all who could write one, and Misrad Hapnim may still not accept it.",
      "Each says how the writer knows the couple, and for how long, and describes what they've seen of the relationship, their first impression, not only general praise.",
      "If the file says the couple never lived together, the letters say the writers saw them together.",
      "Each is about 2-3 paragraphs long. If the file shows a short relationship (a recent year of moving in) or that the couple never lived together, the letters are longer and more detailed.",
      "Each is dated.",
    ],
  },
  jointLivingEvidence: {
    required: [
      "It shows that both partners live, or lived, at the same address: for example, a lease or property in both names, bills in both names, statements of a joint bank account, or official mail addressed to each of them at that address.",
      "If it isn't in Hebrew, Arabic or English (from a home abroad), a translation is uploaded with it, or its important parts are translated or explained alongside it. The original is uploaded too: a translation alone, without the original, is an issue. It can be the couple's own: a notarized translation isn't needed. An English document needs no translation.",
    ],
    recommended: [
      "Together, the documents cover at least the last 12 months.",
      "There are several kinds of evidence, not only one document.",
      "Each document is readable in full, with the address and the dates visible.",
    ],
    maxPages: EVIDENCE_PAGES,
  },
  jointChildrenBirthCertificates: {
    required: [
      "It is an official birth certificate of a child, listing two parents: from the Israeli Population and Immigration Authority (digitally or manually signed), or from a civil registry abroad.",
      "From abroad: it carries an apostille or consular legalization from the country of birth, in the same file. An Israeli one needs no certification.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      "Each child has their own certificate: one upload can hold several, one per child.",
      "It is the full document, readable, with the issuing office's seal or signature visible.",
    ],
  },
  // Its required lines follow the case: civilStatusCheck, below.
  foreignCivilStatus: civilStatusCheck,
  // Its line follows the case: childrenCheck, above.
  previousChildrenAffidavit: childrenCheck,
  foreignDivorceDecree: {
    required: [
      "It is an official proof of divorce: a court's divorce decree or judgment, or a divorce certificate from a civil registry.",
      "It is final: the document that ends the marriage, not an interim step. A conditional order or decree nisi (UK), or a decision without the note that it's final where the country adds one (Germany's Rechtskraftvermerk, France's certificate of non-appeal), is an issue. A Philippine annulment or declaration of nullity comes with its certificate of finality.",
      "It carries an apostille or consular legalization from the country where the divorce was granted, in the same file. That country can differ from the foreign partner's nationality.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      "Every page of the decree is included, not only the first and the last.",
      CERTIFICATION_WITH_DOCUMENT,
      "It is scanned straight and in color, readable in full, with the court's seal or the clerk's signature visible.",
    ],
  },
  foreignSpouseDeathCertificate: {
    required: [
      "It is an official death certificate, or a certified copy of the death entry, from a civil registry or vital records office.",
      "It carries an apostille or consular legalization from the country that issued it, in the same file. That country can differ from the foreign partner's nationality.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      "If the foreign partner was widowed more than once, there's a death certificate for each of those marriages.",
      "It is the certified document scanned in full, readable, with the issuing office's seal or signature visible.",
    ],
  },
  foreignPoliceCertificate: {
    required: [
      "It is an official criminal record certificate (a police certificate, or a certificate of no criminal record) from the national authority of the country this item is for, as in the document's details.",
      "It was issued in the last 6 months, counted from today.",
      "It carries an apostille or consular legalization from that country, in the same file.",
      CERTIFIES_ORIGINAL,
      TRANSLATION_REQUIRED,
    ],
    recommended: [
      "It is a paper original, not a certificate printed at home from an online service.",
      "If its 6 months, counted from the date it was issued, run out within 3 weeks of today, tell the couple to hurry and submit the application before that date: after it, the certificate is too old, and they'll have to get a new one, with a new apostille and translation.",
      "If the file says the foreign partner's name changed, it covers their former names too.",
      "If it lists a conviction, the court's sentence is uploaded with it: the office asks for it.",
      "It is readable in full: its text, seals and signature.",
    ],
  },
  housingContract: {
    required: [
      "It is a lease of a home, or a purchase contract of a home. A lease names both partners as the tenants; a purchase contract is for a home in Israel.",
      "It is the whole contract, with all its appendices, not only the first or the signature page.",
      "It is signed by the parties.",
      "If it isn't in Hebrew, Arabic or English (a lease from abroad), a translation is uploaded with it, or its important parts are translated or explained alongside it. The original is uploaded too: a translation alone, without the original, is an issue. It can be the couple's own: a notarized translation isn't needed. An English document needs no translation.",
    ],
    recommended: [
      "A lease is current, or covers the last 12 months, the period the center of life is proven for.",
      "It is scanned in full, readable, page by page in order.",
    ],
    maxPages: CONTRACT_PAGES,
  },
  israeliHousingContract: {
    required: [
      "It is a lease of a home in Israel, or a purchase contract of a home in Israel. Or, if the Israeli partner lives in a home that isn't theirs (their family's, say): a signed letter from the owners saying they own or rent the home, support the relationship and invite both partners to live there long-term, with copies of the owners' Teudat Zehut and appendix, and proof of the home (a land registry extract, a purchase contract or the owners' lease).",
      "A lease or purchase contract is the whole contract, with all its appendices, not only the first or the signature page, and it is signed by the parties.",
    ],
    recommended: [
      "A lease is current, or covers the last 12 months, the period the center of life is proven for.",
      "For a home that isn't the Israeli partner's: recent bills in the owners' names, and mail, bank statements or phone bills addressed to the Israeli partner at that address, are uploaded too.",
      "It is scanned in full, readable, page by page in order.",
    ],
    maxPages: CONTRACT_PAGES,
  },
  utilityBills: {
    required: [
      "They are household bills of a home, from the provider: electricity, water, arnona (municipal tax), phone, or any other bill of the home, such as gas, internet, TV or vaad bayit (building committee).",
      "Each shows the home's address and the billing period.",
      "They're in the landlord's name, or in one or both partners' names.",
      "If they aren't in Hebrew, Arabic or English (bills from abroad), a translation is uploaded with them, or their important parts are translated or explained alongside them. The originals are uploaded too: translations alone, without the originals, are an issue. It can be the couple's own: a notarized translation isn't needed. English documents need no translation.",
    ],
    recommended: [
      "There are at least 3 types of household bills.",
      "For a home abroad, they're in both partners' names.",
      "Together they cover the last 12 months, ending recently, with no month missing.",
      "Each bill is readable in full, with the provider's name visible.",
    ],
    maxPages: BILLS_PAGES,
  },
  israeliUtilityBills: {
    required: [
      "They are household bills of a home in Israel, from the provider: electricity, water, arnona (municipal tax), phone, or any other bill of the home, such as gas, internet, TV or vaad bayit (building committee).",
      "Each shows the home's address and the billing period.",
      "They're in one person's name: the Israeli partner's, or, for a home that isn't theirs (their family's, say), the owners'.",
    ],
    recommended: [
      "There are at least 3 types of household bills.",
      "Together they cover the last 12 months, ending recently, with no month missing.",
      "Each bill is readable in full, with the provider's name visible.",
    ],
    maxPages: BILLS_PAGES,
  },
  governmentServices: {
    required: [
      "It is an official confirmation from an Israeli government institution about a service received in Israel, by either partner or both: one partner's confirmation alone is fine. For example, National Insurance's confirmation of insurance periods, a health fund membership confirmation, a confirmation from an educational institution, a Tax Authority document such as the annual tax report, a driver's license or vehicle license, or a confirmation of unemployment benefits.",
      "It is the full document, readable, with the institution's name and the date it was issued.",
    ],
    recommended: [
      "What it confirms covers the last 12 months, the period the center of life is proven for.",
      "It was issued recently, in the last few months.",
      "There are confirmations of at least 2 different types of services, from both partners' confirmations together: for example, a vehicle license and a health fund membership confirmation. Several confirmations of the same service count as one type. When there's only one type, say that it's good proof, and suggest adding another, such as a health fund (Kupat Holim) membership confirmation if it isn't the one uploaded.",
    ],
  },
  foreignHealthInsurance: {
    required: [
      "It is a health insurance policy, or an insurer's confirmation of coverage, for one person: from an Israeli health fund or insurance company (a plan for non-residents, a partner's plan, or a foreign worker's policy through an employer), or a policy from abroad.",
      "It covers medical treatment in Israel.",
      "It names the insurer and the coverage period, and the period hasn't ended: it's valid today, or starts in the future.",
      "If it isn't in Hebrew, Arabic or English (a policy from abroad), a translation is uploaded with it, or its important parts are translated or explained alongside it. The original is uploaded too: a translation alone, without the original, is an issue. It can be the couple's own: a notarized translation isn't needed. An English document needs no translation.",
    ],
    recommended: [
      "It's a health plan, not only emergency or accident cover.",
      "It covers at least the coming months, not only a few weeks.",
      "It is the full policy or confirmation, readable, with the insurer's name visible.",
    ],
  },
  ishurToshav: {
    required: [
      "It is an official confirmation from an Israeli municipality or local council that the partner or partners live in, or have their center of life in, its locality. From a small local council or a kibbutz, a confirmation of registration in the kibbutz's books (אישור על רישום בספרי הקיבוץ) counts too. Or, if neither partner is registered for arnona, so the municipality can't issue it: a short letter explaining why, with the landlord's confirmation that the arnona for the home is in their name.",
      "A municipality's or council's confirmation is on its letterhead or official form, with its stamp or signature, and the date it was issued.",
      "An arnona bill, or any other bill, on its own is an issue: it shows payment for a property, not that they live there, and doesn't replace the confirmation.",
    ],
    recommended: [
      "It was issued recently, in the last few months.",
      "It states the address in the locality.",
    ],
  },
  sharedBankAccount: {
    required: [
      "It is a bank's confirmation of a joint account, naming two account holders, or a statement of a joint account. If the couple has no joint account: other proof that they share their money, such as transfers to each other, card statements with household purchases or deliveries to the same address, or receipts for large shared expenses.",
      "A bank confirmation or statement shows the bank's name and the account number, readably.",
      "If it isn't in Hebrew, Arabic or English (an account abroad), a translation is uploaded with it, or its important parts are translated or explained alongside it. The original is uploaded too: a translation alone, without the original, is an issue. It can be the couple's own: a notarized translation isn't needed. An English document needs no translation.",
    ],
    recommended: [
      "It was issued recently, in the last few months.",
      "A recent statement shows the account is in use, not only that it exists.",
      "Without a joint account, there are several kinds of proof, covering a period of time, not a single transfer.",
    ],
  },
  bankStatements: {
    required: [
      "They are bank statements: of a shared account, or of each partner's personal account.",
      "They show the balance and all the incoming and outgoing transactions, not a summary.",
      "Proof of account ownership is uploaded with them: a bank confirmation of who holds each account.",
      "If they aren't in Hebrew, Arabic or English (an account abroad), a translation is uploaded with them, or their important parts are translated or explained alongside them. The originals are uploaded too: translations alone, without the originals, are an issue. It can be the couple's own: a notarized translation isn't needed. English documents need no translation.",
    ],
    recommended: [
      "They cover the full last 12 months, ending recently: the period differs between branches, and 12 months covers them all.",
      "The bank's name and the account number are visible on each statement.",
    ],
    maxPages: STATEMENTS_PAGES,
  },
  israeliIncomeProof: {
    required: [
      "It is one of these: payslips; or, for the self-employed, an accountant's confirmation of the income reported for the last year, the latest annual tax assessment (שומה), or the confirmation of opening a business file (עוסק מורשה או עוסק פטור); or, for any other income (a scholarship, a National Insurance allowance such as disability, a pension, or similar), a confirmation from whoever pays it, or bank statements showing the deposits; or, for someone with no income, a signed letter explaining their situation. A shuma for an employee is an issue: it's only for the self-employed.",
      "Payslips: at least the last 3 months, and the latest is from one of the last 2 months, counted from today. Each shows the employer, the month and the pay, readably.",
      "An accountant's confirmation: it is signed by the accountant, and states the income reported for the last year. A confirmation of current or expected income only is an issue.",
      "A confirmation of other income: it is from whoever pays it (for example a university or National Insurance), signed or stamped, and shows the amounts and the months paid. The income is current: the latest payment shown is from one of the last 3 months, counted from today, or it states the payments continue. Income that ended earlier is an issue.",
      "A letter for someone not working and with no income: it is signed, explains their situation (for example, a student, between jobs, or a homemaker), and states that the foreign partner financially supports their shared life in Israel.",
      "If it isn't in Hebrew, Arabic or English (an Israeli partner working for a business abroad), a translation is uploaded with it, or its important parts are translated or explained alongside it. The original is uploaded too: a translation alone, without the original, is an issue. It can be the couple's own: a notarized translation isn't needed. An English document needs no translation.",
    ],
    recommended: [
      "Payslips: the last 12 months, with no month missing. Offices ask for 12 in most cases, though the official requirement is 3.",
      "Bank statements: they cover several recent months, and the deposits are easy to see.",
      "A no-income letter comes with proof that one of them can support their life in Israel: a savings account, bank statements, or similar. The other partner's own income documents can show it instead.",
      "It is scanned straight and readable in full, with nothing cut off at the edges.",
    ],
    maxPages: INCOME_PAGES,
  },
  foreignIncomeProof: {
    required: [
      "It is one of these: payslips; or, for the self-employed, an accountant's confirmation of the income reported for the last year, the latest annual tax assessment (shuma), or the confirmation of opening a business file (עוסק מורשה או פטור); or, for any other income (a scholarship, a National Insurance allowance such as disability, a pension, or similar), a confirmation from whoever pays it, or bank statements showing the deposits; or, for someone with no income, a signed letter explaining their situation. A shuma for an employee is an issue: it's only for the self-employed.",
      "Payslips: at least the last 3 months, and the latest is from one of the last 2 months, counted from today. Each shows the employer, the month and the pay, readably.",
      "An accountant's confirmation: it is signed by the accountant, and states the income reported for the last year. A confirmation of current or expected income only is an issue.",
      "A confirmation of other income: it is from whoever pays it (for example a university or National Insurance), signed or stamped, and shows the amounts and the months paid. The income is current: the latest payment shown is from one of the last 3 months, counted from today, or it states the payments continue. Income that ended earlier is an issue.",
      "A letter for someone not working and with no income: it is signed, explains their situation (for example, a student, between jobs, or a homemaker), and states that the Israeli partner financially supports their shared life in Israel.",
      "If it isn't in Hebrew, Arabic or English, a translation is uploaded with it, or its important parts are translated or explained alongside it. The original is uploaded too: a translation alone, without the original, is an issue. It can be the couple's own: a notarized translation isn't needed. An English document needs no translation.",
    ],
    recommended: [
      "Bank statements: they cover several recent months, and the deposits are easy to see.",
      "A no-income letter comes with proof that one of them can support their life in Israel: a savings account, bank statements, or similar. The other partner's own income documents can show it instead.",
      "It is scanned straight and readable in full, with nothing cut off at the edges.",
    ],
    maxPages: INCOME_PAGES,
  },
  childrenSchoolRecords: "notYet",
  childBirthCertificate: "notYet",
  childPassport: "notYet",
  childPoliceCertificate: "notYet",
  otherParentConsent: "notYet",
  otherParentAddress: "notYet",
  custodyOrder: "notYet",
  otherParentDeathCertificate: "notYet",
} satisfies Record<DocumentId, DocumentCheck | ((points: readonly Point[]) => DocumentCheck) | "notYet">;

type Entry = DocumentCheck | ((points: readonly Point[]) => DocumentCheck) | "notYet" | undefined;

/**
 * How to check a list item (`id` or `id:country`), following renames, with
 * what it has to show by the case (its `points`); null when there's no check
 * for it yet.
 */
export function checkFor(documentKey: string, points: readonly Point[] = []): DocumentCheck | null {
  const [saved] = documentKey.split(":");
  const id = DOCUMENT_ALIASES[saved] ?? saved;
  const check = (checks as Record<string, Entry>)[id];
  if (!check || check === "notYet") return null;
  return typeof check === "function" ? check(points) : check;
}
