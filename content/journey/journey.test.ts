import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Stage } from "@/lib/stages";
import { journeySources, stageText } from ".";
import { journeyEn } from "./en";
import type { Block, Couple, StageText } from "./types";

/** Every kind of couple the texts can change by. */
const couples: Couple[] = [];
const yesNo = [true, false];
for (const [married, marriedOutsideIsrael] of [[true, false], [true, true], [false, false]])
  for (const [start, noValidVisa] of [["inIsrael", false], ["inIsrael", true], ["partnerAbroad", false], ["bothAbroad", false]] as const)
    for (const visaExempt of ["yes", "biometric", "no"] as const)
      for (const israeliFemale of yesNo)
        for (const foreignFemale of yesNo)
          for (const permanentResident of yesNo)
            for (const nativ of yesNo)
              for (const otherParent of yesNo)
                couples.push({
                  married,
                  marriedOutsideIsrael,
                  sameSex: israeliFemale === foreignFemale,
                  permanentResident,
                  start,
                  noValidVisa,
                  visaExempt,
                  nativ,
                  otherParent,
                  branch: null,
                  filed: false,
                  israeli: { name: "Dana", female: israeliFemale },
                  foreign: { name: "Alex", female: foreignFemale },
                });

// Their branch only changes the wait for the first answer and what couples say about it, so one couple is enough for it.
for (const load of ["lessBusy", "typical", "busier", "unknown"] as const)
  for (const felt of yesNo)
    for (const filed of yesNo) couples.push({ ...couples[0], branch: { name: "Haifa", load, felt }, filed });

const stages = Object.keys(journeyEn) as Stage[];

/** What a couple reads, in a language. */
const journey = (locale: "en" | "he", couple: Couple) => stages.map((stage) => stageText(stage, couple, locale));

// ── The lock ─────────────────────────────────────────────────────────────────
// Like the website's process guide (content/process), with a lock of its own:
// a fingerprint of the sources in lib/knowledge and of both languages, as they
// were when someone last checked the three agree. `npm run journey:lock`
// records the new state.

const LOCK = fileURLToPath(new URL("./journey.lock.json", import.meta.url));
const KNOWLEDGE = fileURLToPath(new URL("../../lib/knowledge/", import.meta.url));

const fingerprint = (text: string) => createHash("sha256").update(text).digest("hex");

const current = {
  sources: fingerprint(journeySources.map((file) => readFileSync(KNOWLEDGE + file, "utf8")).join("\n")),
  en: fingerprint(JSON.stringify(couples.map((couple) => journey("en", couple)))),
  he: fingerprint(JSON.stringify(couples.map((couple) => journey("he", couple)))),
};

describe("the journey's lock", () => {
  if (process.env.UPDATE_JOURNEY_LOCK) {
    it("records the texts in journey.lock.json", () => {
      writeFileSync(LOCK, JSON.stringify(current, null, 2) + "\n");
    });
    return;
  }

  it("matches journey.lock.json", () => {
    const recorded: typeof current | null = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, "utf8")) : null;
    expect(recorded, "No journey.lock.json: run npm run journey:lock").toBeTruthy();
    const changed = (["sources", "en", "he"] as const).filter((part) => current[part] !== recorded![part]);
    const then = "then run npm run journey:lock";
    const message = changed.includes("sources")
      ? `A source of the "Your process" page changed (${journeySources.join(", ")}): check content/journey in both languages, ${then}`
      : `The "Your process" page's text changed (${changed.join(", ")}): check that both languages still agree, ${then}`;
    expect(changed, message).toEqual([]);
  });
});

// ── Both languages say the same ──────────────────────────────────────────────

/** A block's kind, and what it holds: the icons, or how many items. */
function shape(block: Block) {
  switch (block.kind) {
    case "tiles":
    case "steps":
    case "fork":
      return [block.kind, ...block.items.map((item) => `${item.icon}${item.text ? "+" : ""}`)];
    case "range":
      return [block.kind, block.items.length, block.branch?.load];
    case "faq":
      return [block.kind, ...block.items.map((item) => !!item.felt)];
    case "road":
      return [block.kind, ...block.parts.map((part) => part.years)];
    case "note":
      return [block.kind, block.icon, !!block.ask];
    case "appointment":
      return [block.kind, !!block.whoNote];
    default:
      return [block.kind];
  }
}

const shapeOf = (text: StageText) => [text.fact?.icon, ...text.blocks.map(shape)];

describe("both languages", () => {
  it("have the same parts for every couple", () => {
    for (const couple of couples) {
      expect(journey("he", couple).map(shapeOf), JSON.stringify(couple)).toEqual(journey("en", couple).map(shapeOf));
    }
  });

  it("say ויזה in Hebrew, not אשרה", () => {
    const visa = /(^|[^֐-׿])[ובלכש]?ה?אשר(ה|ת|ות)(?![֐-׿])/;
    for (const couple of couples) {
      const text = JSON.stringify(journey("he", couple)).replaceAll("מחלקת אשרות", "");
      expect(text).not.toMatch(visa);
    }
  });

  it("put a hyphen between a Hebrew prefix and a name in Latin letters", () => {
    for (const couple of couples) expect(JSON.stringify(journey("he", couple))).not.toMatch(/[א-ת][A-Za-z]/);
  });

  it("have the branch's wait in its text, where it stands out", () => {
    for (const couple of couples) {
      for (const locale of ["en", "he"] as const) {
        for (const block of journey(locale, couple).flatMap((text) => text.blocks)) {
          if (block.kind === "range" && block.branch) expect(block.branch.text).toContain(block.branch.wait);
        }
      }
    }
  });

  it("ask what couples say about the branch only when enough of them reported on it", () => {
    for (const couple of couples) {
      for (const locale of ["en", "he"] as const) {
        const asked = journey(locale, couple)
          .flatMap((text) => text.blocks)
          .flatMap((block) => (block.kind === "faq" ? block.items.filter((item) => item.felt) : []));
        expect(asked).toHaveLength(couple.branch?.felt ? 1 : 0);
        for (const { a, felt } of asked) expect(a).toContain(felt!.link);
      }
    }
  });

  it("never show a missing value", () => {
    for (const couple of couples) {
      for (const locale of ["en", "he"] as const) {
        expect(JSON.stringify(journey(locale, couple))).not.toMatch(/undefined|null|\[object|"text":""/);
      }
    }
  });
});
