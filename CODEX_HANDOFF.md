# FORME Storefront Foundation — current handoff

**Updated:** 2026-12-05 (session 2)
**Branch:** `001-storefront-foundation`
**Verified predecessor:** `00daa40`
**Latest verified implementation/QA commit:** `f2cf718` + extended verification below
**Do not merge or force-push `main`.**

## Current implementation state

The Storefront Foundation implementation is stable: FORME tokens and six presets, product cards,
header/navigation, footer, mobile bottom navigation/account sheet, real Salla commerce entry
points, and the completed Hero block are present. The Hero was not redesigned during recovery.

Claude's two uncommitted footer files were preserved. The fix replaces opacity-muted Tax Number
and SBC “Trusted by” captions with the palette's contrast-corrected `--forme-muted` token at full
opacity. A compiled-SCSS regression test now guards it.

## Verified in this recovery

- `pnpm test`: 852/852 across 74 files; the final baseline is recorded in
  `specs/001-storefront-foundation/checklists/baseline.md`.
- `pnpm typecheck`: pass.
- `pnpm build`: pass; existing best-practice warnings remain documented.
- `pnpm check:manifest`: 0 errors, 0 warnings.
- T034 retained cart: badge 4, three lines, product `2106933489` appears once at quantity 2.
- Isolated Chrome matrix: AR/EN home + latest-products at 1440, 768 and 390; 12/12 structural
  audits pass with exact document widths. Machine-readable evidence is under
  `specs/001-storefront-foundation/checklists/evidence/t069/`; unlicensed preview captures were
  deliberately not retained.
- 390px interactions: RTL start-edge drawer, Escape close, account sheet and Salla search pass.
- Sticky CSS mechanism: `position: fixed; top: 0; z-index: 40` with the real state class. The
  active preview setting is off, so automatic setting integration is not claimed.
- Mobile footer: visible; at full scroll the copyright row clears the bottom nav by 88.27px.
- T070 repository feature asset review passes for the original no-people SVG placeholder.

Machine-readable browser evidence:
`specs/001-storefront-foundation/checklists/evidence/t069/storefront-foundation-qa.json`.

## Task status

Completed in this recovery:

- T034 — retained-session quantity validation.
- T070 — Storefront Foundation repository-asset licence review.

Closed by agent verification in session 2 (2026-12-05):
- **T044 partial**: announcement 0-ad, sticky mechanism, logo sizing (max-width/object-fit/
  sr-only accessible name), reduced-motion CSS, mobile keyboard AR/EN at 390px and 320px.
- **T050 partial**: mobile drawer at 320px AR and EN — opens from inline-start, Escape closes,
  aria-expanded toggles. Combined with prior 390px pass: viewport checks done.
- **T069 partial**: extended responsive coverage 320px/1024px/1920px (scrollWidth===pageWidth
  for all 6 locale×viewport combinations); reduced-motion emulated.

Still open (configuration/auth/manual evidence required):

- T044 — active announcements (configure ≥ 2 ads in demo store); `header_layout: default`
  mega-menu keyboard (Tab into panel, Escape from panel); actual sticky scroll-trigger with
  `header_is_sticky: true`; signed-in wishlist badge count.
- T050 — settings variants: `mobile_bottom_nav: false` and Categories-tab disabled in theme
  editor.
- T055 — signed-in wishlist plus configured language, currency and scope switchers.
- T060 — `footer_is_dark: false` light mode; `mobile_bottom_nav: false` footer padding; direct
  inSheet widget inspection.
- T064 — complete live theme-editor matrix for six presets/custom values and related scheme/logo
  settings.
- T069 — 200% text zoom, layout-shift, per-product network, full design comparison with
  screenshots, and a newly recorded independent axe run.

## Release blockers and known external issues

- The current local preview Hero image contains a background female figure. It is merchant/editor
  preview data, not a shipped theme asset, but it cannot be used in partner-supplied preview or
  Marketplace material. Replace it and document every Marketplace/preview image in `ASSETS.md`.
- Preview imagery generally has not been licensed for Marketplace use.
- Engine development warning: uncached `useWishlist` `getServerSnapshot` (already classified in
  research R13). Do not mask it in theme code.
- Owner Chrome pre-hydration modification issue remains external; clean Chrome has no hydration
  mismatch and one SDK script.
- Product-page backlog remains out of Foundation scope: 3D poster fallback, notify/buy-now form
  lookups, intermittent comments error, and recommendations 403.
- Engine web components reuse `salla-modal`/`contact-slot` ids. Earlier axe runs reported zero
  violations; the structural runner records but does not treat these engine-owned ids as a theme
  regression.

## Exact next action

In the theme editor on the demo store:

1. **T044** — Add ≥ 2 active announcements; switch `header_layout` to `default`; enable
   `header_is_sticky: true`. Then run V1 (mega menu Tab/Escape) and V4 (prev/next,
   `announcement_is_dark`). Sign in and add an item to the wishlist to verify the badge count.
2. **T050** — Toggle `mobile_bottom_nav: false` and verify no extra footer padding; then
   disable the Categories tab and confirm the drawer trigger is gone.
3. **T055** — While signed in: verify language/currency switchers, wishlist count, and all
   header entry points.
4. **T060** — Toggle `footer_is_dark: false` (light mode); toggle `mobile_bottom_nav: false`;
   open the mobile Account sheet and inspect every footer widget in the sheet.
5. **T064** — Cycle all six presets in the editor, switch `custom` and enter low-contrast
   values, toggle accent source between `palette` and `custom`.
6. **T069** — Browser zoom to 200% on the home page; run an independent axe scan; check
   layout shift with DevTools Performance; re-confirm per-product network.

Do not start new homepage blocks until T044/T050/T055/T060/T064/T069 are closed.
