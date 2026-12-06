---
description: "Task list for the FORME Benefits & Perks home block"
---

# Tasks: FORME Benefits & Perks Block

## Format: `[ID] Description`

Tasks run in dependency order. Tests are written first (they fail), then the implementation
makes them pass.

---

## Phase 1: Spec and planning

- [X] PK001 Create `specs/006-perks-block/spec.md`
- [X] PK002 Create `specs/006-perks-block/plan.md`
- [X] PK003 Create `specs/006-perks-block/tasks.md` (this file)

---

## Phase 2: Tests (write first — all fail until implementation)

- [X] PK004 Create `tests/components/home/PerksBlock.test.tsx` with PK-T01–PK-T18:
       - PK-T01: renders null when items undefined
       - PK-T02: renders null when items empty
       - PK-T03: renders section when one item present
       - PK-T04: section has aria-label
       - PK-T05: correct number of .perk list items
       - PK-T06: .perks--1 for 1 item
       - PK-T07: .perks--4 for 4 items
       - PK-T08: .perks--4 for 8 items (capped at 4)
       - PK-T09: icon class set when items.icon provided
       - PK-T10: sicon-star fallback when items.icon empty
       - PK-T11: title in <strong>
       - PK-T12: description renders when set
       - PK-T13: description absent when empty
       - PK-T14: <a> present when items.url set
       - PK-T15: no <a> when items.url absent
       - PK-T16: link href matches items.url
       - PK-T17: ul[role="list"] and li structure
       - PK-T18: perk__i has aria-hidden="true"

---

## Phase 3: Implementation

- [X] PK005 Create `app/styles/04-components/_perks.scss` per plan.md CSS design:
       - `.s-block--forme-perks` section background (`--forme-bg`)
       - `.perks-wrap` border-top/bottom, padding-block 44px
       - `.perks` grid + `.perks--1` through `.perks--4` column variants
       - `.perk__inner` two-column grid (48px + 1fr), link styles
       - `.perk__i` circle (48px, `--forme-alt` bg, `--forme-accent-text` color)
       - `.perk__title`, `.perk__desc` typography
       - Tablet ≤1024px: 2-column cap for perks--3 and perks--4
       - Mobile ≤640px: 1-column all, perk__inner stacks icon above text, 40px icon
       - `a.perk__inner:focus-visible` focus ring via `forme-focus-ring` mixin

- [X] PK006 Create `app/components/home/PerksBlock.tsx`:
       - Null guard: return null when items empty/undefined
       - Column class: `perks--${Math.min(items.length, 4)}`
       - Section with `aria-label={t('blocks.perks.aria', 'مزايا المتجر')}`
       - `<ul role="list">` with `<li className="perk">` per item
       - `perk__inner` as `<a>` when url set, `<div>` otherwise
       - Icon: `<i className={item.icon || 'sicon-star'} aria-hidden="true" />`
       - Title: `<strong className="perk__title">`
       - Description: conditional `<span className="perk__desc">`
       - Wrapping structure: `section > div.container > div.perks-wrap > ul.perks`

- [X] PK007 Add `export { PerksBlock } from './PerksBlock'` to
       `app/components/home/index.ts`

---

## Phase 4: Integration

- [X] PK008 Add `@import './04-components/perks'` to `app/styles/app.scss`
       (after the `@import './04-components/faq'` line)

- [X] PK009 Add `forme-perks` component to `twilight.json` `components` array per plan.md schema:
       Outcome: UUID ec3892e7-60e1-43a9-9754-524dcad3f6d6; manifest 0 errors, 0 warnings.

- [X] PK010 Register `'forme-perks': PerksBlock` in `app/router.tsx`
       and add `'forme-perks': { className: 's-block s-block--forme-perks' }` to
       `registerHomeComponentConfig`

- [X] PK011 Add locale key to `locales/ar.json` and `locales/en.json` (same commit):
       - `blocks.perks.aria`

---

## Phase 5: Verification

- [X] PK012 Run `pnpm test` — expect all 18 new tests to pass, existing 900 unchanged
       Outcome: 918/918 pass (78 test files). 18 new Perks tests. No regressions.

- [X] PK013 Run `pnpm typecheck` — expect 0 errors
       Outcome: `tsc --noEmit` exits 0.

- [X] PK014 Run `pnpm build` — expect 0 new errors
       Outcome: 14 pre-existing warnings (unchanged). 0 errors. Client + server built.

- [X] PK015 Run `pnpm check:manifest` — expect 0 errors
       Outcome: `twilight.json: 0 error(s), 0 warning(s)`.

- [X] PK016 Commit: `feat: 006 Benefits & Perks block — component, SCSS, tests, integration`

---

## Manual QA required (PK-QA)

Developer must verify at the running dev store (`pnpm dev`) with the Perks block added to the
homepage. All 12 PK-QA items are defined in `specs/006-perks-block/plan.md` §"Browser / manual QA".

- [ ] PK-QA01 4 items, 4-col bordered strip, AR + EN at 1440px
- [ ] PK-QA02 2 items: 2-column row
- [ ] PK-QA03 8 items: 2 rows × 4 cols
- [ ] PK-QA04 Tablet: 2-column cap
- [ ] PK-QA05 Mobile: 1-column, icon stacks above text
- [ ] PK-QA06 Linked perk: `<a>` with href, hover color
- [ ] PK-QA07 Unlinked perk: no `<a>`
- [ ] PK-QA08 Icon circle: size, bg, color
- [ ] PK-QA09 Empty items: block invisible
- [ ] PK-QA10 Palette switch: border + icon colors update
- [ ] PK-QA11 RTL: grid mirrors, icon inline-start
- [ ] PK-QA12 Keyboard: Tab to linked perk, focus ring visible
