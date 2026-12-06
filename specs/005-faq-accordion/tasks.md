---
description: "Task list for the FORME FAQ Accordion home block"
---

# Tasks: FORME FAQ Accordion Block

## Format: `[ID] Description`

Tasks run in dependency order. Tests are written first (they fail), then the implementation
makes them pass.

---

## Phase 1: Spec and planning

- [X] FA001 Create `specs/005-faq-accordion/spec.md`
- [X] FA002 Create `specs/005-faq-accordion/plan.md`
- [X] FA003 Create `specs/005-faq-accordion/tasks.md` (this file)

---

## Phase 2: Tests (write first — all fail until implementation)

- [X] FA004 Create `tests/components/home/FaqBlock.test.tsx` with FA-T01–FA-T20:
       - FA-T01: renders null when items undefined
       - FA-T02: renders null when items empty
       - FA-T03: renders section with one item
       - FA-T04: first item has `is-open` on initial render
       - FA-T05: clicking open item closes it (aria-expanded false)
       - FA-T06: clicking closed item opens it and closes previous
       - FA-T07: aria-expanded true/false correct per state
       - FA-T08: aria-controls matches panel id
       - FA-T09: CTA renders when both text and url set
       - FA-T10: CTA absent when only text set
       - FA-T11: CTA absent when only url set
       - FA-T12: eyebrow renders when set
       - FA-T13: eyebrow absent when not set
       - FA-T14: lede renders when set
       - FA-T15: faq--stacked class applied for stacked layout
       - FA-T16: faq--stacked absent for split layout
       - FA-T17: JSON-LD script present with FAQPage type
       - FA-T18: JSON-LD contains all items
       - FA-T19: two instances have independent open state
       - FA-T20: h3 wraps each accordion button

---

## Phase 3: Implementation

- [X] FA005 Create `app/styles/04-components/_faq.scss` per plan.md CSS design:
       - `.faq` 12-column grid
       - `.faq__head`, `.faq__list` split layout (cols 1-4 / 6-13, sticky head)
       - `.faq--stacked` variant (both cols 1-13, no sticky)
       - `.acc`, `.acc__btn`, `.acc__ic` (circle, +/— pseudo-elements)
       - `.acc__panel` grid-row transition (0.4s)
       - `.acc.is-open` states (icon fill accent, panel 1fr)
       - Tablet ≤1024px breakpoint (both full-width, no sticky)
       - Mobile ≤640px breakpoint (flex column, 16px questions)
       - `prefers-reduced-motion` + `.no-animate` suppression

- [X] FA006 Create `app/components/home/FaqBlock.tsx`:
       - Null guard: return null when items empty/undefined
       - `useState<number | null>(0)` for openIndex
       - Layout prop: `data.layout ?? 'split'` → class `faq--stacked`
       - Head: eyebrow (conditional), h2 title (locale fallback), lede (conditional), CTA (both fields required)
       - List: items.map with AccItem
       - AccItem: `.acc` + `.is-open`, h3 > button[aria-expanded, aria-controls], `.acc__panel[id, aria-hidden]`, `.acc__ic`
       - FaqJsonLd: `<script type="application/ld+json">` with FAQPage schema
       - Unique block ID via useId() or Math.random().toString(36) for panel IDs
       - Import `useTranslation` from engine for locale fallback on title

- [X] FA007 Add `export { FaqBlock } from './FaqBlock'` (or default export line) to
       `app/components/home/index.ts`

---

## Phase 4: Integration

- [X] FA008 Add `@import './04-components/faq'` to `app/styles/app.scss`
       (after the existing component imports, before utilities)

- [X] FA009 Add `forme-faq` component to `twilight.json` `components` array per plan.md schema:
       - Generate and assign a valid UUID for the `key` field
       - Verify `pnpm check:manifest` reports 0 errors after the change
       Outcome: UUID 52ba4d44-3376-4d62-b39c-a5f97a22fa36; manifest 0 errors, 0 warnings.

- [X] FA010 Register `'forme-faq': FaqBlock` in `app/router.tsx`
       `registerHomeComponents({ ...DefaultHomeComponents, 'forme-faq': FaqBlock })`

- [X] FA011 Add locale keys to `locales/ar.json` and `locales/en.json` (same commit):
       - `blocks.faq.title`
       - `blocks.faq.eyebrow`
       - `blocks.faq.lede`
       - `blocks.faq.contact`
       - `blocks.faq.expand`
       - `blocks.faq.collapse`

---

## Phase 5: Verification

- [X] FA012 Run `pnpm test` — expect all 20 new tests to pass, existing tests unchanged
       Outcome: 900/900 pass (77 test files). 21 new FAQ tests (FA-T01–FA-T20 + FA-T16b). No regressions.

- [X] FA013 Run `pnpm typecheck` — expect 0 errors
       Outcome: `tsc --noEmit` exits 0, 0 errors.

- [X] FA014 Run `pnpm build` — expect 0 new errors (pre-existing warnings are acceptable)
       Outcome: 14 pre-existing best-practices warnings (unchanged). 0 errors. Client + server built successfully.

- [X] FA015 Run `pnpm check:manifest` — expect 0 errors
       Outcome: `twilight.json: 0 error(s), 0 warning(s)`.

- [X] FA016 Commit: `docs: 005 FAQ Accordion spec, plan, tasks`
       Delivered as part of combined commit 57ea835 (spec + plan + tasks shipped together with implementation).

- [X] FA017 Commit: `feat: 005 FaqBlock component, SCSS, tests, twilight.json, router, locales`
       Outcome: commit 57ea835 — 12 files changed, 1586 insertions. All gates recorded above.

---

## Manual QA required (FA-QA)

Developer must verify at the running dev store (`pnpm dev`) with the FAQ block added to the
homepage. All 15 FA-QA items are defined in `specs/005-faq-accordion/plan.md` §"Browser / manual QA".

- [ ] FA-QA01 Split layout sticky head + accordion AR/EN at 1440px
- [ ] FA-QA02 Split layout tablet (768px) — both full-width, no sticky
- [ ] FA-QA03 Mobile (390px) — flex column, 16px questions
- [ ] FA-QA04 Stacked layout all sizes
- [ ] FA-QA05 Toggle behavior: open→close, close→open (closes previous)
- [ ] FA-QA06 Keyboard: Tab focus, Enter/Space toggle
- [ ] FA-QA07 Icon: + when closed, — with accent fill when open
- [ ] FA-QA08 Contact CTA renders with correct href
- [ ] FA-QA09 JSON-LD in page source
- [ ] FA-QA10 RTL: button end-align, icon start, answer padding-inline-end
- [ ] FA-QA11 Reduced-motion: no transition, state changes
- [ ] FA-QA12 20 items: all render, JSON-LD complete
- [ ] FA-QA13 Empty items: block not visible
- [ ] FA-QA14 Two blocks: independent open state
- [ ] FA-QA15 Palette switch: colours update correctly
