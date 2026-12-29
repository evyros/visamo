import type { IconName } from "@/components/icons";
import type { BranchLoad } from "@/lib/branch-load";
import type { Stage } from "@/lib/stages";

// The app's "Your process" page (/file/process): what happens at each of a
// couple's stages, in their case. Apart from the website's process guide
// (content/process), which is for visitors who haven't signed up. Every fact
// comes from lib/knowledge, except how long the documents take (en.ts);
// journey.test.ts flags it when a source changes.

/** What the texts change by, worked out from the couple's answers (index.ts). */
export type Couple = {
  married: boolean;
  /** Married abroad or online: Misrad Hapnim has to register it. */
  marriedOutsideIsrael: boolean;
  sameSex: boolean;
  /** The Israeli partner is a permanent resident, not a citizen. */
  permanentResident: boolean;
  /**
   * How they start: the foreign partner is in Israel; waits abroad for the
   * branch's entry permit; or they both live abroad, and start at the consulate.
   */
  start: "inIsrael" | "partnerAbroad" | "bothAbroad";
  /** The foreign partner is in Israel without a valid visa. */
  noValidVisa: boolean;
  /** Whether the foreign partner can fly to Israel without a visa: "biometric" is only with a biometric passport. */
  visaExempt: "yes" | "biometric" | "no";
  nativ: boolean;
  /** Children are moving, and the ministry has to hear from their other parent. */
  otherParent: boolean;
  /** Their branch's name, how busy it is, and whether enough couples reported on it to show how they felt. Null while it isn't chosen. */
  branch: { name: string; load: BranchLoad; felt: boolean } | null;
  /** The application is in: too late for advice on filing it. */
  filed: boolean;
  /** First names, and the genders Hebrew needs. */
  israeli: { name: string; female: boolean };
  foreign: { name: string; female: boolean };
};

/** How long a wait is at the couple's branch, by how busy the branch is. */
export type BranchWait = {
  load: Exclude<BranchLoad, "unknown">;
  /** The branch, as the title. */
  title: string;
  /** How busy it is, in a few words. */
  level: string;
  /** Contains `wait`, which stands out in it. */
  text: string;
  wait: string;
};

export type Item = { icon: IconName; title: string; text?: string };

/** `felt`: about how couples felt about their branch. `link`, in the answer, links to the website's branches page. `note`: how to read the numbers, in a bullet of its own. */
export type Question = { q: string; a: string; felt?: { link: string; note: string } };

/** The parts an open stage is made of, each drawn its own way (components/app/process-timeline.tsx). */
export type Block =
  /** A sentence or two in larger type, to open with. */
  | { kind: "lead"; text: string }
  /** Who goes: added to the appointment's date and branch, which the page knows. */
  | { kind: "appointment"; who: string; whoNote?: string }
  /** `short`: titles only, three in a row. */
  | { kind: "tiles"; title: string; items: Item[]; short?: boolean }
  /** What happens, in order. */
  | { kind: "steps"; title: string; items: Item[] }
  /** The two ways it can go: the good one first. */
  | { kind: "fork"; title: string; items: [Item, Item] }
  /** How long a wait is: the shortest, the usual and the longest. `branch`: with their branch's part of it, in place of the title. */
  | { kind: "range"; title: string; items: { title: string; text: string }[]; branch?: BranchWait }
  /** The years ahead, each part as wide as it's long, up to permanent status. */
  | { kind: "road"; title: string; parts: { label: string; years: number }[]; end: string; text: string }
  /** `ask`: with a link to the chat under it. */
  | { kind: "note"; icon: IconName; title: string; text: string; ask?: boolean }
  /** `felt`: with how couples felt about their branch, charted over the answer. */
  | { kind: "faq"; items: Question[] }
  /** The link to the couple's documents page. */
  | { kind: "documents"; label: string; text: string };

export type StageText = {
  /** One sentence, under the stage's name. */
  summary: string;
  /** The one thing to know before opening it, usually how long it takes. A stage's date takes its place. */
  fact?: { icon: IconName; text: string };
  blocks: Block[];
};

export type JourneyTexts = Record<Stage, (c: Couple) => StageText>;

/** The items, when the condition holds. */
export function only<T>(condition: boolean, ...items: T[]): T[] {
  return condition ? items : [];
}
