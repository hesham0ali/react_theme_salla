---
description: "Task list for the FORME Story Section home block"
---

# Tasks: FORME Story Section Block

## Format: `[ID] Description`

Tasks run in dependency order. Tests are written first (they fail), then the implementation
makes them pass.

---

## Phase 1: Spec and planning

- [X] ST001 Create `specs/007-story-section/spec.md`
- [X] ST002 Create `specs/007-story-section/plan.md`
- [X] ST003 Create `specs/007-story-section/tasks.md` (this file)

---

## Phase 2: Tests (write first — all fail until implementation)

- [X] ST004 Create `tests/components/home/StoryBlock.test.tsx` with ST-T01–ST-T25:
       - ST-T01: returns null when image undefined
       - ST-T02: returns null when image empty string
       - ST-T03: renders section when image present
       - ST-T04: section has aria-label
       - ST-T05: title in h2.story__title
       - ST-T06: eyebrow renders when set
       - ST-T07: eyebrow absent when not set
       - ST-T08: lede renders when set
       - ST-T09: tag chip renders when set
       - ST-T10: tag chip absent when empty
       - ST-T11: CTA renders when both text and url set
       - ST-T12: CTA absent when only text set
       - ST-T13: CTA absent when only url set
       - ST-T14: CTA href matches cta_url
       - ST-T15: correct number of list items
       - ST-T16: auto-numbers: 01, 02, 03...
       - ST-T17: item heading in <strong>
       - ST-T18: item description renders when set
       - ST-T19: item description absent when empty
       - ST-T20: <video> rendered when video_url set
       - ST-T21: no <video> when video_url empty
       - ST-T22: image has loading="lazy"
       - ST-T23: focal top → objectPosition 50% 20%
       - ST-T24: focal bottom → objectPosition 50% 80%
       - ST-T25: focal default → objectPosition 50% 50%

---

## Phase 3: Implementation

- [X] ST005 Create `app/styles/04-components/_story.scss` per plan.md CSS design:
       - `.s-block--forme-story` section background
       - `.story` 12-column grid, `align-items: center`
       - `.story__media` cols 1–7, aspect-ratio 6:7, `position: relative`, `overflow: hidden`
       - `.story__img` absolute inset, `object-fit: cover`, `object-position` from inline style
       - `.story__img--has-video` opacity 0 (video present), restore opacity on reduced-motion
       - `.story__video` absolute inset, covers media container
       - Video/G4 hiding via `@media (prefers-reduced-motion)` + `body.no-animate`
       - `.story__tag` absolute chip (inset-inline-start: 24px, bottom: 24px)
       - `.story__copy` cols 9–12, flex column, gap 28px
       - `.story__title` display heading (clamp, font variables from forme-tokens)
       - `.story__list` and `.story__list li` (44px number column, border-bottom)
       - `.story__list b` (accent-text color), `strong` (bold), `span` (muted, 14px)
       - Scroll-reveal: `.will-animate` → opacity 0 + translateY(20px); `.is-revealed` → restored
       - `body.no-animate` override for reveal
       - Tablet ≤1024px: 50/50 split (1/7 and 7/13), list `display: none`
       - Mobile ≤640px: flex column, 4:5 aspect, 40px title, list `display: flex` restored

- [X] ST006 Create `app/components/home/StoryBlock.tsx`:
       - Null guard: return null when `!data.image`
       - Focal map: `{ top: '50% 20%', center: '50% 50%', bottom: '50% 80%' }`
       - `motionAllowed = useMotionAllowed()`
       - `copyRef = useRef<HTMLDivElement>(null)`
       - `useEffect`: if motionAllowed → add `will-animate`, create `IntersectionObserver`
         (threshold 0.1), on entry add `is-revealed` + disconnect; cleanup on unmount
       - `StoryMedia` sub-component: media div with optional `<video>`, `<img>`, optional tag chip
       - Video: `<video autoPlay muted loop playsInline poster={image} aria-hidden="true" />`
       - Image: `<img loading="lazy" decoding="async" style={{ objectPosition: focalPos }} />`
       - `StoryList` sub-component: `<ul>` with auto-numbered `<li>` items
       - CTA: `<a className="btn btn--primary">` only when both cta_text + cta_url set
       - Section: `aria-label={t('blocks.story.aria', 'قصة المتجر')}`

- [X] ST007 Add `export { StoryBlock } from './StoryBlock'` to
       `app/components/home/index.ts`

---

## Phase 4: Integration

- [X] ST008 Add `@import './04-components/story'` to `app/styles/app.scss`
       (after `@import './04-components/perks'`)

- [X] ST009 Add `forme-story` component to `twilight.json` `components` array per plan.md schema:
       Outcome: UUID 81b1146a-1fcf-446e-b3c4-87a42ceba682; manifest 0 errors, 0 warnings.

- [X] ST010 Register `'forme-story': StoryBlock` in `app/router.tsx`
       and add `'forme-story': { className: 's-block s-block--forme-story' }` to
       `registerHomeComponentConfig`

- [X] ST011 Add locale key to `locales/ar.json` and `locales/en.json` (same commit):
       - `blocks.story.aria`

---

## Phase 5: Verification

- [X] ST012 Run `pnpm test` — expect all 25 new tests to pass, existing 918 unchanged
       Outcome: 943/943 pass (79 test files). 25 new Story tests. No regressions.

- [X] ST013 Run `pnpm typecheck` — expect 0 errors
       Outcome: `tsc --noEmit` exits 0.

- [X] ST014 Run `pnpm build` — expect 0 new errors
       Outcome: 14 pre-existing warnings (unchanged). 0 errors. classList → useState refactor
       required to clear no-manual-dom lint. Client + server built successfully.

- [X] ST015 Run `pnpm check:manifest` — expect 0 errors
       Outcome: `twilight.json: 0 error(s), 0 warning(s)`.

- [X] ST016 Commit: `feat: 007 Story Section block — component, SCSS, tests, integration`

---

## Manual QA required (ST-QA)

Developer must verify at the running dev store (`pnpm dev`) with the Story block added to
the homepage. All 14 ST-QA items are defined in `specs/007-story-section/plan.md` §"Browser / manual QA".

- [ ] ST-QA01 3 items, default layout, AR + EN at 1440px
- [ ] ST-QA02 Tablet: 50/50, list hidden
- [ ] ST-QA03 Mobile: stacked, 4:5, list visible
- [ ] ST-QA04 Scroll reveal: fade-in on scroll
- [ ] ST-QA05 Reveal disabled with G4 / reduced-motion
- [ ] ST-QA06 Video loop over image
- [ ] ST-QA07 Video hidden on reduced-motion
- [ ] ST-QA08 Focal point top/center/bottom
- [ ] ST-QA09 Tag chip position
- [ ] ST-QA10 CTA button links correctly
- [ ] ST-QA11 No image → block invisible
- [ ] ST-QA12 RTL: image right, copy left
- [ ] ST-QA13 Multiple instances: independent reveal
- [ ] ST-QA14 Palette switch: colors update
