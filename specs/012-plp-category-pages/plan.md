# Implementation Plan: 012 — PLP Category Pages

**Branch**: `001-storefront-foundation` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

---

## ملخص

تحديث `ProductListPage` fork الموجود بأربع مجموعات ميزات:
1. **Category Header** — 3 تخطيطات، بنر، وصف، overlay
2. **Product Grid** — أعمدة responsive قابلة للتعديل، density controls
3. **Subcategory Nav** — 4 تخطيطات، رابط native
4. **Filter Chips** — من URL، إزالة فردية وجماعية

لا مفاتيح registry جديدة. لا تغييرات على المحرك أو SDK.

---

## Constitution Check

| المبدأ | الحالة |
|--------|--------|
| I. Preserve Engine Behavior | ✅ لا تعديل على المحرك، SallaFilters محفوظ |
| II. Supported Extension Points | ✅ product:list-page fork موجود |
| III. FORME Design | ✅ tokens موجودة، نقل من Tailwind |
| IV. Real Commerce | ✅ بيانات حقيقية من loader |
| V. Accessible & Responsive | ✅ keyboard nav, RTL, SVH |
| VI. Performance | ✅ لا fetches إضافية، كل البيانات من loader |
| VII. Arabic RTL | ✅ كل التسميات عربية |
| VIII. Licensed Imagery | ✅ لا assets جديدة |
| IX. Marketplace Requirements | ✅ تعزيز capabilities |

---

## Project Structure

```text
specs/012-plp-category-pages/
├── spec.md         ✅
├── plan.md         ← هذا الملف
├── data-model.md   ✅
├── tasks.md        (يُنشأ)
├── quickstart.md   (يُنشأ)
└── contracts/
    └── settings-012.md (يُنشأ)

app/components/product/
├── ProductListPage.tsx   ← تحديث (الملف الرئيسي)
├── CategoryHeader.tsx    ← جديد
├── SubcatNav.tsx         ← جديد
└── FilterChips.tsx       ← جديد

app/styles/04-components/product-list.scss ← تحديث

twilight.json ← +23 حقل في قسم جديد
```

---

## Phase 1: Foundation (قراءة وتحقق)

**الهدف**: قراءة الملفات المطلوبة قبل أي كود.

**ما يجب قراءته**:
1. `app/components/product/ProductListPage.tsx` — كامل البنية الحالية
2. `app/styles/04-components/product-list.scss` — قواعد CSS الحالية
3. `app/styles/04-components/product.scss` — قواعد الشبكة الحالية (`s-products-list-wrapper`)
4. `twilight.json` — الإعدادات الحالية المتعلقة بالمنتجات

**نتيجة**: تأكيد نقاط الإضافة بدقة.

---

## Phase 2: Category Header (FR-H01–FR-H12)

### 2A. twilight.json — قسم جديد

إضافة قسم "صفحة الفئات / القوائم" بـ 10 حقول:
- `plp_category_header_layout`, `plp_banner_height_desktop`, `plp_banner_height_mobile`
- `plp_banner_image_fit`, `plp_banner_focal_x`, `plp_banner_focal_y`
- `plp_show_category_description`, `plp_banner_overlay`, `plp_banner_overlay_opacity`
- `plp_category_header_scheme`

### 2B. CategoryHeader.tsx — مكوّن جديد

```tsx
// Props مستخرجة من data (theme settings) + source.entity
// الحالات:
// mode=banner + image → <div class="plp-banner"> + <header class="plp-head">
// mode=compact → <header class="plp-head plp-head--compact"> مع صورة صغيرة
// mode=text   → <header class="plp-head"> بدون صورة
// fallback: mode=banner + !image → يتدهور إلى mode=text

// scheme → forme-scheme-dark/light على .plp-head-wrap
// overlay → div.plp-overlay بـ opacity inline
// focal → --plp-focal-x/y inline style على img
```

### 2C. product-list.scss — CSS Rules

```scss
// .plp-banner: position relative, height var(--plp-banner-h, 320px)
// .plp-head: عنوان + وصف FORME styling
// .plp-overlay: absolute inset-0, opacity من var(--plp-overlay-opacity)
// @media for mobile height
// @supports not (height: 1dvh) fallback
```

### 2D. ProductListPage.tsx — ربط CategoryHeader

إضافة `<CategoryHeader>` فوق `<BrandHeader>` (للفئات فقط).

**Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 3: Product Grid & Density (FR-G01–FR-G08)

### 3A. twilight.json — 5 حقول Grid

`plp_desktop_columns`, `plp_tablet_columns`, `plp_mobile_columns`, `plp_show_density_controls`, `plp_enable_list_view`

### 3B. product-list.scss — CSS vars للشبكة

```scss
// تبديل القواعد الثابتة بـ CSS vars:
.s-products-list-wrapper.s-products-list-vertical-cards {
  grid-template-columns: repeat(var(--plp-cols-desktop, 4), minmax(0, 1fr));
  
  @media (max-width: 1023px) { grid-template-columns: repeat(var(--plp-cols-tablet, 2), minmax(0, 1fr)); }
  @media (max-width: 767px)  { grid-template-columns: repeat(var(--plp-cols-mobile, 2), minmax(0, 1fr)); }
}
```

### 3C. CatalogToolbar — density controls

تحديث `CatalogToolbar` في `ProductListPage.tsx`:
- إضافة density buttons (comfortable/compact)
- إضافة list view button (عند `plp_enable_list_view: true`)
- localStorage hooks

### 3D. ProductListPage.tsx — inline style على الشبكة

```tsx
const gridStyle = {
  '--plp-cols-desktop': colsDesktop,
  '--plp-cols-tablet': colsTablet,
  '--plp-cols-mobile': colsMobile,
} as React.CSSProperties;
```

**Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 4: Subcategory Navigation (FR-S01–FR-S07)

### 4A. twilight.json — 7 حقول Subcats

`plp_show_subcategories`, `plp_subcats_layout`, `plp_subcats_image_fit`, `plp_subcats_desktop_cols`, `plp_subcats_show_products`, `plp_subcats_heading`, `plp_subcats_bg_color`

### 4B. SubcatNav.tsx — مكوّن جديد

```tsx
// Props: subcategories, layout, imageFit, desktopCols, heading?, bgColor?
// الحالات: pills / circles / squares / text
// صورة غائبة: <div class="subcats__img-placeholder" aria-hidden="true"> (لا تخطيط text)
// horizontal scroll افتراضياً + scroll-snap
// link: <Link to={cat.url}> (engine Link)
// heading: <h2 class="plp-subcats-heading"> فقط عند قيمة غير فارغة
// bgColor → --plp-subcats-bg inline style على .plp-subcats-wrap عند قيمة غير null
// إخفاء المكوّن كله إذا لا subcategories
```

### 4C. product-list.scss — CSS Rules

```scss
.plp-subcats-wrap { background: var(--plp-subcats-bg, transparent); }
.plp-subcats-heading { /* FORME typography token */ }
.subcats { overflow-x: auto; scroll-snap-type: x mandatory; display: flex; gap: 12px; }
.subcats--circles .subcats__img { border-radius: 50%; }
.subcats--squares .subcats__img { border-radius: var(--forme-radius, 4px); /* يرث global radius */ }
.subcats__img-placeholder { /* مربع رمادي فاتح + أيقونة */ }
// Desktop cols: var(--subcats-cols, auto) in grid variant
```

### 4D. ProductListPage.tsx — ربط SubcatNav + إخفاء شبكة

إضافة `<SubcatNav>` بعد `<CategoryHeader>`. منطق `plp_subcats_show_products`.

**Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 5: Active Filter Chips (FR-F01–FR-F09)

### 5A. twilight.json — 3 حقول Chips

`plp_show_filter_chips`, `plp_show_clear_all`, `plp_show_filter_count_badge`

### 5B. FilterChips.tsx — مكوّن جديد

```tsx
// useAppliedFilters: مصدر الحقيقة لإعادة الاستعلام (موجود في ProductListPage)
// parseFiltersFromSearch(location.searchStr): للقراءة والعرض فقط — مُؤكَّدة وقت التشغيل
// يطابق keys بـ filters (loader) للتسميات — fallback: مفتاح URL كنص
// يرندر: <ul class="plp-chips"> { chips.map → <li> chip }
// + زر "مسح الكل" (عند plp_show_clear_all)
// إخفاء كامل عند لا chips — لا حالة موازية
// إزالة chip: URLSearchParams mutation + navigate (يُطلِق إعادة رندر الروتر)
// لا dispatch لـ salla-filters::changed — الـ URL هو المصدر الوحيد
```

### 5C. CatalogToolbar — filter count badge

```tsx
const activeFilterCount = Object.keys(parsedFilters ?? {}).length;
// يظهر badge على زر الفلاتر في mobile عند plp_show_filter_count_badge && activeFilterCount > 0
```

### 5D. product-list.scss

```scss
.plp-chips { display: flex; gap: 8px; flex-wrap: wrap; padding-block: 12px; }
.fchip { /* pill style */ background: var(--forme-alt); border: 1px solid var(--forme-border); border-radius: 999px; }
```

**Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 6: Integration, Token Migration & QA

### 6A. FORME Token Migration

استبدال Tailwind utilities في `product-list.scss`:
- `bg-white` → `var(--forme-bg)`
- `border-gray-100/200` → `var(--forme-border)`
- `text-gray-700/400` → `var(--forme-text)` / `var(--forme-muted)`
- `hover:bg-gray-100` → `color-mix(in srgb, var(--forme-text) 8%, transparent)`

### 6B. Integration Tests

`tests/integration/012-plp-integration.test.tsx`:
- backward compat: بدون إعدادات جديدة → لا modifier classes جديدة
- CategoryHeader لا يظهر لصفحة `/products`
- SubcatNav مخفي عند sub_categories = []
- FilterChips مخفي عند لا فلاتر نشطة

### 6C. Final Gate

```bash
pnpm test          # 1274 + N جديدة
pnpm typecheck     # 0 errors
pnpm build         # 0 errors
pnpm check:manifest # 0 errors
git diff --check   # clean
```

---

## Implementation Summary Table

| المرحلة | الملفات | Settings | Tests |
|---------|---------|----------|-------|
| 1 (Foundation) | قراءة فقط | — | — |
| 2 (CategoryHeader) | CategoryHeader.tsx، product-list.scss، twilight.json، ProductListPage.tsx | 10 | +10 |
| 3 (Grid/Density) | ProductListPage.tsx، product-list.scss، twilight.json | 5 | +10 |
| 4 (SubcatNav) | SubcatNav.tsx، product-list.scss، twilight.json، ProductListPage.tsx | 7 | +12 |
| 5 (FilterChips) | FilterChips.tsx، product-list.scss، twilight.json، ProductListPage.tsx | 3 | +10 |
| 6 (Integration) | product-list.scss، tests | — | +8 |
| **المجموع** | **4 ملفات جديدة + 2 محدَّثة** | **25** | **+50** |
