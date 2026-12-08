# FORME — Project Status Snapshot

**Date:** 2026-12-08
**Branch:** `001-storefront-foundation`
**Latest commit:** `9b7155b` → pending: 013 Phases 3–5 (PromoTilesBlock)
**Remote sync:** Pushed
**Working tree:** Clean

> **Technical Backlog:** `docs/FORME-TECHNICAL-BACKLOG.md` — review at every session start and end.

---

## Automated Verification Baseline

| Check | Result |
|---|---|
| `pnpm test` | ✓ **1344 / 1344** (88 files) — 013 Phases 3–5 |
| `pnpm typecheck` | ✓ 0 errors |
| `pnpm build` | ✓ clean |
| `pnpm check:manifest` | ✓ 0 errors, 0 warnings |

---

## Completed Specifications

| Spec | Description | Automated | Browser QA |
|---|---|---|---|
| 001-storefront-foundation | Foundation: design system, header, footer, product card, mobile nav | Complete | **Open** (T044, T050, T055, T060, T064, T069 — 6 items) |
| 002-hero-block | Full-viewport hero carousel, per-slide settings | Complete | **Open** (HQ01–HQ45 — 45 items) |
| 003-shop-by-category | Asymmetric category grid block | Complete | **Open** (S008–S014 — 7 items) |
| 004-product-carousel | Horizontal scroll product carousel (NewArrivals) | Complete | **Open** (P010–P016 — 7 items) |
| 005-faq-accordion | Expandable FAQ accordion block | Implementation complete | **Open** (FA-QA01–FA-QA15 — 15 items) |
| 006-perks-block | Benefits & perks icon-text block | Implementation complete | **Open** (PK-QA01–PK-QA12 — 12 items) |
| 007-story-section | Brand story editorial block | Implementation complete | **Open** (ST-QA01–ST-QA14 — 14 items) |
| 008-customer-reviews | Customer reviews carousel block | Implementation complete | **Open** (RV-QA01–RV-QA12 — 12 items) |
| 009-lookbook | Lookbook/shoppable image block | Implementation complete | **Open** (LK-QA01–LK-QA16 — 16 items) |
| 010-theme-settings | 23 merchant settings: tokens, header, footer, product | Implementation complete | **Open** (T048–T049 → carried fwd to 012 T061–T062) |
| 011-component-settings | 29 component settings: Hero, SBC, NewArrivals | 80/85 tasks | **Open** (T048–T052 → carried fwd to 012 T058–T062) |

---

## In-Progress Specification

### 012-plp-category-pages

| Phase | Status | Tasks |
|---|---|---|
| Phase 1: Setup (prereqs) | ⚠️ Tasks.md not updated — DONE per CODEX_HANDOFF | T001–T004 |
| Phase 2: CategoryHeader | ✅ COMPLETE (commit `8165388`) | T005–T025 (+10 settings, +18 tests) |
| Phase 3: Product Grid & Density | ✅ COMPLETE (session 16) | T026–T034 (+13 tests, +5 settings) |
| Phase 4: SubcatNav | ✅ COMPLETE (session 17) | T035–T042 (+18 tests, +7 settings) |
| Phase 5: FilterChips | ✅ COMPLETE (session 19 — audited + fixed in Phase 6) | T043–T048 (+12 tests, +3 settings) |
| Phase 6: Integration + Token Migration | ✅ COMPLETE (session 19) | T049–T052 (+9 integration tests) |
| Phase 7: Browser QA | ⬜ Not started (requires `pnpm dev`) | T053–T062 (+ 5 carry-forward from 010/011) |

> **FilterChips architecture fix (Phase 6 audit):** `appliedFilters` from `useAppliedFilters` is now the display source (not `location.searchStr`). `getSallaSDK()?.event.dispatch('salla-filters::changed', newFilters)` emitted on removal to keep `useAppliedFilters` in sync. Badge count also uses `appliedFilters`.

**Remaining work in 012:** Phase 7 Browser QA only (10 tasks T053–T062). Automation-complete.

---

## Homepage Component Inventory

### FORME-Custom Blocks (Fully Built)

| Component | Registry Key | Settings | Spec |
|---|---|---|---|
| HeroBlock | `home.forme-hero` | 6 settings + per-slide fields | 002+011 |
| ShopByCategory | `home.forme-shop-by-category` | 11 settings | 003+011 |
| NewArrivals | `home.forme-new-arrivals` | 12 settings | 004+011 |
| FaqBlock | `home.forme-faq` | — | 005 |
| PerksBlock | `home.forme-perks` | — | 006 |
| StoryBlock | `home.forme-story` | — | 007 |
| ReviewsBlock | `home.forme-customer-reviews` | — | 008 |
| LookbookBlock | `home.forme-lookbook` | — | 009 |
| PromoTilesBlock | `home.forme-promo-tiles` | 21 block + 20 per-tile (41 total) | 013 |

**twilight.json block count: 20 unique component entries.**
**Router registry keys: 28** (includes style variant aliases: `featured-products:style1/2/3`, `square-links`, and all FORME-custom keys).

### Engine Forks / Inherited Blocks

| Component | Registry Key | FORME Status |
|---|---|---|
| FeaturedProducts + 3 view-style variants | `home.featured-products`, `:style1/2/3` | Fork — renders FORME ProductCard; tabbed product collections use this |
| FeaturedProductsSpecialOffer | `home.featured-products-special-offer` | Fork |
| FeaturedProductsWithSpecialProduct | `home.featured-products-special-product` | Fork |
| FixedProducts | `home.fixed-products` | Fork |
| LatestProducts | `home.latest-products` | Fork |
| Brands | `home.brands` | Fork |
| CustomTestimonials | `home.custom-testimonials` | Fork |
| Blog | `home.blog` | Fork |
| EnhancedSlider | `home.enhanced-slider` | Fork |
| PhotosSlider | `home.photos-slider` | Fork |
| PhotosSliderWithText | `home.photos-slider-with-text` | Fork |
| SliderProductsWithHeader | `home.slider-products-with-header` | Fork |
| EnhancedSquareBanners | `home.enhanced-square-banners` | Fork |
| MainLinks | `home.main-links` + `home.square-links` (alias) | Fork |

> **Tabbed Product Collections** are served by `home.featured-products` (and its style1/2/3 variants), which support multiple tabs with per-tab product source (latest, top-selling, chosen, by category/tag). No separate "Tabbed Products" component is needed.

### Missing Homepage Blocks (Not Started)

| Block | Priority | Notes |
|---|---|---|
| Promotional Tiles | Medium | Promo banners/tiles; unique to FORME reference design |
| Newsletter Signup | Low-Medium | Salla email integration; fashion-critical |
| Social Gallery | Low | M7: static images, no Instagram API |

> **Coverage note:** Best Sellers, Discounted Products, and Featured Products are served by `home.featured-products` (tab-based source selector) and `home.forme-new-arrivals` (product source dropdown). No separate components needed.

---

## Storefront Pages Status

| Page | Status | Notes |
|---|---|---|
| Homepage | Partially implemented | Home blocks via registry; all 19 blocks registered |
| Product Detail | Implemented (fork) | Needs reference comparison |
| Category/PLP | Partially implemented | CategoryHeader done; Grid, SubcatNav, FilterChips pending (spec 012) |
| Cart | Fork exists | Needs FORME fidelity verification |
| Search | Engine-rendered | No FORME styling |
| Brands listing | Engine-rendered | No FORME styling |
| Account pages | Engine-rendered | M8: CSS/token-only approach |
| Blog | Engine-rendered | No FORME styling |
| Static | Implemented | `PageSingle.tsx` |
| Loyalty, Thank You | Engine-rendered | Low priority |

---

## Merchant Customization (twilight.json)

| Group | Settings count | Status |
|---|---|---|
| Global design tokens (palette, scheme, radius, spacing, animations) | 8 | ✓ Implemented |
| Header (layout, logo, scroll, scheme, colors, icons) | 22 | ✓ Implemented |
| Mobile navigation | 3 | ✓ Implemented |
| Announcement bar | 1 | ✓ Implemented |
| Product card | 3 | ✓ Implemented |
| Product page | 6 | ✓ Implemented |
| PLP breadcrumbs | 1 | ✓ Implemented |
| Misc (toast, squares, brands) | 3 | ✓ Implemented |
| Footer | 3 | ✓ Implemented |
| PLP Category Header | 10 | ✓ Implemented (spec 012 Phase 2) |
| Hero component | 6 | ✓ Implemented (spec 011) |
| ShopByCategory component | 11 | ✓ Implemented (spec 011) |
| NewArrivals component | 12 | ✓ Implemented (spec 011) |
| **Total real settings** | **67** | — |
| PLP Grid/Density (012 Phase 3) | 5 | ✅ Implemented |
| PLP SubcatNav (012 Phase 4) | 7 | ✅ Implemented |
| PLP FilterChips (012 Phase 5) | 3 | ✅ Implemented |
| **Total (all phases including 012)** | **~70** | — |

---

## Open Bugs and Blockers

### Marketplace Blockers (Hard)

| Blocker | Status |
|---|---|
| `twilight.json` name: still `"Salla React Draft"` | **NOT fixed** — M1 pending |
| `twilight.json` author_email: still `"support@salla.sa"` | **NOT fixed** — pending owner confirmation (M1) |
| `twilight.json` repository: still points to starter repo | **NOT fixed** — M1 pending |
| Hero preview image: contains female figure (Constitution Principle VIII) | Not fixed |
| Marketplace screenshots (min. 4, licensed) | Not created |

### Browser QA Carry-Forward (All Specs)

Total unique outstanding browser QA items: **144**

| Source | Items | Count |
|---|---|---|
| 001 Foundation | T044, T050, T055, T060, T064, T069 | 6 |
| 002 Hero | HQ01–HQ45 | 45 |
| 003 SBC | S008–S014 | 7 |
| 004 NewArrivals | P010–P016 | 7 |
| 005 FAQ | FA-QA01–FA-QA15 | 15 |
| 006 Perks | PK-QA01–PK-QA12 | 12 |
| 007 Story | ST-QA01–ST-QA14 | 14 |
| 008 Reviews | RV-QA01–RV-QA12 | 12 |
| 009 Lookbook | LK-QA01–LK-QA16 | 16 |
| 010/011 carry-fwd → 012 T058–T062 | Hero/SBC/NA/editor/quickstart | 5 |
| 012 Phase 7 (new PLP QA) | T053–T057 (some require Phases 3–5 first) | 5 |
| **Total** | | **144** |

> No browser QA from any specification has been executed. All items remain NOT RUN.

### Demo Store Fixture Gaps

| Fixture | Action needed |
|---|---|
| Active announcements (0 current) | Add 2+ in merchant dashboard |
| Tax number | Add in store settings |
| Pre-order product | Create one |
| Booking product | Create one |
| Product with no image | Create one |
| Menu item with image | Add via dashboard |
| Logo image | Upload a test logo |

---

## Next Recommended Task

**Spec 013 — Promotional Tiles Phase 3:** PromoTilesBlock.tsx (T014–T021) — awaiting Phase 2 approval.

**After spec 013 decisions confirmed:**
1. Write spec 013 and implement Promotional Tiles block.
2. Continue with Newsletter Signup (spec 014).
3. Begin browser QA cycle (requires `pnpm dev` and demo store fixtures — see `docs/FORME-TECHNICAL-BACKLOG.md` Group C).
