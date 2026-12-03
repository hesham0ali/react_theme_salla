---

description: "Task list for the FORME storefront foundation"
---

# Tasks: FORME Storefront Foundation

**Input**: Design documents from `specs/001-storefront-foundation/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included. The constitution (Development Workflow and Quality Gates) requires tests for
every new or changed component, covering both directions and their main states. Tests use
Vitest + Testing Library under `tests/`, following the existing files there.

**Organization**: Tasks are grouped by user story. Gates G1–G6 from plan.md come first; tasks
that depend on a gate say so.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1–US6)
- Paths are relative to the repository root (single theme project: `app/`, `tests/`,
  `locales/`, `twilight.json`)

## Rules that apply to every task

- Confirm any engine API, slot, registry key, setting format or `<salla-*>` component in the
  sources cited in research.md before use; do not write engine APIs from memory (AGENTS.md).
- Every customer-facing string goes into both `locales/ar.json` and `locales/en.json`; logical
  CSS only (`ms-*`, `ps-*`, `start`/`end`).
- Do not start `pnpm dev`; ask the developer to run it for demo-store checks.
- Do not edit `app/routeTree.gen.ts`, the engine package, or anything under `node_modules/`.

---

## Phase 1: Setup and gates (blocking investigations)

**Purpose**: Prove or reject the risky capabilities before code depends on them. Record every
outcome in the research.md section named in the task.

- [ ] T001 Run `pnpm build`, `pnpm typecheck` and `pnpm test` on the unchanged starter and record the baseline results (failures included) in specs/001-storefront-foundation/checklists/baseline.md
- [ ] T002 Write the demo-store fixture list from quickstart.md "Prerequisites" (menus, ads, footer data, languages, currencies, the eight product types) as a checklist the developer completes, in specs/001-storefront-foundation/checklists/demo-store.md
- [ ] T003 **Gate G1 — first technical task.** Add a temporary, dev-only harness that mounts one extra `AddToCartForm` (from app/components/product/AddToCartForm.tsx) for a given product id inside the existing `BottomSheet` (app/components/common/BottomSheet.tsx) on any page, in a new file app/components/product/__g1Harness.tsx gated by `import.meta.env.DEV`; wire it from app/components/layout/ThemeLayout.tsx behind the same gate
- [ ] T004 **Gate G1.** With the developer running `pnpm dev` on the demo store: on a product page with its own options form, open the harness for (a) the same product and (b) a different product with required options; choose different options in each form, add from each, inspect the cart lines; repeat 5 times at `/ar` and `/en`. Record pass/fail and evidence in specs/001-storefront-foundation/research.md section R2 ("G1 result"), per contracts/option-selection-flow.md "One safe flow"
- [ ] T005 **Gate G1.** Remove the harness files and wiring from T003 (app/components/product/__g1Harness.tsx, app/components/layout/ThemeLayout.tsx) and set the chosen flow ("single in-place sheet" or "product-page navigation") at the top of specs/001-storefront-foundation/contracts/option-selection-flow.md
- [ ] T006 [P] **Gate G2.** Inventory every product-card list path on home blocks, category, search page, search modal, brand, tag, wishlist and product pages: for each record the component file and whether it renders via the theme `ProductCard`, the engine React registry path, React `SallaProductsList`/`SallaProductsSlider` with a render prop, or a `<salla-*>` web component; write the table in specs/001-storefront-foundation/research.md section R7 ("G2 inventory")
- [ ] T007 **Gate G3** (only for web-component paths found in T006). Prototype a dev-only custom element for `product-card-component` and test it on the demo store for property contract, add-to-cart, wishlist and sold-out in both directions; record adopt/reject in specs/001-storefront-foundation/research.md section R7 ("G3 result") and delete the prototype file app/components/product/__g3CustomCard.tsx afterwards
- [ ] T008 [P] **Gate G4.** Measure list payloads per research.md R12 (four list paths × none / `images` / `options` / both, median of 5 throttled runs; bytes, time, Lighthouse) using only documented paths; record the measurement table and the decision per list path in specs/001-storefront-foundation/research.md section R12
- [ ] T009 [P] **Gate G6.** Write the FORME design checklist from ../react_theme_salla (src/styles.css, src/product.css, components) covering typography scale, spacing, colour schemes light/dark, buttons, icons, badges, focus, motion, for header, announcement bar, mega menu, mobile menu, footer and product card, in specs/001-storefront-foundation/checklists/design.md

**Checkpoint**: G1, G2, G4, G6 recorded (G3 if applicable). The option flow and card scope are now fixed.

---

## Phase 2: Foundational (blocking prerequisites)

**Purpose**: Palette, tokens, settings and shared styles every story uses.

**⚠️ CRITICAL**: No user story work starts until this phase is complete (gate G5 = T011 passing).

- [ ] T010 Implement app/lib/formePalette.ts: preset table, hex normalisation, `contrast`, `mix`, `ensure`, `buildBasePalette(settings, themeColor)` and `buildSchemes(base)` exactly as contracts/design-tokens.md, honouring data-model.md "Theme appearance settings" `forme_palette`, `forme_accent_source`, `forme_color_background`, `forme_color_surface`, `forme_color_text`, `forme_color_muted`, `forme_color_accent` and data-model.md "Derived: FORME palette" `BasePalette` and `SchemeTokens`
- [ ] T011 **Gate G5.** Write tests/lib/formePalette.test.ts proving every invariant in data-model.md "Derived: FORME palette" `SchemeTokens` for all 6 presets × light and dark, for custom inputs (valid, malformed, missing, low-contrast such as #999999 on #FFFFFF) and both `forme_accent_source` values; plus `AdColours.text` correction from data-model.md
- [ ] T012 Add the eight settings from contracts/theme-settings.md (static title + line, `forme_palette` default `olive`, `forme_accent_source` default `palette`, five `string`/`color` fields, `announcement_is_dark` default on) to twilight.json with Arabic labels and descriptions per decision Q2, then run `pnpm check:manifest`
- [ ] T013 [P] Implement app/components/layout/FormeTokens.tsx rendering one `<style>` with `:root{--forme-l-*;--forme-d-*}` from `formePalette`, plus the `--color-primary*` family when `forme_accent_source` is `palette` (contracts/design-tokens.md); values only from `formePalette` normalised output
- [ ] T014 Render `<FormeTokens />` in app/components/layout/ThemeLayout.tsx (before the page wrapper so portals inherit `:root`) and add scheme classes for top bar (`topnav_is_dark`) and footer (`footer_is_dark`) usage
- [ ] T015 [P] Create app/styles/01-settings/forme-tokens.scss with the semantic layer (`--forme-bg` … `--forme-border` on `:root, .forme-scheme-light` and `.forme-scheme-dark`), type scale, spacing, radius, focus ring and reduced-motion transition tokens from contracts/design-tokens.md; import it in app/styles/app.scss, app/styles/critical.scss and app/styles/critical-product.scss
- [ ] T016 [P] Restyle shared button and form elements to FORME in app/styles/03-elements/buttons.scss and app/styles/03-elements/form.scss using only semantic tokens
- [ ] T017 [P] Create the image-free placeholder app/assets/forme-placeholder.svg and point `PRODUCT_IMAGE_PLACEHOLDER` in app/lib/productImage.ts to it
- [ ] T018 [P] Create ASSETS.md at the repository root (columns: asset, source, licence, commercial use confirmed, no female models confirmed, used where) and record app/assets/forme-placeholder.svg
- [ ] T019 [P] Update tests/components/layout/ThemeLayout.test.tsx for `FormeTokens` (renders on server, preset default, custom invalid values ignored, `--color-primary*` only with `palette`)

**Checkpoint**: tokens render server-side; T011 passes; `pnpm check:manifest` passes.

---

## Phase 3: User Story 2 — Evaluate and add products from a product card (Priority: P1) 🎯 MVP

**Goal**: FORME card in every React-rendered list, with sale, sold-out, wishlist and the single
safe option flow chosen in T005.

**Independent Test**: spec US2 "Independent Test"; quickstart V2 and V3.

### Tests for User Story 2

- [ ] T020 [P] [US2] Rewrite tests/components/product/ProductCard.test.tsx for contracts/product-card.md: every layout, sale/starting/regular price, badge priority, sold out (notify on/off), `has_options` control, wishlist `aria-pressed`, placeholder, no engine-card rendering, RTL and LTR; cite data-model.md "Product (list item, card view)" `is_out_of_stock`, `status`, `has_options`, `is_on_sale`, `sale_price`, `regular_price`, `starting_price`
- [ ] T021 [P] [US2] Write tests/components/product/OptionSelectionSheet.test.tsx (only if T005 chose the in-place sheet): states loading/ready/adding/error, single instance, focus trap and return, Escape, `cart::item.added` closes, `cart::item.added.failed` keeps open; or, if T005 chose navigation, add cases to tests/components/product/ProductCard.test.tsx asserting "Choose options" is a `Link` to `product.url`

### Implementation for User Story 2

- [ ] T022 [US2] Rewrite app/components/product/ProductCard.tsx as the FORME card per contracts/product-card.md: own markup with engine `Image` and `useMoney`, all `ProductCardProps`, no engine `ProductCard`, no DOM mutation or `MutationObserver`, keep `s-product-card-entry`, `data-product-id` and the wishlist `data-id`; fields from data-model.md "Product (list item, card view)"
- [ ] T023 [US2] Implement the add-control decision table in app/components/product/ProductCard.tsx: `SallaAddProductButton` for sale and sold-out (`out-and-notify` when `notify_when_available_in_card !== false`), FORME "Choose options" for data-model.md "Product (list item, card view)" `has_options === true`, honouring `withoutAddButton`
- [ ] T024 [US2] Implement the option flow chosen in T005 — **in-place sheet**: create app/components/product/OptionSelectionSheet.tsx (one instance; `product.queries.detail(id)` on open; theme `AddToCartForm` compact mode; `BottomSheet` on phones, dialog otherwise; `useDialogFocus`; SDK listeners added and removed with the same reference) and an options context exposing `openOptions(product)` in app/components/layout/ThemeLayout.tsx; **or navigation**: make "Choose options" an engine `Link` to `product.url` in app/components/product/ProductCard.tsx and skip the sheet
- [ ] T025 [US2] (in-place sheet only) Add a `compact` prop to app/components/product/AddToCartForm.tsx that omits the sticky bar and page-only slots while keeping options, quantity, gifting and notify behaviour; update tests/components/product/AddToCartForm.test.tsx
- [ ] T026 [US2] (in-place sheet only) On a product page, make a card for the page's own product go to the page form instead of opening the sheet, in app/components/product/ProductCard.tsx (route id from app/lib/routeIds.ts)
- [ ] T027 [US2] Register the card at module scope in app/router.tsx with `registry.register('product:card', ProductCard)` then `registry.override('product:card', ProductCard)`
- [ ] T028 [US2] Apply the T006/T007 outcome for web-component list paths: adopt the validated custom card element, or style Salla's card to match FORME in app/styles/04-components/product.scss; record the per-path result in specs/001-storefront-foundation/contracts/product-card.md "Scope"
- [ ] T029 [P] [US2] Restyle the card in app/styles/04-components/product.scss with semantic tokens: fixed image frame per `product_card_img_ratio` classes, hover treatment only for `(hover: hover)` and `prefers-reduced-motion: no-preference`, badges as text, focus ring; second image on hover only where T008 approved `images` for that list path
- [ ] T030 [P] [US2] Restyle the add-to-cart confirmation in app/styles/04-components/add-product-toast.scss and, if T024 built the sheet, add app/styles/04-components/options-sheet.scss (imported from app/styles/app.scss)
- [ ] T031 [P] [US2] Add card and sheet locale keys from data-model.md "New locale keys" (`blocks.product_card.*`, `blocks.options_sheet.*`) to locales/ar.json and locales/en.json
- [ ] T032 [US2] Update the theme lists that render the card directly so props stay correct (layout, `index`, `imagePriority`): app/components/home/FixedProducts.tsx, app/components/home/LatestProducts.tsx, app/components/home/FeaturedProducts.tsx, app/components/home/SliderProductsWithHeader.tsx, app/components/product/ProductListPage.tsx, app/components/layout/HeaderMainMenu.tsx; update their tests if markup assertions break
- [ ] T033 [US2] Add critical card styles to app/styles/critical.scss and app/styles/critical-product.scss and update app/styles/critical-product.tailwind.cjs globs if file names changed
- [ ] T034 [US2] Ask the developer to run quickstart V2 and V3 on the demo store; record results in specs/001-storefront-foundation/checklists/validation.md

**Checkpoint**: US2 works on its own: cards in every React list, correct adds, no per-product requests while rendering.

---

## Phase 4: User Story 1 — Find products through the header and navigation (Priority: P1)

**Goal**: FORME header, announcement bar and accessible mega menu on desktop.

**Independent Test**: spec US1 "Independent Test"; quickstart V1 and V4.

### Tests for User Story 1

- [ ] T035 [P] [US1] Update tests/components/layout/HeaderMainMenu.test.tsx: `aria-expanded`/`aria-controls`, opens on hover and keyboard, Tab out closes without trapping, Escape closes and focuses the top item, "More" overflow, menu images, RTL and LTR; cite data-model.md "MenuItem" `image`, `children`, `title`
- [ ] T036 [P] [US1] Update tests/components/layout/PageAdvertisements.test.tsx: 0/1/many ads, previous/next, position text, `aria-live`, no auto-rotation, close persists, merchant colours with corrected text, scheme by `announcement_is_dark`; cite data-model.md "Advertisement" `colors`, `pages`, `description`, `url`
- [ ] T037 [P] [US1] Update tests/components/layout/Header.test.tsx: logo or store name, sticky and layout settings unchanged, `header:start`/`header:end` slots present, RTL and LTR

### Implementation for User Story 1

- [ ] T038 [US1] Add the disclosure pattern to app/components/layout/HeaderMainMenu.tsx per contracts/header-footer.md (toggle with `aria-expanded`/`aria-controls`, Escape returns focus, focus-out closes, no trap), keeping `menu.queries.header()`, `enable_more_menu` overflow and featured products
- [ ] T039 [US1] Change app/components/layout/PageAdvertisements.tsx presentation to one-at-a-time with labelled previous/next, position text and `aria-live="polite"`, keeping data, page matching, dismissal, preview and in-app rules; apply `formePalette` text correction to data-model.md "Advertisement" `colors`; update its row in FORKS.md
- [ ] T040 [US1] Restyle the header layout in app/components/layout/Header.tsx and app/components/layout/HeaderTopnav.tsx to FORME (logo, nav, actions order; top bar scheme by `topnav_is_dark`) without changing settings or slots
- [ ] T041 [P] [US1] Restyle app/styles/04-components/header.scss (desktop bar, sticky state, announcement bar) and app/styles/04-components/menus.scss (mega panel columns, menu images, featured products) with semantic tokens and reduced-motion-gated transitions
- [ ] T042 [P] [US1] Add header, announcement and menu locale keys (`blocks.header.announcements`, `previous_announcement`, `next_announcement`, `announcement_position`, `close_announcement`, `submenu_toggle`, `home`) to locales/ar.json and locales/en.json
- [ ] T043 [US1] Add header and announcement critical styles to app/styles/critical.scss and app/styles/critical-product.scss
- [ ] T044 [US1] Ask the developer to run quickstart V1 and V4; record results in specs/001-storefront-foundation/checklists/validation.md

**Checkpoint**: US1 works on its own on desktop at `/ar` and `/en`.

---

## Phase 5: User Story 3 — Use the store on a phone (Priority: P2)

**Goal**: start-edge mobile menu at every width (C5) and restyled starter mobile features.

**Independent Test**: spec US3 "Independent Test"; quickstart V6.

### Tests for User Story 3

- [ ] T045 [P] [US3] Update tests/components/layout/HeaderNav.test.tsx: opens from the inline-start edge in both directions, focus trapped and returned, Escape walks back then closes, route change closes, language/currency and account access present
- [ ] T046 [P] [US3] Update tests/components/layout/MobileBottomBar.test.tsx and tests/components/layout/MobileAccountSheet.test.tsx for unchanged behaviour after restyling

### Implementation for User Story 3

- [ ] T047 [US3] Change the phone presentation of `.site-nav-drawer` in app/styles/04-components/header.scss from bottom sheet to an inline-start panel that clears the bottom bar, keeping drill-in columns, `useDialogFocus` and Escape behaviour in app/components/layout/HeaderNav.tsx
- [ ] T048 [P] [US3] Restyle app/styles/04-components/mobile-bottom-bar.scss, app/styles/04-components/mobile-account-sheet.scss, app/styles/04-components/bottom-sheet.scss and app/styles/04-components/mobile-page-title.scss to FORME
- [ ] T049 [P] [US3] Add `blocks.header.open_menu` and `blocks.header.close_menu` to locales/ar.json and locales/en.json and use them in app/components/layout/Header.tsx and app/components/layout/HeaderNav.tsx
- [ ] T050 [US3] Ask the developer to run quickstart V6 at 390 px and 320 px; record results in specs/001-storefront-foundation/checklists/validation.md

**Checkpoint**: US3 works on its own on phones.

---

## Phase 6: User Story 4 — Reach search, language, currency, account, wishlist and cart (Priority: P2)

**Goal**: all utility entry points with live counts, including the new wishlist entry.

**Independent Test**: spec US4 "Independent Test"; quickstart V5.

### Tests for User Story 4

- [ ] T051 [P] [US4] Extend tests/components/layout/Header.test.tsx: wishlist link and badge from data-model.md "Wishlist" `count` (hidden at 0 and before hydration, width reserved), search opens via `search::open`, switcher hidden for single-language single-currency stores, cart summary present

### Implementation for User Story 4

- [ ] T052 [US4] Add the wishlist entry to app/components/layout/Header.tsx: engine `Link` to the account wishlist route, badge from `useWishlist().count` shown after hydration with reserved width (decision C4), accessible label with count
- [ ] T053 [US4] Restyle search, language/currency, branch, account and cart entry points in app/components/layout/Header.tsx and app/styles/04-components/header.scss, keeping `openStoreSwitcher`, `SallaSearch`, `SallaUserMenu` and `SallaCartSummary` behaviour
- [ ] T054 [P] [US4] Add `blocks.header.wishlist` and `blocks.header.wishlist_count` to locales/ar.json and locales/en.json
- [ ] T055 [US4] Ask the developer to run quickstart V5 as guest and signed in; record results in specs/001-storefront-foundation/checklists/validation.md

**Checkpoint**: US4 works on its own.

---

## Phase 7: User Story 5 — Find store information in the footer (Priority: P3)

**Goal**: FORME footer with every merchant area and existing slots.

**Independent Test**: spec US5 "Independent Test"; quickstart V7.

### Tests for User Story 5

- [ ] T056 [P] [US5] Update tests/components/layout/Footer.test.tsx: each area present or omitted per contracts/header-footer.md "Footer", `footer_is_dark` scheme, `footer:start`/`copyright`/`footer:end` slots, `inSheet` rendering, RTL and LTR

### Implementation for User Story 5

- [ ] T057 [US5] Restyle the footer layout in app/components/layout/Footer.tsx to FORME, keeping every widget, the tax block, slots and `inSheet`; update its row in FORKS.md
- [ ] T058 [P] [US5] Restyle app/styles/04-components/footer.scss and app/styles/04-components/social.scss with semantic tokens and `.forme-scheme-dark` for `footer_is_dark`
- [ ] T059 [P] [US5] Add `blocks.footer.contact`, `blocks.footer.follow_us` and `blocks.footer.payment_methods` (reuse existing keys where present) to locales/ar.json and locales/en.json
- [ ] T060 [US5] Ask the developer to run quickstart V7; record results in specs/001-storefront-foundation/checklists/validation.md

**Checkpoint**: US5 works on its own.

---

## Phase 8: User Story 6 — Merchant applies FORME to their brand (Priority: P3)

**Goal**: merchant colour, logo and starter options visibly drive every element of this feature.

**Independent Test**: spec US6 "Independent Test"; quickstart V8.

### Tests for User Story 6

- [ ] T061 [P] [US6] Add a settings-matrix test in tests/components/layout/ThemeLayout.test.tsx that renders header, footer and a card under each preset, `custom` with low-contrast values, and both accent sources, asserting tokens and scheme classes (data-model.md "Theme appearance settings" `forme_palette`, `forme_accent_source`, `announcement_is_dark`)

### Implementation for User Story 6

- [ ] T062 [US6] Write the six-preset descriptions and the custom-colour descriptions (applies only with "Custom"; text adjusted automatically) for the settings in twilight.json, then run `pnpm check:manifest`
- [ ] T063 [US6] Verify logo sizing and the store-name fallback in app/components/layout/Header.tsx and app/styles/04-components/header.scss for wide, tall and missing logos
- [ ] T064 [US6] Ask the developer to run quickstart V8 in the theme editor preview; record results in specs/001-storefront-foundation/checklists/validation.md

**Checkpoint**: all stories complete.

---

## Phase 9: Polish and cross-cutting

- [ ] T065 [P] Check locales/ar.json and locales/en.json have the same key set and no unused new keys; add a test in tests/lib/locales.test.ts if none exists
- [ ] T066 [P] Search app/components and app/styles for physical left/right properties added by this feature and replace them with logical ones
- [ ] T067 [P] Confirm FORKS.md rows for app/components/layout/PageAdvertisements.tsx and app/components/layout/Footer.tsx describe the FORME changes and the current engine base version
- [ ] T068 Run `pnpm build`, `pnpm typecheck`, `pnpm test` and `pnpm check:manifest`; record results against the T001 baseline in specs/001-storefront-foundation/checklists/baseline.md
- [ ] T069 Ask the developer to run quickstart V9 and V10 (accessibility scan, widths 320–1920 px, reduced motion, 200 % text, network per-product check, layout shift, settings matrix, design checklist screenshots versus the starter); record results in specs/001-storefront-foundation/checklists/validation.md
- [ ] T070 Review ASSETS.md: every asset this feature added is licensed for commercial Marketplace use and shows no female models (FR-035)

---

## Dependencies and execution order

### Phase dependencies

- **Phase 1**: T001 first. T003 → T004 → T005 in order (G1). T006, T008, T009 can start after T001 in parallel with G1. T007 needs T006.
- **Phase 2**: needs T001. T010 → T011 (G5) → T013 → T014. T012, T015–T019 can run in parallel after T010 where files differ.
- **US2 (Phase 3)**: needs Phase 2, T005 (option flow), T006/T007 (scope) and T008 (second image). MVP.
- **US1 (Phase 4)**: needs Phase 2 and T009. Independent of US2 except the mega menu's featured products, which use the card (works before or after US2).
- **US3 (Phase 5)**: needs Phase 2; touches app/styles/04-components/header.scss, so schedule after T041.
- **US4 (Phase 6)**: needs Phase 2; edits app/components/layout/Header.tsx, so schedule after T040.
- **US5 (Phase 7)**: needs Phase 2 only.
- **US6 (Phase 8)**: needs Phase 2; its matrix test needs the elements from US1, US2 and US5.
- **Phase 9**: after all chosen stories.

### Within each story

Tests first (they should fail), then components, styles, locales, then the demo-store check.

## Parallel examples

```text
# Phase 1 after T001:
T003→T004→T005 (G1)   |   T006 (G2)   |   T008 (G4)   |   T009 (G6)

# Phase 2 after T010:
T012 twilight.json  |  T015 forme-tokens.scss  |  T016 buttons/form  |  T017 placeholder  |  T018 ASSETS.md

# US2:
T020 ProductCard.test  |  T021 OptionSelectionSheet.test  |  T029 product.scss  |  T031 locales

# US1:
T035 HeaderMainMenu.test  |  T036 PageAdvertisements.test  |  T037 Header.test  |  T041 header/menus scss

# US5 can run alongside US1/US3/US4 (different files):
T056 Footer.test  |  T058 footer.scss  |  T059 locales
```

## Implementation strategy

### MVP

1. Phase 1 gates (G1 decides the option flow).
2. Phase 2 foundation (G5 must pass).
3. US2 product card → validate quickstart V2/V3. This is the MVP: every React list shows FORME
   cards with correct commerce behaviour.

### Incremental delivery

US2 → US1 (header, announcements, mega menu) → US3 (phone menu) → US4 (entry points) → US5
(footer) → US6 (merchant matrix) → Phase 9. Each story is validated on the demo store before the
next.
