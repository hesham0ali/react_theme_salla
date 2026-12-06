---
description: "Task list for the FORME Lookbook home block"
---

# Tasks: FORME Lookbook Block

## Format: `[ID] Description`

Tasks run in dependency order. Tests written first (they fail), then implementation makes them pass.

---

## Phase 1: Spec and planning

- [X] LK001 Create `specs/009-lookbook/spec.md`
- [X] LK002 Create `specs/009-lookbook/plan.md`
- [X] LK003 Create `specs/009-lookbook/tasks.md` (this file)

---

## Phase 2: Tests (write first — all fail until implementation)

- [ ] LK004 Create `tests/components/home/LookbookBlock.test.tsx` with LK-T01–LK-T25:
       - LK-T01: returns null when image undefined
       - LK-T02: returns null when items empty
       - LK-T03: renders section when image + items present
       - LK-T04: section has aria-label
       - LK-T05: correct number of .hot buttons
       - LK-T06: hotspot has correct left/top inline style
       - LK-T07: hotspot aria-expanded="false" initially
       - LK-T08: clicking hotspot → aria-expanded="true"
       - LK-T09: clicking active hotspot closes it
       - LK-T10: clicking different hotspot switches active
       - LK-T11: Escape closes active popover
       - LK-T12: popover not rendered when no hotspot active
       - LK-T13: popover renders when hotspot active
       - LK-T14: popover has role="dialog"
       - LK-T15: close button closes popover
       - LK-T16: clicking media container closes popover
       - LK-T17: correct number of .look__item buttons
       - LK-T18: clicking look__item[i] activates hotspot i
       - LK-T19: CTA renders when both cta_text and cta_url set
       - LK-T20: no CTA when only cta_text set
       - LK-T21: eyebrow renders when set
       - LK-T22: heading renders in h2.look__title
       - LK-T23: lede renders when set
       - LK-T24: X=120 clamped to 100 in hotspot left style
       - LK-T25: multiple instances have independent state

---

## Phase 3: Implementation

- [ ] LK005 Create `app/styles/04-components/_lookbook.scss` per plan.md:
       - `.s-block--forme-lookbook` section background (--forme-alt), paddingTop 0
       - `.look__grid` 12-col grid + `.look__copy` (cols 1–4) + `.look__media` (cols 6–13)
       - `.look__copy`: display heading (clamp), eyebrow, lede, lede
       - `.look__items` border-top, `.look__item` 3-col grid (num, name, price), is-on state
       - `.look__media`: aspect-ratio 4:5, relative, overflow hidden
       - `.hot` button: 44px target, `.hot i` 28px circle, pulse ring animation
       - `.hot.is-on` state (accent fill, × rotation)
       - `.pop` card: 300px grid, box-shadow, popIn animation
       - `.pop__close` button (top-inset-inline-end)
       - Pulse: `@media (prefers-reduced-motion: no-preference)` + `body.no-animate` suppression
       - popIn: same guards
       - Tablet ≤1024px: media order-1 full-width, copy order-2
       - Mobile ≤640px: media edge-to-edge, all pops pinned to bottom

- [ ] LK006 Create `app/components/home/LookbookBlock.tsx` per plan.md:
       - Null guard: return null when `!data.image`
       - `useState<number|null>(null)` for activeIndex
       - `useRef` arrays for hot buttons and popover divs
       - `useEffect` for Escape key (close + return focus)
       - `useEffect` for document mousedown (close when outside .look__media)
       - `useId()` for stable panel IDs
       - `clamp()` helper for coordinate clamping
       - `calcPopStyle(x, y)` helper (above/below + left/right logic)
       - Product fetch: `product.queries.list({ source: 'selected', source_value: ids })`
         (mock in tests — product query returns null/empty by default)
       - `productMap` via `useMemo` from API response
       - `useMoney().format()` for prices in list items and popover
       - CTA with optional total price (sum of loaded product prices)
       - Full ARIA: aria-expanded, aria-controls, role="dialog", aria-label, aria-modal="false"
       - Media div onClick: close if click on img or media container itself
       - Hotspot stopPropagation, popover stopPropagation

- [ ] LK007 Add `export { LookbookBlock } from './LookbookBlock'` to
       `app/components/home/index.ts`

---

## Phase 4: Integration

- [ ] LK008 Add `@import './04-components/lookbook'` to `app/styles/app.scss`
       (after `@import './04-components/reviews-block'`)

- [ ] LK009 Add `forme-lookbook` to `twilight.json` per plan.md schema:
       - Generate and assign a valid UUID
       - Verify `pnpm check:manifest` 0 errors

- [ ] LK010 Register `'forme-lookbook': LookbookBlock` in `app/router.tsx`
       and add `'forme-lookbook': { className: 's-block s-block--forme-lookbook' }`
       to `registerHomeComponentConfig`

- [ ] LK011 Add locale keys to `locales/ar.json` and `locales/en.json` (same commit):
       - `blocks.lookbook.heading`, `blocks.lookbook.eyebrow`
       - `blocks.lookbook.shop_now`, `blocks.lookbook.close`
       - `blocks.lookbook.open_product`, `blocks.lookbook.unavailable`
       - `blocks.lookbook.loading`, `blocks.lookbook.aria`

---

## Phase 5: Verification

- [ ] LK012 Run `pnpm test` — expect 25 new tests pass, existing 968 unchanged

- [ ] LK013 Run `pnpm typecheck` — expect 0 errors

- [ ] LK014 Run `pnpm build` — expect 0 new errors (no no-manual-dom violations:
       all DOM interaction via React state, not classList)

- [ ] LK015 Run `pnpm check:manifest` — expect 0 errors

- [ ] LK016 Commit: `feat: 009 Lookbook block — component, SCSS, tests, integration`

---

## Manual QA (LK-QA)

- [ ] LK-QA01 3 hotspots, tap each, AR + EN, 1440px
- [ ] LK-QA02 Tablet: media top, copy below
- [ ] LK-QA03 Mobile: edge-to-edge, pops at bottom
- [ ] LK-QA04 Escape closes + returns focus
- [ ] LK-QA05 Click outside media closes
- [ ] LK-QA06 Close button in popover
- [ ] LK-QA07 Pulse animation (motion allowed)
- [ ] LK-QA08 No pulse (reduced-motion)
- [ ] LK-QA09 popIn animation on open
- [ ] LK-QA10 Product data loads (name, price, image, link)
- [ ] LK-QA11 Product not found: unavailable message
- [ ] LK-QA12 List item activates hotspot
- [ ] LK-QA13 CTA with total price
- [ ] LK-QA14 Hotspot near edge: pop stays in bounds
- [ ] LK-QA15 RTL: X from physical left
- [ ] LK-QA16 Multiple instances independent
