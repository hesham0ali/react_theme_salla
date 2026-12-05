# FORME Storefront Foundation — current handoff

**Updated:** 2026-12-05
**Branch:** `001-storefront-foundation`
**Verified predecessor:** `00daa40`
**Latest verified implementation/QA commit:** `f2cf718`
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

Still open (configuration/auth/manual evidence required):

- T044 — active announcements and `header_layout: default` mega-menu keyboard QA; actual sticky
  activation with `header_is_sticky: true`; live logo sizing and signed-in wishlist count.
- T050 — repeat mobile quickstart at 320px and with bottom-nav/Categories settings disabled.
- T055 — signed-in wishlist plus configured language, currency and scope switchers.
- T060 — independently repeat light footer, bottom-nav-disabled footer, and full in-sheet widgets.
- T064 — complete live theme-editor matrix for six presets/custom values and related scheme/logo
  settings.
- T069 — 320px, 200% text, reduced motion, CLS/network checks, full design comparison and a newly
  recorded axe run. Claude's zero-violation axe results remain inherited evidence only.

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

Use the already-running theme editor to configure `header_layout: default`, two active
announcements, `header_is_sticky: true`, then run the remaining T044 keyboard and sticky checks at
`/ar` and `/en`. After that, finish T050/T060 setting variants, then the signed-in T055 and full
T064 matrix. Do not start new homepage blocks until T044/T050/T055/T060/T064/T069 are closed.
