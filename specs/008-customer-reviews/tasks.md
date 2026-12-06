---
description: "Task list for the FORME Customer Reviews home block"
---

# Tasks: FORME Customer Reviews Block

## Format: `[ID] Description`

Tasks run in dependency order. Tests written first (they fail), then implementation makes them pass.

---

## Phase 1: Spec and planning

- [X] RV001 Create `specs/008-customer-reviews/spec.md`
- [X] RV002 Create `specs/008-customer-reviews/plan.md`
- [X] RV003 Create `specs/008-customer-reviews/tasks.md` (this file)

---

## Phase 2: Tests (write first — all fail until implementation)

- [X] RV004 Create `tests/components/home/ReviewsBlock.test.tsx` with RV-T01–RV-T25:
       - RV-T01: returns null when items undefined
       - RV-T02: returns null when items empty
       - RV-T03: renders section when items present
       - RV-T04: section has aria-label
       - RV-T05: h2 heading renders
       - RV-T06: eyebrow renders when set
       - RV-T07: eyebrow absent when not set
       - RV-T08: .rev-summary renders when avg_rating set
       - RV-T09: .rev-summary absent when avg_rating empty
       - RV-T10: correct number of .rev cards
       - RV-T11: review text in <q>
       - RV-T12: reviewer name in <strong>
       - RV-T13: avatar img when set
       - RV-T14: initial letter span when avatar absent
       - RV-T15: product span when set
       - RV-T16: product absent when empty
       - RV-T17: .ok badge when verified true
       - RV-T18: no .ok badge when verified false
       - RV-T19: footer note when set
       - RV-T20: footer note absent when empty
       - RV-T21: 5 star SVGs per card
       - RV-T22: N filled stars matches items.stars
       - RV-T23: stars span role="img"
       - RV-T24: stars span has aria-label
       - RV-T25: avatar loading="lazy"

---

## Phase 3: Implementation

- [X] RV005 Create `app/styles/04-components/_reviews-block.scss` per plan.md:
       - `.s-block--forme-reviews` section background
       - `.shead` header (flex, space-between, align flex-end)
       - `.shead__l` / `.shead__r` / `.rev-summary` aggregate rating row
       - `.stars` and `.stars svg` (12px filled SVGs, `.star--empty` color)
       - `.revs` 4-col grid with top+bottom border
       - `.rev` card: border-inline-start, padding 36px 32px 32px, flex column
       - `.rev:first-child` removes inline-start border
       - `.rev q` display font 20px
       - `.rev__who` row with avatar + text column
       - `.rev__thumb` 44×55px, `.rev__thumb--initial` fallback circle
       - `.ok` verified badge (accent color, checkmark SVG)
       - `.revs-note` small footer text
       - Tablet ≤1024px: 2 cols, top borders on 3rd+4th cards
       - Mobile ≤640px: flex horizontal scroll, 84% card width, full border per card

- [X] RV006 Create `app/components/home/ReviewsBlock.tsx`:
       - Null guard: return null when items empty/undefined
       - `ReviewStars({ stars, label? })`: 5 SVGs, filled = pos <= Math.round(parseInt(stars)||5)
       - `VerifiedBadge`: `.ok` with checkmark SVG + locale text
       - `ReviewCard({ item, index })`: figure.rev with stars + blockquote + figcaption
       - Avatar: img when set; initial-circle span fallback
       - `AggregateStars({ stars })`: same SVG, 5 filled = parseInt(avg_stars)||5
       - `ReviewsBlock(data)`: section > container > shead + revs + revs-note
       - `avg_stars` from dropdown comes as string — parse with `parseInt`
       - `items.stars` from dropdown comes as string — parse with `parseInt`

- [X] RV007 Add `export { ReviewsBlock } from './ReviewsBlock'` to
       `app/components/home/index.ts`

---

## Phase 4: Integration

- [X] RV008 Add `@import './04-components/reviews-block'` to `app/styles/app.scss`

- [X] RV009 Add `forme-customer-reviews` component to `twilight.json`:
       Outcome: UUID be5f04ca-05db-4ea1-b4ec-d67dddc4baba; manifest 0 errors, 0 warnings.

- [X] RV010 Register `'forme-customer-reviews': ReviewsBlock` in `app/router.tsx`

- [X] RV011 Add locale keys to `locales/ar.json` and `locales/en.json` (same commit):
       - `blocks.reviews.heading`, `blocks.reviews.verified`, `blocks.reviews.stars_label`, `blocks.reviews.aria`

---

## Phase 5: Verification

- [X] RV012 Run `pnpm test`
       Outcome: 968/968 pass (80 test files). 25 new Reviews tests. No regressions.

- [X] RV013 Run `pnpm typecheck` — Outcome: 0 errors.

- [X] RV014 Run `pnpm build` — Outcome: 14 pre-existing warnings (unchanged). 0 errors.

- [X] RV015 Run `pnpm check:manifest` — Outcome: 0 errors, 0 warnings.

- [X] RV016 Commit: `feat: 008 Customer Reviews block — component, SCSS, tests, integration`

---

## Manual QA (RV-QA)

- [ ] RV-QA01 4 items, avg_rating 4.8, AR + EN, 1440px
- [ ] RV-QA02 3 items (slot 4 empty)
- [ ] RV-QA03 Tablet 2×2 grid, borders correct
- [ ] RV-QA04 Mobile horizontal scroll, 84% cards
- [ ] RV-QA05 Stars 4 of 5 (4 filled, 1 empty)
- [ ] RV-QA06 Avatar image renders correctly
- [ ] RV-QA07 No avatar: initial letter circle
- [ ] RV-QA08 Product name + verified badge
- [ ] RV-QA09 Footer note
- [ ] RV-QA10 No avg_rating: no rev-summary
- [ ] RV-QA11 Palette switch: borders, text colors
- [ ] RV-QA12 RTL: first card no inline-start border
