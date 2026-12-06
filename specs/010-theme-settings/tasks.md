# Tasks: 010 — Global Theme Settings & Header Customization

**Input**: Design documents from `specs/010-theme-settings/`
**Spec**: spec.md | **Plan**: plan.md | **Data model**: data-model.md | **Contracts**: contracts/theme-settings-010.md | **Validation**: quickstart.md

**Tests**: Required — SC-005 and FR-028 mandate ≥1 unit test per new setting.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no cross-task dependencies)
- **[Story]**: User story label (US1–US6 from spec.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify dev environment and read required engine docs before any code changes.

- [ ] T001 Read engine `useDocumentClass` docs at `https://docs.salla.dev/twilight/react/hooks/use-document-class.md` and confirm hook signature — no code change, findings inform T008
- [ ] T002 [P] Read `app/lib/formePalette.ts` in full to understand existing `formeTokensCss()` pattern before extending it in T009
- [ ] T003 [P] Read `app/styles/01-settings/forme-tokens.scss` in full to understand `--forme-radius: 2px` and `--forme-section: 112px` baseline values (data-model.md §"SCSS Changes") before updating in T010

**Checkpoint**: Docs read, extension points confirmed.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before any user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T004 Add `readDropdownValue(raw: unknown): string | undefined` helper to `app/lib/formePalette.ts` — safely extracts the `value` from either a raw string or a `[{ value }]` array (the two shapes Salla returns), used by all subsequent phases
- [ ] T005 [P] Add `FormeLayoutSettings` interface to `app/lib/formePalette.ts` — fields: `forme_border_radius`, `forme_section_spacing`, `header_logo_width`, `header_logo_width_mobile`, `header_bg_color` (all `unknown`, all optional) — per data-model.md §"New tokens output by FormeTokens.tsx"
- [ ] T006 [P] Add `resolveScheme(value: unknown, legacyBool: unknown): 'dark' | 'light' | null` shared helper to `app/lib/formePalette.ts` — used by both Header and Footer scheme resolution (plan.md Step 2.4 / Step 3.1 pattern)
- [ ] T007 Add `ShoppingCartIcon` and `ShoppingBasketIcon` to `app/components/icons.tsx` — both 24×24 viewBox, 1.5-stroke, round caps/joins, no fill, matching existing icon style; single task since both modify the same file (plan.md Step 2.1)

**Checkpoint**: Foundation ready — user story implementation can proceed.

---

## Phase 3: US1 — Global Design Tokens (Priority: P1) 🎯 MVP

**Goal**: Merchant can configure global colour scheme, corner style, section spacing, and animations from the theme editor and see changes immediately in the storefront.

**Independent Test**: Open theme editor → change each of `forme_default_scheme`, `forme_border_radius`, `forme_section_spacing`, `forme_animations` → reload storefront at `/ar` with hard reload (Ctrl+Shift+R) → verify each takes effect without page flash, layout jump, or visual regression. Run `pnpm test`.

### Tests for US1

- [ ] T008 [P] [US1] Add unit tests in `tests/unit/lib/formePalette.test.ts` for `formeLayoutCss()` — verify `--forme-radius` output for all 5 `forme_border_radius` values (sharp/subtle/soft/rounded/extra-rounded per data-model.md §Token value maps); verify `subtle` = `2px` (default, matches SCSS static); verify `--forme-section-override` outputs `clamp()` for all 3 `forme_section_spacing` values (compact/default/spacious per data-model.md §Token value maps); verify no `--forme-section-mobile` output (clamp handles all viewports); verify `--forme-logo-max-width` for all 4 `header_logo_width` values; verify `--forme-logo-max-width-mobile` for all 3 `header_logo_width_mobile` values; verify `--forme-header-bg` appears only when `header_bg_color` is a non-empty string; verify `--forme-header-contrast-text` present and correct (dark/light) for a light hex (#FFFFFF) and a dark hex (#000000) per FR-032
- [ ] T009 [P] [US1] Add unit tests in `tests/unit/components/ThemeLayout.test.tsx` for new body classes — `no-animate` applied when `forme_animations: false`; `colour-mode-dark` applied when `forme_default_scheme: 'dark'`; both removed on unmount (following existing test patterns for `no-mobile-bottom-bar`)

### Implementation for US1

- [ ] T010 [US1] Add `formeLayoutCss(settings: FormeLayoutSettings | undefined): string` to `app/lib/formePalette.ts` — returns CSS `:root { ... }` block with: `--forme-radius` (5 values, `subtle: 2px` default per data-model.md §Token value maps); `--forme-section-override` using `clamp()` per data-model.md §Token value maps; `--forme-logo-max-width` / `--forme-logo-max-width-mobile` per data-model.md; header color tokens: `--forme-header-bg`, `--forme-header-text`, `--forme-header-border` (light context); `--forme-header-bg-dark`, `--forme-header-text-dark`, `--forme-header-border-dark` (dark context) — each only when the corresponding setting is a non-empty string; auto-contrast fallbacks: `--forme-header-contrast-text` derived from `header_bg_color` luminance when bg is set but `header_text_color` is not; `--forme-header-contrast-text-dark` similarly from `header_bg_color_dark` (FR-032: auto-contrast is fallback, merchant text values take precedence); uses `readDropdownValue()` from T004 (depends on T004, T005)
- [ ] T011 [US1] Update `app/components/layout/FormeTokens.tsx` — import and call `formeLayoutCss(layoutSettings)`, append its output to the `<style id="forme-tokens">` string; cast `theme?.settings` as `FormeLayoutSettings` for the layout call (depends on T010)
- [ ] T012 [US1] Update `app/styles/01-settings/forme-tokens.scss` — **do NOT change** `--forme-radius: 2px` (preserved as SCSS static fallback per FR-004 and I2 resolution); change `--forme-section: 112px` → `--forme-section: var(--forme-section-override, 112px)` per plan.md Step 1.3; change mobile media-query `--forme-section: 72px` → `--forme-section: var(--forme-section-override, 72px)` per plan.md Step 1.3; add `body.colour-mode-dark { @include forme-scheme('dark'); }` after the existing `.forme-scheme-dark` rule (plan.md Step 1.3)
- [ ] T013 [US1] Update `app/components/layout/ThemeLayout.tsx` — add `forme_animations` and `forme_default_scheme` reads; apply `no-animate` body class via `useEffect` when `forme_animations !== false`; apply `colour-mode-dark` body class via `useDocumentClass` hook (confirmed in T001) when `forme_default_scheme === 'dark'`; add cleanup in `useEffect` return (depends on T001)
- [ ] T014 [US1] Add Phase 1 settings to `twilight.json` — insert after the `announcement_is_dark` entry: `forme_default_scheme`, `header_scheme` (groups: ["header"]), `footer_scheme` (groups: ["footer"]), `forme_border_radius`, `forme_section_spacing`, `forme_animations`; exact JSON from data-model.md §"Phase 1 — Global Design Tokens" (depends on T013)
- [ ] T015 [US1] Run `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — fix any errors before proceeding (depends on T008–T014)
- [ ] T015b [US1] Bilingual label validation — manually verify (or programmatically via JSON parse) that every new setting JSON block added in T014 contains a non-empty Arabic `label` field and a non-empty `description` field; flag any missing or placeholder text; this satisfies FR-031 and U4 resolution

**Checkpoint**: Global tokens working. 993+ tests pass. Manifest clean. Bilingual labels verified.

---

## Phase 4: US2 — Header Logo Customization (Priority: P1)

**Goal**: Merchant can configure logo sizes independently for desktop and mobile, and optionally upload alternate logos for dark-mode and transparent-header states.

**Independent Test**: Set `header_logo_width: small` → verify 96px logo on desktop. Upload `header_logo_transparent` → navigate to homepage with Hero block at first position (block index 0) → verify alternate logo before scroll, native logo after scroll. CLS = 0 (measure in Chrome DevTools Performance tab).

### Tests for US2

- [ ] T016 [P] [US2] Add unit tests in `tests/unit/components/Header.test.tsx` for logo rendering — `header_logo_dark` image not rendered when setting is null; `header_logo_dark` image rendered with `.header-logo--dark` class when setting is set; `header_logo_transparent` image not rendered when null; `header_logo_transparent` image rendered with `.header-logo--transparent` class when set; logo container has `position: relative` when any alternate is present; all three `<Image>` elements have explicit `width` and `height` attributes set to prevent CLS (C2 resolution: layout stability assertion)
- [ ] T017 [P] [US2] Add unit tests in `tests/unit/lib/formePalette.test.ts` for logo-width CSS tokens — verify `--forme-logo-max-width` values: small→96px, medium→128px, default→160px, large→200px per data-model.md §`header_logo_width`; verify `--forme-logo-max-width-mobile` values: small→72px, medium→96px, default→120px per data-model.md §`header_logo_width_mobile`

### Implementation for US2

- [ ] T018 [US2] Update `app/components/layout/Header.tsx` — replace `<Image src={store?.logo} width={140} height={48} />` with logo section: add `.site-header__logo-wrap` div (`position: relative`); render `.header-logo--default` Image without hardcoded width; conditionally render `.header-logo--dark` Image when `settings?.header_logo_dark` is set; conditionally render `.header-logo--transparent` Image when `settings?.header_logo_transparent` is set; all images use `height: auto` to preserve aspect ratio (depends on T002)
- [ ] T019 [US2] Update `app/styles/04-components/header.scss` — add logo token CSS: `.site-header__brand [class^="header-logo"]` reads `--forme-logo-max-width`; `@media (max-width: 1023px)` reads `--forme-logo-max-width-mobile`; add alternate logo CSS switching (`.header-logo--dark`/`.header-logo--transparent` default opacity 0, position absolute; `body.colour-mode-dark .header-logo--dark` → opacity 1; `body:has([data-home-block="0"] .forme-hero-block) .site-header--home .site-header__bar:not(.is-scrolled)` nested switching for transparent logos) per research.md §5
- [ ] T020 [US2] Add `header_logo_width`, `header_logo_width_mobile`, `header_logo_dark`, `header_logo_transparent` to `twilight.json` settings[] within the `header` group; exact JSON from data-model.md §"Phase 2 — Header Settings" `header_logo_width` through `header_logo_transparent`
- [ ] T021 [US2] Run `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — fix any errors (depends on T016–T020)

**Checkpoint**: Logo customization working. All new tests pass.

---

## Phase 5: US3 — Header Scroll Behavior (Priority: P1)

**Goal**: Merchant can choose from four scroll modes independently for desktop and mobile. Smart-hide has interaction guards. Backward compat with `header_is_sticky` is preserved.

**Independent Test**: Set `header_scroll_desktop: compact` → scroll on desktop → verify header reduces height. Set `header_scroll_mobile: smart-hide` → scroll down on mobile → header hides; scroll up → header reappears; open nav drawer → header stays visible.

### Tests for US3

- [ ] T022 [P] [US3] Add unit tests in `tests/unit/components/Header.test.tsx` for scroll behavior — `header_scroll_desktop` unset + `header_is_sticky: true` → resolves to `sticky`; `header_scroll_desktop: 'compact'` → body class `header-compact-on-scroll` applied; `header_scroll_mobile: 'smart-hide'` → body class `header-smart-hide` applied; smart-hide with `navOpen: true` → `site-header--hidden` class NOT applied to header; smart-hide with scroll down > 100px → `site-header--hidden` applied
- [ ] T023 [P] [US3] Add unit tests in `tests/unit/components/ThemeLayout.test.tsx` for scroll body classes — `header-compact-on-scroll` applied when either viewport is `compact`; `header-smart-hide` applied when either viewport is `smart-hide`; `header-full-width` applied when `header_full_width: true`; `header-shadow` applied when `header_show_shadow: true`; all classes removed on unmount

### Implementation for US3

- [ ] T024 [US3] Add `resolveScrollMode(raw: unknown, legacySticky: unknown): 'static' | 'sticky' | 'compact' | 'smart-hide'` helper to `app/lib/formePalette.ts` — accepts new dropdown value (enum: `static`/`sticky`/`compact`/`smart-hide` per data-model.md §header_scroll_desktop); falls back to `legacySticky ? 'sticky' : 'static'` when new setting is absent; when `legacySticky` is also absent, defaults to `'static'` (FORME default); per data-model.md §"Backward Compatibility Fallback Map" and contracts/theme-settings-010.md §"Backward Compatibility Fallback Map" (depends on T004)
- [ ] T025 [US3] Update `app/components/layout/Header.tsx` — add viewport detection via `window.matchMedia('(min-width: 1024px)')` in `useEffect` with `isDesktop` state; resolve `scrollDesktop` and `scrollMobile` using `resolveScrollMode()` from T024 per data-model.md §header_scroll_desktop and §header_scroll_mobile (all 4 enum values); compute `activeMode = isDesktop ? scrollDesktop : scrollMobile`; add `scrollDir` state tracked via scroll event (10px threshold) with `useRef` for `lastScrollY`; add `searchOpen` state via `window.salla.event` `search::open`/`search::close` listeners; compute `headerHidden = activeMode === 'smart-hide' && scrolledDown && !navOpen && !searchOpen && scrolled`; apply `site-header--hidden` class when `headerHidden` (depends on T024)
- [ ] T026 [US3] Update `app/components/layout/ThemeLayout.tsx` — add `header_scroll_desktop` and `header_scroll_mobile` reads using `resolveScrollMode()`; apply body classes `header-compact-on-scroll` and `header-smart-hide` to `document.body` in `useEffect`; apply `header-full-width` from `header_full_width`; apply `header-shadow` from `header_show_shadow`; all with cleanup return (depends on T024)
- [ ] T027 [US3] Update `app/styles/04-components/header.scss` — add: compact-on-scroll rules (`body.header-compact-on-scroll .site-header__bar.is-scrolled` with height reduction CSS variables); smart-hide transform (`body.header-smart-hide .site-header__bar` transition; `body.header-smart-hide .site-header--hidden .site-header__bar` → `transform: translateY(-100%)`); both under `prefers-reduced-motion: no-preference` guard; full-width override (`body.header-full-width .site-header__bar-inner` → `max-width: none; padding-inline: var(--forme-gutter)`); shadow conditional (`body.header-shadow .site-header__bar.is-scrolled:not(.header-is-transparent)` → box-shadow) per research.md §4–9
- [ ] T028 [US3] Add `header_scroll_desktop` and `header_scroll_mobile` to `twilight.json` settings[] within `header` group; exact JSON from data-model.md §"`header_scroll_desktop`" and §"`header_scroll_mobile`"
- [ ] T029 [US3] Run `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — fix any errors (depends on T022–T028)

**Checkpoint**: Scroll behavior working on all four modes with interaction guards.

---

## Phase 6: US4 — Header Appearance (Priority: P2)

**Goal**: Merchant can configure full-width layout, custom background color, cart icon variant, shadow, and header scheme independently.

**Independent Test**: Set `header_full_width: true` → header extends edge-to-edge. Set `header_cart_icon: cart` → cart icon changes. Enable `header_show_shadow` with sticky scroll → shadow appears.

### Tests for US4

- [ ] T030 [P] [US4] Add unit tests in `tests/unit/components/Header.test.tsx` for header appearance — `header_cart_icon: 'cart'` → renders `ShoppingCartIcon` in `SallaCartSummary` slot; `header_cart_icon: 'basket'` → renders `ShoppingBasketIcon`; default (`bag`) → renders `ShoppingBagIcon`; `header_scheme: 'dark'` → `forme-scheme-dark` class on `<header>` element; `header_scheme: 'light'` → `forme-scheme-light` class; `header_scheme: 'inherit'` with `topnav_is_dark: true` → `forme-scheme-dark` class (backward compat per contracts/theme-settings-010.md §"Preserved Legacy Settings")
- [ ] T031 [P] [US4] Add unit tests in `tests/unit/lib/formePalette.test.ts` for `header_bg_color` CSS token — when `header_bg_color: '#FFFFFF'` → `--forme-header-bg: #FFFFFF` present in output; when `header_bg_color: null` → `--forme-header-bg` absent from output; when `header_bg_color: ''` → `--forme-header-bg` absent from output per data-model.md §`header_bg_color`
- [ ] T031b [P] [US4] Add unit tests in `tests/unit/lib/formePalette.test.ts` for header color tokens — verify: `header_bg_color: '#FFF'` → `--forme-header-bg: #FFF` output; `header_text_color: '#333'` → `--forme-header-text: #333` output (explicit value, no auto-contrast); `header_text_color` null + `header_bg_color: '#FFF'` → `--forme-header-contrast-text` present (auto-contrast fallback); `header_text_color` set → `--forme-header-contrast-text` NOT overriding it in CSS cascade; same tests for `_dark` variants; `header_border_color: '#E0E0E0'` → `--forme-header-border: #E0E0E0`; verify WCAG AA ≥ 4.5:1 for auto-derived contrast colors per data-model.md

### Implementation for US4

- [ ] T032 [US4] Update `app/components/layout/Header.tsx` — add `header_scheme` read using `resolveScheme()` from T006; apply `forme-scheme-dark` or `forme-scheme-light` class to `<header>` element based on resolved scheme (null = no class, inherits from page); add `header_cart_icon` read using `readDropdownValue()`; render `ShoppingCartIcon` / `ShoppingBasketIcon` / `ShoppingBagIcon` (default) in `SallaCartSummary` icon slot based on value (depends on T006, T007)
- [ ] T033 [US4] Update `app/styles/04-components/header.scss` — add full header color CSS per plan.md Step 2.7 (FR-020, FR-032): light/default context rules using `--forme-header-bg/text/border` with cascade fallbacks; dark context rules (`.forme-scheme-dark`, `body.colour-mode-dark`) using `--forme-header-bg-dark/text-dark/border-dark`; transparent state color override is preserved as-is
- [ ] T034 [US4] Add `header_full_width`, `header_bg_color`, `header_text_color`, `header_border_color`, `header_bg_color_dark`, `header_text_color_dark`, `header_border_color_dark`, `header_cart_icon`, `header_show_shadow`, `header_scheme` to `twilight.json` settings[] within `header` group; exact JSON from data-model.md §"Phase 2 — Header Settings"
- [ ] T034b [US4] Bilingual label validation for the 5 new header color settings added in T034 — verify non-empty Arabic `label` and `description` for each of `header_text_color`, `header_border_color`, `header_bg_color_dark`, `header_text_color_dark`, `header_border_color_dark` per FR-031
- [ ] T035 [US4] Run `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — fix any errors (depends on T030–T034)

**Checkpoint**: All header appearance settings working.

---

## Phase 7: US5 — Footer Settings (Priority: P2)

**Goal**: Merchant can toggle the FORME watermark and independently control the footer's colour scheme.

**Independent Test**: Set `footer_show_watermark: false` → watermark div not rendered, no empty space. Set `footer_scheme: dark` with page in light mode → footer is dark, page is light.

### Tests for US5

- [ ] T036 [P] [US5] Add unit tests in `tests/unit/components/Footer.test.tsx` for `footer_show_watermark` — when `true` (default) → `.foot__mark` element is rendered; when `false` → `.foot__mark` element is NOT rendered; no DOM placeholder left behind per spec.md §"User Story 5 Acceptance Scenarios"
- [ ] T037 [P] [US5] Add unit tests in `tests/unit/components/Footer.test.tsx` for `footer_scheme` — `footer_scheme: 'dark'` → `forme-scheme-dark` class on footer element; `footer_scheme: 'light'` → `forme-scheme-light`; `footer_scheme: 'inherit'` with `footer_is_dark: true` → `forme-scheme-dark` (backward compat per contracts/theme-settings-010.md §"Preserved Legacy Settings"); `footer_scheme: 'inherit'` with `footer_is_dark: false` → no dark class

### Implementation for US5

- [ ] T038 [US5] Update `app/components/layout/Footer.tsx` — add `footer_scheme` read using `resolveScheme(settings?.footer_scheme, settings?.footer_is_dark)` from T006; apply `forme-scheme-dark` or `forme-scheme-light` class to the footer's root element; add `footer_show_watermark` read (`settings?.footer_show_watermark !== false`); wrap the `.foot__mark` element in a conditional render (depends on T006)
- [ ] T039 [US5] Add `footer_scheme` and `footer_show_watermark` to `twilight.json` settings[] within `footer` group; exact JSON from data-model.md §"Phase 3 — Footer"
- [ ] T040 [US5] Run `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — fix any errors (depends on T036–T039)

**Checkpoint**: Footer settings working. Backward compat verified.

---

## Phase 8: US6 — Cross-Setting Compatibility (Priority: P1)

**Goal**: All approved settings work together without conflicts or visual regressions. Existing merchant configurations produce identical output after upgrade.

**Independent Test**: Configure full combination (dark scheme + light header + both logos + compact desktop scroll + custom bg-color) → verify all behaviors correct simultaneously. Run backward compat simulation.

### Tests for US6

- [ ] T041 [P] [US6] Add integration tests in `tests/integration/010-cross-settings.test.tsx` — dark `forme_default_scheme` + `header_scheme: 'light'` → body has `colour-mode-dark`, header has `forme-scheme-light`; transparent header state + both logos set → `.header-logo--transparent` shown (CSS class structure verified); `header_scroll_mobile: 'smart-hide'` with `navOpen: true` → `site-header--hidden` NOT applied
- [ ] T042 [P] [US6] Add backward compat regression tests in `tests/integration/010-cross-settings.test.tsx` — simulate pre-010 merchant config (`topnav_is_dark: true`, `footer_is_dark: false`, `header_is_sticky: true`, no new settings set) → verify: header scheme resolves to dark; footer scheme resolves to light; scroll mode resolves to sticky; ALL new body classes absent → confirms FR-027 zero visual regression
- [ ] T042b [P] [US6] Add WCAG AA contrast unit tests in `tests/unit/lib/formePalette.test.ts` for all 6 FORME palettes × 2 schemes (12 combinations) — for each combination assert WCAG AA ratio ≥ 4.5:1 for `--forme-text` vs `--forme-bg` and ≥ 3:1 for `--forme-accent` vs `--forme-bg`; also test custom palette mode with `forme_palette: 'custom'` and provided hex values; reuses existing `getContrastRatio()` / luminance utility in `formePalette.ts` — covers SC-010 and FR-029 (C1 resolution)

### Implementation for US6

- [ ] T043 [P] [US6] Add unit tests in `tests/unit/lib/formePalette.test.ts` for `resolveScheme()` edge cases — `setting = 'dark'` → returns `'dark'`; `setting = 'light'` → returns `'light'`; `setting = 'inherit'` with `legacyBool = true` → returns `'dark'`; `setting = 'inherit'` with `legacyBool = false` → returns `'light'`; `setting = 'inherit'` with `legacyBool = undefined` → returns `null`; `setting = undefined` with `legacyBool = true` → returns `'dark'`; `setting = undefined` with `legacyBool = undefined` → returns `null` (U5 resolution)
- [ ] T044 [P] [US6] Add unit tests in `tests/unit/lib/formePalette.test.ts` for `resolveScrollMode()` edge cases — `raw = 'compact'` → returns `'compact'`; `raw = 'smart-hide'` → returns `'smart-hide'`; `raw = undefined`, `legacySticky = true` → returns `'sticky'`; `raw = undefined`, `legacySticky = false` → returns `'static'`; `raw = undefined`, `legacySticky = undefined` → returns `'static'` (FORME default); `raw = 'invalid'` → returns `'static'` (safe fallback) — per data-model.md §header_scroll_desktop (U5 resolution)
- [ ] T045 [US6] Run full test suite: `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — confirm ≥993 + all new tests pass (depends on T041–T044)

**Checkpoint**: All 6 user stories independently verifiable. Cross-cutting compatibility confirmed.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final quality gates, documentation, and browser QA handoff.

- [ ] T046 [P] Update `docs/FORME-THEME-SETTINGS-ARCHITECTURE.md` — mark all 22 settings as `✅ Implemented` in Appendix A; update "Status" to reflect implementation complete
- [ ] T047 [P] Update `docs/merchant-customization-audit.md` — add a "Phase 010 implemented" note with commit reference; mark H1–H8 and G1–G4 as implemented
- [ ] T048 Verify theme editor UI with developer (developer runs `pnpm dev` and opens `/__twilight/editor`) — confirm all 22 settings visible with correct Arabic labels/descriptions per data-model.md; settings in correct groups (header/footer/ungrouped); verify bilingual labels match data-model.md (FR-031); note any display issues for follow-up
- [ ] T049 Run `specs/010-theme-settings/quickstart.md` scenarios 1–8 with developer (`pnpm dev` running) — document PASS/FAIL per scenario; any FAIL becomes a defect in `docs/qa/browser-qa/DEFECTS.md`; do NOT mark browser scenarios as PASS based on code review alone
- [ ] T050 Final gate: `pnpm check:manifest && pnpm typecheck && pnpm test && pnpm build` — confirm exit 0 on all; confirm test count ≥ 993 + 22 new tests (all T*b tasks included); record final commit hash for release notes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1 — Global tokens)**: Depends on Phase 2
- **Phase 4 (US2 — Logo)**: Depends on Phase 2; can run after Phase 3 (uses FormeTokens output)
- **Phase 5 (US3 — Scroll)**: Depends on Phase 2; independent of Phase 4
- **Phase 6 (US4 — Appearance)**: Depends on Phase 2; independent of Phases 4–5
- **Phase 7 (US5 — Footer)**: Depends on Phase 2; independent of Phases 4–6
- **Phase 8 (US6 — Cross-setting)**: Depends on Phases 3–7 all complete
- **Phase 9 (Polish)**: Depends on Phase 8

### User Story Dependencies

- **US1 (P1)** — Global tokens: Can start after Phase 2. No story dependencies.
- **US2 (P1)** — Logo: Can start after Phase 2. Benefits from US1 (uses `--forme-logo-max-width` token) but not blocked by it.
- **US3 (P1)** — Scroll: Can start after Phase 2. Independent of US2.
- **US4 (P2)** — Appearance: Can start after Phase 2. Uses `resolveScheme()` from T006.
- **US5 (P2)** — Footer: Can start after Phase 2. Uses `resolveScheme()` from T006.
- **US6 (P1)** — Cross-setting: Depends on US1–US5 all complete.

### Recommended Execution Order (Single Developer)

```
Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3) → Phase 6 (US4) → Phase 7 (US5) → Phase 8 (US6) → Phase 9
```

Commit after each phase's validation step (T015, T021, T029, T035, T040, T045, T050).

---

## Parallel Execution Examples

### Within Phase 2 (Foundational)

```
Parallel group A: T005 (interface) + T006 (helper) + T007 (both icons in one task)
Sequential after: T004 (readDropdownValue — shared by T005/T006 callers)
```

### Within Phase 3 (US1)

```
Parallel group A (tests): T008 + T009
Parallel group B (impl): T010 → then T011 (depends on T010); T012 (SCSS, independent); T013 (ThemeLayout, independent)
Sequential: T014 (twilight.json, after T013) → T015 (validate all)
```

### Within Phase 4 (US2)

```
Parallel group A (tests): T016 + T017
Parallel group B (impl): T018 (Header) + T019 (SCSS) + T020 (twilight.json)
Sequential: T021 (validate)
```

---

## Implementation Strategy

### MVP (US1 Only — Global Tokens)

1. Complete Phases 1–2 (Setup + Foundation)
2. Complete Phase 3 (US1 — Global Design Tokens)
3. **STOP and VALIDATE**: Run quickstart.md scenarios 1a–1d
4. Commit and confirm baseline is preserved

### Full Delivery (All 6 Stories)

```
Phase 1+2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3)
                                           ↓
                            Phase 6 (US4) ↓ Phase 7 (US5)
                                           ↓
                                     Phase 8 (US6)
                                           ↓
                                     Phase 9 (Polish)
```

Phases 4–7 can be worked in parallel by separate developers once Phase 2 is done.

---

## Notes

- [P] tasks operate on different files or have no data dependencies — safe to parallelize
- Each validation step (T015, T021, T029, T035, T040, T045) must pass before the next phase begins
- Do not start `pnpm dev` — ask the developer to run it for browser QA
- All `twilight.json` changes must pass `pnpm check:manifest` before proceeding
- `--forme-radius` default changes from 2px to 4px in T012 — the full test suite (T015) catches any unexpected rounding effects
