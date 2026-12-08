# FORME Storefront Foundation + Homepage Blocks — current handoff

**Updated:** 2026-12-08 (session 19 — 012 Phase 5–6: FilterChips + Integration)
**Branch:** `001-storefront-foundation`
**Latest commit:** see git log
**Push status:** pushed

---

## Automated check results (session 19 — 012 Phase 6, 2026-12-08)

| Check | Result |
|---|---|
| `pnpm typecheck` | ✓ 0 errors |
| `pnpm test` | ✓ **1344/1344** across 88 files (+12 FilterChips +9 integration) |
| `pnpm build` | ✓ clean |
| `pnpm check:manifest` | ✓ 0 errors, 0 warnings |
| `git diff --check` | ✓ no whitespace errors |

---

## 012 PLP Category Pages — Phases 1–6 Automation-Complete (Phase 7 Browser QA pending)

### Phase 6: Integration + Token Migration (T049–T052)

**FilterChips architecture fix (pre-Phase-6 audit):**
- Defect 1 (display): `location.searchStr` doesn't update on `<salla-filters>` pushState → chips wouldn't show after filter selection. Fix: `FilterChips` now receives `appliedFilters` from `useAppliedFilters` as a prop — this IS kept in sync via `salla-filters::changed`.
- Defect 2 (removal): after navigate to remove a chip, `useAppliedFilters` retained stale state → products didn't update. Fix: `FilterChips` emits `getSallaSDK()?.event.dispatch('salla-filters::changed', newFilters)` before navigate — same mechanism `<salla-filters>` uses.
- Defect 3 (badge count): `activeFilterCount` used `parseFiltersFromSearch(location.searchStr)` → stale on pushState. Fix: now uses `appliedFilters` object directly.

**Token migration (T049):**
- `bg-white` → `var(--forme-bg)` in toolbar + sticky wrapper
- `border-gray-100/200` → `var(--forme-border)` in toolbar dividers, filter menu, list card
- `text-gray-400/700` → `var(--forme-muted)` / `var(--forme-text)` in all toolbar elements
- Badge: `--forme-primary/fg` (invalid) → `--forme-accent` / `--forme-on-accent`
- `.fchip` borders/bg: removed hardcoded hex fallbacks → pure FORME tokens (dark mode safe)

**Integration tests (T050):** `tests/integration/012-plp-integration.test.tsx` — 9 tests covering backward compat, category isolation, safe defaults, FilterChips from appliedFilters, RTL.

### Phase 5: Filter Chips (T043–T048) ✅

- `FilterChips.tsx`: reads `appliedFilters` (from `useAppliedFilters`), resolves labels from `Filter[]`, × and clear-all via `navigate` + `salla-filters::changed` emit
- 3 settings: `plp_show_filter_chips`, `plp_show_clear_all`, `plp_show_filter_count_badge`
- Badge on CatalogToolbar desktop+mobile filter buttons
- 12 unit tests in `FilterChips.test.tsx`

### Phase 4 Complete (unchanged)

### Outstanding (Phase 7 only):
- **T053–T057**: 012 Browser QA (CategoryHeader, SubcatNav, Grid, FilterChips, Tokens) — requires `pnpm dev`
- **T058–T062**: Carry-forward Browser QA from 011/010

---

## 012 PLP Category Pages — Phase 4 Complete (superseded by Phase 6 above)

### Phase 4: Subcategory Navigation (T035–T042)
- **twilight.json**: +8 entries (1 section title + 7 settings): `plp_show_subcategories`, `plp_subcats_layout`, `plp_subcats_image_fit`, `plp_subcats_desktop_cols`, `plp_subcats_show_products`, `plp_subcats_heading`, `plp_subcats_bg_color`
- **SubcatNav.tsx** (NEW): 4 layouts (pills/circles/squares/text), horizontal scroll default, grid on desktop when cols≠auto, heading/bgColor optional, placeholder for missing images in visual layouts
- **product-list.scss**: ~110 lines of subcats CSS — `.plp-subcats-wrap`, `.subcats`, layout modifiers (circles=50% radius; squares=FORME radius), grid mode `.subcats--grid-cols`, placeholder `.subcats__img-placeholder`
- **ProductListPage.tsx**: SubcatNav integrated after CategoryHeader; `hideProducts` logic for `plp_subcats_show_products: hide_when_subcats`; subcategories derived from `source.entity.sub_categories ?? items`
- **locales**: +1 key each in ar.json + en.json (`blocks.catalog.subcats_label`)
- **Tests**: `tests/components/product/SubcatNav.test.tsx` — 18 tests

### Implementation notes:
- `showSubcats` reads `plp_show_subcategories !== false`; SubcatNav itself returns null when `subcategories.length === 0` (double guard)
- `hideProducts = subcatsShowProducts === 'hide_when_subcats' && subcategories.length > 0` → conditional render of CatalogGrid (`{!hideProducts && <CatalogGrid …/>}`)
- Grid mode on desktop: `subcats--grid-cols` class + `--subcats-cols: N` inline style; mobile always scrolls
- bgColor → `--plp-subcats-bg` CSS var on `.plp-subcats-wrap`; null = no inline style
- `data-testid="subcat-nav"` on wrapper and `data-testid="subcat-heading"` on `<h2>` for testability
- ProductListPage test updated: SubcatNav is mocked (returns null) to avoid circular complexity

### Outstanding (Phase 5–7 not started):
- Phase 5: FilterChips (3 settings, T043–T048) — ~10 new tests
- Phase 6: Integration + Token Migration (T049–T052)
- Phase 7: Browser QA (T053–T062, includes carry-forwards from 010/011)

---

## 012 PLP Category Pages — Phase 3 Complete

### Phase 3: Product Grid & Density (T026–T034)
- **twilight.json**: +6 entries (1 section title + 5 settings): `plp_desktop_columns`, `plp_tablet_columns`, `plp_mobile_columns`, `plp_show_density_controls`, `plp_enable_list_view`
- **product-list.scss**: CSS var-based grid rules added for `.s-products-list-vertical-cards` (3 breakpoints); `s-products-list-cols-5` preserved for backward compat
- **ProductListPage.tsx**: `Density` type, `usePref<Density>('catalog-density')`, `effectiveDesktopCols` (compact adds +1 capped at 5), `colsStyle` on container div, density buttons in CatalogToolbar, list view button conditional on `plp_enable_list_view`
- **locales**: +3 keys each in ar.json + en.json (`blocks.catalog.density`, `.density_comfortable`, `.density_compact`)
- **Tests**: `tests/components/product/ProductListPage.test.tsx` created — 13 tests

### Implementation notes:
- CSS vars `--plp-cols-desktop/tablet/mobile` applied as inline style on `data-testid="plp-container"` outer div; they cascade into `.s-products-list-wrapper`
- `merchantHasColsSet` flag: when merchant explicitly sets columns, `s-products-list-cols-5` class is NOT added → CSS var takes precedence
- Density: comfortable = merchant setting; compact = +1 col on desktop (capped at 5); tablet and mobile unchanged
- List view button: hidden by default (`plp_enable_list_view: false`); `data-testid="list-view-btn"` for testability
- SSR-safe: `usePref` reads localStorage only in `useEffect` after mount (same pattern as existing `view` and `filtersHidden`)

### Outstanding (Phase 4–7 not started):
- Phase 4: SubcatNav (7 settings, T035–T042+T035b+T035c) — ~12 new tests
- Phase 5: FilterChips (3 settings, T043–T048) — ~10 new tests
- Phase 6: Integration + Token Migration (T049–T052)
- Phase 7: Browser QA (T053–T062)

---

## 012 PLP Category Pages — Phase 1–2 Complete

### Planning (committed 223e028):
- spec.md: 4 feature groups, FR-S08/FR-S09 added (subcats heading + bg color)
- plan.md, data-model.md, tasks.md: 25 settings, 64 tasks
- contracts/settings-012.md: all 25 setting contracts
- quickstart.md: 10 QA scenarios
- analysis.md: full consistency audit

### CategoryHeader (Phase 2):
- **twilight.json**: +10 settings in "صفحة الفئات / القوائم" section (10 for Category Header)
- **app/components/product/CategoryHeader.tsx**: NEW — 3 layouts (banner/compact/text), fallback, overlay, scheme, focal, dvh/vh
- **app/styles/04-components/product-list.scss**: CSS rules for `.plp-banner`, `.plp-head`, `.plp-overlay`, `.plp-head--compact`, `.plp-head--text`
- **app/components/product/ProductListPage.tsx**: CategoryHeader integrated above BrandHeader

### Implementation notes:
- Settings read via `themeSettings = theme?.settings as Record<string, unknown>` (same pattern as HeroBlock/NewArrivals)
- DVH support: `@supports not (height: 1dvh)` fallback to `vh`
- `source.type !== 'categories'` → returns null (no impact on /products, /search, /brands)
- Existing breadcrumb setting (`product_index_show_breadcrumbs`) unchanged

### Outstanding (Phase 3–7 not started):
- Phase 3: Product Grid & Density (5 settings, T026–T034)
- Phase 4: SubcatNav (7 settings, T035–T042+T035b+T035c)
- Phase 5: FilterChips (3 settings, T043–T048)
- Phase 6: Integration + Token Migration
- Phase 7: Browser QA (T053–T062)

### Browser QA carry-forward (5 tasks — requires pnpm dev):
- 012-T058 ← 011-T048: Hero settings browser QA
- 012-T059 ← 011-T049: ShopByCategory browser QA
- 012-T060 ← 011-T050: NewArrivals browser QA
- 012-T061 ← 011-T051 ← 010-T048: Theme editor settings display
- 012-T062 ← 011-T052 ← 010-T049: quickstart.md scenarios 1–8

---

## 011 Component Settings — NewArrivals (Phase 5) + Integration (Phase 6) — ✅ COMPLETE

### NA: All 12 settings implemented:
- **na_layout**: carousel(default)/grid — grid uses `.forme-na__grid-track` CSS grid; carousel preserves existing ScrollCarousel
- **na_columns_desktop/tablet/mobile**: CSS vars `--na-cols`/`--na-cols-tablet`/`--na-cols-mobile` with `forme-na--custom-cols` override class (backward-safe: existing hardcoded widths unchanged when unset)
- **na_autoplay**: respects `forme_animations` global kill-switch + `prefers-reduced-motion` via ScrollCarousel; carousel only
- **na_show_arrows**: `forme-na--no-arrows` → `.scroll-carousel__nav { display: none }`; CarouselDots auto-managed
- **na_scheme**: inherit/light/dark via `forme-scheme-*` class
- **na_card_img_ratio**: `forme-na--ratio-*` class (scoped to avoid cascade conflict with product.scss)
- **na_bg_color / na_heading_color / na_description_color**: CSS custom property inline styles
- **na_spacing**: `--na-section` from SPACING_MAP

### FR-N12 auto-destination:
When `display_all_url` is unset, sources auto-link to canonical destinations:
`latest`/`best_selling`/`sales`/`top-rated`/`offers` → `/products`, `brands` → `/brands`.
`selected`, `categories`, `tags` → no auto-link (no universal destination).

### Product source verification:
All 9 approved sources confirmed in `ProductsListSource` type. Runtime retrieval behavior for non-`latest` sources requires browser/live-store QA (pending T048–T050).

### Pagination dots:
`CarouselDots` auto-hides when all slides fit — no separate merchant toggle needed.

### Integration (Phase 6):
7 cross-component tests in `tests/integration/011-component-settings.test.tsx` — G4 coexistence, backward compat, scheme scoping, instance isolation.

### Files changed in this session:
- `twilight.json` — +12 NA fields (with static title dividers + conditions on na_autoplay)
- `app/styles/04-components/home-blocks.scss` — NA modifier CSS (~50 lines)
- `app/components/home/NewArrivals.tsx` — full rewrite (172 lines)
- `tests/components/home/NewArrivals.test.tsx` — +41 tests (140→184 total)
- `tests/integration/011-component-settings.test.tsx` — created, 7 tests
- `specs/011-component-settings/tasks.md` — T035–T047 marked complete

### Spec 011 — Implementation status (مُطابَق):
- **Automated**: 80 of 85 tasks complete (T001–T047). 1274 tests pass.
- **Browser QA pending**: T048–T052 (5 tasks, requires `pnpm dev` + demo store)
- **Settings count confirmed**: 4 Hero block + 2 Hero per-slide + 11 SBC + 12 NA = **29 total** ✓
  (Earlier report said "Hero: 6+2=8" — arithmetic error; correct is 4+2=6)
- **Pagination**: CarouselDots auto-hides when all slides fit — no merchant toggle approved/needed
- **G4 fix**: Confirmed in HeroBlock.tsx + T045 regression test in integration suite
- **FORME-MASTER-PLAN.md**: Does not exist; CODEX_HANDOFF.md is the authoritative state document
- **Not fully verified**: spec 011 is NOT marked done until browser QA is complete

---

## 011 Component Settings — ShopByCategory (Phases 4+4B) — ✅ COMPLETE

### Implemented settings (all 11):
- **sbc_layout**: asymmetric(default)/uniform/carousel — modifier class + ScrollCarousel for carousel mode
- **sbc_columns_desktop**: 2/3(default)/4/5 — `--sbc-cols` inline style (uniform only, conditional in editor)
- **sbc_mobile_layout**: carousel(default)/grid — `forme-sbc--m-grid` modifier class
- **sbc_image_fit**: cover(default)/contain — `forme-sbc--contain` modifier class
- **sbc_show_count**: boolean (default: true) — conditional render of `.forme-sbc__meta`
- **sbc_scheme**: inherit(default)/light/dark — `forme-scheme-dark`/`forme-scheme-light` class
- **sbc_bg_color**: optional color → `--sbc-bg` inline style
- **sbc_heading_color**: optional color → `--sbc-heading-color` inline style
- **sbc_text_color**: optional color → `--sbc-text-color` inline style
- **sbc_spacing**: inherit(default)/compact/default/spacious → `--sbc-section` inline style
- **sbc_radius**: inherit(default)/sharp/subtle/soft/rounded/extra-rounded → `--sbc-radius` inline style

### Technical notes:
- SPACING_MAP and RADIUS_MAP exported from formePalette.ts (previously private constants)
- Carousel mode: `ScrollCarousel` with heading passthrough; `forme-sbc__slide` items
- Uniform mode: CSS grid with slot neutralization (all --a/--b/--c/--d/--e → auto); aspect-ratio: 4/3 cards
- Mobile grid override: `.forme-sbc--m-grid` forces 2-col CSS grid at ≤ 480px breakpoint
- Background color applies on `.forme-sbc` div (content-width area)
- All inline styles absent when settings are unset → zero visual regression

### Files changed in this session:
- `twilight.json` — +11 SBC fields (with static title dividers + conditions on sbc_columns_desktop)
- `app/lib/formePalette.ts` — SPACING_MAP + RADIUS_MAP exported
- `app/styles/04-components/home-blocks.scss` — SBC modifier CSS (~90 lines)
- `app/components/home/ShopByCategory.tsx` — full rewrite (177 lines)
- `specs/011-component-settings/tasks.md` — T026–T034, T053–T070 marked complete
- `tests/components/home/ShopByCategory.test.tsx` — +38 tests (146→176 tests total in file)

### Outstanding browser QA (this session):
- T049: SBC layout variants, image fit, scheme, colors (requires `pnpm dev`)

---

## 011 Component Settings — Hero (Phases 1–3) — ✅ COMPLETE

### Planning corrections completed:
- **data-model.md**: Full rewrite — all 29 settings documented with complete inheritance rules and backward compat
- **quickstart.md**: Added scenarios 10–18 (SBC layouts, NA layouts, colors, spacing, arrows)
- **contracts/settings-011.md**: Added `na_show_arrows` as the 29th setting
- **tasks.md**: Added T035f (`na_show_arrows` twilight.json) and T040c (CSS), T042d (test)

### Count discrepancy resolved:
29th setting = `na_show_arrows` boolean — merchant control over carousel navigation arrows. The contracts previously listed 28; this brings the total to 29 as specified in SC-004.

### Product source picker verified:
`ProductsListSource` type (engine v1.0.228) includes all 9 approved sources: latest, best_selling, sales, top-rated, categories, selected, brands, tags, offers. ✓

### Hero implementation — 6 new settings:
- **hero_height_desktop**: original(default)/compact(60vh)/medium(75vh)/full(100dvh) — via `--hero-height` CSS variable
- **hero_height_mobile**: original(default)/compact(55svh)/medium(70svh)/full(100dvh) — svh with vh fallback
- **hero_mobile_align**: start(default)/center/end — logical CSS on `.hero__copy` at ≤1023px
- **hero_cta2_style**: outline(default)/solid/text-link — modifier classes on `.btn--hero-ghost`
- **slides.desktop_focal**: 9 physical presets → `--focal-x`/`--focal-y` inline CSS vars on slide
- **slides.mobile_focal**: 9 presets + inherit-desktop(default) → `--focal-m-x`/`--focal-m-y` vars

### Files changed in this session:
- `twilight.json` — +4 hero block-level fields + +2 per-slide focal fields
- `app/styles/04-components/hero.scss` — height var, height modifiers (desktop+mobile), mobile align, CTA2 styles, focal point CSS vars (2 rules)
- `app/components/home/HeroBlock.tsx` — FOCAL_MAP, HeroSlide interface (desktop_focal/mobile_focal), HeroBlockProps (new fields), logic in HeroBlock() and slides.map()
- `specs/011-component-settings/data-model.md` — full rewrite
- `specs/011-component-settings/quickstart.md` — +9 QA scenarios
- `specs/011-component-settings/contracts/settings-011.md` — +na_show_arrows
- `specs/011-component-settings/tasks.md` — T001–T025 marked complete; T035f/T040c/T042d added
- `tests/components/home/HeroBlock.test.tsx` — +30 tests (phases 2+3)

### Outstanding browser QA (this session):
- T048: Hero height/align/CTA2/focal — browser verification required (`pnpm dev`)

### Outstanding (next session — SBC + NA phases):
- Phase 4 (SBC core): T026–T034
- Phase 4B (SBC expanded): T053–T070
- Phase 5 (NA full): T035–T044b (incl. T035f `na_show_arrows`)
- Phase 6 (Integration): T045–T047

---

---

## 010 Theme Settings — implementation status (sessions 7–9)

### Phase 1 (Setup): T001–T003 — ✅ complete
### Phase 2 (Foundational): T004–T007 — ✅ complete
### Phase 3 (US1 — Global Design Tokens): T008–T015 — ✅ complete (commit aa96149)

### Phase 4 (US2 — Header Logo): T016–T021 — ✅ complete
- Logo section refactored: `.site-header__logo-wrap` with `.header-logo--default/dark/transparent`
- All logos carry explicit `width`/`height` (CLS prevention)
- CSS: logo widths from `--forme-logo-max-width` token; alternates opacity-switched
- twilight.json: `header_logo_width`, `header_logo_width_mobile`, `header_logo_dark`, `header_logo_transparent`

### Phase 5 (US3 — Scroll Behavior): T022–T029 — ✅ complete
- `resolveScrollMode()` in formePalette.ts with `header_is_sticky` backward compat
- Header.tsx: viewport detection, smart-hide with navOpen/search guards
- ThemeLayout.tsx: `header-compact-on-scroll`, `header-smart-hide`, `header-full-width`, `header-shadow` body classes
- CSS: compact height reduction; smart-hide translateY(-100%); full-width; shadow
- **FORME default**: explicit `static` — backward compat via `resolveScrollMode(undefined, header_is_sticky)`:
  - `header_is_sticky: true` (existing merchant setting) → resolves to `sticky` ✅ no regression
  - `header_is_sticky: false` / absent → resolves to `static` ✅ matches FORME baseline
- twilight.json: `header_scroll_desktop`, `header_scroll_mobile`

### Phase 6 (US4 — Header Appearance): T030–T035 — ✅ complete
- Header.tsx: `header_scheme` → `forme-scheme-dark/light` on `<header>`; cart icon variant
- CSS: `--forme-header-bg/text/border` tokens on `.site-header__bar` with dark variants
- twilight.json: `header_full_width`, `header_bg/text/border_color` (×2), `header_cart_icon`, `header_show_shadow`

### Phase 7 (US5 — Footer): T036–T040 — ✅ complete (session 9)
- **Footer.tsx**: imports `resolveScheme` from formePalette; uses `resolveScheme(footer_scheme, footer_is_dark)` instead of raw `isDark`; applies `forme-scheme-dark/light` class (instead of old `store-footer--dark/light`); `showWatermark = footer_show_watermark !== false` gates watermark div
- **twilight.json**: added `footer_show_watermark` (boolean, default: true, footer group)
- **Backward compat**: `footer_is_dark: true` → `resolveScheme(undefined, true)` = `'dark'` → `forme-scheme-light` ✅
- **Tests**: 11 new tests (T036/T037); existing T056 tests updated to `forme-scheme-*` class names

### Phase 8 (US6 — Cross-setting): T041–T045 — ✅ complete (session 9)
- **tests/integration/010-cross-settings.test.tsx** created (new file, 82 integration test file)
- T041: Cross-setting scheme composition (global+section schemes, body class combinations)
- T042: Backward compat regression (pre-010 merchant configs produce no new body classes)
- T042b: WCAG AA for all 6 palettes × 2 schemes (12 combination assertions + custom palette)
- T043/T044 (resolveScheme/resolveScrollMode edge cases): implemented in session 8

### Phase 9 (Polish): T046–T050 — ✅ documentation complete; browser QA blocked
- **docs/FORME-THEME-SETTINGS-ARCHITECTURE.md**: updated to v2.0 — Appendix A lists all 23 implemented settings with consuming components
- **docs/merchant-customization-audit.md**: Phase 010 note added
- **CODEX_HANDOFF.md**: this document
- **specs/010-theme-settings/tasks.md**: browser QA tasks T048/T049 remain pending (need `pnpm dev`)

### UX Remediation (010 follow-up): ✅ complete (session 10)

**Batch 1 — Manifest organization:**
- `twilight.json` completely reorganized into 11 merchant-facing categories (86 entries: 57 functional + 29 static)
- Inline HTML removed from static entries → plain `static/title`, `static/description`, `static/line`
- 5 new conditional visibility rules: `forme_color_*` fields conditioned on `forme_palette=custom`; `forme_color_accent` also on `forme_accent_source=palette`; `important_links` conditioned on `header_layout=default`; `product_card_img_ratio` conditioned on `product_card_layout=vertical`
- Arabic labels/descriptions improved throughout (see architecture doc Appendix A)
- Legacy settings (`header_is_sticky`, `topnav_is_dark`, `footer_is_dark`) kept visible at section ends with compatibility notes

**Batch 2 — Legacy hiding conclusion:**
- No safe, documented mechanism exists for hiding legacy boolean settings without risking value loss
- Kept visible with descriptive legacy labels and static/description explanatory notes

**Batch 3 — Independent icon colors:**
- NEW `header_icon_color` (light) + `header_icon_color_dark` (dark) added to twilight.json, formePalette.ts, header.scss
- CSS tokens `--forme-header-icon` and `--forme-header-icon-dark` output by `formeLayoutCss()`
- header.scss: new rules targeting `.header-action svg` stroke and `i` color within the bar
- Fallback: unset token → `currentColor` → inherits text color → zero change for existing stores
- 5 new tests in `tests/lib/formePalette.test.ts`
- Contract updated in `specs/010-theme-settings/contracts/theme-settings-010.md`

**Batch 4 — imageZoom restoration:**
- `ProductGallery.tsx`: reads `theme.settings?.imageZoom === true`; gates `fslightbox` load; renders slides as `<div>` (no zoom) or `<a data-fslightbox>` (zoom on)
- Native app gallery unaffected (uses `onClickCapture` path)
- 4 new tests; existing tests updated with `beforeEach` to set `imageZoom=true` where fslightbox behavior is tested
- Contract updated in `specs/010-theme-settings/contracts/theme-settings-010.md`

## Browser-only QA tasks outstanding for 010

All browser QA requires `pnpm dev` + demo store. Cannot be verified from code alone.

| Task | What to verify |
|---|---|
| T048 | Theme editor shows all 23 settings with correct Arabic labels/descriptions, in correct groups |
| T049 | quickstart.md scenarios 1–8: logo sizes, scroll modes, dark scheme, cart icon, watermark |
| Logo QA | Dark logo switches in dark mode; transparent logo shows over hero at position 0; no CLS |
| Scroll QA | Smart-hide interaction guards (nav drawer, search); compact height; full-width stretch |
| Color QA | Custom header bg/text/border render correctly; auto-contrast fallback works (WCAG AA) |
| Footer QA | `footer_show_watermark: false` removes watermark with no empty space; `footer_scheme: dark` applies dark scheme |

---

## Implemented blocks (all sessions to date)

### Block 001 — Storefront Foundation (`specs/001-storefront-foundation/`)

Header, footer, mobile nav, product card, design token system, palette presets, merchant settings.
65/71 tasks complete; 6 browser-only tasks open (T044/T050/T055/T060/T064/T069).

### Block 002 — Hero Carousel (`home.forme-hero`)

**Files:** `app/components/home/HeroBlock.tsx`, `app/styles/04-components/hero.scss`
**Tests:** `HeroBlock.test.tsx` (H001–H016, automated)
**QA open:** HQ01–HQ45 (manual browser)

### Block 003 — Shop by Category (`home.forme-shop-by-category`)

**Files:** `app/components/home/ShopByCategory.tsx`
**Tests:** `ShopByCategory.test.tsx` (14 tests)
**QA open:** S008–S014 (manual browser)

### Block 004 — New Arrivals Carousel (`home.forme-new-arrivals`)

**Files:** `app/components/home/NewArrivals.tsx`, `app/components/common/ScrollCarousel.tsx`
**Tests:** `NewArrivals.test.tsx` (8 tests) + 4 `ScrollCarousel` tests
**QA open:** P010–P016 (manual browser)

### Block 005 — FAQ Accordion (`home.forme-faq`) ← NEW in session 4

**Files:**
- `app/components/home/FaqBlock.tsx`
- `app/styles/04-components/_faq.scss`
- `specs/005-faq-accordion/spec.md`, `plan.md`, `tasks.md`
- `tests/components/home/FaqBlock.test.tsx` (21 tests, all pass)

**Key implementation details:**
- `collection` field (1–20 Q&A items), plain text
- Two layout variants: `split` (sticky head + accordion, default) / `stacked` (head above list)
- Single-open accordion, first item open by default
- CSS `grid-template-rows: 0fr → 1fr` transition
- Circle +/— icon (pseudo-element, fills with `--forme-accent` when open)
- JSON-LD `FAQPage` structured data embedded server-side
- Multiple instances supported (independent state)
- RTL: `text-align: start`, `padding-inline-end`
- G4 + `prefers-reduced-motion` suppression
- Commits: `57ea835` (implementation) + `48fcc81` (verification)

**Merchant settings (block-level fields):**

| Field | Type | Required | Default |
|---|---|---|---|
| `layout` | dropdown-list | no | `split` |
| `eyebrow` | text | no | — |
| `title` | text | no | locale default |
| `lede` | textarea | no | — |
| `cta_text` | text | no | — |
| `cta_url` | url | no | — |
| `items` | collection (1–20) | yes | 3 sample Q&As |
| `items.question` | text (max 160) | yes | — |
| `items.answer` | textarea (max 600) | yes | — |

**QA open:** FA-QA01–FA-QA15 (manual browser — all marked open in tasks.md)

---

### Block 008 — Customer Reviews (`home.forme-customer-reviews`) ← NEW in session 6

**Files:**
- `app/components/home/ReviewsBlock.tsx`
- `app/styles/04-components/_reviews-block.scss`
- `specs/008-customer-reviews/spec.md`, `plan.md`, `tasks.md`
- `tests/components/home/ReviewsBlock.test.tsx` (25 tests, all pass)

**Key implementation details:**
- Merchant-managed collection (1–4 items) — native `salla-reviews` researched but limited fields
- 4-column CSS grid desktop → 2-col tablet → horizontal scroll mobile
- Inline SVG stars (N filled / 5-N unfilled) based on `items.stars` dropdown
- Aggregate rating row: merchant-entered number + stars + optional label
- Full card: text, stars, name, avatar/initial fallback, optional product, optional verified badge
- Optional footer note below grid
- RTL-safe: `border-inline-start` for card separators
- File named `_reviews-block.scss` to avoid collision with existing `reviews.scss`
- Commit: `d3bd608`

**QA open:** RV-QA01–RV-QA12 (manual browser)

---

### Block 007 — Story Section (`home.forme-story`) ← NEW in session 5

**Files:**
- `app/components/home/StoryBlock.tsx`
- `app/styles/04-components/_story.scss`
- `specs/007-story-section/spec.md`, `plan.md`, `tasks.md`
- `tests/components/home/StoryBlock.test.tsx` (25 tests, all pass)

**Key implementation details:**
- Image (required, 6:7 aspect) + optional direct video URL (MP4/WebM)
- Focal point dropdown: top/center/bottom → `object-position`
- Optional tag chip on image (`inset-inline-start`, RTL-safe)
- 12-column grid: media cols 1–7, copy cols 9–12 (desktop)
- Tablet: 50/50, numbered list hidden; Mobile: stacked, 4:5 aspect
- Numbered list: collection (1–5 items), auto-numbered `01/02/03`
- Scroll-reveal: `IntersectionObserver` + React state (not `classList`) — `no-manual-dom` compliant
- `useMotionAllowed` integration (G4 + prefers-reduced-motion)
- Single CTA (btn--primary), both fields required to show
- Commit: `764c787`

**QA open:** ST-QA01–ST-QA14 (manual browser)

---

### Block 006 — Benefits & Perks (`home.forme-perks`) ← NEW in session 4

**Files:**
- `app/components/home/PerksBlock.tsx`
- `app/styles/04-components/_perks.scss`
- `specs/006-perks-block/spec.md`, `plan.md`, `tasks.md`
- `tests/components/home/PerksBlock.test.tsx` (18 tests, all pass)

**Key implementation details:**
- `collection` field (1–8 items, default 4)
- Auto-columns: `min(item_count, 4)` on desktop → 2-col tablet → 1-col mobile
- Icon: `sicon-` font icon (required), fallback `sicon-star`
- Optional `url` per item — when set, entire perk card becomes an `<a>`
- Bordered strip: `border-top/bottom: 1px solid var(--forme-border)`
- Icon circle: 48px desktop / 40px mobile, `--forme-alt` background, `--forme-accent-text` color
- Trust strip with no section heading (pure visual trust signal)
- Multiple instances supported
- Commit: `b1e3bf6`

**Merchant settings (block-level fields):**

| Field | Type | Required | Default |
|---|---|---|---|
| `items` | collection (1–8) | yes | 4 sample perks |
| `items.icon` | icon | yes | `sicon-star` |
| `items.title` | text (max 60) | yes | — |
| `items.description` | text (max 120) | no | — |
| `items.url` | url | no | — |

**QA open:** PK-QA01–PK-QA12 (manual browser — all marked open in tasks.md)

---

## Test count progression

| Session | Tests | Files |
|---|---|---|
| Session 1 | 790 | — |
| Session 2 | 852 → 879 (corrected) | 76 |
| Session 3 | 879 | 76 |
| Session 4 | 918 | 78 |
| Session 5 | 943 | 79 |

New tests session 4: 21 (FAQ) + 18 (Perks) = 39
New tests session 5: 25 (Story) = 25
New tests session 6: 25 (Customer Reviews) = **25**

---

## twilight.json components (current state)

| Key | Path | Added |
|---|---|---|
| `d4e7f2a1-...` | `home.forme-hero` | Session 2 |
| `f3a1b2c4-...` | `home.forme-shop-by-category` | Session 3 |
| `a1b2c3d4-...` | `home.forme-new-arrivals` | Session 3 |
| `52ba4d44-...` | `home.forme-faq` | Session 4 |
| `ec3892e7-...` | `home.forme-perks` | Session 4 |
| `81b1146a-...` | `home.forme-story` | Session 5 |
| `be5f04ca-...` | `home.forme-customer-reviews` | Session 6 |

Plus 4 engine-managed blocks (enhanced-slider, photos-slider, etc.)

---

## Open browser-only QA tasks (all require `pnpm dev` + demo store)

### Foundation (001)

| Task | What is still needed |
|---|---|
| T044 | ≥ 2 active announcements; `header_layout: default` mega-menu Tab/Escape; sticky scroll; signed-in wishlist badge |
| T050 | `mobile_bottom_nav: false` variant |
| T055 | Signed-in flow: wishlist count, language/currency switchers |
| T060 | `footer_is_dark: false`; footer 390px + no bottom bar; inSheet widgets |
| T064 | Full 6-preset + custom-colour matrix in theme editor |
| T069 | Browser 200% zoom; independent axe run; CLS measurement; design checklist screenshots |

### New Arrivals carousel (004)

P010–P016: Add `forme-new-arrivals` to demo store homepage; verify carousel widths, progress bar,
ProductCard, alt background, theme editor.

### Shop by Category (003)

S008–S014: Add `forme-shop-by-category` to demo store homepage; verify grid at all widths,
hover, tablet, mobile, preset matrix, theme editor.

### FAQ Accordion (005)

FA-QA01–FA-QA15: defined in `specs/005-faq-accordion/plan.md` §"Browser / manual QA".

### Benefits & Perks (006)

PK-QA01–PK-QA12: defined in `specs/006-perks-block/plan.md` §"Browser / manual QA".

### Story Section (007)

ST-QA01–ST-QA14: defined in `specs/007-story-section/plan.md` §"Browser / manual QA".

### Customer Reviews (008)

RV-QA01–RV-QA12: defined in `specs/008-customer-reviews/plan.md` §"Browser / manual QA".

---

## Release blockers

1. **twilight.json metadata:** `name = "Salla React Draft"`, `author_email = "support@salla.sa"`,
   `repository = "https://github.com/SallaApp/theme-raed-react"` — all still placeholder values.
   Must be corrected (Phase 1A) before any partner preview or Marketplace submission.
2. **Hero preview image:** background female figure in preview content — Constitution Principle VIII.
3. **No licensed Marketplace screenshots** (Phase 8).
4. **5 unbuilt reference sections** still not started: Lookbook, Social Gallery, Newsletter,
   Promotional Tiles; Customer Reviews (partial fork exists). FAQ, Perks, Story = 3 done in Phase 6.

---

## Exact next actions

**Immediate (before any new feature work):**
1. ✅ Push all local commits to `origin/001-storefront-foundation` — this checkpoint.

**Browser QA (requires `pnpm dev` + demo store):**
2. Add `forme-faq` block to the demo store homepage and run FA-QA01–FA-QA15.
3. Add `forme-perks` block to the demo store homepage and run PK-QA01–PK-QA12.
4. While in editor: also complete T044, T050, T055, T060, T064, T069 (Foundation), S008–S014 (SBC), P010–P016 (New Arrivals).

**Next planned features (Phase 6, in priority order):**
5. `009-lookbook` — shoppable image with hotspots (planning in progress)
6. `008-lookbook` — shoppable image with hotspots (complex)
7. `009-customer-reviews` — existing partial fork (`CustomTestimonials.tsx`) needs FORME styling
8. Remaining: Newsletter, Promotional Tiles, Social Gallery

**Do not start any new feature before completing the browser QA tasks above.**
