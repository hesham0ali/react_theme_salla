---
description: "Task list for the FORME Hero home block"
---

# Tasks: FORME Hero Block

## Format: `[ID] Description`

Tasks run in dependency order. Tests are written first (they fail), then the implementation
makes them pass.

---

- [X] H001 Create `specs/002-hero-block/spec.md` and `plan.md`
- [X] H002 Write `tests/components/home/HeroBlock.test.tsx` covering: renders nothing with no images; single-slide (no controls); multi-slide (prev/next, bar buttons, counter); slide counter label; LCP attributes on slide 1; carousel ARIA; hover pauses auto-advance; blur outside resumes; reduced-motion skips auto-advance; RTL flip class present on nav arrows
- [X] H003 Implement `app/components/home/HeroBlock.tsx` per plan.md component design
- [X] H004 Create `app/styles/04-components/hero.scss` per plan.md CSS design
- [X] H005 Add `@import './04-components/hero'` to `app/styles/app.scss` and `app/styles/critical.scss`
- [X] H006 Add `forme-hero` component entry to `twilight.json` `components` array
- [X] H007 Register `'forme-hero': HeroBlock` in `app/router.tsx` `registerHomeComponents`
- [X] H008 Add CSS `:has(.forme-hero-block)` transparent-header rule to `app/styles/04-components/header.scss`
- [X] H009 Add hero locale keys (`blocks.hero.*`) to `locales/ar.json` and `locales/en.json`
- [X] H010 Run `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm check:manifest`; record results
       Outcome: 790 tests (790/790 pass), typecheck clean, build clean (11 pre-existing warnings), manifest 0 errors.

## Phase 2: Merchant customization (2026-12-05)

- [X] H011 Add CTA destination helper: `slides.cta_dest` and `slides.cta2_dest` dropdown fields
       in twilight.json with 7 quick-select options (products/categories/brands/contact/blog/account/custom).
       Export `resolveCta()` and `HERO_DEST_PATHS` from HeroBlock.tsx; update CTA Link rendering.
       Outcome: quick-select wins over custom URL; "custom" and undefined fall through to `cta_url`; engine
       array format `[{value}]` handled; 11 unit tests for `resolveCta` all pass.
- [X] H012 Add per-slide color settings to the slides collection in twilight.json:
       `eyebrow_color`, `heading_color`, `sub_color`, `cta_bg`, `cta_color`, `cta2_bg`, `cta2_color`,
       `cta2_border_color`, `overlay_color`, `overlay_opacity`.
       Implemented via CSS custom properties on the slide `<div>`. Hero overlay `<div>` added when
       both `overlay_color` and `overlay_opacity > 0` are set. 7 component tests pass.
- [X] H013 Add global `hero_control_color` setting for progress bars and nav arrows. Implemented via
       `--hero-control-color` on the section element; CSS reads it for bar fill, counter, and circbtn
       color/border. Component tests for set and unset states pass.
- [X] H014 Add global animation settings to the hero component fields in twilight.json:
       `hero_animate` (master toggle), `hero_autoplay`, `hero_slide_duration`, `hero_transition_duration`,
       `hero_ken_burns`, `hero_crossfade`, `hero_animate_text`.
       CSS modifier classes `--no-animate`, `--no-ken-burns`, `--no-crossfade`, `--no-text-anim` on `.forme-hero`.
       `--hero-dur` and `--hero-transition-dur` CSS variables for configurable timings.
       Master toggle suppresses all animation and autoplay regardless of individual settings. 11 component tests.
- [X] H015 Add `hero_header_overlap` setting (boolean, default true). When false the `forme-hero-block`
       class is omitted → no transparent header, no negative margin → separate mode. 3 component tests.
       CSS `:has()` rule updated to `[data-home-block="0"] .forme-hero-block` to restrict overlap to
       the first visible homepage block; negative margin also scoped to `[data-home-block="0"]`.
       Handles: hero reordered, hero disabled (renders null), multiple heroes, announcement bars.
- [X] H016 Write automated regression tests for all new features:
       `resolveCta` pure function (11 tests), animation modifier classes (11 tests), overlap class
       (3 tests), per-slide colors (7 tests), control color (2 tests), CTA destination rendering (4 tests).
       Total: 832 tests (all pass). `pnpm typecheck` clean. `pnpm check:manifest` 0 errors.
       Browser verification pending (Salla API intermittent — see manual QA checklist H-QA).

## Manual QA required (H-QA)

Developer must verify at the running dev store (`pnpm dev`):
- [ ] HQ01 Transparent header activates when hero is in position 0 (default store config). ✓ Verified earlier session before API issue.
- [ ] HQ02 Transparent header does NOT activate when hero is moved to position 1 or later (reorder in Salla dashboard).
- [ ] HQ03 Transparent header does NOT activate when hero block is disabled/removed.
- [ ] HQ04 `hero_header_overlap: false` via theme editor → hero renders without negative margin; header opaque above hero.
- [ ] HQ05 Multiple hero blocks (if configurable): only position-0 hero triggers overlap.
- [ ] HQ06 Announcement bar enabled: header still transparent correctly over first-position hero.
- [ ] HQ07 Per-slide colors visible in Salla theme editor; setting a color changes the rendered text/button.
- [ ] HQ08 `hero_animate: false` → no Ken Burns, no crossfade, no text animation, no autoplay in browser.
- [ ] HQ09 `hero_control_color` changes progress bar and arrow colors.
- [ ] HQ10 CTA quick-select (e.g. "Products"): navigates to `/products` in AR and `/en/products` in EN.
- [ ] HQ11 Mobile footer visible at 390 px with correct bottom clearance above mobile bottom bar.
- [ ] HQ12 `mobile_bottom_nav: false` → bottom bar absent; hamburger visible in header on all pages.
- [ ] HQ13 `mobile_bottom_nav_categories: false` → categories tab absent; hamburger visible in header.
- [ ] HQ14 All six FORME color presets with hero color settings (custom colors override tokens correctly).
