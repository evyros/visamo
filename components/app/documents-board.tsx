"use client";

import Link from "next/link";
import { upload } from "@vercel/blob/client";
import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
  type Ref,
} from "react";
import { deleteFile, finishUpload, startUpload, type UploadError } from "@/app/(app)/(main)/file/documents/actions";
import {
  dismiss as dismissAction,
  reviewOpened,
  undoDismiss,
  type DismissResult,
} from "@/app/(app)/(main)/file/documents/check-actions";
import type { Locale } from "@/i18n/config";
import { formatAgo, formatDate } from "@/i18n/format";
import type { Messages } from "@/i18n/messages";
import { format } from "@/i18n/messages";
import { buyUrl } from "@/lib/buy-paths";
import { sameSet } from "@/lib/same-set";
import { newTab } from "@/lib/site";
import { dismissReasons, MAX_DISMISS_NOTE, type DismissReason, type FindingKind } from "@/lib/checks/dismissals";
import type { CheckRating } from "@/lib/checks/result";
import type { CheckView, DismissedView, FindingView, HistoryView } from "@/lib/checks/view";
import { checkedProgressOf, progressOf, standingOf, uploadedKeys, type Standing } from "@/lib/documents/progress";
import type { StepDetails, StepDetailsPart } from "@/lib/document-steps";
import type { StepKind } from "@/lib/documents/steps";
import { ACCEPTED_TYPES, MAX_DOCUMENT_BYTES, MAX_FILE_BYTES, MAX_FILES_PER_DOCUMENT, isAcceptedType } from "@/lib/files/rules";
import type { FileView } from "@/lib/files/view";
import { ProgressBar, StandingCounts, standingCounts } from "@/components/app/document-progress";
import { Notice } from "@/components/app/auth-ui";
import { CheckCoverage } from "@/components/app/check-coverage";
import { Dialog } from "@/components/app/dialog";
import { Icon, type IconName } from "@/components/icons";
import { StepGlyph, type StepGlyphName } from "@/components/step-glyph";
import { LogoMark } from "@/components/logo";
import { DEVICE_CHOICE_MAX_AGE, DOCUMENTS_VIEW_COOKIE } from "@/lib/device-flags";
import { DocumentsNewLook } from "@/components/app/documents-new-look";

// The documents page: the case's list, grouped by type or by whose document
// it is (the couple's choice, remembered on the device), each document a card
// that opens to its uploads. Outside a partner's own group, a tab with their name
// on the card's top edge says whose it is. A file goes through two phases:
// uploading (straight to the Blob store, with progress) and processing
// (finishUpload checks it, records it and makes its thumbnail). Then the
// server's thumbnail replaces the local preview.
//
// A document can be checked (api/documents/check): all its files together.
// The result shows while the files it checked are the ones there; once they
// change, the document can be checked again. A finding the couple says is
// wrong can be dismissed, with a reason (check-actions.ts): the rating is
// worked out again without it, and it stays folded under the others, to undo.
//
// Uploaded isn't done: a document is ready only once a check passed it (looks
// good, or tips only). Without Full file check, the progress counts uploads
// (the free check shows its result on its card, and so do the ones the admin
// approved, all but the case's first locked: lib/checks/free.ts); with it,
// the progress counts ready documents.
//
// Each card lists what to do to its document before uploading it (the
// apostille, the translation). It only explains: nothing there is tracked.

/**
 * The page's labels, without the texts the server already turned into each card's strings (the
 * steps, the countries' texts, what can replace a document): they'd only add weight to the page.
 */
export type BoardLabels = Omit<
  Messages["app"]["documentsPage"],
  "steps" | "issuers" | "affidavitInstead" | "oneAffidavit" | "types" | "progressHintDelay" | "progressHintSmooth"
> & {
  steps: Pick<Messages["app"]["documentsPage"]["steps"], "heading">;
};
type Labels = BoardLabels;

export type DocumentItem = {
  key: string;
  /** The short title, which never says whose it is. */
  title: string;
  /** The partner, for one of theirs: their name up to the first space, on the badge on the card's top edge, outside their own group. */
  whose?: Whose;
  /** The title with the partner's name for one of theirs ("Passport (John)"), for lists outside the groups. */
  namedTitle: string;
  description: string;
  /** Bullets right under the description: the document's own (the same for every couple), then what it has to show by the couple's case; empty for most documents. */
  points: string[];
  /** The Misrad Hapnim form to fill in, for the forms themselves. */
  form?: { name: string; url: string };
  /** A website tool that helps get it: the recommendation letters tool. */
  tool?: { label: string; url: string };
  /** What to do to it before uploading it, in order: certification, sending, translation, signing. */
  steps: StepItem[];
  /**
   * After the steps, in a box that opens: what can replace the document if it can't be had, and
   * where else that affidavit goes (`tip`).
   */
  instead?: { title: string; text: string; tip?: string };
  /** After the steps: where else one affidavit goes, when there's no box for it. */
  notes: string[];
  /** Only if it applies to the couple (the description says when). */
  optional: boolean;
  check: {
    /** Whether this document can be checked yet (its check is written). */
    checkable: boolean;
    running: boolean;
    last: CheckView | null;
  };
};

/** A partner: their name up to the first space, and which partner they are, for their badge's tint. */
type Whose = { name: string; partner: "israeli" | "foreign" };

/**
 * Each partner's badge tint: both neutral, warm for the Israeli partner (the card's own border
 * color, so its line runs into the badge) and a cool grey for the foreign partner. Never a status
 * color: those mean ready or needs attention.
 */
const whoseTint: Record<Whose["partner"], string> = { israeli: "bg-line-200", foreign: "bg-slate-200" };

/** One step; `details`, the full text, opens under the short one. */
type StepItem = { kind: StepKind; label: string; text: string; details?: StepDetails };

/** What the case has for document checks. */
export type CheckSettings = {
  /** The case bought Full file check: every document can be checked. */
  bought: boolean;
  /** The checks left. Without Full file check, its one free check, until it's used (or the admin's first approved result uses it). */
  left: number;
  /** Shown near the fair-use limit. */
  notice: string | null;
  supportUrl: string;
  /** With what a check covered: the couple's procedure (5.2.0008 or 5.2.0009). */
  procedure: string;
  /** The website's sources page, where the knowledge comes from. */
  sourcesUrl: string;
};

/**
 * What a card's check can do now: check (Full file check), use the case's
 * free check, or, once that's used, lead to the buy page.
 */
type CheckAccess = "bought" | "free" | "used";

/**
 * What a card's check footer needs from the settings. `busy`: a free case's
 * one check is running on a card, so another card's can't start.
 */
type FooterSettings = Pick<CheckSettings, "notice" | "supportUrl" | "procedure" | "sourcesUrl"> & {
  access: CheckAccess;
  busy: boolean;
};

/** `waiting`: this page started the check and waits on its answer, which brings the result. */
type ItemCheck = { running: boolean; last: CheckView | null; error?: string; waiting?: boolean };

/** The result, while it was checked against these very files and the current details. */
function freshResult(check: ItemCheck, files: readonly FileView[]) {
  const last = check.last;
  return last && last.detailsFresh && sameSet(last.fileIds, files.map((f) => f.id)) ? last : null;
}

/** Where a document stands: nothing yet, uploaded, or its current check's verdict. */
type DocState = "todo" | "uploaded" | "ready" | "readyTips" | "needsFixing" | "unreadable";

function docState(uploaded: boolean, result: CheckView | null): DocState {
  if (!uploaded) return "todo";
  if (!result) return "uploaded";
  if (result.rating === "looksGood") return "ready";
  if (result.rating === "canImprove") return "readyTips";
  return result.rating;
}

/**
 * A group of cards: a type of document or whose they are, or "afterArrival", the ones done once
 * the foreign partner is in Israel, which `intro` explains. `id` is its anchor (the overview links
 * to the groups by person). `showWhose`: the tag with the partner's name by their documents' titles.
 */
export type DocumentGroup = {
  id: string;
  title: string;
  intro?: string;
  icon: IconName;
  keys: string[];
  showWhose: boolean;
};

/** The page's two groupings. */
export type GroupingView = "type" | "person";
const groupingViews: readonly GroupingView[] = ["type", "person"];

/**
 * Remembers the grouping on this device, in a cookie the page reads (DOCUMENTS_VIEW_COOKIE), so the
 * server draws the list in it from the start, never reordering it once it shows.
 */
function saveView(view: GroupingView) {
  document.cookie = `${DOCUMENTS_VIEW_COOKIE}=${view}; path=/; max-age=${DEVICE_CHOICE_MAX_AGE}; samesite=lax`;
}

/** What the address points to (#…), decoded; empty if nothing, or if it can't be decoded. */
function linkTarget() {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
}

/** Files for a document no longer on the list: kept, shown, and only removable. */
export type RetiredDocument = { key: string; title: string };

/** A file on its way: not in the case's files until finishUpload succeeds. */
type Pending = {
  id: string;
  documentKey: string;
  file: File;
  /** A local preview of an image, shown until the server's thumbnail. */
  previewUrl: string | null;
  phase: "uploading" | "processing" | "failed";
  percent: number;
  /** Set once startUpload picked the path. */
  target?: { fileId: string; pathname: string };
  /** The upload reached the store: a retry only redoes processing. */
  uploaded: boolean;
  error?: UploadError;
  /** A file this one replaces, removed once it's done. */
  replaces?: string;
};

/** Runs at most `size` tasks at once, gentler on phones. */
function useLimiter(size: number) {
  const active = useRef(0);
  const waiting = useRef<(() => void)[]>([]);
  return useCallback(
    async (task: () => Promise<void>) => {
      if (active.current >= size) await new Promise<void>((resolve) => waiting.current.push(resolve));
      active.current++;
      try {
        await task();
      } finally {
        active.current--;
        waiting.current.shift()?.();
      }
    },
    [size],
  );
}

/** Multipart splits a large file into parts that retry on their own. */
const MULTIPART_FROM = 8 * 1024 * 1024;

/** How often the page asks for a check that's running without it: started before a reload, or by the partner. */
const CHECK_POLL_MS = 10_000;

/** Every item's check as it is now (api/documents/check); null if it can't be had. */
async function currentChecks() {
  const response = await fetch("/api/documents/check").catch(() => null);
  if (!response?.ok) return null;
  return (await response.json().catch(() => null)) as {
    checks: Record<string, Omit<ItemCheck, "error">>;
    checksLeft: number;
  } | null;
}

export function DocumentsBoard({
  title,
  newLook,
  savedView,
  t,
  items,
  views,
  retired,
  files: initialFiles,
  locale,
  intlLocale,
  checks: settings,
}: {
  /** The page's title: drawn here, so the grouping toggle can share its row. */
  title: string;
  /** The user used the page before it was grouped by type: tell them once, on this device. */
  newLook: boolean;
  /** The grouping chosen on this device, from its cookie: by type unless the couple chose by person. */
  savedView: GroupingView;
  t: Labels;
  items: DocumentItem[];
  views: Record<GroupingView, DocumentGroup[]>;
  retired: RetiredDocument[];
  files: FileView[];
  locale: Locale;
  intlLocale: string;
  checks: CheckSettings;
}) {
  const [files, setFiles] = useState(initialFiles);

  // The grouping: the one chosen on this device (read by the page from its cookie); or, arriving by
  // a link to a group only the other grouping has (the overview links to the groups by person), that
  // one, until the couple chooses.
  const [view, setView] = useState<GroupingView>(savedView);
  // Once the couple has used the toggle, a link no longer changes the grouping.
  const toggled = useRef(false);
  const latestViews = useRef(views);
  useEffect(() => {
    latestViews.current = views;
  }, [views]);

  // What a link points to (#…), followed on arriving and when the link changes, never again after:
  // - a card (#doc-…, like the overview's free-check box): it opens and comes into view once, not
  //   each time it's drawn anew, as when the grouping changes;
  // - a group (#israeli): its grouping shows if only the other one has it, and it comes into view.
  const [linkedCard, setLinkedCard] = useState<string | null>(null);
  const clearLinkedCard = useCallback(() => setLinkedCard(null), []);
  const linkedGroup = useRef<string | null>(null);
  const [followed, setFollowed] = useState(0);
  useEffect(() => {
    const follow = () => {
      const id = linkTarget();
      if (id.startsWith("doc-")) {
        setLinkedCard(id.slice("doc-".length));
        return;
      }
      const has = (v: GroupingView) => latestViews.current[v].some((g) => g.id === id);
      if (!id || (!has("type") && !has("person"))) return;
      const only = has("type") && !has("person") ? "type" : has("person") && !has("type") ? "person" : null;
      if (only && !toggled.current) setView(only);
      linkedGroup.current = id;
      setFollowed((n) => n + 1);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  // The linked group, as soon as it's on the page: now if its grouping already shows, or once the
  // grouping the link switched to is drawn. Kept until then: on arriving, this first runs before the
  // switch is drawn. The toggle forgets it, so it never brings the page back to it later.
  useEffect(() => {
    const group = linkedGroup.current && document.getElementById(linkedGroup.current);
    if (!group) return;
    group.scrollIntoView();
    linkedGroup.current = null;
  }, [followed, view]);

  const choose = (v: GroupingView) => {
    toggled.current = true;
    linkedGroup.current = null;
    setView(v);
    saveView(v);
    // A link's target (#israeli, #doc-…) belongs to how the page was before: drop it, so the address
    // is the page itself and a reload doesn't follow it again. Replacing it neither scrolls nor
    // counts as following a link.
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };
  const itemOf = new Map(items.map((item) => [item.key, item]));

  const [checks, setChecks] = useState<Record<string, ItemCheck>>(() =>
    Object.fromEntries(
      items.map((item) => [item.key, { running: item.check.running, last: item.check.last }]),
    ),
  );
  // Shared by both partners: a check either of them runs spends from it.
  const [checksLeft, setChecksLeft] = useState(settings.left);
  const access: CheckAccess = settings.bought ? "bought" : checksLeft > 0 ? "free" : "used";
  // A free check running, this page's or the partner's (the polling sees it).
  const busy = access === "free" && Object.values(checks).some((c) => c.running);
  const footer: FooterSettings = {
    access,
    busy,
    notice: settings.notice,
    supportUrl: settings.supportUrl,
    procedure: settings.procedure,
    sourcesUrl: settings.sourcesUrl,
  };
  const [pending, setPending] = useState<Pending[]>([]);
  // Per document: an error about files that weren't added.
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});
  const limit = useLimiter(2);
  // Local previews still open, revoked when done or when leaving the page.
  const previewUrls = useRef(new Set<string>());
  const revoke = (url: string | null) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    previewUrls.current.delete(url);
  };
  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const change = (id: string, update: Partial<Pending>) =>
    setPending((list) => list.map((p) => (p.id === id ? { ...p, ...update } : p)));

  async function run(item: Pending) {
    let { target, uploaded } = item;
    try {
      if (!target) {
        const started = await startUpload(item.documentKey);
        if ("error" in started) return change(item.id, { phase: "failed", error: started.error });
        target = started;
        change(item.id, { target });
      }
      if (!uploaded) {
        change(item.id, { phase: "uploading", percent: 0, error: undefined });
        await upload(target.pathname, item.file, {
          access: "private",
          handleUploadUrl: "/api/files/upload",
          contentType: item.file.type,
          multipart: item.file.size >= MULTIPART_FROM,
          onUploadProgress: ({ percentage }) => change(item.id, { percent: Math.round(percentage) }),
        });
        uploaded = true;
        change(item.id, { uploaded });
      }
      change(item.id, { phase: "processing", error: undefined });
      const result = await finishUpload({
        fileId: target.fileId,
        documentKey: item.documentKey,
        name: item.file.name,
      });
      if ("error" in result) {
        // Missing, or rejected and deleted: the next try uploads again, to a new path.
        const again = result.error === "missing" || result.error === "type" || result.error === "size" || result.error === "total";
        return change(item.id, {
          phase: "failed",
          error: result.error,
          ...(again && { uploaded: false, target: undefined }),
        });
      }
      setFiles((list) => [...list, result.file]);
      setPending((list) => list.filter((p) => p.id !== item.id));
      revoke(item.previewUrl);
      if (item.replaces) void remove(item.replaces);
    } catch (error) {
      console.error("upload failed", error);
      change(item.id, { phase: "failed", error: "generic" });
    }
  }

  function add(documentKey: string, chosen: File[], replaces?: string) {
    const kept = files.filter((f) => f.documentKey === documentKey && f.id !== replaces);
    const queued = pending.filter((p) => p.documentKey === documentKey);
    const here = kept.length + queued.length;
    let bytes = kept.reduce((total, f) => total + f.size, 0) + queued.reduce((total, p) => total + p.file.size, 0);
    let error: string | undefined;
    const room = Math.max(0, MAX_FILES_PER_DOCUMENT - here);
    const accepted = chosen.filter((file) => {
      if (!isAcceptedType(file.type)) error = t.errors.type;
      else if (file.size > MAX_FILE_BYTES) error = t.errors.size;
      else return true;
      return false;
    });
    if (accepted.length > room) error = t.errors.tooMany;
    // In the order chosen, while the document's files together still fit.
    const fitting = accepted.slice(0, room).filter((file) => {
      if (bytes + file.size > MAX_DOCUMENT_BYTES) {
        error = t.errors.total;
        return false;
      }
      bytes += file.size;
      return true;
    });
    setAddErrors((errors) => ({ ...errors, [documentKey]: error ?? "" }));

    const items: Pending[] = fitting.map((file) => ({
      id: crypto.randomUUID(),
      documentKey,
      file,
      previewUrl: file.type.startsWith("image/") ? preview(file) : null,
      phase: "uploading",
      percent: 0,
      uploaded: false,
      replaces,
    }));
    setPending((list) => [...list, ...items]);
    for (const item of items) void limit(() => run(item));
  }

  function preview(file: File) {
    const url = URL.createObjectURL(file);
    previewUrls.current.add(url);
    return url;
  }

  function retry(item: Pending) {
    change(item.id, { phase: item.uploaded ? "processing" : "uploading", error: undefined });
    void limit(() => run(item));
  }

  function dismiss(item: Pending) {
    revoke(item.previewUrl);
    setPending((list) => list.filter((p) => p.id !== item.id));
  }

  async function remove(fileId: string) {
    const result = await deleteFile(fileId);
    if (!result.error) setFiles((list) => list.filter((f) => f.id !== fileId));
  }

  const setCheck = (key: string, update: Partial<ItemCheck>) =>
    setChecks((all) => ({ ...all, [key]: { ...all[key], ...update } }));

  async function check(documentKey: string) {
    setCheck(documentKey, { running: true, waiting: true, error: undefined });
    const errors = t.check.errors;
    try {
      const response = await fetch("/api/documents/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentKey }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        check?: CheckView;
        checksLeft?: number;
        error?: string;
        maxPages?: number;
      };
      if (typeof body.checksLeft === "number") setChecksLeft(body.checksLeft);
      if (response.ok && body.check) return setCheck(documentKey, { running: false, waiting: false, last: body.check });
      // The free check was used (by the partner, maybe): the card leads to the buy page, which says so.
      if (body.error === "notIncluded") {
        setChecksLeft(0);
        return setCheck(documentKey, { running: false, waiting: false });
      }
      const error = format(errors[body.error as keyof typeof errors] ?? errors.generic, { max: body.maxPages ?? "" });
      setCheck(documentKey, { running: false, waiting: false, error });
    } catch (error) {
      console.error("check failed", error);
      setCheck(documentKey, { running: false, waiting: false, error: errors.generic });
    }
  }

  /**
   * Dismisses a finding or undoes it; the item's check comes back with its
   * rating worked out again. A failed dismissal says so in its dialog; a
   * failed undo, on the card.
   */
  async function changeDismissal(documentKey: string, act: () => Promise<DismissResult>, { errorOnCard = true } = {}) {
    const result = await act().catch((error) => {
      console.error("dismissal failed", error);
      return null;
    });
    if (!result || "error" in result) {
      if (errorOnCard) setCheck(documentKey, { error: t.check.dismiss.error });
      return false;
    }
    setCheck(documentKey, { last: result.check, error: undefined });
    return true;
  }

  // The checks as they are now, for items this page isn't waiting on itself.
  const refreshChecks = useCallback(() => {
    void currentChecks().then((now) => {
      if (now) setChecksLeft(now.checksLeft);
      setChecks((all) => {
        const next = { ...all };
        for (const [key, state] of Object.entries(now?.checks ?? {})) {
          if (key in next && !next[key].waiting) next[key] = { ...next[key], ...state };
        }
        return next;
      });
    });
  }, []);

  // Once on arriving: the browser's Back button shows the page as it was first loaded.
  useEffect(() => {
    refreshChecks();
  }, [refreshChecks]);

  // While a check runs that this page didn't start, until it ends.
  const waitingOnOthers = Object.values(checks).some((c) => c.running && !c.waiting);
  useEffect(() => {
    if (!waitingOnOthers) return;
    const timer = setInterval(refreshChecks, CHECK_POLL_MS);
    return () => clearInterval(timer);
  }, [waitingOnOthers, refreshChecks]);

  const filesOf = (key: string) => files.filter((f) => f.documentKey === key);
  // Each card's status pill, and where it stands in the progress.
  const states: Record<string, DocState> = {};
  const results: Record<string, CheckView | null> = {};
  const standing = new Map<string, Standing>();
  for (const item of items) {
    const here = filesOf(item.key);
    const result = freshResult(checks[item.key], here);
    results[item.key] = result;
    states[item.key] = docState(here.length > 0, result);
    standing.set(item.key, standingOf(here.length > 0, item.check.checkable, result?.rating ?? null));
  }
  const uploads = progressOf(items, uploadedKeys(files));
  const checked = checkedProgressOf(items, standing);
  const counts = standingCounts(checked, t.progressChecked, locale);
  // Without Full file check: what the free check found, so it isn't missed on the cards below.
  const found = settings.bought
    ? null
    : freeFindingsOf(
        // In the order the cards are shown.
        views[view].flatMap((g) => g.keys).flatMap((key) => itemOf.get(key) ?? []),
        states,
        results,
        checks,
      );
  // A retired document's files can only be removed; once they all are, it goes.
  const retiredLeft = retired.filter((r) => files.some((f) => f.documentKey === r.key));

  return (
    <>
      {/* The grouping toggle sits by the title, where there's room anyway, so it costs the list no
          height. Compact, so it fits beside the title on phones too; it wraps under it only if it can't. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">{title}</h1>
        <div role="group" aria-label={t.view.label} className="inline-flex shrink-0 rounded-full border border-line-200 bg-white p-1">
          {groupingViews.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => choose(v)}
              className={`h-7 rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                view === v ? "bg-navy-900 text-white" : "text-navy-900 hover:bg-navy-900/5"
              }`}
            >
              {t.view[v]}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 text-slate-700">{t.intro}</p>
      {newLook && <DocumentsNewLook t={t.newLook} personLabel={t.view.person} />}

      <section className="mt-6 rounded-card border border-line-200 bg-white p-5">
        {settings.bought ? (
          <>
            <StandingCounts counts={counts} />
            <div className="mt-3">
              <ProgressBar
                value={{ kind: "checks", progress: checked }}
                label={counts.map((c) => c.text).join(", ")}
              />
            </div>
          </>
        ) : (
          <>
            <p className="font-semibold text-navy-900">{format(t.progress, uploads)}</p>
            <div className="mt-3">
              <ProgressBar value={{ kind: "uploads", progress: uploads }} label={format(t.progress, uploads)} />
            </div>
            {found ? (
              <FreeFindings t={t} found={found} locale={locale} />
            ) : (
              // Nothing found: the same box, in green, with what Full file check does.
              <FullCheckBox t={t} tone="good" centered>
                <p className="text-[15px] leading-6 text-slate-700">{t.progressHint}</p>
              </FullCheckBox>
            )}
          </>
        )}
      </section>

      {views[view].map((group) => (
        <section key={`${view}-${group.id}`} id={group.id} className="mt-8 scroll-mt-24">
          <h2 className="flex items-center gap-2.5 text-lg font-semibold text-navy-900">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-900/5">
              <Icon name={group.icon} className="size-[18px]" />
            </span>
            {group.title}
          </h2>
          {group.intro && <p className="mt-1 text-[15px] text-slate-600">{group.intro}</p>}
          <ul className="mt-4 space-y-4">
            {group.keys.map((key) => itemOf.get(key)!).map((item) => (
              <li key={item.key}>
                <DocumentCard
                  t={t}
                  item={item}
                  whose={group.showWhose ? item.whose : undefined}
                  linked={linkedCard === item.key}
                  onLinked={clearLinkedCard}
                  locale={locale}
                  intlLocale={intlLocale}
                  check={checks[item.key]}
                  state={states[item.key]}
                  settings={footer}
                  onCheck={() => check(item.key)}
                  dismissals={{
                    onDismiss: (runId, kind, index, reason, note) =>
                      changeDismissal(
                        item.key,
                        () => dismissAction({ documentKey: item.key, runId, kind, index, reason, note }),
                        { errorOnCard: false },
                      ),
                    onUndo: (dismissalId) =>
                      changeDismissal(item.key, () => undoDismiss({ documentKey: item.key, dismissalId })),
                  }}
                  files={filesOf(item.key)}
                  pending={pending.filter((p) => p.documentKey === item.key)}
                  error={addErrors[item.key]}
                  onAdd={(chosen, replaces) => add(item.key, chosen, replaces)}
                  onRemove={remove}
                  onRetry={retry}
                  onDismiss={dismiss}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {retiredLeft.length > 0 && (
        <section id="retired" className="mt-8 scroll-mt-24">
          <h2 className="text-lg font-semibold text-navy-900">{t.groups.retired}</h2>
          <p className="mt-1 text-[15px] text-slate-600">{t.retiredIntro}</p>
          <ul className="mt-3 space-y-3">
            {retiredLeft.map((r) => (
              <li key={r.key}>
                <RetiredCard
                  t={t}
                  title={r.title}
                  intlLocale={intlLocale}
                  files={files.filter((f) => f.documentKey === r.key)}
                  onRemove={remove}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** A document that left the list, with the files it had. Nothing can be added to it. */
function RetiredCard({
  t,
  title,
  intlLocale,
  files,
  onRemove,
}: {
  t: Labels;
  title: string;
  intlLocale: string;
  files: FileView[];
  onRemove: (fileId: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <div className="rounded-card border border-line-200 bg-white">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-3 rounded-card p-4 text-start focus-visible:outline-2 focus-visible:outline-teal-600 sm:p-5"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-navy-900">{title}</span>
            <span className="rounded-full bg-sand-50 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {t.status.retired}
            </span>
          </span>
        </span>
        <span className="flex h-[1lh] shrink-0 items-center">
          <Icon
            name="chevronDown"
            className={`size-5 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      <div id={bodyId} hidden={!open}>
        <ul className="grid grid-cols-3 gap-3 border-t border-line-200 px-4 pt-4 pb-5 sm:grid-cols-4 sm:px-5">
          {files.map((file) => (
            <li key={file.id}>
              <FileTile t={t} file={file} intlLocale={intlLocale} onRemove={() => onRemove(file.id)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

type FileHandlers = {
  onAdd: (files: File[], replaces?: string) => void;
  onRemove: (fileId: string) => Promise<void>;
  onRetry: (item: Pending) => void;
  onDismiss: (item: Pending) => void;
};

function DocumentCard({
  t,
  item,
  whose,
  linked,
  onLinked,
  locale,
  intlLocale,
  check,
  state,
  settings,
  onCheck,
  dismissals,
  files,
  pending,
  error,
  ...handlers
}: {
  t: Labels;
  item: DocumentItem;
  /** The partner, on the badge on the card's top edge: left out in their own group. */
  whose?: Whose;
  /** A link points to this card: open it and bring it into view, then tell the board (`onLinked`). */
  linked: boolean;
  onLinked: () => void;
  locale: Locale;
  intlLocale: string;
  check: ItemCheck;
  state: DocState;
  settings: FooterSettings;
  onCheck: () => void;
  dismissals: Dismissals;
  files: FileView[];
  pending: Pending[];
  error?: string;
} & FileHandlers) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const anchor = `doc-${item.key}`;
  const cardRef = useRef<HTMLDivElement>(null);
  const uploaded = files.length > 0;
  const fresh = !!freshResult(check, files);

  // A link to the card (#doc-…, followed by the board): it opens and comes into view, once.
  useEffect(() => {
    if (!linked) return;
    const show = () => {
      setOpen(true);
      cardRef.current?.scrollIntoView();
      onLinked();
    };
    show();
  }, [linked, onLinked]);
  // The tool's pill shows on the closed card until something's uploaded,
  // then moves inside it.
  const toolOnTop = item.tool && !uploaded && pending.length === 0 ? item.tool : null;

  return (
    <div id={anchor} ref={cardRef} className="relative scroll-mt-24 rounded-card border border-line-200 bg-white">
      {/* Whose it is: a badge on the top edge, at the start corner, so it takes no room in the row and
          every title lines up. Filled, with no outline, so the card's line runs into it instead of
          crossing another line; each partner's tint tells them apart. Clicks go through it to the
          card; the button says the name to screen readers. */}
      {whose && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-2.5 start-4 z-10 max-w-40 truncate rounded-full px-2 text-xs leading-5 font-medium text-slate-700 ${whoseTint[whose.partner]}`}
        >
          {whose.name}
        </span>
      )}
      {/* The header opens and closes the card: its button's ::after covers the
          whole row, arrow included. The tool's pill sits above that layer, so
          clicking it only opens the tool. The pill shares the title's row and
          wraps under it when there's no room. */}
      <div className="relative flex items-start gap-3 p-4 sm:p-5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((o) => !o)}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-start after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-teal-600"
          >
            <span className="font-semibold text-navy-900">
              {item.title}
              {whose && <span className="sr-only">, {whose.name}</span>}
            </span>
            <Status t={t} state={state} optional={item.optional} />
          </button>
          {toolOnTop && (
            <a
              href={toolOnTop.url}
              {...newTab}
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3.5 py-1.5 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Icon name="send" className="size-4 shrink-0" />
              {toolOnTop.label}
            </a>
          )}
        </div>
        {/* In a box one text line tall, centered on the title's first line. It
            lets clicks through to the header's button: rotated, it would
            otherwise sit above it. */}
        <span aria-hidden="true" className="pointer-events-none flex h-[1lh] shrink-0 items-center">
          <Icon
            name="chevronDown"
            className={`size-5 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </div>

      <div id={bodyId} hidden={!open}>
        <div className="border-t border-line-200 px-4 pt-4 pb-5 sm:px-5">
          <p className="text-[15px] text-slate-700">{item.description}</p>
          {item.points.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 ps-5 text-[15px] text-slate-700">
              {item.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          {item.form && (
            <a
              href={item.form.url}
              {...newTab}
              className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold text-teal-700 hover:underline"
            >
              <Icon name="pdf" className="size-5 shrink-0" />
              {format(t.form, { form: item.form.name })}
            </a>
          )}
          {item.tool && !toolOnTop && (
            <a
              href={item.tool.url}
              {...newTab}
              className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold text-teal-700 hover:underline"
            >
              <Icon name="send" className="size-5 shrink-0" />
              {item.tool.label}
            </a>
          )}
          {item.steps.length > 0 && (
            <div className="mt-4">
              {/* The route of circles says these are the steps: the heading is only for screen readers. */}
              <ol aria-label={t.steps.heading}>
                {item.steps.map((step, i) => (
                  <StepRow key={`${step.kind}-${i}`} step={step} last={i === item.steps.length - 1} />
                ))}
              </ol>
              {item.instead && <InsteadBox {...item.instead} />}
              {item.notes.map((note) => (
                <p key={note} className="mt-2 text-[15px] text-slate-700">
                  {note}
                </p>
              ))}
            </div>
          )}
          <Uploads
            t={t}
            intlLocale={intlLocale}
            files={files}
            pending={pending}
            error={error}
            {...handlers}
          />
        </div>

        {/* Every card ends with a way to ask about it; a checkable one, with its check. */}
        {item.check.checkable ? (
          <CheckFooter
            t={t}
            locale={locale}
            documentKey={item.key}
            check={check}
            fresh={fresh}
            settings={settings}
            uploaded={uploaded}
            fileCount={files.length}
            uploading={pending.length > 0}
            onCheck={onCheck}
            dismissals={dismissals}
          />
        ) : (
          <section aria-label={t.ask.label} className={footerClass}>
            <div className="flex min-h-10 items-center">
              <AskLink documentKey={item.key}>{t.ask.label}</AskLink>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const footerClass = "rounded-b-card border-t border-line-200 bg-white px-4 py-3 sm:px-5";

/**
 * A short note above what it wraps, while the pointer is on it. On the wrapper,
 * so it shows for a disabled button too. Aligned to the end: it sits at a row's end.
 */
function Tooltip({ id, text, children }: { id: string; text: string; children: ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none invisible absolute end-0 bottom-full z-10 mb-2 w-max max-w-64 rounded-lg bg-navy-900 px-3 py-1.5 text-sm text-white opacity-0 shadow-soft transition-opacity group-hover:visible group-hover:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

/** Into a new chat about the document, with a question about it begun in the box. */
function AskLink({ documentKey, children }: { documentKey: string; children: ReactNode }) {
  return (
    <Link
      href={`/chat?about=${encodeURIComponent(documentKey)}`}
      // Its baseline is its text's (the icon is centered on it), so a row can line it up with other text.
      className="inline-flex shrink-0 items-baseline gap-1.5 text-[15px] font-semibold text-teal-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
    >
      <Icon name="chat" className="size-4 self-center" />
      {children}
    </Link>
  );
}

/** Whether a drag carries files (not text or a link from the page). */
const dragsFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

/** Per rating: its icon, its solid color, and its pale tint with the icon's color on it. */
const ratingStyle: Record<
  CheckRating,
  { icon: "checkCircle" | "info" | "alertCircle" | "eyeOff"; color: string; tint: string; text: string }
> = {
  looksGood: { icon: "checkCircle", color: "bg-teal-600", tint: "bg-teal-100", text: "text-teal-700" },
  canImprove: { icon: "info", color: "bg-blue-600", tint: "bg-blue-50", text: "text-blue-600" },
  needsFixing: { icon: "alertCircle", color: "bg-crimson-600", tint: "bg-crimson-100", text: "text-crimson-600" },
  unreadable: { icon: "eyeOff", color: "bg-slate-500", tint: "bg-slate-300/30", text: "text-slate-500" },
};

/** The check's rating as an icon alone: the shape tells them apart, not only the color. */
function CheckIcon({ rating, label }: { rating: CheckRating; label: string }) {
  // A passed check carries the logo itself, as Visamo's seal.
  if (rating === "looksGood") {
    return (
      <span role="img" aria-label={label} className="inline-flex shrink-0">
        <LogoMark className="size-6" />
      </span>
    );
  }
  const { icon, color } = ratingStyle[rating];
  return (
    <span
      role="img"
      aria-label={label}
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full text-white ${color}`}
    >
      <Icon name={icon} className="size-4" />
    </span>
  );
}

/**
 * The card's footer: the document check. One row (the state, and the button
 * when there's something to check), then the findings when there's a result.
 */
function CheckFooter({
  t,
  locale,
  documentKey,
  check,
  fresh,
  settings,
  uploaded,
  fileCount,
  uploading,
  onCheck,
  dismissals,
}: {
  t: Labels;
  locale: Locale;
  documentKey: string;
  check: ItemCheck;
  fresh: boolean;
  settings: FooterSettings;
  uploaded: boolean;
  /** The item's uploaded files: the check reads them all, and the button says so once there's more than one. */
  fileCount: number;
  uploading: boolean;
  onCheck: () => void;
  dismissals: Dismissals;
}) {
  const c = t.check;
  const tipId = useId();
  const last = check.last;
  const result = fresh && last ? last : null;
  const button =
    "inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
  // "2 to fix, 1 tip", in the language's plural forms.
  const plural = new Intl.PluralRules(locale);
  const count = (forms: { one: string; other: string }, n: number) =>
    n > 0 && format(plural.select(n) === "one" ? forms.one : forms.other, { count: n });
  // A locked result (lib/checks/free.ts) has no findings here, only how many there are.
  // Its findings come with Full file check: placeholders stand in for them. One with none has nothing to hide.
  const locked =
    result?.locked && settings.access !== "bought" && result.locked.issues + result.locked.recommendations > 0
      ? result.locked
      : null;
  const found = result && (locked ?? { issues: result.issues.length, recommendations: result.recommendations.length });
  const counts = found && [count(c.counts.fix, found.issues), count(c.counts.tip, found.recommendations)];
  // Anything to list under the result. A result without it keeps the other states' row:
  // the result leads it, and the way to ask sits at its end.
  const listed =
    !!result &&
    (!!locked ||
      result.issues.length + result.recommendations.length + result.dismissed.length > 0 ||
      result.rating === "unreadable");
  const inRow = !listed;
  // For a reviewed finding's history: the check found it then.
  const when: HistoryDates = { locale, checkedAt: result?.checkedAt ?? "" };

  let state: ReactNode = null;
  let action: ReactNode = null;
  // A current result shows whether or not checks are included now: it was checked.
  if (result) {
    state = (
      // The texts share a baseline (they're different sizes); the icon is centered on them.
      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {/* Flex, so the icons sit on no text line: its room for descenders would lift them off center. */}
        <span className="flex self-center">
          <CheckIcon rating={result.rating} label={c.ratings[result.rating]} />
        </span>
        <span className="font-semibold text-navy-900">{c.ratings[result.rating]}</span>
        {/* What Visamo checks. Not for files it couldn't read: the check got no further. */}
        {result.rating !== "unreadable" && (
          <span className="-ms-1 flex self-center">
            <CheckCoverage t={c.covered} procedure={settings.procedure} sourcesUrl={settings.sourcesUrl} />
          </span>
        )}
        {result.free && !locked && settings.access !== "bought" && (
          <span className="self-center rounded-full bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-700">{c.free}</span>
        )}
        {counts?.some(Boolean) && (
          <span className="text-slate-700">· {counts.filter(Boolean).join(", ")}</span>
        )}
        {/* At the row's end; on a phone, a line of its own. */}
        <span className={`basis-full text-sm text-slate-500 sm:basis-auto ${inRow ? "" : "sm:ms-auto"}`}>
          {format(result.checkedByName ? c.checkedBy : c.checkedOn, {
            when: formatAgo(new Date(result.checkedAt), locale),
            name: result.checkedByName ?? "",
          })}
        </span>
      </span>
    );
  } else if (check.running) {
    state = (
      <span aria-live="polite" className="flex items-center gap-2">
        <span className="size-4 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
        {c.checking}
      </span>
    );
  } else if (settings.access === "used") {
    // The free check is used (by them, or by the admin's first approved result): the button leads to the buy page.
    // With files uploaded, it says first that they weren't checked: no result here isn't a pass.
    state = uploaded ? c.freeUsedUnchecked : c.freeUsed;
    action = (
      <Link href={buyUrl("/file/documents")} className={`${button} bg-navy-900 text-white hover:bg-navy-800`}>
        <Icon name="visamo" className="size-4" />
        {c.upgrade}
      </Link>
    );
  } else {
    // The button alone, with Full file check or the free check left: its label says whether
    // it was checked before, and when nothing's uploaded, it says why it can't be pressed on hover.
    // While the free check runs on another card, it waits: the result decides whether it's used.
    const checkButton = (
      <button
        type="button"
        onClick={onCheck}
        disabled={!uploaded || uploading || settings.busy}
        aria-describedby={uploaded ? undefined : tipId}
        className={`${button} shine bg-teal-600 text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-line-200 disabled:text-slate-500`}
      >
        <Icon name="visamo" className="-me-0.5 size-5" />
        {checkLabel(c, fileCount, !!last)}
      </button>
    );
    action = uploaded ? (
      checkButton
    ) : (
      <Tooltip id={tipId} text={c.needsOriginal}>
        {checkButton}
      </Tooltip>
    );
  }
  // Before a result: what Visamo checks. By the Check button, which leads its row. Once the free
  // check is used, at the end of its sentence, so the row still ends with the way to Full file check.
  if (action) {
    const coverage = <CheckCoverage t={c.covered} procedure={settings.procedure} sourcesUrl={settings.sourcesUrl} />;
    if (settings.access === "used") {
      state = (
        <>
          {/* Its margins take it out of the line's height: the sentence stays centered on the button. */}
          {state} <span className="-my-1 inline-block align-middle">{coverage}</span>
        </>
      );
    } else {
      action = (
        <span className="flex shrink-0 items-center gap-1.5">
          {action}
          {coverage}
        </span>
      );
    }
  }

  return (
    // A result's icon is a solid disc at the row's top: a little more room above it, so it
    // doesn't crowd the card's edge.
    <section aria-label={c.check} className={`${footerClass} ${result ? "pt-4" : ""}`}>
      {/* As tall as the button until there's a result, so starting a check doesn't make the
          card jump. A result has no button: its row is as tall as its text, and the way to ask
          shares its baseline (centered, the result's taller icon would push it down). */}
      <div
        className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 ${result ? "sm:items-baseline" : "min-h-10"}`}
      >
        {/* The check leads the row, its state by its button, and the way to ask sits at the
            end; on a phone, all at the start, the state a line of its own above them. A
            result's disclaimer is a line of its own under it: on a phone, before the way to
            ask. A result with findings is read first: the way to ask follows them. */}
        {state && (
          <div className={`min-w-0 text-[15px] text-slate-700 ${inRow ? "basis-full sm:basis-auto" : "flex-1"}`}>
            {state}
          </div>
        )}
        {action}
        {inRow && (
          <span className="order-last flex sm:order-none sm:ms-auto">
            <AskLink documentKey={documentKey}>{t.ask.label}</AskLink>
          </span>
        )}
        {inRow && result && <p className="basis-full text-xs text-slate-500 sm:mt-1">{c.disclaimer}</p>}
      </div>

      {result && locked && (
        <div className="mt-2.5">
          <LockedFindings t={t} locked={locked} />
          <div className="mt-3">
            <AskLink documentKey={documentKey}>{t.ask.label}</AskLink>
          </div>
        </div>
      )}
      {result && listed && !locked && (
        <div aria-live="polite">
          {/* One gap between every box, across the issues and the tips. */}
          <div className="mt-2.5 space-y-1.5">
            <Findings
              t={t}
              when={when}
              kind={result.rating === "unreadable" ? "unreadable" : "issue"}
              label={c.issues}
              list={result.issues}
              onDismiss={(...args) => dismissals.onDismiss(result.runId, ...args)}
            />
            {result.rating === "unreadable" && <p className="text-[15px] text-slate-700">{c.unreadableHint}</p>}
            <Findings
              t={t}
              when={when}
              kind="tip"
              label={c.recommendations}
              list={result.recommendations}
              onDismiss={(...args) => dismissals.onDismiss(result.runId, ...args)}
            />
            <Dismissed t={t} when={when} list={result.dismissed} onUndo={dismissals.onUndo} />
          </div>
          <div className="mt-3">
            <AskLink documentKey={documentKey}>
              {result.issues.length > 0 || result.rating === "unreadable" ? t.ask.fix : t.ask.label}
            </AskLink>
          </div>
          <p className="mt-3 text-xs text-slate-500">{c.disclaimer}</p>
        </div>
      )}
      {check.error && (
        <p role="alert" className="mt-2 text-sm font-medium text-terracotta-600">
          {check.error}
        </p>
      )}
      {settings.access === "bought" && settings.notice && (
        <p className="mt-2 text-sm text-slate-600">
          {settings.notice}{" "}
          <a href={settings.supportUrl} {...newTab} className="font-semibold text-teal-700 hover:underline">
            {c.contactSupport}
          </a>
        </p>
      )}
    </section>
  );
}

const findingStyle = {
  issue: { icon: "alertCircle", box: "border-s-crimson-600 bg-crimson-100", color: "text-crimson-600" },
  // Tips are information, not a warning: blue, not amber.
  tip: { icon: "info", box: "border-s-blue-600 bg-blue-50", color: "text-blue-600" },
  // What the checker couldn't read: the rating's grey, not an issue's red.
  unreadable: { icon: "eyeOff", box: "border-s-slate-500 bg-slate-300/30", color: "text-slate-500" },
} as const;

/** A document the free check found something in, for the list under the counts. */
type FoundDocument = { key: string; title: string; rating: CheckRating; fix: number; tips: number };

/**
 * What a free case's checks found, by document: the ones that need fixing
 * and the ones that can be improved, each with how many findings (a locked
 * one's counts too), and how many uploaded documents with a check written
 * have no result yet. With none of those, whether a check found something to
 * fix before the files changed (`earlier`). Null when there's nothing to say.
 */
function freeFindingsOf(
  items: DocumentItem[],
  states: Record<string, DocState>,
  results: Record<string, CheckView | null>,
  checks: Record<string, ItemCheck>,
) {
  const found = (state: DocState) =>
    items.flatMap((i): FoundDocument[] => {
      const result = results[i.key];
      if (states[i.key] !== state || !result) return [];
      const counts = result.locked ?? { issues: result.issues.length, recommendations: result.recommendations.length };
      return [{ key: i.key, title: i.namedTitle, rating: result.rating, fix: counts.issues, tips: counts.recommendations }];
    });
  const fix = found("needsFixing");
  const improve = found("readyTips");
  const unchecked = items.filter((i) => i.check.checkable && states[i.key] === "uploaded").length;
  if (fix.length + improve.length > 0) return { fix, improve, unchecked, earlier: false };
  // Nothing found now, but a check found something to fix before the files or details changed:
  // new files weren't checked, so it doesn't go away. Tips only aren't issues.
  const earlier = items.some((i) => !results[i.key] && checks[i.key]?.last?.rating === "needsFixing");
  return earlier ? { fix, improve, unchecked, earlier } : null;
}

/**
 * In the progress box, without Full file check, once a check found something:
 * how many documents need fixing and can be improved, opening to the list of
 * them with each one's findings counted, how many uploaded documents weren't
 * checked, and the way to Full file check. It takes the place of the general
 * line about Full file check.
 */
function FreeFindings({
  t,
  found,
  locale,
}: {
  t: Labels;
  found: NonNullable<ReturnType<typeof freeFindingsOf>>;
  locale: Locale;
}) {
  const f = t.freeFindings;
  const c = t.check;
  const [open, setOpen] = useState(false);
  const listId = useId();
  const plural = new Intl.PluralRules(locale);
  const forms = (text: { one: string; other: string }, n: number) =>
    format(plural.select(n) === "one" ? text.one : text.other, { count: n });
  const fixing = found.fix.length > 0;
  const counts = [
    { n: found.fix.length, text: forms(f.fix, found.fix.length), dot: "bg-crimson-600" },
    { n: found.improve.length, text: forms(f.improve, found.improve.length), dot: "bg-blue-600" },
  ].filter((count) => count.n > 0);
  const documents = [...found.fix, ...found.improve];
  const tone = fixing || found.earlier ? "fix" : "improve";
  return (
    <FullCheckBox
      t={t}
      tone={tone}
      below={
        // Only what's found now: what was found before was about other files.
        <ul id={listId} hidden={!open || found.earlier} className="relative space-y-1.5 px-4 pb-4 sm:px-5 sm:pb-5">
          {documents.map((d) => (
            <li key={d.key} className="flex items-start gap-2 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-line-200">
              <span className="flex h-[1lh] shrink-0 items-center">
                <CheckIcon rating={d.rating} label={c.ratings[d.rating]} />
              </span>
              <span className="min-w-0 flex-1">
                {/* To its card: the card opens (DocumentCard listens for its hash). */}
                <a href={`#doc-${encodeURIComponent(d.key)}`} className="font-semibold text-navy-900 hover:underline">
                  {d.title}
                </a>
                <span className="text-slate-600">
                  {" · "}
                  {[d.fix > 0 && forms(c.counts.fix, d.fix), d.tips > 0 && forms(c.counts.tip, d.tips)]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
            </li>
          ))}
        </ul>
      }
    >
      <p className="font-semibold text-navy-900">{found.earlier ? f.titleEarlier : fixing ? f.titleFix : f.titleImprove}</p>
      {/* Found before the files changed: no counts or list, the new files weren't checked. */}
      {found.earlier ? (
        <p className="mt-1.5 text-sm text-slate-600">{f.earlier}</p>
      ) : (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="mt-1.5 flex items-start gap-1.5 rounded-md text-start text-sm font-semibold text-navy-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          {/* At the line's start, like a disclosure arrow: left in English, right in Hebrew. On
              the first line, when the counts wrap on a phone. */}
          <span className="flex h-[1lh] shrink-0 items-center">
            <Icon
              name="chevronDown"
              className={`size-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </span>
          {/* Close to the arrow; the counts keep their own room between them. */}
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {counts.map((count) => (
              <span key={count.dot} className="inline-flex items-start gap-2">
                {/* On the first line too, when the count wraps. */}
                <span aria-hidden className="flex h-[1lh] shrink-0 items-center">
                  <span className={`size-2.5 rounded-full ${count.dot}`} />
                </span>
                {count.text}
              </span>
            ))}
          </span>
        </button>
      )}
      {!found.earlier && found.unchecked > 0 && (
        <p className="mt-1 text-sm text-slate-600">{forms(f.unchecked, found.unchecked)}</p>
      )}
    </FullCheckBox>
  );
}

/**
 * The box at the top of the progress, without Full file check: its drawing and
 * backdrop in its tone, what it says (`children`), and the way to Full file
 * check at its end. `below` goes under it all, the box's width: the findings'
 * list. `centered` lines a lone sentence up with the drawing's middle.
 */
function FullCheckBox({
  t,
  tone,
  centered = false,
  below,
  children,
}: {
  t: Labels;
  tone: keyof typeof findingsTone;
  centered?: boolean;
  below?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative mt-4 overflow-hidden rounded-[12px] border border-line-200 bg-sand-50">
      <FindingsBackdrop tone={tone} />
      <div className="relative flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <div className={`flex min-w-0 flex-1 gap-3.5 ${centered ? "items-center" : "items-start"}`}>
          <DocumentScan tone={tone} className="size-12 shrink-0 sm:size-14" />
          <div className="min-w-0">{children}</div>
        </div>
        {/* Beside the text from sm up; on a phone, under it, the box's width. */}
        <Link
          href={buyUrl("/file/documents")}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-[15px] font-semibold text-white shadow-soft hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <Icon name="visamo" className="size-4" />
          {t.check.upgrade}
        </Link>
      </div>
      {below}
    </div>
  );
}

/** The box's accent: red when something needs fixing, blue for tips only, green when nothing was found. */
const findingsTone = {
  fix: { fill: "fill-crimson-600", stroke: "stroke-crimson-600", soft: "fill-crimson-100" },
  improve: { fill: "fill-blue-600", stroke: "stroke-blue-600", soft: "fill-blue-50" },
  good: { fill: "fill-teal-600", stroke: "stroke-teal-600", soft: "fill-teal-100" },
} as const;

/**
 * Two soft circles in the far corner of the free findings box, in its
 * accent's light tint, behind the content. Decorative. Mirrored in Hebrew,
 * so they stay at the end.
 */
function FindingsBackdrop({ tone }: { tone: keyof typeof findingsTone }) {
  const soft = findingsTone[tone].soft;
  return (
    <svg
      viewBox="0 0 200 160"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute -end-10 -top-12 h-48 w-60 rtl:-scale-x-100"
    >
      <circle cx="140" cy="60" r="70" className={soft} />
      <circle cx="70" cy="40" r="38" className={`${soft} opacity-60`} />
    </svg>
  );
}

/**
 * A document under a magnifying glass, one of its lines marked in the
 * accent's color, and a badge: "!" when something needs fixing, "i" for tips,
 * a check mark when nothing was found.
 * One outlined style, like the app's other drawings: navy strokes on flat
 * fills. Decorative.
 */
function DocumentScan({ tone, className }: { tone: keyof typeof findingsTone; className?: string }) {
  const accent = findingsTone[tone];
  const outline = { strokeWidth: 2, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" focusable="false" className={className}>
      {/* The document, its corner folded. */}
      <path
        d="M11 5h17l9 9v32a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z"
        className="fill-white stroke-navy-900"
        {...outline}
      />
      <path d="M28 5v6a3 3 0 0 0 3 3h6" className="fill-teal-100 stroke-navy-900" {...outline} />
      {/* Its lines: one marked, where the check found something. */}
      <path d="M13 20h12M13 33h10M13 39h14" className="stroke-slate-300" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M13 26.5h17" className={accent.stroke} strokeWidth="3" strokeLinecap="round" />
      {/* The magnifying glass over the marked line. */}
      <circle cx="37" cy="33" r="9" className="fill-white/70 stroke-navy-900" strokeWidth="2.5" />
      <path d="M43.5 39.5 50 46" className="stroke-navy-900" strokeWidth="4" strokeLinecap="round" />
      {/* The badge. */}
      <circle cx="43" cy="11" r="7.5" className={`${accent.fill} stroke-white`} strokeWidth="2" />
      {tone === "good" ? (
        <path
          d="m39.6 11.2 2.3 2.3 4.5-4.6"
          className="fill-none stroke-white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : tone === "fix" ? (
        <>
          <path d="M43 7.5v4.5" className="stroke-white" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="43" cy="15" r="1.3" className="fill-white" />
        </>
      ) : (
        <>
          <circle cx="43" cy="7.6" r="1.3" className="fill-white" />
          <path d="M43 10.5v4.5" className="stroke-white" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/**
 * Filler for the locked placeholders: blurred, and never a real finding's
 * text (the server doesn't send those). It wraps like real text: an issue's
 * detail is about one and a half lines on a wide card, more on a phone, and
 * always longer than a tip's. A lone tip gets an issue's detail, so on a
 * phone its box is tall enough for the lock and the button stacked over it.
 */
const LOCKED_ISSUE_DETAIL =
  "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam eaque ipsa quae ab illo inventore veritatis et quasi architecto.";
const LOCKED_FILLER = [
  { title: "Lorem ipsum dolor sit amet", detail: "Consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua." },
  { title: "Ut enim ad minim veniam", detail: "Quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute." },
  { title: "Duis aute irure dolor", detail: "In reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint." },
];

/**
 * A locked result's findings (lib/checks/free.ts): a box for each, red for
 * an issue and blue for a tip, with blurred filler where its text would be,
 * and over them the lock and the way to Full file check. The real findings
 * never reach the page: only how many there are.
 */
function LockedFindings({ t, locked }: { t: Labels; locked: { issues: number; recommendations: number } }) {
  const boxes = [
    ...Array.from({ length: locked.issues }, () => "issue" as const),
    ...Array.from({ length: locked.recommendations }, () => "tip" as const),
  ];
  return (
    <div className="relative min-h-36 sm:min-h-0">
      <ul aria-hidden="true" className="space-y-1.5 select-none">
        {boxes.map((kind, i) => {
          const style = findingStyle[kind];
          const filler = LOCKED_FILLER[i % LOCKED_FILLER.length];
          return (
            <li key={i} className={`flex gap-2 rounded-lg border-s-4 px-3 py-2.5 leading-normal ${style.box}`}>
              <Icon name={style.icon} className={`mt-px size-[18px] shrink-0 ${style.color}`} />
              <div dir="ltr" className="min-w-0 flex-1 blur-[5px]">
                <p className="text-[15px] font-semibold text-navy-900">{filler.title}</p>
                <p className="mt-0.5 text-sm text-slate-700">
                  {kind === "issue" || boxes.length === 1 ? LOCKED_ISSUE_DETAIL : filler.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-white/40 p-3 text-center sm:flex-row sm:gap-4">
        <span className="flex items-center gap-2 text-[15px] font-semibold text-navy-900">
          <Icon name="lock" className="size-5 shrink-0" />
          {t.check.locked}
        </span>
        <Link
          href={buyUrl("/file/documents")}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-[15px] font-semibold text-white hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          {t.check.upgrade}
        </Link>
      </div>
    </div>
  );
}

/** Opens a finding's dismiss dialog, from its history. */
type FindingMenuHandle = { openDismiss: () => void };

/** Dismissing a finding of the item's latest check, or undoing it: true once done. */
type Dismissals = {
  onDismiss: (runId: string, kind: FindingKind, index: number, reason: DismissReason, note: string) => Promise<boolean>;
  onUndo: (dismissalId: string) => Promise<boolean>;
};

/** The kind of finding each list holds, for dismissing it; none for what couldn't be read. */
const findingKindOf = { issue: "issue", tip: "recommendation", unreadable: null } as const;

/**
 * A check's issues or recommendations, each in its own box, tinted and
 * edged by its kind, so there are no headings. `label` names the list for
 * screen readers. For a document made of parts, each box names its part
 * above its title. Each box has a quiet menu to dismiss it as wrong, and
 * under its text, a badge if the team reviewed it, which opens its history.
 */
function Findings({
  t,
  when,
  kind,
  label,
  list,
  onDismiss,
}: {
  t: Labels;
  when: HistoryDates;
  kind: keyof typeof findingStyle;
  label: string;
  list: FindingView[];
  onDismiss: (kind: FindingKind, index: number, reason: DismissReason, note: string) => Promise<boolean>;
}) {
  if (list.length === 0) return null;
  const findingKind = findingKindOf[kind];
  return (
    <ul aria-label={label} className="space-y-1.5">
      {list.map((finding) => (
        <FindingItem
          key={finding.index}
          t={t}
          when={when}
          kind={kind}
          finding={finding}
          onDismiss={findingKind && ((reason, note) => onDismiss(findingKind, finding.index, reason, note))}
        />
      ))}
    </ul>
  );
}

/** One finding's box: its text, its history's badge if the team reviewed it, and its menu. */
function FindingItem({
  t,
  when,
  kind,
  finding,
  onDismiss,
}: {
  t: Labels;
  when: HistoryDates;
  kind: keyof typeof findingStyle;
  finding: FindingView;
  /** None for what couldn't be read: it can't be dismissed. */
  onDismiss: ((reason: DismissReason, note: string) => Promise<boolean>) | null;
}) {
  const style = findingStyle[kind];
  const menu = useRef<FindingMenuHandle>(null);
  const again = finding.history?.outcome === "checkerRight";
  return (
    <li className={`rounded-lg border-s-4 px-3 py-2.5 leading-normal ${style.box}`}>
      <div className="flex gap-2">
        <Icon name={style.icon} className={`mt-px size-[18px] shrink-0 ${style.color}`} />
        <div className="min-w-0 flex-1">
          <FindingText parts={t.check.parts} finding={finding} />
          {finding.history && (
            <HistoryBadge
              t={t}
              when={when}
              kind={kind}
              finding={finding}
              history={finding.history}
              footer={
                onDismiss && {
                  hint: t.check.history.stillDismiss,
                  label: again ? t.check.dismiss.actionAgain : t.check.dismiss.action,
                  onClick: () => menu.current?.openDismiss(),
                }
              }
            />
          )}
        </div>
        {onDismiss && <FindingMenu handle={menu} t={t} finding={finding} again={again} onDismiss={onDismiss} />}
      </div>
    </li>
  );
}

/** A finding's part (for a document made of parts), title and detail. */
function FindingText({ parts, finding }: { parts: Labels["check"]["parts"]; finding: FindingView | DismissedView }) {
  return (
    <div className="min-w-0 flex-1">
      {finding.part && <p className="text-xs font-semibold text-slate-600">{parts[finding.part]}</p>}
      {finding.title && <p className="text-[15px] font-semibold text-navy-900">{finding.title}</p>}
      <p className="mt-0.5 text-sm text-slate-700">{finding.detail}</p>
    </div>
  );
}

/** What a finding's history needs for its dates: the viewer's locale, and when the check found it (ISO). */
type HistoryDates = { locale: Locale; checkedAt: string };

/**
 * The badge of a finding the team reviewed (lib/admin-dismissals.ts), under
 * its text: "Verified by Visamo" when the check was right (the finding is
 * back in the result), "Visamo agrees" when the couple was. It opens the
 * finding's history, which reads top to bottom: the finding in its own
 * colors, so it stands apart from the notes; then each step, with who took
 * it (Visamo's logo, or the partner's initial), when, and what happened
 * (found, dismissed, brought back, reviewed);
 * and at the bottom, what the couple can still do about it (`footer`).
 * Until either partner first opens it, the badge is filled teal, with a ring
 * pulsing out of it (per case: lib/checks/store.ts markReviewOpened).
 *
 * The couple's note is quoted; Visamo's is a card, signed. Visamo's note is
 * about the requirement, never the couple's files. Both are shown as
 * written, in whichever language they were written in.
 */
function HistoryBadge({
  t,
  when,
  kind,
  finding,
  history,
  footer,
  onOpened,
}: {
  t: Labels;
  when: HistoryDates;
  kind: keyof typeof findingStyle;
  finding: FindingView | DismissedView;
  history: HistoryView;
  /** What the couple can still do: dismiss it, or bring it back. Closes the history first. */
  footer: { hint: string; label: string; onClick: () => void } | null;
  /** Called the first time it's opened while new. */
  onOpened?: () => void;
}) {
  const h = t.check.history;
  const d = t.check.dismiss;
  const dialog = useRef<HTMLDialogElement>(null);
  const [isNew, setIsNew] = useState(history.isNew);

  function open() {
    dialog.current?.showModal();
    if (!isNew) return;
    setIsNew(false);
    onOpened?.();
    // If it fails, it pulses again next visit: nothing to tell them.
    reviewOpened(history.reviewId).catch((error) => console.error("reviewOpened failed", error));
  }
  const style = findingStyle[kind];
  const day = (iso: string) => formatDate(new Date(iso), when.locale);
  const steps = [
    { key: "found", visamo: true, name: h.visamo, at: when.checkedAt, body: <p>{h.found}</p> },
    ...history.entries.map((entry, i) =>
      entry.type === "restored"
        ? { key: `u${i}`, visamo: false, name: entry.name ?? h.someone, at: entry.at, body: <p>{h.restored}</p> }
        : entry.type === "dismissed"
        ? {
            key: `d${i}`,
            visamo: false,
            name: entry.name ?? h.someone,
            at: entry.at,
            body: (
              <>
                <p>
                  {h.dismissed} <span className="font-semibold text-navy-900">{d.reasons[entry.reason]}</span>
                </p>
                {entry.note && (
                  <blockquote
                    dir="auto"
                    className="mt-2 border-s-2 border-line-200 ps-3 whitespace-pre-line text-slate-700"
                  >
                    {entry.note}
                  </blockquote>
                )}
              </>
            ),
          }
        : {
            key: `r${i}`,
            visamo: true,
            name: h.visamo,
            at: entry.at,
            body: (
              <>
                <p>{h.reviewed[entry.outcome]}</p>
                {entry.note && (
                  <div className="mt-2 rounded-lg bg-teal-100 px-3.5 py-3 text-navy-900">
                    <p dir="auto" className="whitespace-pre-line">
                      {entry.note}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-teal-700">— {h.signature}</p>
                  </div>
                )}
              </>
            ),
          },
    ),
  ];
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className={`mt-2.5 inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${
          isNew
            ? "animate-badge-pulse bg-teal-600 text-white hover:bg-teal-700"
            : "bg-white text-teal-700 ring-1 ring-teal-600/30 ring-inset hover:bg-teal-100"
        }`}
      >
        <Icon name={history.outcome === "checkerRight" ? "visamo" : "check"} className="size-4 shrink-0" />
        {h.badge[history.outcome]}
        {isNew && <span className="sr-only">{h.new}</span>}
        <span className={`font-normal ${isNew ? "text-white/85" : "text-slate-500"}`}>
          · <span className="underline underline-offset-2">{h.details}</span>
        </span>
      </button>
      <Dialog ref={dialog} title={h.title} closeLabel={h.close} wide>
        {/* The finding as it looks on the card: its kind's tint and icon. */}
        <div className={`flex gap-2 rounded-lg border-s-4 px-3 py-2.5 leading-normal ${style.box}`}>
          <Icon name={style.icon} className={`mt-px size-[18px] shrink-0 ${style.color}`} />
          <FindingText parts={t.check.parts} finding={finding} />
        </div>
        <ol className="mt-6">
          {steps.map(({ key, ...step }, i) => (
            <HistoryStep key={key} {...step} when={day(step.at)} last={i === steps.length - 1} />
          ))}
        </ol>
        {footer && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line-200 pt-4">
            <p className="text-sm text-slate-600">{footer.hint}</p>
            <button
              type="button"
              onClick={() => {
                dialog.current?.close();
                footer.onClick();
              }}
              className="shrink-0 rounded-lg border border-line-200 px-3.5 py-1.5 text-[15px] font-semibold text-navy-900 hover:bg-navy-900/5"
            >
              {footer.label}
            </button>
          </div>
        )}
      </Dialog>
    </>
  );
}

/**
 * One step of a finding's history: who took it, beside a line down to the
 * next step (Visamo's logo, or the partner's initial), when, and what happened.
 */
function HistoryStep({
  visamo,
  name,
  when,
  last,
  body,
}: {
  visamo: boolean;
  name: string;
  when: string;
  last: boolean;
  body: ReactNode;
}) {
  return (
    <li className="relative flex gap-3 pb-6 last:pb-0">
      {!last && <span aria-hidden className="absolute start-4 top-9 bottom-1 w-px -translate-x-1/2 bg-line-200 rtl:translate-x-1/2" />}
      {visamo ? (
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
          <Icon name="visamo" className="size-[18px]" />
        </span>
      ) : (
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sand-50 text-sm font-semibold text-navy-900 ring-1 ring-line-200 ring-inset"
        >
          {Array.from(name)[0]?.toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1 pt-1">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-semibold text-navy-900">{name}</span>
          <span className="text-xs text-slate-500">{when}</span>
        </p>
        <div className="mt-1 text-[15px] leading-relaxed text-slate-700">{body}</div>
      </div>
    </li>
  );
}

/**
 * A finding's menu, at its box's end: "Dismiss…" opens a dialog asking why,
 * from a closed list, with the finding quoted at its top. Two steps on
 * purpose: dismissing is for the rare finding that's wrong, not a way to
 * clear the list. After the team brought it back (`again`), it reads
 * "Dismiss anyway…": the couple still decides. Its handle opens the dialog
 * from the finding's history.
 */
function FindingMenu({
  handle,
  t,
  finding,
  again = false,
  onDismiss,
}: {
  handle?: Ref<FindingMenuHandle>;
  t: Labels;
  finding: FindingView;
  again?: boolean;
  onDismiss: (reason: DismissReason, note: string) => Promise<boolean>;
}) {
  const d = t.check.dismiss;
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<DismissReason | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const name = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => !ref.current?.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // "Something else" says what.
  const ready = reason !== null && (reason !== "other" || note.trim() !== "");

  function openDismiss() {
    setOpen(false);
    setReason(null);
    setNote("");
    setFailed(false);
    dialog.current?.showModal();
  }
  useImperativeHandle(handle, () => ({ openDismiss }));

  return (
    <div ref={ref} className="relative -me-1.5 -mt-1 flex shrink-0 self-start">
      <button
        type="button"
        aria-label={d.menu}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex size-7 items-center justify-center rounded-md text-slate-500 hover:bg-navy-900/5 hover:text-navy-900"
      >
        <Icon name="more" className="size-4" />
      </button>
      {open && (
        <div className="absolute end-0 top-8 z-20 w-48 overflow-hidden rounded-[10px] border border-line-200 bg-white py-1 shadow-soft">
          <button
            type="button"
            onClick={openDismiss}
            className="flex w-full items-center px-3 py-2 text-start text-[15px] text-navy-900 hover:bg-navy-900/5"
          >
            {again ? d.actionAgain : d.action}
          </button>
        </div>
      )}
      <Dialog ref={dialog} title={d.title} closeLabel={d.cancel}>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (!ready || busy) return;
            setBusy(true);
            setFailed(false);
            const done = await onDismiss(reason, note.trim());
            setBusy(false);
            // Kept open on a failure, so what they chose isn't lost.
            if (done) dialog.current?.close();
            else setFailed(true);
          }}
          className="space-y-4"
        >
          {failed && <Notice>{d.error}</Notice>}
          <div className="rounded-lg border-s-4 border-s-line-200 bg-sand-50 px-3 py-2.5 leading-normal">
            <FindingText parts={t.check.parts} finding={finding} />
          </div>
          <fieldset>
            <legend className="sr-only">{d.title}</legend>
            <div className="space-y-2">
              {dismissReasons.map((r) => (
                <label key={r} className="flex items-center gap-2.5 text-[15px] text-navy-900">
                  <input
                    type="radio"
                    name={name}
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="size-4 accent-teal-600"
                  />
                  {d.reasons[r]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-semibold text-navy-900">
            {reason === "other" ? d.noteRequired : d.note}
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={MAX_DISMISS_NOTE}
              rows={3}
              className="mt-1 block w-full rounded-lg border border-line-200 px-3 py-2 text-[15px] font-normal text-navy-900 focus-visible:outline-2 focus-visible:outline-teal-600"
            />
          </label>
          <p className="text-sm text-slate-600">{d.hint}</p>
          {/* At the end side, Dismiss outermost: bottom-left in Hebrew, bottom-right in English. */}
          <div className="flex items-center justify-end gap-4 text-[15px] font-semibold">
            <button type="button" onClick={() => dialog.current?.close()} className="text-slate-600 hover:underline">
              {d.cancel}
            </button>
            <button
              type="submit"
              disabled={!ready || busy}
              className="rounded-lg bg-navy-900 px-4 py-2 text-white hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-line-200 disabled:text-slate-500"
            >
              {d.confirm}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

/**
 * The findings dismissed from the latest check, folded under the others:
 * greyed, with who dismissed each and why, a way to undo it, and the badge
 * if the team reviewed it (not greyed: it's news).
 */
function Dismissed({
  t,
  when,
  list,
  onUndo,
}: {
  t: Labels;
  when: HistoryDates;
  list: DismissedView[];
  onUndo: (id: string) => Promise<boolean>;
}) {
  const d = t.check.dismiss;
  const [open, setOpen] = useState(false);
  const [undoing, setUndoing] = useState<string | null>(null);
  // Reviews opened here since the page loaded: the toggle's dot goes once none is left.
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const listId = useId();
  if (list.length === 0) return null;
  const unopened = list.some((f) => f.history?.isNew && !opened.has(f.history.reviewId));
  async function undo(id: string) {
    setUndoing(id);
    await onUndo(id);
    setUndoing(null);
  }
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="text-sm text-slate-500 hover:text-navy-900"
      >
        {list.length === 1 ? d.count.one : format(d.count.other, { count: list.length })} ·{" "}
        <span className="font-semibold underline-offset-2 hover:underline">{open ? d.hide : d.show}</span>
        {/* Folded, a new review inside would go unseen. */}
        {!open && unopened && (
          <span className="animate-badge-pulse ms-2 inline-flex rounded-md bg-teal-600 px-2 py-0.5 align-middle text-xs font-semibold text-white">
            {t.check.history.new}
          </span>
        )}
      </button>
      <ul id={listId} hidden={!open} className="mt-1.5 space-y-1.5">
        {list.map((finding) => (
          <li key={finding.id} className="rounded-lg border-s-4 border-s-line-200 bg-sand-50 px-3 py-2.5 leading-normal">
            <div className="opacity-80">
              <FindingText parts={t.check.parts} finding={finding} />
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                <span>
                  {format(d.by, {
                    name: finding.dismissedByName ?? t.check.history.someone,
                    reason: d.reasons[finding.reason],
                  })}
                </span>
                <button
                  type="button"
                  disabled={undoing === finding.id}
                  onClick={() => undo(finding.id)}
                  className="font-semibold text-teal-700 hover:underline"
                >
                  {d.undo}
                </button>
              </div>
            </div>
            {finding.history && (
              <HistoryBadge
                t={t}
                when={when}
                kind={finding.kind === "issue" ? "issue" : "tip"}
                finding={finding}
                history={finding.history}
                footer={{ hint: t.check.history.stillUndo, label: d.undo, onClick: () => undo(finding.id) }}
                onOpened={() => setOpened((s) => new Set(s).add(finding.history!.reviewId))}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The card's status by its title. Green is only for a document a check passed;
 * uploaded is neutral, and stays so once its files change after a check. A
 * failed check shows its rating, its label dark on the tint: amber or red text
 * on a pale tint would be too faint to read.
 */
function Status({ t, state, optional }: { t: Labels; state: DocState; optional: boolean }) {
  const pill = "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold";
  switch (state) {
    case "todo":
      // An outline, inset so it's the same size as the filled pills.
      return (
        <span className={`${pill} text-slate-600 ring-1 ring-slate-300 ring-inset`}>
          {optional ? t.status.optional : t.status.todo}
        </span>
      );
    case "uploaded":
      return <span className={`${pill} bg-navy-900/5 text-navy-900`}>{t.status.uploaded}</span>;
    case "ready":
    case "readyTips":
      return (
        <span className={`${pill} bg-teal-100 text-teal-700`}>
          <Icon name="visamo" className="size-3.5" />
          {t.status[state]}
          {state === "readyTips" && <span aria-hidden className="ms-0.5 size-1.5 rounded-full bg-blue-600" />}
        </span>
      );
    default: {
      const { icon, tint, text } = ratingStyle[state];
      return (
        <span className={`${pill} text-navy-900 ${tint}`}>
          <Icon name={icon} className={`size-3.5 ${text}`} />
          {t.check.ratings[state]}
        </span>
      );
    }
  }
}

const accept = ACCEPTED_TYPES.join(",");

/**
 * The document's files, and one upload bar under them that looks the same
 * with or without files. Everything that goes with the document is uploaded
 * here: its pages, its apostille, its translation.
 */
function Uploads({
  t,
  intlLocale,
  files,
  pending,
  error,
  onAdd,
  onRemove,
  onRetry,
  onDismiss,
}: {
  t: Labels;
  intlLocale: string;
  files: FileView[];
  pending: Pending[];
  error?: string;
} & FileHandlers) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  // Entering the bar's own text fires enter and leave too: count them.
  const dragDepth = useRef(0);
  const endDrag = () => {
    dragDepth.current = 0;
    setDragging(false);
  };

  return (
    <div className="mt-4">
      {(files.length > 0 || pending.length > 0) && (
        <ul className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {files.map((file) => (
            <li key={file.id}>
              <FileTile
                t={t}
                file={file}
                intlLocale={intlLocale}
                onRemove={() => onRemove(file.id)}
                onReplace={(replacement) => onAdd([replacement], file.id)}
              />
            </li>
          ))}
          {pending.map((item) => (
            <li key={item.id}>
              <PendingTile t={t} item={item} onRetry={() => onRetry(item)} onDismiss={() => onDismiss(item)} />
            </li>
          ))}
        </ul>
      )}

      <label
        htmlFor={inputId}
        onDragEnter={(event) => {
          if (!dragsFiles(event)) return;
          event.preventDefault();
          dragDepth.current++;
          setDragging(true);
        }}
        onDragOver={(event) => dragsFiles(event) && event.preventDefault()}
        onDragLeave={() => {
          if (--dragDepth.current <= 0) endDrag();
        }}
        onDrop={(event) => {
          if (!dragsFiles(event)) return;
          event.preventDefault();
          endDrag();
          onAdd([...event.dataTransfer.files]);
        }}
        className={`flex cursor-pointer flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] border-[1.5px] border-dashed px-4 py-5 text-[15px] transition has-focus-visible:border-teal-600 has-focus-visible:ring-2 has-focus-visible:ring-teal-600/40 ${
          dragging ? "border-teal-600 bg-teal-100/60" : "border-line-200 hover:border-teal-600 hover:bg-teal-100/40"
        }`}
      >
        <Icon name="upload" className="size-5 shrink-0 text-teal-700" />
        <span className="font-semibold text-teal-700">{t.choose}</span>
        <span className="text-slate-500 max-sm:hidden">{t.drop}</span>
        {/* What can be uploaded, at the bar's end; on a narrow screen it wraps under. */}
        <span className="ms-auto text-sm text-slate-500">{t.uploadHint}</span>
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple
          className="sr-only"
          onChange={(event) => {
            onAdd([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
      </label>

      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-terracotta-600">
          {error}
        </p>
      )}
    </div>
  );
}

/** The square a file is shown in: its thumbnail, or its type. */
function Thumb({ src, isPdf, children }: { src: string | null; isPdf: boolean; children?: ReactNode }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[10px] bg-sand-50 ring-1 ring-line-200">
      {src && !failed ? (
        // A private file through our own route: not for next/image, which would cache it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" onError={() => setFailed(true)} className="size-full object-cover object-top" />
      ) : (
        <span className="flex flex-col items-center gap-1 text-slate-500">
          <Icon name="file" className="size-8" />
          <span className="text-xs font-semibold">{isPdf ? "PDF" : ""}</span>
        </span>
      )}
      {children}
    </span>
  );
}

function PendingTile({
  t,
  item,
  onRetry,
  onDismiss,
}: {
  t: Labels;
  item: Pending;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  const failed = item.phase === "failed";
  return (
    <div className="relative">
      <Thumb src={item.previewUrl} isPdf={item.file.type === "application/pdf"}>
        {!failed && (
          <span className="absolute inset-0 flex flex-col items-center justify-end gap-2 bg-white/60 p-3">
            {item.phase === "uploading" ? (
              <>
                <span className="text-xs font-semibold text-navy-900">
                  {format(t.uploading, { percent: item.percent })}
                </span>
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-line-200">
                  <span className="block h-full bg-teal-600 transition-[width]" style={{ width: `${item.percent}%` }} />
                </span>
              </>
            ) : (
              <span className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <span className="size-4 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
                {t.processing}
              </span>
            )}
          </span>
        )}
      </Thumb>
      {/* The same row as a finished file's, the menu's place kept, so the name doesn't move when it's done. */}
      <div className="mt-1.5 flex items-center gap-1">
        <p className="min-w-0 flex-1 truncate text-sm text-slate-700">{item.file.name}</p>
        <span aria-hidden="true" className="size-8 shrink-0" />
      </div>
      <p aria-live="polite" className="sr-only">
        {item.phase === "processing" ? t.processing : ""}
      </p>
      {failed && (
        <div role="alert" className="mt-1">
          <p className="text-sm font-medium text-terracotta-600">{t.errors[item.error ?? "generic"]}</p>
          <div className="mt-1 flex gap-3 text-sm font-semibold">
            <button type="button" onClick={onRetry} className="text-teal-700 hover:underline">
              {t.retry}
            </button>
            <button type="button" onClick={onDismiss} className="text-slate-600 hover:underline">
              {t.dismiss}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function uploadedLine(t: Labels, file: FileView, intlLocale: string) {
  const date = new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" }).format(new Date(file.createdAt));
  return file.uploaderName
    ? format(t.file.uploadedBy, { name: file.uploaderName, date })
    : format(t.file.uploadedOn, { date });
}

/**
 * The Check button's label. With more than one file it names them all ("Check
 * all 3 files"), so it's clear the check reads every file, not only the first.
 */
function checkLabel(c: Labels["check"], fileCount: number, again: boolean) {
  if (fileCount <= 1) return again ? c.again : c.check;
  const forms = again ? c.againFiles : c.checkFiles;
  return fileCount === 2 ? forms.two : format(forms.other, { count: fileCount });
}

/**
 * "3 pages", for a PDF. Null for an image, which is always one page, and when
 * the count is unknown: a PDF that couldn't be opened, or one uploaded before
 * it was kept.
 */
function pagesLabel(t: Labels, file: FileView, intlLocale: string) {
  if (file.contentType !== "application/pdf" || file.pages === null) return null;
  const form = new Intl.PluralRules(intlLocale).select(file.pages) === "one" ? t.file.pages.one : t.file.pages.other;
  return format(form, { count: file.pages });
}

function FileTile({
  t,
  file,
  intlLocale,
  onRemove,
  onReplace,
}: {
  t: Labels;
  file: FileView;
  intlLocale: string;
  onRemove: () => Promise<void>;
  /** Left out where nothing can be added. */
  onReplace?: (file: File) => void;
}) {
  const url = `/api/files/${file.id}`;
  const isPdf = file.contentType === "application/pdf";
  const pages = pagesLabel(t, file, intlLocale);
  const dialogRef = useRef<HTMLDialogElement>(null);
  // The full file loads the first time the preview opens: it can be several MB.
  const [opened, setOpened] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-label={format(t.file.preview, { name: file.name })}
        onClick={() => {
          setOpened(true);
          dialogRef.current?.showModal();
        }}
        className="block w-full rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
      >
        <Thumb src={file.hasThumbnail ? `${url}?thumbnail` : null} isPdf={isPdf}>
          {pages && <PagesPill label={pages} />}
        </Thumb>
      </button>
      <div className="mt-1.5 flex items-center gap-1">
        <p className="min-w-0 flex-1 truncate text-sm text-slate-700" title={file.name}>
          {file.name}
        </p>
        <FileMenu
          t={t}
          file={file}
          url={url}
          meta={uploadedLine(t, file, intlLocale)}
          onRemove={onRemove}
          onReplace={onReplace}
        />
      </div>

      <dialog
        ref={dialogRef}
        aria-label={file.name}
        onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
        className="m-auto w-[min(92vw,720px)] rounded-card bg-white p-0 shadow-soft backdrop:bg-navy-900/50"
      >
        <div className="flex items-center gap-3 border-b border-line-200 px-4 py-3">
          <p className="min-w-0 flex-1 truncate font-semibold text-navy-900">{file.name}</p>
          <button
            type="button"
            aria-label={t.file.close}
            onClick={() => dialogRef.current?.close()}
            className="inline-flex size-9 items-center justify-center rounded-lg text-navy-900 hover:bg-navy-900/5"
          >
            <Icon name="x" className="size-5" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-auto bg-sand-50 p-4">
          {opened && (
            <PreviewImage src={isPdf ? (file.hasThumbnail ? `${url}?thumbnail` : null) : url}>
              {pages && <PagesPill label={pages} />}
            </PreviewImage>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <p className="min-w-0 flex-1 text-sm text-slate-600">{uploadedLine(t, file, intlLocale)}</p>
          <a
            href={url}
            target="_blank"
            rel="noopener"
            className="text-[15px] font-semibold text-teal-700 hover:underline"
          >
            {t.file.openFull}
          </a>
        </div>
      </dialog>
    </div>
  );
}

/** A PDF's page count, in the corner of its thumbnail and of its preview. */
function PagesPill({ label }: { label: string }) {
  return (
    <span className="absolute bottom-1.5 end-1.5 rounded-full bg-navy-900/75 px-2 py-0.5 text-xs font-normal text-white">
      {label}
    </span>
  );
}

/** The preview's image: the file itself, or a PDF's first page. `children` sit on it, like the page count. */
function PreviewImage({ src, children }: { src: string | null; children?: ReactNode }) {
  if (!src) {
    return (
      <div className="relative flex justify-center py-10 text-slate-500">
        <Icon name="file" className="size-12" />
        {children}
      </div>
    );
  }
  return (
    <div className="relative mx-auto w-fit max-w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="block max-w-full rounded-[6px] bg-white shadow-soft" />
      {children}
    </div>
  );
}

function FileMenu({
  t,
  file,
  url,
  meta,
  onRemove,
  onReplace,
}: {
  t: Labels;
  file: FileView;
  url: string;
  meta: string;
  onRemove: () => Promise<void>;
  onReplace?: (file: File) => void;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const replaceId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => !ref.current?.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "flex w-full items-center px-3 py-2 text-start text-[15px] text-navy-900 hover:bg-navy-900/5";

  return (
    <div ref={ref} className="relative flex">
      <button
        type="button"
        aria-label={format(t.file.menu, { name: file.name })}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setConfirming(false);
        }}
        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-600 hover:bg-navy-900/5"
      >
        <Icon name="more" className="size-5" />
      </button>
      {open && (
        <div className="absolute end-0 top-9 z-20 w-60 overflow-hidden rounded-[10px] border border-line-200 bg-white py-1 shadow-soft">
          <p className="border-b border-line-200 px-3 pt-1 pb-2 text-xs text-slate-500">{meta}</p>
          {confirming ? (
            <div className="px-3 py-2">
              <p className="text-[15px] text-navy-900">{t.file.confirmRemove}</p>
              <div className="mt-2 flex gap-3 text-[15px] font-semibold">
                <button
                  type="button"
                  disabled={removing}
                  onClick={async () => {
                    setRemoving(true);
                    await onRemove();
                    setRemoving(false);
                    setOpen(false);
                  }}
                  className="text-terracotta-600 hover:underline"
                >
                  {t.file.remove}
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="text-slate-600 hover:underline">
                  {t.file.cancel}
                </button>
              </div>
            </div>
          ) : (
            <>
              <a href={url} target="_blank" rel="noopener" className={item} onClick={() => setOpen(false)}>
                {t.file.open}
              </a>
              {onReplace && (
                <>
                  <label htmlFor={replaceId} className={`${item} cursor-pointer`}>
                    {t.file.replace}
                  </label>
                  <input
                    id={replaceId}
                    type="file"
                    accept={accept}
                    className="sr-only"
                    onChange={(event) => {
                      const replacement = event.target.files?.[0];
                      if (replacement) onReplace(replacement);
                      event.target.value = "";
                      setOpen(false);
                    }}
                  />
                </>
              )}
              <button type="button" className={`${item} text-terracotta-600`} onClick={() => setConfirming(true)}>
                {t.file.remove}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const stepGlyph: Record<StepKind, StepGlyphName> = {
  obtain: "where",
  authenticate: "apostille",
  send: "send",
  translate: "translation",
  sign: "sign",
  signByEmail: "send",
  affidavit: "sign",
};

/**
 * What can replace the document if it can't be had, under the steps: the other way, off the route,
 * in a soft sand box with no border (a dashed one would compete with the uploads' box), with the
 * route's fork in teal (not amber: that reads as a warning), with no circle, and the question
 * beside it.
 * Closed at first: most couples get the document itself. Opened, its text goes under the question,
 * and the tip (one affidavit for the children too) under a line.
 */
function InsteadBox({ title, text, tip }: { title: string; text: string; tip?: string }) {
  const [open, setOpen] = useState(false);
  const textId = useId();
  return (
    <div className="mt-4 rounded-lg bg-sand-50">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={textId}
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-center gap-2 rounded-lg px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
      >
        <span aria-hidden="true" className="text-teal-700">
          <StepGlyph name="alternative" className="size-4" />
        </span>
        <span className="min-w-0 flex-1 text-[15px] font-semibold text-navy-900">{title}</span>
        <Icon
          name="chevronDown"
          className={`size-4 shrink-0 text-slate-500 transition-transform group-hover:text-navy-900 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div id={textId} hidden={!open} className="-mt-1 ps-10 pe-4 pb-4 text-[15px] text-slate-700">
        <p>{text}</p>
        {tip && <p className="mt-3 border-t border-line-200 pt-3">{tip}</p>}
      </div>
    </div>
  );
}

/**
 * A step on the card, as a stop on a route: a glyph in a circle, joined to the
 * next by a dotted line, with what the step is over its line. It only explains:
 * nothing on it is ever done or ticked. With more to say, the line opens its
 * full text under it, and closes it again.
 */
function StepRow({ step, last }: { step: StepItem; last: boolean }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  // The chevron stays with the last word, so it never wraps onto a line of its own.
  const cut = step.text.lastIndexOf(" ") + 1;
  const label = <span className="block text-xs font-medium text-slate-500">{step.label}</span>;
  return (
    <li className={`relative flex items-start gap-3 text-[15px] text-slate-700 ${last ? "" : "pb-3"}`}>
      {/* The line runs on to the next stop, however tall this one's open text makes it. */}
      {!last && (
        <span
          aria-hidden="true"
          className="absolute start-[13px] top-7 bottom-0 border-s-2 border-dotted border-teal-600/35"
        />
      )}
      <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-teal-700 ring-1 ring-teal-600/25">
        <StepGlyph name={stepGlyph[step.kind]} className="size-4" />
      </span>
      {step.details ? (
        <div className="min-w-0 flex-1 pt-0.5">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen((o) => !o)}
            className="block text-start hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            {label}
            {step.text.slice(0, cut)}
            <span className="whitespace-nowrap">
              {step.text.slice(cut)}
              <Icon
                name="chevronDown"
                className={`ms-1 inline-block size-4 -translate-y-px align-middle text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </span>
          </button>
          <StepDetailsText id={detailsId} hidden={!open} details={step.details} />
        </div>
      ) : (
        <span className="min-w-0 flex-1 pt-0.5">
          {label}
          {step.text}
        </span>
      )}
    </li>
  );
}

/**
 * A step's full text: its parts, each a lead, points (numbered when their order matters) and a
 * closing sentence, then what to do otherwise, set apart under a small heading.
 */
function StepDetailsText({ id, hidden, details }: { id: string; hidden: boolean; details: StepDetails }) {
  const { parts = [], otherwise } = details;
  const hasSteps = [details, ...parts].some((part) => part.lead || part.points?.length || part.end);
  return (
    <div id={id} hidden={hidden} className="mt-1 space-y-2 text-sm text-slate-600">
      {[details, ...parts].map((part, i) => (
        <StepDetailsPartText key={i} part={part} />
      ))}
      {otherwise && otherwise.points.length > 0 && (
        // Set apart from the steps above it, when there are any.
        <div className={hasSteps ? "border-t border-slate-100 pt-2 text-slate-500" : ""}>
          <p className="text-xs font-semibold text-slate-500">{otherwise.heading}</p>
          <ul className="mt-1 list-disc space-y-1 ps-5">
            {otherwise.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          {otherwise.end && <p className="mt-1">{otherwise.end}</p>}
        </div>
      )}
    </div>
  );
}

function StepDetailsPartText({ part }: { part: StepDetailsPart }) {
  const { lead, points, numbered, end } = part;
  if (!lead && !points?.length && !end) return null;
  const List = numbered ? "ol" : "ul";
  return (
    <div className="space-y-1">
      {lead && <p>{lead}</p>}
      {points && points.length > 0 && (
        <List className={`${numbered ? "list-decimal" : "list-disc"} space-y-1 ps-5`}>
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </List>
      )}
      {end && <p>{end}</p>}
    </div>
  );
}

