# The document catalog

This folder decides which documents a couple needs for their Misrad Hapnim
file. It's pure TypeScript: no database, no React, no messages. Tests:
`npm test`.

The facts behind it (what each document is, the law and the practice, the
sources) are in `lib/knowledge/`. Read it before changing the catalog, and
record new facts about the process there too. **`lib/knowledge/` is shown to
users**: write it for couples, and never put the app's internals in it (see
its CLAUDE.md). What's unverified or not modelled yet goes in
`OPEN_QUESTIONS.md` here.

## How it fits together

- `facts.ts`: turns a case (the onboarding answers) into named yes/no facts,
  and the countries documents come from. The only file that reads answers.
- `conditions.ts`: a condition is data built from fact names: a fact,
  `{ all: [...] }`, `{ any: [...] }` or `{ not: ... }`. Evaluating one also
  returns the facts that made it match (the "why" shown to the couple).
- `catalog.ts`: every document, whose it is, its category, its condition
  (`when`, left out for every couple), `each` for one item per country,
  `issuedBy` and `exemption` for its certification, `translation`
  (`"notarized"` for official documents, `"self"` for the couple's everyday
  ones, `"none"`), `signing` (who it's signed in front of), `copies` (shown
  to the couple only), `optional` for a document whose need depends on
  something onboarding doesn't ask (the description says when), and `later`
  for one done only once the foreign partner is in Israel: the page lists it
  apart, in a group of its own with its own progress. `later` reads where the
  partners are, never the case's stage, so couples see it from the start.
- `certification.ts` and `countries.ts`: apostille, consular legalization or
  none, from the issuing country, and the languages accepted without a
  translation. `countries.ts` also has the legalization's offices for the
  countries where they're known (`LEGALIZATION`), each from an official
  source; every other country gets the general description.
- `issuers.ts`: how a country provides the birth certificate, the civil
  status, the police certificate and the marriage certificate: a document, a
  document that may not be had, or none (an affidavit in its place), and
  whether it's issued for Israel only as a file, with an electronic
  apostille (`electronic`: no paper original, nothing to send). Each entry restates the
  country's section in the document's guide (`lib/knowledge/documents/`),
  which the tests check; the office names and explanations are in the
  messages (`app.documentsPage.issuers`). A country without an entry gets the
  general steps. Add a country from its guide section, never from guesses.
- `steps.ts`: what to do to each item before it's ready, in order (get the
  original, certify it, send it to Israel, translate it, sign it, or an
  affidavit in its place), worked out from the above, and who does each step
  (`byOf`). The card lists them. Their texts are in
  `app.documentsPage.steps` (`lib/document-steps.ts`). They only explain:
  steps aren't tracked or ticked off.
- `points.ts`: what an item has to show, by the case, for the few documents
  whose content depends on it (the civil status: the status now and before
  the marriage; the children's affidavit: the children, or none), or that are
  made of parts uploaded together (form AS/6: the application, both
  declarations, the landlord's affidavit). The
  card shows them as bullets (`app.documents.points.<point>`), and the check
  adds lines for each. A document of parts has a check part for each, and
  each finding names its part (`app.documentsPage.check.parts`).
- `build.ts`: `buildDocumentList(case)` → the list, each item with its
  points. The list is never stored; progress is saved per item `key`.
- `scenarios.ts`: example couples. Tests check some lists exactly;
  `catalog.lock.json` records every one.
- `checks.ts`: how the document checker (`lib/checks/`) checks each
  document: `required` (the minimum; each one not met is an issue) and
  `recommended` (what makes it stronger). See "Document checks" below.
- `check-priority.ts`: the order to check documents in, most likely to
  need fixing first. The overview recommends where to spend the free check
  from it, and the admin's "To check" list where to start checking a case.
  Every document with a check written is ranked (the tests check).

## Rules

- **Put logic in facts, not conditions.** If a condition gets complicated,
  make it a derived fact in `facts.ts`, with a test in `facts.test.ts`, and a
  reason text in both message files (`app.documents.because.<fact>`).
- **Facts describe the case, not the questions** (`foreignDivorced`, not
  `partner.previousMarriages === "divorced"`).
- **Document ids are permanent.** Saved progress is keyed by them. Never rename
  or reuse one. A document replaced by another: map the old id to the new one
  in `DOCUMENT_ALIASES`. A document removed without a replacement: add its id
  to `RETIRED_DOCUMENT_IDS`.
- **Every document has messages** in `i18n/messages/en.json` and `he.json`,
  under `app.documents.items.<id>` (`title`, `shortTitle`, `description`). A
  document with `each` has `{country}` in its titles. The tests check this.
  `{name}` in a description is the Israeli partner's first name (the guides'
  openings say "the Israeli partner").
  `title` is the full name, `shortTitle` the documents page's label, which
  never says whose it is; the points are impersonal: see `i18n/CLAUDE.md`.
  A document can also have `bullets`: a few short lines under the
  description, the same for every couple ("At least 10 photos…"), in every
  language (the tests check). The card lists them before the points; the
  chat, the checker and the guide's opening get them after the description
  (`documentBullets`, `titles.ts`). Most documents have none.
- **Every document has a guide** in `lib/knowledge/documents/<id>.md`: the
  full picture for the chat and the checker, beyond the page's short
  description. `npm run guides:sync` creates it with its title and
  description; a document with nothing known about it yet keeps only that.
  Never write a guide from guesses. See `lib/knowledge/CLAUDE.md`.
- **A new kind of case gets a new scenario.** Don't edit an existing scenario
  to fit a new rule; its recorded list is how a change is reviewed.
- **Set `verified: true`** only when a person checked the entry against its
  `source`.

## Document checks

`checks.ts` is Visamo's own knowledge of how documents are verified in
practice: branch differences, requirements that only come up mid-process,
red flags. It's what Full file check sells, so it's kept away from
everything else:

- **Only the checker reads it.** Never put it in the chat's prompt, never
  copy it into `lib/knowledge/` (the chat reads that, and it's shown to
  users), and never import it from client code (`server-only` fails the
  build).
- **It may be stricter or more detailed than `lib/knowledge/`, never
  contradict it.** A general fact the chat should know too goes in
  `lib/knowledge/`; how to verify it goes here.
- **Every document has an entry, or the build fails** (`satisfies
  Record<DocumentId, …>`). A new document gets `"notYet"` until its check is
  written; it has no Check button until then. A document with points has a
  function of its points instead: a required line for each one.
- **No comparing documents, and no matching names.** Never write a line
  that checks a document against another document (the checker sees one
  document at a time), or a name on it against the name in the file: the
  name in the file is what the couple typed, not necessarily the full legal
  name. Other details from the file, like the nationality or the country of
  birth, are fine to check against.
- **Name a form's parts by their titles, not page numbers.** AS/6 comes in
  two formats with the pages in a different order, so a page number would
  send the checker to the wrong page.
- Written in English, for the model. Changing it doesn't change anyone's
  list, so it needs no catalog version. Results checked against the old
  text stay as they are: a change to the checks never retires a couple's
  results. Only new files, or a change in the couple's details, do
  (`detailsHash`, `lib/checks/store.ts`); the next check uses the new text.

## Changing what couples get: the version

Any change that changes a couple's list needs a new catalog version. That
includes the catalog, the facts, the points, the country lists and the
certification rules. Wording in the messages, `source` and `verified` don't.
`catalog.test.ts` fails when the lists change without a new version, and says
which scenarios changed. To release a change:

1. Raise `CATALOG_VERSION` in `catalog.ts` by one.
2. Add an entry at the top of `CHANGELOG.md`, in this format:

   ```md
   ## v<N> — <YYYY-MM-DD>

   **What changed:** <documents or rules added, removed or changed>

   **Why:** <the reason: a procedure change, a mistake found, a new kind of case>

   **Source:** <procedure number and section, form, or other reference>

   **Lists that changed:** <the scenarios and their +added / -removed keys, from the test output>
   ```

3. Run `npm run catalog:lock`. It records the new version and fingerprint in
   `catalog.lock.json`, and prints the lists that changed. Never edit the
   lock file by hand.
