# FORME Browser QA Defects

**Commit:** `5eebca01d859a39154d1013c52eee54f87c2856f`  
**Environment:** local Twilight development storefront, Chrome headless, development store `dev-vgckq3fssfhjewwi`

## Severity summary

| Severity | Count |
|---|---:|
| P0 | 0 |
| P1 | 1 |
| P2 | 3 |
| P3 | 1 |

## QA-001 — New Arrivals simple-product Quick Add never leaves skeleton state

- **Component:** New Arrivals / Product Card / Quick Add
- **Related scenarios:** P012, P016; foundation critical-commerce coverage
- **Severity:** P1
- **Environment:** AR RTL and EN LTR; 320–1920 px; luxury palette
- **Merchant configuration:** `forme-new-arrivals`, source `latest`, limit 8
- **Preconditions:** At least one in-stock product without required options is returned.
- **Steps:** Open `/ar`, scroll New Arrivals into view, wait at least five seconds, and inspect an in-stock option-free card.
- **Expected:** The add-to-cart web component hydrates and exposes an actionable Quick Add control.
- **Actual:** The action remains `s-skeleton-button`. Required-option cards show “Choose options” and sold-out cards show notify controls. The same simple products hydrate and add successfully from `/ar/products`, proving the cart and store session work.
- **Evidence:** `evidence/phase-b-foundation/phase-b-commerce-results.json`, `phase-b-home-ar-scrolled.png`, `listing-quick-add-before.png`, `listing-quick-add-after.png`, and `evidence/phase-c-hero-category-arrivals/arrivals-ar-1440.png`.
- **Console/network:** No card-specific failed request was isolated.
- **Suspected source:** Integration between `app/components/home/NewArrivals.tsx` and `app/components/product/ProductCard.tsx`; cause not confirmed.
- **Recommended direction:** Compare the New Arrivals card lifecycle with the working products-list lifecycle, especially web-component upgrade timing and deferred rendering. Add an end-to-end hydration assertion.

## QA-002 — Mobile navigation does not restore focus to its trigger after Escape

- **Component:** Header mobile navigation drawer
- **Related scenarios:** T050; keyboard/focus-management acceptance criteria
- **Severity:** P2
- **Environment:** AR RTL, 390 px, luxury palette, Lite header
- **Merchant configuration:** Mobile bottom navigation enabled; header menu available
- **Preconditions:** Focus the menu trigger before opening the drawer.
- **Steps:** Focus and activate the menu trigger, confirm focus enters the drawer, then press Escape at the root level.
- **Expected:** The drawer closes and focus returns to the opening trigger.
- **Actual:** The drawer closes, but focus resolves to a hidden drawer element or `body`.
- **Evidence:** `evidence/phase-b-foundation/phase-b-commerce-results.json` and `mobile-drawer-open.png`.
- **Console/network:** No event-specific error.
- **Suspected source:** `app/components/layout/HeaderNav.tsx` / `app/hooks/useDialogFocus.ts`; the close/unmount transition may invalidate the return target. Suspected only.
- **Recommended direction:** Preserve the concrete opening trigger and restore focus after the exit lifecycle. Cover header and bottom-bar triggers separately.

## QA-003 — Lookbook null products render unresolved labels and permanent loading states

- **Component:** Lookbook
- **Related scenarios:** LK-QA11; blocks LK-QA10 and LK-QA13
- **Severity:** P2
- **Environment:** AR RTL and EN LTR; 390, 768 and 1440 px; luxury palette
- **Merchant configuration:** Default three hotspot items with `product: null`; valid image and copy
- **Steps:** Save the default Lookbook without assigning products, open the storefront, and activate a hotspot or numbered row.
- **Expected:** Missing products are omitted or shown with a finite localized unavailable state; accessible names contain no placeholders.
- **Actual:** Hotspot names are `عرض {name}` / `View {name}`. Rows and popovers remain “جارٍ التحميل” / “Loading” indefinitely.
- **Evidence:** `evidence/phase-e-reviews-lookbook/phase-de-results.json`, `lookbook-popover-unavailable.png`, `lookbook-ar-390.png`, and `lookbook-ar-1440.png`.
- **Console/network:** Product fetching is disabled because the product-id list is empty; this is not a transient request delay.
- **Suspected source:** `app/components/home/LookbookBlock.tsx` maps missing products to the loading translation and uses the translated name template for null items.
- **Recommended direction:** Model null/failed/unavailable products as a terminal state. Do not expose an interactive hotspot without a valid product, or provide disabled semantics and a localized unavailable label. Verify interpolation.

## QA-004 — Shop by Category mobile rail has no snap targets

- **Component:** Shop by Category
- **Related scenario:** S011
- **Severity:** P2
- **Environment:** AR RTL and EN LTR; 320 and 390 px; all tested palettes
- **Merchant configuration:** Five categories
- **Steps:** Open the home page at 320 or 390 px, then inspect `.forme-sbc__grid` and its five items.
- **Expected:** The 72%-width cards settle at a defined logical snap position.
- **Actual:** The rail computes `scroll-snap-type: x mandatory`, while every item computes `scroll-snap-align: none`.
- **Evidence:** `evidence/phase-c-hero-category-arrivals/phase-c-detailed-results.json` and responsive screenshots.
- **Console/network:** None.
- **Suspected source:** Mobile rules in `app/styles/04-components/home-blocks.scss` omit `scroll-snap-align` on `.forme-sbc__item`.
- **Recommended direction:** Add a logical snap alignment to each mobile card and cover RTL and LTR in browser tests.

## QA-005 — Storefront loads emit hydration/store-snapshot errors; page API fetch fails locally

- **Component:** Runtime integration / hydration
- **Related scenario:** T069 and cross-component performance checks
- **Severity:** P3
- **Environment:** AR RTL and EN LTR; all representative widths; local development server
- **Steps:** Open or reload any tested storefront route and inspect console/network output.
- **Expected:** No React hydration/store-snapshot errors and no unexplained failed page request.
- **Actual:** Loads emit `[Twilight] Could not hydrate twilight context: no root match in router state` and `The result of getServerSnapshot should be cached to avoid an infinite loop`. The cross-cutting run also recorded three failed `.../_app/e/api/s/page` fetches. The storefront remained usable and no duplicate resource URLs were found.
- **Evidence:** `evidence/phase-b-foundation/phase-b-results.json`, `phase-b-commerce-results.json`, `evidence/phase-e-reviews-lookbook/phase-de-results.json`, and `evidence/phase-f-integration/phase-f-a11y-perf-results.json`.
- **Suspected source:** Twilight/router context and a `useSyncExternalStore` consumer; the exact owner may be engine code. The page API failure may be local-preview behavior. Causes are unconfirmed.
- **Recommended direction:** Reproduce in production-mode preview, isolate the subscription returning a new server snapshot, and confirm whether the page endpoint is expected locally.
