# Contract: Theme Settings — 010 Additions

**Version**: 1.0.0
**Extends**: `specs/001-storefront-foundation/contracts/theme-settings.md`

---

## New Global Settings (Phase 1)

### `forme_default_scheme` (dropdown, required)
- Values: `light` | `dark`
- Default: `light`
- Effect: Body class `colour-mode-dark` or none. Applied via `useDocumentClass`.

### `header_scheme` (dropdown, required)
- Values: `inherit` | `light` | `dark`
- Default: `inherit`
- Effect: `forme-scheme-dark` / `forme-scheme-light` class on `<header>` element.
- Backward compat: reads `topnav_is_dark` when unset.
- Group: `header`

### `footer_scheme` (dropdown, required)
- Values: `inherit` | `light` | `dark`
- Default: `inherit`
- Effect: `forme-scheme-dark` / `forme-scheme-light` class on footer element.
- Backward compat: reads `footer_is_dark` when unset.
- Group: `footer`

### `forme_border_radius` (dropdown, required)
- Values: `sharp`(0px) | `subtle`(2px) | `soft`(4px) | `rounded`(8px) | `extra-rounded`(16px)
- Default: `subtle` (2px — matches existing FORME appearance; zero visual regression for all existing stores)
- Effect: CSS token `--forme-radius` via `FormeTokens`. SCSS static `--forme-radius: 2px` on `:root` is NOT changed.
- Note: Circular elements (avatars, badges, icons, hotspots) are not affected regardless of this setting.

### `forme_section_spacing` (dropdown, required)
- Values: `compact` | `default` | `spacious`
- Default: `default`
- Effect: CSS token `--forme-section-override` using `clamp()` values via `FormeTokens`. The SCSS variable `--forme-section` reads from `var(--forme-section-override, fallback)`. No `--forme-section-mobile` token is output — the clamp() handles all viewport sizes.
- Excluded from: Header, Footer, Announcement Bar.

### `forme_animations` (boolean switch)
- Default: `true`
- Effect: Body class `no-animate` when false.

---

## New Header Settings (Phase 2)

### `header_logo_width` (dropdown, required, group: header)
- Values: `small`(96px) | `medium`(128px) | `default`(160px) | `large`(200px)
- Effect: CSS token `--forme-logo-max-width` via `FormeTokens`.

### `header_logo_width_mobile` (dropdown, required, group: header)
- Values: `small`(72px) | `medium`(96px) | `default`(120px)
- Effect: CSS token `--forme-logo-max-width-mobile` via `FormeTokens`.

### `header_logo_dark` (image, optional, group: header)
- Default: null (falls back to native store logo)
- Effect: CSS shows this logo when `colour-mode-dark` is active.

### `header_logo_transparent` (image, optional, group: header)
- Default: null (falls back to `header_logo_dark` or native logo)
- Effect: CSS shows this logo when header is in transparent state (`:has(.forme-hero-block)`).

### `header_scroll_desktop` (dropdown, required, group: header)
- Values: `static` | `sticky` | `compact` | `smart-hide`
- Default: `static`
- Backward compat: reads `header_is_sticky` when unset.
- Effect: Body class `header-compact-on-scroll` or `header-smart-hide`.

### `header_scroll_mobile` (dropdown, required, group: header)
- Values: `static` | `sticky` | `compact` | `smart-hide`
- Default: `static`
- Backward compat: reads `header_is_sticky` when unset.

### `header_full_width` (boolean switch, group: header)
- Default: `false`
- Effect: Body class `header-full-width`.

### `header_bg_color` (color, optional, group: header)
- Default: null (inherits `--forme-bg` in light/default scheme)
- Effect: CSS token `--forme-header-bg`. Also triggers auto-contrast derivation of `--forme-header-contrast-text` when `header_text_color` is not set.

### `header_text_color` (color, optional, group: header)
- Default: null (falls back to `--forme-header-contrast-text`, then `--forme-text`)
- Effect: CSS token `--forme-header-text`. Merchant-explicit value takes precedence over auto-derived contrast.

### `header_border_color` (color, optional, group: header)
- Default: null (inherits `--forme-border`)
- Effect: CSS token `--forme-header-border`.

### `header_bg_color_dark` (color, optional, group: header)
- Default: null (inherits `--forme-bg` in dark scheme context)
- Effect: CSS token `--forme-header-bg-dark`. Triggers auto-contrast `--forme-header-contrast-text-dark` when `header_text_color_dark` is not set.

### `header_text_color_dark` (color, optional, group: header)
- Default: null (falls back to `--forme-header-contrast-text-dark`, then `--forme-text`)
- Effect: CSS token `--forme-header-text-dark`. Takes precedence over auto-derived contrast.

### `header_border_color_dark` (color, optional, group: header)
- Default: null (inherits `--forme-border` in dark scheme context)
- Effect: CSS token `--forme-header-border-dark`.

**Auto-contrast rule (FR-032):** `--forme-header-contrast-text` / `--forme-header-contrast-text-dark` are derived via luminance calculation only as fallbacks. Explicit `header_text_color` / `header_text_color_dark` always take precedence. All color combinations must meet WCAG AA ≥ 4.5:1.

### `header_cart_icon` (dropdown, required, group: header)
- Values: `bag` | `cart` | `basket`
- Default: `bag`
- Effect: Conditional SVG render in `Header.tsx`.

### `header_show_shadow` (boolean switch, group: header)
- Default: `false`
- Effect: Body class `header-shadow`. Applied only on sticky+solid state.

### `header_icon_color` (color, optional, group: header) — UX remediation addition
- Default: null (falls back through CSS cascade to effective text colour)
- Effect: CSS token `--forme-header-icon` via `formeLayoutCss()`. Applied to SVG stroke and sicon `color` on `.header-action` elements in `header.scss`.
- Fallback chain: `--forme-header-icon` → `currentColor` (inherits from bar `color` = `--forme-header-text`) → `--forme-text`.
- Transparent header state is exempt (no token override there).

### `header_icon_color_dark` (color, optional, group: header) — UX remediation addition
- Default: null (falls back through CSS cascade to effective dark text colour)
- Effect: CSS token `--forme-header-icon-dark`. Applied under `.forme-scheme-dark` and `body.colour-mode-dark` contexts.
- Same fallback chain as `header_icon_color` in dark context.
- Both light and dark icon tokens are independent and optional; either can be set without the other.

---

## Restored Existing Setting (UX remediation)

### `imageZoom` (boolean switch) — consumer restored
- Default: `false`
- Effect: Controls whether `fslightbox` loads and whether image slides render as `<a data-fslightbox>` links.
  When `false` (default), images render as `<div>` elements — no fullscreen viewer. When `true`, clicks open the
  fsLightbox fullscreen viewer.
- Native app behavior is not affected: `salla.mobile.openGallery` runs via `onClickCapture` regardless of this setting.
- Note: The setting existed before this remediation but had no consumer in `ProductGallery.tsx`. This contract
  entry records the corrected behavior.

---

## New Footer Setting (Phase 3)

### `footer_show_watermark` (boolean switch, group: footer)
- Default: `true`
- Effect: Conditional render of `.foot__mark` div in `Footer.tsx`.

---

## Preserved Legacy Settings (Backward Compat)

The following settings remain in `twilight.json` and continue to work as before. They are superseded by new equivalents but are never removed.

| Legacy ID | New equivalent | Code reads |
|---|---|---|
| `topnav_is_dark` | `header_scheme` | Fallback when `header_scheme` unset |
| `footer_is_dark` | `footer_scheme` | Fallback when `footer_scheme` unset |
| `header_is_sticky` | `header_scroll_desktop` + `header_scroll_mobile` | Fallback when `header_scroll_*` unset |
