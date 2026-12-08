# Tasks: 012 — PLP Category Pages

**Spec**: spec.md | **Plan**: plan.md | **Contracts**: contracts/settings-012.md

---

## Phase 1: Setup (Read-only prereqs)

- [x] T001 Read `app/components/product/ProductListPage.tsx` كاملاً — تأكيد بنية CatalogToolbar وCatalogGrid قبل أي تعديل
- [x] T002 [P] Read `app/styles/04-components/product-list.scss` — تحديد نقاط إضافة CSS Rules
- [x] T003 [P] Read `.s-products-list-wrapper` rules في `product.scss` — تأكيد grid rules الحالية
- [x] T004 [P] Read قسم المنتجات في `twilight.json` — تأكيد موضع الإضافة

**Checkpoint**: ✅ جميع نقاط التوسيع مؤكَّدة (commit 8165388).

---

## Phase 2: Category Header (FR-H01–FR-H12)

### 2A. twilight.json

- [x] T005 Add قسم static title "صفحة الفئات / القوائم" إلى twilight.json
- [x] T006 [P] Add `plp_category_header_layout` dropdown — contracts §plp_category_header_layout
- [x] T007 [P] Add `plp_banner_height_desktop` dropdown — مشروط: plp_category_header_layout=banner
- [x] T008 [P] Add `plp_banner_height_mobile` dropdown — مشروط: plp_category_header_layout=banner
- [x] T009 [P] Add `plp_banner_image_fit` dropdown — مشروط: banner
- [x] T010 [P] Add `plp_banner_focal_x` + `plp_banner_focal_y` — مشروط: banner
- [x] T011 [P] Add `plp_show_category_description` boolean
- [x] T012 [P] Add `plp_banner_overlay` boolean — مشروط: banner
- [x] T013 [P] Add `plp_banner_overlay_opacity` number — مشروط: banner + overlay
- [x] T014 [P] Add `plp_category_header_scheme` dropdown
- [x] T015 Run `pnpm check:manifest` — 0 errors

### 2B. CategoryHeader.tsx (جديد)

- [x] T016 Create `app/components/product/CategoryHeader.tsx` — 3 modes (banner/compact/text) + fallback
  - Props: `source`, `layout`, `showDescription`, `overlay`, `overlayOpacity`, `scheme`, `imageFit`, `focalX`, `focalY`, `bannerHeightDesktop`, `bannerHeightMobile`
  - Mode banner + !image → mode text (fallback)
  - overlay → `<div class="plp-overlay">` بـ `--plp-overlay-opacity`
  - scheme → `forme-scheme-dark/light` على `.plp-head-wrap`
  - صورة focal → inline `--plp-focal-x`/`--plp-focal-y` على img

### 2C. product-list.scss — Category Header Rules

- [x] T017 Add `.plp-banner` styles: position relative, height var(--plp-banner-h, 320px), img absolute cover
- [x] T018 [P] Add `.plp-head` styles: FORME typography tokens للعنوان والوصف
- [x] T019 [P] Add `.plp-overlay`: absolute inset-0, background var(--forme-text), opacity var(--plp-overlay-opacity)/100
- [x] T020 [P] Add `@media (max-width: 1023px)` override لـ `--plp-banner-h`
- [x] T021 [P] Add `@supports not (height: 1dvh)` fallback لـ `full` height
- [x] T022 [P] Add `.plp-head--compact` styles: flex row مع صورة

### 2D. ProductListPage.tsx — ربط CategoryHeader

- [x] T023 Import `CategoryHeader` وإضافتها للـ JSX (للفئات فقط: `source.type === 'categories'`)
- [x] T024 Read theme settings ذات الصلة وتمريرها كـ props

### 2E. Tests

- [x] T025 [P] Create `tests/components/product/CategoryHeader.test.tsx` — +18 tests (exceeds +10 target):
  - banner + image → .plp-banner ظاهر
  - banner + !image → fallback text mode
  - compact → .plp-head--compact
  - text → لا .plp-banner
  - overlay true → .plp-overlay
  - showDescription false → لا .plp-desc
  - scheme dark → forme-scheme-dark
  - focal → --plp-focal-x/y inline style

**Phase 2 Checkpoint**: ✅ commit `8165388` — 1292/1292 tests, typecheck ✓, manifest ✓

---

## Phase 3: Product Grid & Density (FR-G01–FR-G08)

### 3A. twilight.json

- [x] T026 Add `plp_desktop_columns`, `plp_tablet_columns`, `plp_mobile_columns` dropdowns
- [x] T027 [P] Add `plp_show_density_controls`, `plp_enable_list_view` booleans
- [x] T028 Run `pnpm check:manifest` — ✓ 0 errors

### 3B. product-list.scss — Grid CSS Vars

- [x] T029 Add CSS var approach for grid columns (preserve `s-products-list-cols-5` rule):
  - `repeat(var(--plp-cols-desktop, 4), minmax(0, 1fr))` at ≥ 1024px
  - `repeat(var(--plp-cols-tablet, 2), ...)` at 768–1023px
  - `repeat(var(--plp-cols-mobile, 2), ...)` at < 768px
  - `s-products-list-cols-5` preserved; only applies when `merchantHasColsSet` is false

### 3C. ProductListPage.tsx — inline style + density controls

- [x] T030 Derive `effectiveDesktopCols`, `merchantTabletCols`, `merchantMobileCols` from themeSettings
- [x] T031 [P] Apply `colsStyle` as inline style on `data-testid="plp-container"` outer div
- [x] T032 [P] Add density controls to CatalogToolbar (comfortable/compact + localStorage via `usePref`)
- [x] T033 [P] List view button conditional on `plp_enable_list_view: true` (data-testid="list-view-btn")

### 3D. Tests

- [x] T034 [P] Create `tests/components/product/ProductListPage.test.tsx` — +13 tests (exceeds +10 target):
  - `plp_desktop_columns: '5'` → `--plp-cols-desktop: 5` ✓
  - `plp_tablet_columns: '3'` → `--plp-cols-tablet: 3` ✓
  - `plp_mobile_columns: '1'` → `--plp-cols-mobile: 1` ✓
  - unset → `--plp-cols-desktop: 4`, tablet: 2, mobile: 2 (backward compat) ✓
  - density controls hidden by default ✓
  - density controls visible when `plp_show_density_controls: true` ✓
  - compact density adds 1 column (3→4) ✓
  - compact density caps at 5 ✓
  - list view button hidden by default ✓
  - list view button visible when `plp_enable_list_view: true` ✓

**Phase 3 Checkpoint**: ✅ commit `[pending]` — 1305/1305 tests, typecheck ✓, build ✓, manifest ✓

---

## Phase 4: Subcategory Navigation (FR-S01–FR-S07)

### 4A. twilight.json

- [x] T035 Add `plp_show_subcategories`, `plp_subcats_layout`, `plp_subcats_image_fit`, `plp_subcats_desktop_cols`, `plp_subcats_show_products`
- [x] T035b [P] Add `plp_subcats_heading` (string, format: text, multilanguage: true, value: null)
- [x] T035c [P] Add `plp_subcats_bg_color` (string, format: color, value: null)
- [x] T036 Run `pnpm check:manifest` — ✓ 0 errors

### 4B. SubcatNav.tsx (جديد)

- [x] T037 Create `app/components/product/SubcatNav.tsx`
  - Props: `subcategories`, `layout`, `imageFit`, `desktopCols`, `heading?`, `bgColor?`
  - إرجاع null إذا `!subcategories.length`
  - 4 تخطيطات: pills/circles/squares/text
  - `<Link to={cat.url}>` من المحرك
  - horizontal scroll بـ `scroll-snap-type: x mandatory`
  - عند desktopCols ≠ auto: `subcats--grid-cols` class + `--subcats-cols: N` inline style
  - heading: `<h2 class="plp-subcats-heading" data-testid="subcat-heading">` فقط عند قيمة غير فارغة
  - bgColor: `style={{ '--plp-subcats-bg': bgColor }}` على `.plp-subcats-wrap` عند قيمة غير null
  - صورة غائبة: `<div class="subcats__img-placeholder" aria-hidden="true">` (circles/squares/pills فقط)

### 4C. product-list.scss — Subcats Rules

- [x] T038 Add `.plp-subcats-wrap`, `.plp-subcats-heading`, `.subcats`, `.subcats--pills/circles/squares/text`, `.subcats__img` rules
  - `.subcats--circles .subcats__img { border-radius: 50%; }` ✓
  - `.subcats--squares .subcats__img { border-radius: var(--forme-radius, 4px); }` ✓
  - `.plp-subcats-wrap { background: var(--plp-subcats-bg, transparent); }` ✓
  - `.subcats--grid-cols @media ≥1024px { grid + --subcats-cols }` ✓
- [x] T039 [P] Add `.subcats__img-placeholder` fallback (grey surface box, aria-hidden="true") ✓

### 4D. ProductListPage.tsx — ربط SubcatNav

- [x] T040 Import SubcatNav وإضافتها بعد CategoryHeader (مشروطة بـ showSubcats)
- [x] T041 [P] منطق `plp_subcats_show_products`: `hideProducts` boolean → CatalogGrid مُرفَّقة بـ `{!hideProducts && ...}`

### 4E. Tests

- [x] T042 [P] Create `tests/components/product/SubcatNav.test.tsx` — +18 tests (exceeds +12):
  - empty list → null ✓
  - pills → .subcats--pills ✓
  - circles → .subcats--circles ✓
  - squares → .subcats--squares ✓
  - text → .subcats--text, no images ✓
  - desktopCols '4' → subcats--grid-cols + --subcats-cols: 4 ✓
  - desktopCols 'auto' → no subcats--grid-cols ✓
  - links → correct hrefs ✓
  - heading non-empty → <h2> in DOM ✓
  - heading null → no <h2> ✓
  - heading omitted → no <h2> ✓
  - bgColor → --plp-subcats-bg inline style ✓
  - bgColor null → no inline style ✓
  - missing image (pills) → .subcats__img-placeholder ✓
  - missing image (circles) → .subcats__img-placeholder ✓
  - text layout + missing image → no placeholder ✓
  - imageFit cover → .subcats__img--cover ✓
  - imageFit contain → .subcats__img--contain ✓

**Phase 4 Checkpoint**: ✅ commit `[pending]` — 1323/1323 tests, typecheck ✓, build ✓, manifest ✓

---

## Phase 5: Active Filter Chips (FR-F01–FR-F09)

### 5A. twilight.json

- [x] T043 Add `plp_show_filter_chips`, `plp_show_clear_all`, `plp_show_filter_count_badge`
- [x] T044 Run `pnpm check:manifest`

### 5B. FilterChips.tsx (جديد)

- [x] T045 Create `app/components/product/FilterChips.tsx`
  - يستورد `parseFiltersFromSearch` من المحرك
  - يقرأ `location.searchStr` بـ `useLocation`
  - يطابق keys بـ `filters` من loader للتسميات
  - يرندر null عند لا chips
  - كل chip: label + value + زر × يُنفِّذ URL mutation بـ `useNavigate`
  - "مسح الكل": يحذف جميع `filters[*]` params
  - Props: `filters` (loader), `showClearAll`, `showFilterChips`

### 5C. product-list.scss — Chips Rules

- [x] T046 Add `.plp-chips` + `.fchip` + `.fchip-clear` FORME-token-styled rules

### 5D. CatalogToolbar — filter count badge

- [x] T047 Add badge لعداد الفلاتر النشطة على زر الفلاتر (desktop + mobile trigger)
  - يظهر عند `showFilterCountBadge && activeCount > 0`

### 5E. Tests

- [x] T048 [P] Create `tests/components/product/FilterChips.test.tsx` — +12 tests (Phase 6 audit added 2 extra for appliedFilters contract):
  - search '' → null
  - search ?filters[color]=red → chip "اللون: أحمر"
  - × على chip → navigate بدون ذلك الفلتر
  - مسح الكل → navigate بدون filters params
  - search params الأخرى محفوظة بعد الإزالة
  - showClearAll false → لا زر مسح

**Phase 5 Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 6: Integration, Token Migration & Final Gate

- [x] T049 Migrate Tailwind utilities في product-list.scss → FORME tokens: bg-white→bg, border-gray-100/200→border, text-gray-400/700→muted/text, badge tokens fixed (--forme-accent/on-accent)
- [x] T050 [P] Create `tests/integration/012-plp-integration.test.tsx` — 9 tests (backward compat, isolation, safe defaults, appliedFilters, RTL)
- [x] T051 [P] Final gate: 1344/1344 tests (88 files) · 0 TS errors · clean build · 0 manifest errors · git diff --check clean
- [x] T052 Update `CODEX_HANDOFF.md` و`FORME-MASTER-PLAN.md` (session 19, 2026-12-08)

---

## Phase 7: Browser QA (requires `pnpm dev`)

- [ ] T053 ⚠️ BROWSER-ONLY — Category banner: 3 تخطيطات، fallback بدون صورة، overlay، focal، mobile heights
- [ ] T054 ⚠️ BROWSER-ONLY — Subcategory nav: 4 تخطيطات، scrolling، navigation، fallback بدون صور
- [ ] T055 ⚠️ BROWSER-ONLY — Grid columns: 2/3/4/5 desktop، density controls، localStorage persistence
- [ ] T056 ⚠️ BROWSER-ONLY — Filter chips: تطبيق فلتر → ظهور chip، × للإزالة، مسح الكل، URL sync، back/forward
- [ ] T057 ⚠️ BROWSER-ONLY — FORME tokens: dark/light scheme، RTL/LTR، mobile responsiveness
- [ ] T058 ⚠️ BROWSER-ONLY — [011-T048] Hero settings browser QA: height/align/CTA2/focal — requires `pnpm dev`
- [ ] T059 ⚠️ BROWSER-ONLY — [011-T049] ShopByCategory browser QA: layout variants, image fit, scheme, colors
- [ ] T060 ⚠️ BROWSER-ONLY — [011-T050] NewArrivals browser QA: layout/grid, columns, autoplay, source retrieval
- [ ] T061 ⚠️ BROWSER-ONLY — [011-T051 / 010-T048] Theme editor browser QA: all 23 settings (010) with correct Arabic labels
- [ ] T062 ⚠️ BROWSER-ONLY — [011-T052 / 010-T049] quickstart.md scenarios 1–8: logo sizes, scroll modes, dark scheme, cart icon, watermark

---

## Implementation Summary

| Phase | Tasks | New Tests | Settings |
|-------|-------|-----------|----------|
| 1 (Setup) | T001–T004 | — | — |
| 2 (CategoryHeader) | T005–T025 | +10 | 10 |
| 3 (Grid/Density) | T026–T034 | +10 | 5 |
| 4 (SubcatNav) | T035–T042 (+ T035b,T035c) | +12 | 7 |
| 5 (FilterChips) | T043–T048 | +10 | 3 |
| 6 (Integration) | T049–T052 | +8 | — |
| 7 (Browser QA) | T053–T062 | — | — |
| **Total** | **64 tasks** | **+50 tests** | **25 settings** |
