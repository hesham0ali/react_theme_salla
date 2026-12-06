# Research: 010 — Global Theme Settings & Header Customization

**Date**: 2026-12-06
**Status**: Complete — all technical unknowns resolved

---

## 1. CSS Token Infrastructure

### Decision: Extend `FormeTokens.tsx` for all layout tokens

**Current state:** `FormeTokens.tsx` renders a single `<style id="forme-tokens">` block from `formePalette.ts`. It currently outputs only colour tokens (`--forme-l-*`, `--forme-d-*`, `--color-primary*`).

**Decision:** Extend `FormeTokens.tsx` to also output layout tokens:
- `--forme-radius` (from `forme_border_radius`)
- `--forme-section` override (from `forme_section_spacing`)
- `--forme-section-mobile` override (from `forme_section_spacing`)
- `--forme-logo-max-width` (from `header_logo_width`)
- `--forme-logo-max-width-mobile` (from `header_logo_width_mobile`)
- `--forme-header-bg` (from `header_bg_color`, when set)

**Rationale:** `FormeTokens` renders in the server HTML before the page, so all CSS tokens are present in the SSR HTML — zero FOUC. All callers consume `--forme-*` tokens; a single point of definition is correct. The existing `formePalette.ts` module grows a `formeLayoutCss()` sibling function.

**Current `--forme-radius` baseline:** `2px` (defined in `forme-tokens.scss`, `:root`). The new default for `forme_border_radius` is `soft` = **4px** as approved. The SCSS static value must be updated to 4px to match.

**Current `--forme-section` baseline:** `112px` desktop (unchanged by new setting default = `default`). Mobile value is `72px` in a `max-width: 640px` media query.

**Alternatives considered:**
- Body class → CSS selector: Rejected. Body classes are client-side (useEffect). Token overrides need SSR to avoid FOUC.
- Separate `<style>` tag: Unnecessarily duplicates the existing mechanism.

---

## 2. Dark Mode Default Scheme

### Decision: Use engine `useDocumentClass` hook

**Current state:** No page-level dark mode toggle exists. Dark scheme is applied per-section via `.forme-scheme-dark` class.

**Decision:** Add `colour-mode-dark` body class using the engine's `useDocumentClass` hook (documented at `/hooks/use-document-class`). The existing `forme-tokens.scss` selectors are extended:

```scss
// Add to forme-tokens.scss:
body.colour-mode-dark {
  @include forme-scheme('dark');
}
```

This applies the dark scheme globally while still allowing per-section overrides (`header_scheme`, `footer_scheme`).

**SSR compatibility:** `useDocumentClass` is specifically designed for SSR-safe body/html class toggling. It is the documented approach for this use case (AGENTS.md).

**Rationale:** The engine hook handles SSR hydration correctly. Alternative (useEffect body.classList) causes FOUC on first paint for dark-mode pages.

---

## 3. Header and Footer Schemes

### Decision: React-level class applied directly on the element

**Current state:** `topnav_is_dark` / `footer_is_dark` are engine-applied body classes (`topnav-is-dark`, `footer-is-dark`) that the CSS targets as `body.topnav-is-dark .site-header__topnav`.

**Decision for new `header_scheme` / `footer_scheme`:**
- `Header.tsx` reads `header_scheme` from settings and applies `forme-scheme-dark` or `forme-scheme-light` class directly to the `<header>` element.
- `Footer.tsx` does the same for `footer_scheme`.
- Inheritance from `colour-mode-dark` body class: handled by CSS specificity (element-level class overrides body-level class).

**Backward compat fallback code:**
```ts
// Header.tsx:
function resolveHeaderScheme(settings) {
  const explicit = settings?.header_scheme;
  if (explicit === 'dark') return 'dark';
  if (explicit === 'light') return 'light';
  if (explicit === 'inherit' || !explicit) {
    // Legacy fallback
    return settings?.topnav_is_dark === true ? 'dark' : null; // null = inherit from page
  }
  return null;
}
```

**Rationale:** Applying the class on the element (not body) avoids cascading issues. The `.forme-scheme-dark` and `.forme-scheme-light` classes already exist in `forme-tokens.scss`.

---

## 4. Scroll Behavior — Four Modes

### Decision: New state variables in `Header.tsx` + body classes for viewport detection

**Current scroll state:** A single `scrolled: boolean` tracked via IntersectionObserver (default layout) or scroll event (lite layout). Produces `.is-scrolled` on `.site-header__bar`.

**Decision for four modes:**

Add two new state values in `Header.tsx`:
- `compact: boolean` — true when `compact` mode is active and bar is scrolled
- `hidden: boolean` — true when `smart-hide` mode is active and scrolling down

Body classes (applied via `ThemeLayout.tsx useEffect`):
- `header-compact-on-scroll` — CSS targets `.site-header__bar.is-scrolled` for height reduction
- `header-smart-hide` — CSS targets `.site-header` for hide/show transform

**Viewport awareness:** A `useMediaQuery('(min-width: 1024px)')` hook determines whether the desktop or mobile scroll setting is active. No new dependency — a simple `window.matchMedia` call in a useEffect.

**Interaction guards for `smart-hide`:**
- `navOpen` prop is already available in Header — use as guard
- Search state: dispatch a window custom event when search opens/closes, or check for the `s-search` active class on the body — use `SallaSearch`'s `open`/`close` events on `window.salla.event`

**Transition:** CSS `transform: translateY(-100%)` with `prefers-reduced-motion` guard:
```scss
@media (prefers-reduced-motion: no-preference) {
  .header-smart-hide .site-header__bar { transition: transform 0.3s var(--forme-ease); }
}
.header-smart-hide .site-header__bar.header-is-hidden { transform: translateY(-100%); }
```

---

## 5. Alternate Logos — CSS Switching

### Decision: Render all logo variants; CSS shows/hides

**Current logo:** A single `<Image src={store?.logo} />` in `Header.tsx`.

**New approach:** Render up to three `<Image>` elements, each with a CSS class:
- `.header-logo--default` (always rendered; native `store.logo`)
- `.header-logo--dark` (rendered only if `header_logo_dark` is set in settings)
- `.header-logo--transparent` (rendered only if `header_logo_transparent` is set)

CSS toggling:
```scss
/* Default: show default, hide others */
.header-logo--dark, .header-logo--transparent {
  position: absolute; opacity: 0; pointer-events: none;
}
.header-logo--default { opacity: 1; }

/* Dark mode: show dark, hide default */
body.colour-mode-dark .header-logo--dark { opacity: 1; }
body.colour-mode-dark .header-logo--default { opacity: 0; }

/* Transparent state: show transparent, hide others */
body:has([data-home-block="0"] .forme-hero-block)
  .site-header--home
  .site-header__bar:not(.is-scrolled) {
    .header-logo--transparent { opacity: 1; }
    .header-logo--default, .header-logo--dark { opacity: 0; }
}
```

Logo container: `position: relative; height: fit-content;` with absolute-positioned alternates.

**SSR safety:** All variants are in the HTML from first render. CSS transitions prevent flicker.

**Layout stability (CLS = 0):** The container holds space for the largest logo. The `width` and `height` attributes on `<Image>` ensure the layout box is reserved.

---

## 6. Full-Width Header

### Decision: Body class + CSS override

`header_full_width: true` → `ThemeLayout` adds `header-full-width` body class → CSS:
```scss
body.header-full-width .site-header__bar-inner {
  max-width: none;
  padding-inline: var(--forme-gutter);
}
```

The existing `.container` class applies `max-width: var(--forme-max-width)`. The override removes this for the header bar only.

---

## 7. Header Background Color (`header_bg_color`)

**Decision:** CSS token `--forme-header-bg` output from `FormeTokens.tsx`. Defaults to `--forme-bg`. Applied in `header.scss`:
```scss
.site-header__bar {
  background-color: var(--forme-header-bg, var(--forme-bg));
  &.is-scrolled { background-color: var(--forme-header-bg, var(--forme-bg)); }
}
// In transparent state, the CSS already overrides background to transparent — no change needed
```

---

## 8. Cart Icon Variants

**Decision:** `Header.tsx` reads `header_cart_icon` and renders the appropriate SVG. Two new icons added to `icons.tsx`: `ShoppingCartIcon` and `ShoppingBasketIcon`.

The `SallaCartSummary` icon slot accepts `slot="icon"` on the child. This is already in use with `ShoppingBagIcon`. No changes to the native `SallaCartSummary` behavior.

---

## 9. Header Shadow

**Decision:** Body class `header-shadow` → CSS:
```scss
body.header-shadow .site-header__bar.is-scrolled {
  &:not(.header-is-transparent) {
    box-shadow: 0 1px 8px color-mix(in srgb, var(--forme-text) 12%, transparent);
  }
}
```

Applied via `ThemeLayout.tsx useEffect` from `header_show_shadow` setting.

---

## 10. Footer Watermark

**Decision:** `Footer.tsx` reads `footer_show_watermark`. When false, the watermark element has `display: none` via conditional CSS class or React conditional render.

The `.foot__mark` element is confirmed to exist in `Footer.tsx` (a fork of the engine footer, documented in `FORKS.md`). A conditional render (`{showWatermark && <div className="foot__mark">...</div>}`) is cleaner than a CSS toggle.

---

## 11. Border Radius — Semantic Token Application

**Decision:** `--forme-radius` applies to: cards, buttons, inputs, images (product card), form controls, non-circular badges, tooltips, drawers/sheets border radius.

**Explicitly excluded** (always preserve their natural shape regardless of `--forme-radius`):
- `border-radius: 50%` / `rounded-full` — avatars, circular badges, circular icons
- Product option color swatches (round by design)
- Hotspot pins in Lookbook (round by design)
- Rating stars, heart icons

The SCSS static default `--forme-radius: 2px` on `:root` (in `forme-tokens.scss`) must be updated to `4px` to match the new `soft` default.

---

## 12. Section Spacing — Exclusions

The `--forme-section` token is consumed by FORME custom blocks (Hero, ShopByCategory, NewArrivals, FAQ, Perks, Story, Reviews, Lookbook) via classes like `.s-block--spacing`. It is NOT used by:
- `.site-header` (its own height/padding)
- `.store-footer` (its own padding)
- `.page-advertisements` (announcement bar)
- Inline components (ProductCard, search results, breadcrumbs)

No new guard rules needed — the token is only used where FORME explicitly sets it.

---

## 13. Browser Compatibility

**`:has()` selector:** Already in use in `hero.scss` (line 604). No new browser dependency.

**`color-mix()`:** Already in use throughout the codebase (e.g., `header.scss` line 192). No new dependency.

**`window.matchMedia()`:** Standard API, used for viewport detection. No new dependency.

---

## Summary of Resolved Decisions

| Unknown | Decision |
|---|---|
| SSR-safe body-class for dark mode | Use engine `useDocumentClass` hook |
| Token extension mechanism | Extend `FormeTokens.tsx` |
| Alternate logo switching | CSS opacity toggling (all variants in HTML) |
| Scroll behavior — viewport awareness | `window.matchMedia` in `useEffect` |
| Smart-hide interaction guards | `navOpen` prop + `salla.event` search listener |
| `--forme-radius` default value | Update SCSS static from 2px → 4px |
| Cart icon switching | React conditional render, 2 new SVGs in `icons.tsx` |
| Header shadow conditional | Body class + CSS specificity |
| Footer watermark | Conditional render in `Footer.tsx` |
