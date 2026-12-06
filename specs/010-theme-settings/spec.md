# Feature Specification: 010 — Global Theme Settings & Header Customization

**Feature Branch**: `001-storefront-foundation`

**Created**: 2026-12-06

**Status**: Draft — Awaiting implementation approval

**Architecture Reference**: `docs/FORME-THEME-SETTINGS-ARCHITECTURE.md`

---

## Overview

Add 22 new merchant-configurable settings to the FORME Twilight React theme, organized into four implementation phases. All decisions were finalized interactively during the planning session on 2026-12-06. No setting IDs from the existing 33 functional settings may be renamed or removed.

The goal is Marketplace readiness: a coherent, professional merchant customization experience with clear inheritance rules, full backward compatibility, and zero visual regressions for existing merchants.

---

## User Scenarios & Testing

### User Story 1 — Global Design Tokens (Priority: P1)

A merchant opens the FORME theme editor and wants to establish a consistent visual identity: a dark-mode default store, with slightly more rounded corners than the FORME default, and a compact spacing rhythm. They make these changes from a single settings area and see all blocks update immediately.

**Why this priority**: Global tokens affect every surface of the storefront. They are the foundation all other customization builds on. Must be in place before Header settings can be tested meaningfully.

**Independent Test**: Can be fully tested by opening the theme editor, changing `forme_default_scheme`, `forme_border_radius`, and `forme_section_spacing`, and verifying the storefront updates at `/ar` and `/en`.

**Acceptance Scenarios**:

1. **Given** a fresh merchant install, **When** `forme_default_scheme` is set to `dark`, **Then** the page body applies dark-mode tokens and the header and footer inherit the dark scheme unless overridden by their own `header_scheme`/`footer_scheme`.
2. **Given** `header_scheme` is not set, **When** `topnav_is_dark: true` is in the merchant's existing config, **Then** the header continues to use the dark scheme (backward compat fallback).
3. **Given** `forme_border_radius` is set to `rounded` (8px), **When** viewing the storefront, **Then** cards, buttons, and inputs use 8px radius; circular elements (avatars, badges, icons) are unaffected.
4. **Given** `forme_border_radius` is not set (new install or upgrade), **When** viewing the storefront, **Then** appearance is IDENTICAL to pre-010 (2px radius — `subtle` default preserves existing look).
5. **Given** `forme_section_spacing` is set to `compact`, **When** viewing the homepage, **Then** FORME custom blocks use fluid spacing from 40px (mobile) to 80px (desktop). The header, footer, and announcement bar spacing is unaffected.
6. **Given** `forme_animations` is set to `false`, **When** viewing the storefront, **Then** all CSS transitions and animations defined by the theme are suppressed. Native focus rings and OS-level `prefers-reduced-motion` behavior are unaffected.

---

### User Story 2 — Header Logo Customization (Priority: P1)

A merchant has a wide rectangular logo that looks too large in the default 160px slot, and a separate white/transparent version for the dark hero banner. They want to upload the alternate logo and have it appear automatically when the header is transparent.

**Why this priority**: Logo is the most prominent brand element and the first thing merchants try to change. Alternate logo for transparent state is a Marketplace-quality feature.

**Independent Test**: Upload a custom logo for the transparent state; navigate to the homepage with a Hero block at first position (block index 0, matching the CSS selector `[data-home-block="0"]` as confirmed in FR-011) and verify the alternate logo appears on page load, then transitions to the native logo after scrolling.

**Acceptance Scenarios**:

1. **Given** `header_logo_width` is set to `small` (96px), **When** viewing the header, **Then** the logo max-width is 96px on desktop. The logo's aspect ratio is preserved.
2. **Given** `header_logo_width_mobile` is set to `medium` (96px), **When** viewing the header on a mobile viewport, **Then** the logo max-width is 96px. This is independent of the desktop setting.
3. **Given** `header_logo_transparent` is uploaded, **When** the header is in transparent state over the hero (not scrolled, Hero at position 0), **Then** the alternate logo is displayed instead of the native logo.
4. **Given** `header_logo_dark` is uploaded and `header_scheme` is `dark`, **When** viewing the header, **Then** the dark-mode logo is displayed.
5. **Given** both `header_logo_transparent` and `header_logo_dark` are uploaded, **When** in transparent state, **Then** `header_logo_transparent` takes priority (priority order: transparent → dark → native).
6. **Given** `header_logo_transparent` is not uploaded, **When** the header is transparent, **Then** the native store logo is shown without layout shift.
7. **Given** SSR renders the page, **When** the page hydrates in the browser, **Then** no logo flicker or layout shift occurs (CLS = 0).

---

### User Story 3 — Header Scroll Behavior (Priority: P1)

A merchant wants different scroll behavior on desktop vs. mobile: on desktop the header should compact (reduce height) when scrolled to give more reading area; on mobile it should use smart-hide (disappears on downscroll, reappears on upscroll).

**Why this priority**: Scroll behavior is a core UX differentiator and affects every page. The four-mode system is a significant feature gap vs. competitors.

**Independent Test**: Set `header_scroll_desktop` to `compact` and `header_scroll_mobile` to `smart-hide`; scroll down and up on each viewport and verify the behavior is correct and doesn't interfere with the navigation drawer or search.

**Acceptance Scenarios**:

1. **Given** `header_scroll_desktop` is `static`, **When** scrolling on desktop, **Then** the header remains in document flow and does not pin.
2. **Given** `header_scroll_desktop` is `sticky`, **When** scrolling past the header on desktop, **Then** the header pins to the top of the viewport.
3. **Given** `header_scroll_desktop` is `compact`, **When** scrolling on desktop, **Then** the header pins AND reduces its height when the `.is-scrolled` class is active. It restores full height when scrolled back to top.
4. **Given** `header_scroll_mobile` is `smart-hide`, **When** scrolling down on mobile, **Then** the header hides (slides up). **When** scrolling up, **Then** the header reappears (slides down). The transition respects `prefers-reduced-motion`.
5. **Given** the navigation drawer is open, **When** using `smart-hide` scroll mode, **Then** the header does NOT hide while the drawer is open.
6. **Given** the search is active, **When** using `smart-hide` scroll mode, **Then** the header does NOT hide while search is open.
7. **Given** `header_scroll_*` settings are not set AND `header_is_sticky: true` exists, **When** rendering, **Then** both desktop and mobile default to `sticky` mode (backward compat).
8. **Given** `header_scroll_*` settings are not set AND `header_is_sticky: false`, **When** rendering, **Then** both default to `static` mode (backward compat — FORME default).

---

### User Story 4 — Header Appearance (Priority: P2)

A merchant wants their header to span the full browser width (no max-width constraint), use a custom white background color instead of the page's off-white, display a shopping cart icon instead of a bag, and have a subtle shadow to visually separate it from the page on scroll.

**Why this priority**: Appearance settings complete the professional customization experience but do not block Marketplace submission.

**Independent Test**: Enable `header_full_width`, set `header_bg_color`, change `header_cart_icon` to `cart`, and enable `header_show_shadow`. Verify each in the storefront at multiple viewport sizes.

**Acceptance Scenarios**:

1. **Given** `header_full_width` is `true`, **When** viewing the header, **Then** the header bar extends edge-to-edge. Horizontal padding is preserved. RTL layout is unaffected.
2. **Given** `header_bg_color` is set to a custom hex, **When** the header is in its solid (non-transparent) state, **Then** the header background uses the custom color instead of `--forme-bg`.
3. **Given** `header_bg_color` is set, **When** the header is in transparent state over the Hero, **Then** the custom background color is NOT applied (transparency takes precedence).
4. **Given** `header_cart_icon` is set to `cart`, **When** viewing the header, **Then** the shopping cart SVG replaces the bag icon in the `SallaCartSummary` slot. The cart badge count is unaffected.
5. **Given** `header_show_shadow` is `true` AND the header is sticky and solid, **When** scrolled, **Then** a subtle bottom shadow appears. **When** in transparent state, **Then** no shadow appears.
6. **Given** `header_text_color` is set to `#333333` and `header_bg_color` is `#FFFFFF`, **When** viewing the solid header in light scheme, **Then** text and icons use `#333333` — the explicit merchant value takes precedence over any auto-derived contrast color.
7. **Given** `header_bg_color_dark` is set to `#1A1A1A` and `header_text_color_dark` is NOT set, **When** in dark scheme, **Then** the auto-derived contrast text color is used (white or near-white, meeting WCAG AA ≥ 4.5:1 against `#1A1A1A`).
8. **Given** `header_border_color` is set to `#E0E0E0`, **When** the header is solid in light scheme, **Then** the bottom border uses `#E0E0E0` instead of the scheme's default `--forme-border`.

---

### User Story 5 — Footer Watermark (Priority: P2)

A merchant with a strong brand identity wants to suppress the large FORME wordmark in the footer to avoid brand confusion.

**Why this priority**: Simple feature with high merchant satisfaction value. P2 because it doesn't block submission.

**Independent Test**: Set `footer_show_watermark` to `false`; verify the FORME wordmark div is hidden in the footer.

**Acceptance Scenarios**:

1. **Given** `footer_show_watermark` is `true` (default), **When** viewing the footer, **Then** the FORME watermark is visible.
2. **Given** `footer_show_watermark` is `false`, **When** viewing the footer, **Then** the FORME watermark is hidden. No empty space is left in its place.

---

### User Story 6 — Cross-Setting Compatibility (Priority: P1)

A merchant uses both a dark global scheme, a transparent header, an alternate transparent logo, the compact-on-scroll behavior, and the custom background color. All settings must work together without conflicts or visual glitches.

**Why this priority**: Settings are interdependent. Conflicts in edge cases can break the storefront for real merchants.

**Independent Test**: Configure the full combination and verify: (1) the alternate logo shows when transparent, (2) compact scroll reduces height correctly, (3) custom bg_color does not bleed into transparent state, (4) dark scheme doesn't conflict with transparent white logo, (5) WCAG AA contrast is maintained.

**Acceptance Scenarios**:

1. **Given** `forme_default_scheme: dark` + `header_scheme: light` + `header_logo_transparent` uploaded + `header_scroll_desktop: compact`, **When** on the homepage before scrolling, **Then** the header is transparent (over hero), showing the transparent logo with the light scheme. After scrolling, the header is solid, light-schemed, compact, with native logo and custom bg if set.
2. **Given** `header_scheme` is set to `light`, **When** `forme_default_scheme` is `dark`, **Then** the header remains light while the rest of the page is dark.
3. **Given** all FORME palette presets (monochrome, forest, luxury, ocean, bloom, olive), **When** `forme_default_scheme: dark` is applied, **Then** each palette still meets WCAG AA contrast requirements for text and interactive elements.
4. **Given** existing merchant with `topnav_is_dark: true` and `footer_is_dark: false`, **When** the new settings are added to twilight.json, **Then** the merchant's storefront appearance is IDENTICAL to before (zero regression).
5. **Given** `header_bg_color` is set to any valid hex value, **When** viewing the header in its solid state, **Then** the theme automatically derives `--forme-header-contrast-text` via luminance calculation, ensuring WCAG AA contrast ratio ≥ 4.5:1 between the custom background and foreground text/icons.

---

### Edge Cases

- What happens when `header_logo_transparent` is set but the Hero block is not at position 0? → The transparent logo is not shown; native logo is displayed.
- What happens when `header_logo_dark` is set but no dark mode is active? → Ignored; native logo shown.
- What happens if `header_bg_color` creates a low-contrast combination when no `header_text_color` is set? → The theme auto-derives `--forme-header-contrast-text` as a fallback (FR-032). If the merchant explicitly sets `header_text_color`, that value takes precedence — the merchant is responsible for the contrast of explicit overrides, but the theme provides warnings via `pnpm check:manifest` for extreme violations.
- What happens when `header_full_width` + `header_scroll_desktop: compact` are both on? → Full-width + compact applies; no conflict.
- What happens when `forme_animations: false` and `header_scroll_mobile: smart-hide`? → Smart-hide still functions (it shows/hides the header) but the CSS transition is instant (no slide animation) in accordance with the no-animate rule.
- What happens when `forme_section_spacing: compact` is applied to a page with no FORME custom blocks? → No visual change; the setting only affects blocks that read `--forme-section`.

---

## Requirements

### Functional Requirements

**Phase 1 — Global Design Tokens**

- **FR-001**: The theme MUST add `forme_default_scheme` (dropdown: light/dark) to `twilight.json` as a global setting with default `light`.
- **FR-002**: The theme MUST add `header_scheme` (dropdown: inherit/light/dark) with default `inherit`. When `inherit`, the header follows `forme_default_scheme`. When explicitly set, the header scheme is independent. Backward compat: code reads `topnav_is_dark` as fallback when `header_scheme` is unset.
- **FR-003**: The theme MUST add `footer_scheme` (dropdown: inherit/light/dark) with default `inherit`. Backward compat: code reads `footer_is_dark` as fallback.
- **FR-004**: The theme MUST add `forme_border_radius` (dropdown: sharp(0px)/subtle(2px)/soft(4px)/rounded(8px)/extra-rounded(16px)) with default `subtle` (2px, preserving the current FORME appearance — zero visual regression for all existing stores). The CSS token `--forme-radius` MUST be output by `FormeTokens`. The SCSS static default `--forme-radius: 2px` on `:root` MUST NOT be changed. Circular elements (avatars, badges, icons, hotspots) MUST NOT be affected by radius changes.
- **FR-005**: The theme MUST add `forme_section_spacing` (dropdown: compact/default/spacious). The theme MUST implement fluid responsive interpolation using CSS `clamp()` (not discrete media-query breakpoints alone). The `clamp()` output is assigned to `--forme-section-override`; the existing `--forme-section` SCSS variable MUST be updated to read from this override. The clamp values MUST interpolate between the mobile minimum (40/56/72px) and the desktop maximum (80/112/144px) across the viewport range 320px–1440px. When the setting is unset, the existing SCSS media-query fallback (112px/72px) MUST apply unchanged. The setting MUST NOT affect: Header, Footer, Announcement Bar, compact utility components.
- **FR-006**: The theme MUST add `forme_animations` (boolean switch, default: true). When false, a `no-animate` body class MUST be applied, disabling all CSS transitions and animations globally. Native focus rings and `prefers-reduced-motion` behavior MUST NOT be affected.
- **FR-007**: All Phase 1 settings MUST be applied server-side (SSR) to prevent flash of unstyled content (FOUC) on initial page load.

**Phase 2 — Header Logo**

- **FR-008**: The theme MUST add `header_logo_width` (dropdown: small/medium/default/large) mapping to 96/128/160/200px desktop max-width via CSS token `--forme-logo-max-width`.
- **FR-009**: The theme MUST add `header_logo_width_mobile` (dropdown: small/medium/default) mapping to 72/96/120px mobile max-width via CSS token `--forme-logo-max-width-mobile`. This setting is independent of the desktop setting.
- **FR-010**: The theme MUST add `header_logo_dark` (image, optional). When set and dark mode is active, this logo MUST be shown instead of the native store logo.
- **FR-011**: The theme MUST add `header_logo_transparent` (image, optional). When set and the header is in transparent state (over Hero at position 0, not yet scrolled), this logo MUST be shown. Priority: transparent logo > dark logo > native logo.
- **FR-012**: Logo switching MUST be implemented via CSS (not React state) to ensure SSR safety and zero layout shift. All logo variants MUST be rendered in the HTML and toggled with `opacity` transitions.

**Phase 2 — Header Scroll Behavior**

- **FR-013**: The theme MUST add `header_scroll_desktop` and `header_scroll_mobile` (each a dropdown: static/sticky/compact/smart-hide). These settings are independent of each other and of the viewport.
- **FR-014**: The `static` mode MUST disable header pinning entirely (header stays in document flow).
- **FR-015**: The `sticky` mode MUST reproduce current `header_is_sticky: true` behavior.
- **FR-016**: The `compact` mode MUST pin the header AND reduce its height when the `.is-scrolled` class is active.
- **FR-017**: The `smart-hide` mode MUST hide the header on downward scroll and reveal it on upward scroll. Guards MUST be implemented: the header MUST NOT hide when: (a) navigation drawer is open, (b) search is active, (c) any other header interaction is active. The hide/show transition MUST respect `prefers-reduced-motion`.
- **FR-018**: Backward compat: When `header_scroll_*` is unset, code MUST read `header_is_sticky` as a fallback (true → sticky, false → static). `header_is_sticky` MUST remain in `twilight.json`.

**Phase 2 — Header Appearance**

- **FR-019**: The theme MUST add `header_full_width` (boolean, default: false). When true, the header bar extends edge-to-edge with appropriate horizontal padding. RTL/LTR layout MUST be preserved.
- **FR-020**: The theme MUST add the following optional header color overrides. When set, they override the scheme's default tokens for the solid header state only. Transparent state MUST NOT be affected. Auto-contrast (`--forme-header-contrast-text`) is a fallback mechanism — explicit merchant-set colors take precedence.
  - `header_bg_color` — background color in light/default scheme context.
  - `header_text_color` — text and icon (`currentColor`) in light/default scheme context. When not set, falls back to `--forme-header-contrast-text` derived from `header_bg_color`, then to `--forme-text`.
  - `header_border_color` — bottom border in light/default scheme context. When not set, falls back to `--forme-border`.
  - `header_bg_color_dark` — background in dark scheme context.
  - `header_text_color_dark` — text and icon in dark scheme context. Same fallback chain as `header_text_color`.
  - `header_border_color_dark` — bottom border in dark scheme context.
  All six are `string / color` type, optional, default empty (inherits from active scheme tokens).

- **FR-020b**: Independent light and dark mode header color overrides MUST be supported simultaneously. A merchant MUST be able to configure a light-colored header for light mode and a differently-colored header for dark mode without toggling settings between sessions.

- **FR-021**: The theme MUST add `header_cart_icon` (dropdown: bag/cart/basket, default: bag). The corresponding SVG MUST be rendered in the `SallaCartSummary` icon slot. All three cart SVG icons MUST be added to `icons.tsx`.
- **FR-022**: The theme MUST add `header_show_shadow` (boolean, default: false). When true, a subtle bottom shadow MUST be applied ONLY when the header is in sticky+solid state. The shadow MUST NOT appear in transparent or merged header state.

**Phase 3 — Footer**

- **FR-023**: The theme MUST add `footer_show_watermark` (boolean, default: true). When false, the FORME watermark div MUST be hidden in the footer with no empty space left.

**Phase 4 — Integration and Quality**

- **FR-024**: After all phases, `pnpm check:manifest` MUST report 0 errors and 0 warnings.
- **FR-025**: All new settings MUST have Arabic and English labels and descriptions in `twilight.json`.
- **FR-026**: All settings that depend on other settings (e.g., `header_scheme` inheritance, transparent logo) MUST be verified in the theme editor for correct conditional display.
- **FR-027**: Zero regressions: existing merchant configurations using `topnav_is_dark`, `footer_is_dark`, and `header_is_sticky` MUST produce identical visual output after the upgrade.
- **FR-028**: All automated tests MUST pass (`pnpm test`). At minimum 1 new unit test per new setting covering default and non-default values.
- **FR-029**: WCAG AA contrast MUST be maintained for all 6 FORME palettes + custom in both light and dark modes. Unit tests MUST assert WCAG AA ratios (≥ 4.5:1 for normal text, ≥ 3:1 for large text) for each palette × scheme combination using the existing contrast calculation in `formePalette.ts`.

- **FR-030**: Phase 1 body-class settings that affect visual appearance (dark mode via `colour-mode-dark`) MUST be applied before first paint to prevent FOUC. `colour-mode-dark` MUST be applied server-side via the engine `useDocumentClass` hook. `no-animate` class is acceptable as client-side-only (animations are not visible before paint). Browser QA MUST include a hard-reload scenario verifying no layout flash or unintended entrance animations for each body-class setting.

- **FR-031**: All 17 new settings MUST have both Arabic `label` and `description` fields in `twilight.json`. Validation MUST include a programmatic or manual check that each new setting block contains non-empty `label` (Arabic) and `description` fields. `pnpm check:manifest` compliance is a minimum gate; a dedicated bilingual-labels review task MUST be executed before Phase 9 sign-off.

- **FR-032**: Auto-contrast derivation is a **fallback mechanism**, not a replacement for merchant customization. When `header_bg_color` or `header_bg_color_dark` is set without a corresponding `header_text_color` / `header_text_color_dark`, the theme MUST automatically derive `--forme-header-contrast-text` / `--forme-header-contrast-text-dark` from background luminance. Explicit merchant-set text colors MUST take precedence over auto-derived values. All colors (auto or explicit) MUST meet WCAG AA ≥ 4.5:1 against their background. The transparent header state is exempt.

### Key Entities

- **Global setting**: A `twilight.json` `settings[]` entry that applies globally across all theme components.
- **CSS design token**: A CSS custom property (`--forme-*`) set in `FormeTokens.tsx` or `ThemeLayout.tsx` and consumed by all SCSS.
- **Body class**: A class applied to `<body>` by `ThemeLayout.tsx` to cascade state to all CSS selectors.
- **Backward compat fallback**: Code that reads a legacy setting ID and uses its value when the new replacement setting is absent.
- **Transparent header state**: The header is overlaying a Hero block at position 0 that has `hero_header_overlap: true`, and the user has not yet scrolled.

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: A merchant can configure the global color scheme, corner style, section spacing, and animation preference from the theme editor — all visible immediately in the storefront preview.
- **SC-002**: A merchant can upload a custom logo for the transparent header state, and it appears automatically on the homepage without any code changes.
- **SC-003**: The header scroll behavior (4 modes, independent desktop/mobile) can be configured and verified on both `/ar` and `/en` without any navigation or search interaction bugs.
- **SC-004**: Zero visual regression for any existing merchant using `topnav_is_dark`, `footer_is_dark`, or `header_is_sticky` after the upgrade.
- **SC-005**: All 993 existing automated tests continue to pass. New tests cover all 16 added settings.
- **SC-006**: `pnpm check:manifest`, `pnpm typecheck`, and `pnpm build` all exit with 0 errors after implementation.
- **SC-007**: No FOUC (flash of unstyled content) on initial page load for any of the new body-class or CSS-token-based settings.
- **SC-008**: No layout shift (CLS = 0) during logo transitions between transparent and solid header states.
- **SC-009**: Smart-hide scroll mode does not accidentally hide the header while the navigation drawer or search is active on any viewport.
- **SC-010**: WCAG AA contrast is maintained for all 6 FORME color presets in both light and dark default scheme modes, and for all valid `header_bg_color` values via auto-derived `--forme-header-contrast-text`.

---

## Assumptions

- The theme editor (Salla Partner Portal) renders `twilight.json` settings in declaration order. Visual organization (separators, section labels) follows the patterns already established in the existing settings.
- CSS `:has()` selector support is available in the minimum browser versions Salla requires. (Already used in hero.scss — no new browser dependency.)
- The `store.logo` from `useTwilight()` is always available after hydration. No fallback image is needed in the theme code — the native engine handles missing logos.
- `prefers-reduced-motion: reduce` disables the smart-hide animation. The header still becomes visible/hidden correctly; it just does so instantly.
- The 4 scroll modes are mutually exclusive per viewport (desktop setting does not affect mobile and vice versa).
- `footer_show_watermark` applies to the FORME branded wordmark only, not to the Salla/merchant copyright line or payment icons.
- The existing `topnav_is_dark` boolean will be deprecated in a future spec; for this spec it is preserved as a backward-compat read-only fallback.
- All testing requires `pnpm dev` to be running; the developer starts it. The agent does not start the dev server.
