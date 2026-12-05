# Implementation Plan: FORME Storefront Foundation

**Branch**: `001-storefront-foundation` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-storefront-foundation/spec.md`

## Summary

Apply the FORME design language to the storefront shell — announcement bar, header, mega menu,
utility entry points, mobile menu, footer — and replace the product card everywhere, on top of
the Twilight React starter without removing any starter behaviour.

Technical approach (details in [research.md](research.md)):

- A contrast-checked FORME token system: six presets plus custom colours, computed by a pure
  function and rendered as one server-side `<style>` on `:root` (R1).
- Restyle the theme-owned `Header`, `HeaderMainMenu`, `HeaderNav`, `HeaderTopnav`, mobile
  sheets and the `Footer` / `PageAdvertisements` forks, keeping their data, settings and hook
  slots. Add a disclosure pattern to the mega menu, a live wishlist entry, and one-at-a-time
  announcements with previous/next controls (R3–R6).
- Replace the starter's DOM-patching card wrapper with a FORME `ProductCard` registered through
  `registry.register` + `registry.override('product:card')`. Products with options use one
  safe option flow: a single on-demand `OptionSelectionSheet` reusing the product page's
  `AddToCartForm` if gate G1 proves it cannot pick up another form's options, otherwise
  navigation to the product page; no per-product requests while lists render (R2, R7).
- Bulk list `images`/`options` and web-component custom cards are validated capabilities, not
  assumptions (gates G2–G4, R12).

## Technical Context

**Language/Version**: TypeScript 6, React 19.2, SCSS + Tailwind CSS 3.4

**Primary Dependencies**: `@salla.sa/twilight-theme-engine` 1.0.228 (installed; `^1.0.149` in
`package.json`), `@salla.sa/twilight-components-react` 3.x, Salla SDK (`window.salla`)
3.0.85, TanStack Start / Router / Query. **No new runtime dependencies.**

**Storage**: none in the theme. Merchant settings in `twilight.json`; shopper wishlist and cart
state in Salla (SDK and browser storage it manages).

**Testing**: Vitest 4 + Testing Library + jsdom (`tests/**`), `pnpm typecheck`,
`pnpm check:manifest`, manual and scripted checks on a Salla demo store (quickstart).

**Target Platform**: Salla storefront rendered at the edge (TanStack Start), browsers per
Salla's current Marketplace requirements (Chrome, Firefox, Safari, Edge at the time of writing).

**Project Type**: storefront theme (server-rendered React web app on a vendor engine).

**Performance Goals**: no layout shift from header, announcement, menus or cards; no
per-product requests while lists render; contribute nothing that would push home, category or
product pages below Salla's current Lighthouse thresholds (whole-theme release gate).

**Constraints**: Salla's current theme size limit for public themes; Arabic RTL and English
LTR; WCAG 2.1 AA; documented extension points only; merchant text rendered as text; no engine
DOM patching.

**Scale/Scope**: about 12 existing layout/product components restyled or reworked, 3 new
modules (`formePalette`, `FormeTokens`, `OptionSelectionSheet`), 6 new merchant settings,
about 25 new locale keys per language.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Pre-research | Post-design | How the plan complies |
|---|---|---|---|
| I. Preserve engine and starter behaviour | PASS | PASS | Every starter header/footer/mobile/card setting and slot kept (SC-009 matrix in quickstart). Card keeps every engine card state. Forks updated in `FORKS.md`. |
| II. Supported extension points only | **Starter violation found** | PASS | Starter `ProductCard.tsx` mutates engine DOM; the plan replaces it with a registered card (`register` + `override`). All other changes are theme-owned components, forks already in `FORKS.md`, hook slots and documented APIs (research R1–R8). |
| III. Consistent FORME design | PASS | PASS | One token and component layer used by every element; design checklist (SC-010) written first. |
| IV. Real commerce, merchant content | PASS | PASS | All content from menus, ads, store settings, products; every control performs a Salla action or is hidden. |
| V. Accessible and responsive | PASS | PASS | Disclosure mega menu, modal-only focus traps, contrast by construction, reduced motion, 320–1920 px. |
| VI. Performance | PASS | PASS | No new dependencies; detail fetched only on shopper action; reserved space; critical CSS updated. |
| VII. Arabic RTL / English LTR | PASS | PASS | New keys in both locale files; logical CSS; money via engine; tests in both directions. |
| VIII. Licensed and appropriate imagery | PASS | PASS | No photos shipped; own SVG placeholder; `ASSETS.md` register; female-model ban applied to defaults, placeholders, preview, screenshots, marketing. |
| IX. Current Marketplace requirements | PASS | PASS | Requirements re-read 2026-12-03 (research sources); spec corrections proposed where the platform differs. |

No unjustified violations. Complexity Tracking lists the two deliberate choices that add code.

## Decisions applied (2026-12-03)

Recorded in the spec's Clarifications section and in [research.md](research.md).

| ID | Decision | Where |
|---|---|---|
| C1 | Main-image hover treatment; a second image only if R12 approves bulk `images` for the list path. | spec US2-2, Assumptions; R7, R12; product-card contract |
| C2 | FORME card for every theme/engine React list; web-component lists use `product-card-component` only after validation, else styled to match. | spec FR-021; R7; product-card contract |
| C3 | Announcement bar keeps shopper dismissal and merchant colours (text kept AA). | spec FR-006; R4; header-footer contract |
| C4 | Counts appear after load in the browser, without shifting the header. | spec FR-015, US4-5; R3 |
| C5 | Mobile menu opens from the start edge at every width; only the phone presentation of the menu drawer changes. | spec Clarifications, Assumptions; R6; header-footer contract |
| C6 | No inline option chips by default; reconsidered only via R12. | spec FR-024; R2, R12 |
| Q1 | Accent defaults to the FORME palette accent (`forme_accent_source = palette`); the store's dashboard primary colour is an explicit merchant option (`store`). | spec FR-030; R1; theme-settings, design-tokens contracts |
| Q2 | New settings use the starter's Arabic-string labels. | R8; theme-settings contract |
| Q3 | Merchant font with FORME type scale; no bundled display font. | spec Clarifications, Assumptions; R9 |

Corrected claims: list items are light **by default**, but `<salla-products-list>` /
`<salla-products-slider>` document `includes` (`images`, `options`) and
`product-card-component`. The installed engine's `product.list` has no `includes` field and the
starter's home and category lists use the React `SallaProductsList` with that loader, so both
are capabilities to validate (R2, R7, R12), not assumed implementation choices.

## Task prerequisites (gates before dependent tasks)

| Gate | What it proves | Blocks | If it fails |
|---|---|---|---|
| G1 — duplicate-form reproduction (first technical task) — **FAILED 2026-12-03: navigation chosen** | On a product page, an options sheet for the same product and for another product never adds wrong, missing or cross-form options (R2). | `OptionSelectionSheet`, the card's "Choose options" action | No in-place sheet: "Choose options" navigates to the product page. FR-024 is met by that single flow. |
| G2 — list-path inventory | Which path renders cards on home, category, search, brand, tag, wishlist, product pages and the search modal (R7). | Card registration scope, web-component card work | — (inventory only) |
| G3 — web-component custom card prototype | `product-card-component` renders a FORME card with working add, wishlist and sold-out in both directions (R7). | Any custom-element card | Style Salla's card to match FORME (C2). |
| G4 — R12 bulk payload measurement | Payload, time and Lighthouse cost of `images` / `options` per list path, against the R12 rule. | Second-image hover; any inline chips | Main-image hover only; "Choose options" only. |
| G5 — palette unit tests | All six presets × light/dark, and custom inputs, meet the contrast invariants (R1). | `FormeTokens`, every restyle task | Fix `formePalette` before restyling. |
| G6 — design checklist | FORME checklist written from the reference (SC-010). | Restyle tasks | — |

Also required before tasks start: a linked demo store with the fixtures in
[quickstart.md](quickstart.md) (V-prerequisites), and `pnpm build` passing on the unchanged
starter (to generate `app/routeTree.gen.ts` for typecheck).

## Requirement → implementation map

| Requirement | Files and extension points |
|---|---|
| FR-001, FR-002, SC-010 | `app/styles/01-settings/forme-tokens.scss` (new), `03-elements/buttons.scss`, `04-components/{header,menus,footer,product,mobile-bottom-bar,mobile-account-sheet,bottom-sheet,add-product-toast}.scss`, `critical.scss`, `critical-product.scss`; design checklist `specs/001-storefront-foundation/checklists/design.md` (created in tasks). |
| FR-003, FR-004 | All components read menus (`menu.queries.header()`), ads, `useTwilight().store`, products; no literals. Hidden-when-unavailable rules in [contracts/header-footer.md](contracts/header-footer.md). |
| FR-005, FR-007, FR-008 | `app/components/layout/Header.tsx`, `HeaderTopnav.tsx`; settings `header_layout`, `header_is_sticky`, `header_show_store_info`, `header_store_info_home_only`, `topnav_is_dark`, `important_links` unchanged. Slots `header:start` / `header:end` kept. |
| FR-006 | `app/components/layout/PageAdvertisements.tsx` (fork; `FORKS.md` row updated), `advertisement.queries.list()`, `advertisementsFor`. |
| FR-009–FR-011 | `HeaderMainMenu.tsx`, `lib/menuOverflow.ts` (`enable_more_menu`), disclosure pattern (R5). |
| FR-012 | `SallaSearch` + `search::open` (Header). |
| FR-013 | `openStoreSwitcher` → `SallaLocalizationModal` (mounted only for multilingual / multi-currency stores in `ThemeLayout`). |
| FR-014 | `SallaUserMenu` (Header), `SallaLoginModal` (ThemeLayout). |
| FR-015 | Wishlist entry (new, in `Header.tsx`) with `useWishlist().count` and engine `Link`; `SallaCartSummary`; `MobileBottomBar` `cart::updated` subscription. |
| FR-016–FR-018 | `HeaderNav.tsx` (`useDialogFocus`), `MobileBottomBar.tsx`, `MobileAccountSheet.tsx`, `ImportantLinksSheet.tsx`, `MobilePageTitleBar.tsx`. |
| FR-019, FR-020 | `app/components/layout/Footer.tsx` (fork; `FORKS.md` row updated): `SallaMenu`, `SallaContacts`, `SallaSocial`, `SallaPayments`, `SallaTrustBadges`, `SallaAppsIcons`, tax block; `footer_is_dark`; slots `footer:start`, `copyright`, `footer:end`. |
| FR-021 | `app/components/product/ProductCard.tsx` (rewritten), registered in `app/router.tsx` with `registry.register` + `registry.override('product:card', …)`; theme lists keep rendering it directly; web-component lists per G2/G3. |
| FR-022, FR-023, FR-027 | Same card: engine `Image`, `useMoney`, badges, sale/starting price, `notify_when_available_in_card`, `product_card_layout`, `product_card_img_ratio` (class on `ThemeLayout`), all `ProductCardLayout` values. See [contracts/product-card.md](contracts/product-card.md). |
| FR-024, FR-025 | `SallaAddProductButton` for products without options. Products with options: after G1 passes, one `OptionSelectionSheet` instance (new, mounted once in `ThemeLayout`) + `AddToCartForm.tsx` (compact mode); if G1 fails, engine `Link` to the product page. See [contracts/option-selection-flow.md](contracts/option-selection-flow.md). |
| FR-026 | `WishlistHeartButton.tsx` + `useWishlist()`. |
| FR-028 | Cards render from list data only; detail fetched on shopper action. |
| FR-029 | `locales/ar.json`, `locales/en.json`; logical CSS; `useMoney`. Key list in [data-model.md](data-model.md). |
| FR-030 | `app/lib/formePalette.ts` (new), `app/components/layout/FormeTokens.tsx` (new, rendered in `ThemeLayout`), `twilight.json` settings in [contracts/theme-settings.md](contracts/theme-settings.md); six-token → five-editable mapping in [contracts/design-tokens.md](contracts/design-tokens.md). |
| FR-031 | Mega menu disclosure (no trap); `useDialogFocus` in `HeaderNav`, `BottomSheet` / `OptionSelectionSheet`. |
| FR-032 | CSS transitions gated by `prefers-reduced-motion: no-preference`; no auto-rotation. |
| FR-033 | Starter breakpoints; quickstart width matrix. |
| FR-034 | Hook slots kept in Header and Footer. |
| FR-035 | `app/assets/forme-placeholder.svg` (new) used by `lib/productImage.ts`; `ASSETS.md` (new) register. |

## Project Structure

### Documentation (this feature)

```text
specs/001-storefront-foundation/
├── plan.md              # This file
├── research.md          # Phase 0: decisions R1–R11
├── data-model.md        # Phase 1: entities, settings, tokens, locale keys
├── quickstart.md        # Phase 1: validation guide
├── contracts/
│   ├── theme-settings.md        # twilight.json additions and reading rules
│   ├── design-tokens.md         # scheme and semantic tokens, contrast targets
│   ├── product-card.md          # card props, states, actions
│   ├── option-selection-flow.md # sheet states, events, a11y
│   └── header-footer.md         # entry points, menus, announcements, footer areas
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks; not created here)
```

### Source Code (repository root)

```text
app/
├── router.tsx                         # + register/override 'product:card'
├── components/
│   ├── layout/
│   │   ├── ThemeLayout.tsx            # + <FormeTokens/>; scheme classes
│   │   ├── FormeTokens.tsx            # NEW: resolved palette as :root CSS variables
│   │   ├── Header.tsx                 # FORME layout; + wishlist entry
│   │   ├── HeaderTopnav.tsx           # restyle
│   │   ├── HeaderMainMenu.tsx         # disclosure a11y; FORME mega panels
│   │   ├── HeaderNav.tsx              # FORME mobile menu, start edge at all widths (C5)
│   │   ├── PageAdvertisements.tsx     # fork: one-at-a-time + prev/next
│   │   ├── Footer.tsx                 # fork: FORME layout
│   │   ├── MobileBottomBar.tsx        # restyle
│   │   ├── MobileAccountSheet.tsx     # restyle
│   │   ├── ImportantLinksSheet.tsx    # restyle
│   │   └── MobilePageTitleBar.tsx     # restyle
│   ├── product/
│   │   ├── ProductCard.tsx            # REWRITE: FORME card, no engine-card wrapper
│   │   ├── OptionSelectionSheet.tsx   # NEW, only if gate G1 passes
│   │   ├── AddToCartForm.tsx          # + compact mode for the sheet
│   │   └── WishlistHeartButton.tsx    # reuse
│   └── common/BottomSheet.tsx         # reuse (sheet shell, focus handling)
├── lib/
│   ├── formePalette.ts                # NEW: presets, contrast, token builder
│   └── productImage.ts                # placeholder → FORME SVG
├── assets/forme-placeholder.svg       # NEW
└── styles/                            # tokens + component SCSS (see map)
locales/{ar,en}.json                   # new keys
twilight.json                          # new settings
FORKS.md                               # update Footer / PageAdvertisements rows
ASSETS.md                              # NEW: asset licence register
tests/
├── lib/formePalette.test.ts           # NEW: all presets × schemes pass AA; custom fixes
├── components/layout/{Header,HeaderMainMenu,HeaderNav,PageAdvertisements,Footer,ThemeLayout}.test.tsx  # update
└── components/product/{ProductCard,OptionSelectionSheet}.test.tsx  # rewrite / NEW
```

**Structure Decision**: single theme project at the repository root, following the starter's
layout (`app/`, `locales/`, `twilight.json`, `tests/`). No new packages.

## Phase plan (for `/speckit-tasks`)

1. **G1 first (blocking)**: reproduce the duplicate-form risk on a product page (quickstart V3).
   Record pass/fail in research R2; choose the in-place single sheet or product-page
   navigation accordingly.
2. **G2–G4 (research tasks, parallel with foundation)**: list-path inventory; web-component
   custom-card prototype; R12 payload measurement. Record outcomes in research R7 and R12.
3. Foundation: `formePalette` + tests (G5), `FormeTokens`, `forme-tokens.scss`, settings,
   design checklist (G6).
4. Product card + the option flow chosen in step 1 + registry registration (P1).
5. Header, announcements, mega menu, entry points (P1/P2).
6. Mobile menu (start-edge at every width) and sheets (P2).
7. Footer (P3).
8. Locales, `FORKS.md`, `ASSETS.md`, critical CSS, full validation (quickstart V1–V10).

## Complexity Tracking

| Choice | Why needed | Simpler alternative rejected because |
|---|---|---|
| Computed palette (`formePalette`) instead of static CSS presets | FR-030 requires custom colours to stay AA-readable in light and dark treatments. | Static presets cannot guarantee contrast for arbitrary merchant colours. |
| Own option-selection sheet (only if G1 passes) | FR-024 requires a working option flow from cards; quick-add behaviour for required options is undocumented. | Relying on quick-add is unverified. Product-page navigation is the accepted fallback if G1 fails. |
