# Data Model: 012 — PLP Category Pages

**Date**: 2026-12-07 | **Feature**: specs/012-plp-category-pages

---

## جرد الإعدادات الكامل — 25 إعداداً جديداً

### 1. Category Header (10 إعدادات)

| المعرّف | النوع | الافتراضي | الخيارات / الملاحظة |
|---------|-------|-----------|----------------------|
| `plp_category_header_layout` | dropdown | `banner` | banner · compact · text |
| `plp_banner_height_desktop` | dropdown | `medium` | small(240px) · medium(320px) · large(440px) · full(100dvh) |
| `plp_banner_height_mobile` | dropdown | `small` | small(160px) · medium(220px) · large(300px) |
| `plp_banner_image_fit` | dropdown | `cover` | cover · contain |
| `plp_banner_focal_x` | dropdown | `center` | left · center · right |
| `plp_banner_focal_y` | dropdown | `center` | top · center · bottom |
| `plp_show_category_description` | boolean | `true` | — |
| `plp_banner_overlay` | boolean | `false` | — |
| `plp_banner_overlay_opacity` | number | `30` | 0–80 |
| `plp_category_header_scheme` | dropdown | `dark` | inherit · light · dark |

### 2. Product Grid & Density (5 إعدادات)

| المعرّف | النوع | الافتراضي | الخيارات |
|---------|-------|-----------|---------|
| `plp_desktop_columns` | dropdown | `4` | 2 · 3 · 4 · 5 |
| `plp_tablet_columns` | dropdown | `2` | 2 · 3 |
| `plp_mobile_columns` | dropdown | `2` | 1 · 2 |
| `plp_show_density_controls` | boolean | `true` | — |
| `plp_enable_list_view` | boolean | `false` | — |

### 3. Subcategory Navigation (7 إعدادات)

| المعرّف | النوع | الافتراضي | الخيارات / الملاحظة |
|---------|-------|-----------|----------------------|
| `plp_show_subcategories` | boolean | `true` | — |
| `plp_subcats_layout` | dropdown | `pills` | pills · circles · squares · text |
| `plp_subcats_image_fit` | dropdown | `cover` | cover · contain (لا يُطبَّق على text) |
| `plp_subcats_desktop_cols` | dropdown | `auto` | auto(scroll) · 3 · 4 · 5 · 6 |
| `plp_subcats_show_products` | dropdown | `always` | always · hide_when_subcats |
| `plp_subcats_heading` | string (text, multilanguage) | `null` | نص حر · فارغ = مخفي |
| `plp_subcats_bg_color` | string (color) | `null` | لون hex · null = شفاف |

### 4. Filter Chips (4 إعدادات)

| المعرّف | النوع | الافتراضي | الخيارات |
|---------|-------|-----------|---------|
| `plp_show_filter_chips` | boolean | `true` | — |
| `plp_show_clear_all` | boolean | `true` | — |
| `plp_show_filter_count_badge` | boolean | `true` | — |

**ملاحظة**: هذا 3 إعدادات فقط في هذا القسم. المجموع: 10 + 5 + 7 + 3 = **25 إعداداً جديداً**.

---

## الإعدادات القائمة (لا تعديل)

| المعرّف | الوصف |
|---------|-------|
| `product_card_layout` | شكل بطاقة المنتج (يُورَث) |
| `product_card_img_ratio` | نسبة صورة البطاقة (يُورَث) |
| `product_index_show_breadcrumbs` | breadcrumbs (موجود، لا تغيير) |

---

## قواعد الوراثة والتطبيق

### Category Header

```
plp_category_header_layout
  → 'banner' + entity.image موجود → CategoryHeader mode=banner
  → 'banner' + entity.image غائب → CategoryHeader mode=text (fallback)
  → 'compact' → CategoryHeader mode=compact
  → 'text'    → CategoryHeader mode=text

plp_banner_height_desktop → --plp-banner-h-d (على عنصر .plp-banner)
plp_banner_height_mobile  → --plp-banner-h-m (على عنصر .plp-banner)

plp_banner_focal_x + plp_banner_focal_y →
  object-position: var(--plp-focal-x, center) var(--plp-focal-y, center)
  → inline style على <img> داخل البنر

plp_category_header_scheme →
  'dark' (default) → forme-scheme-dark على .plp-head-wrap
  'light'  → forme-scheme-light
  'inherit' → لا class

plp_banner_overlay → true → overlay div بـ opacity من plp_banner_overlay_opacity
```

### Product Grid

```
plp_desktop_columns → --plp-cols-desktop inline style على .s-products-list-wrapper
plp_tablet_columns  → --plp-cols-tablet
plp_mobile_columns  → --plp-cols-mobile

Density controls:
  comfortable = plp_desktop_columns (default)
  compact     = min(plp_desktop_columns + 1, 5)
  Stored in localStorage key: 'plp-density'
  Falls back to merchant default if unset
```

### Subcategory Navigation

```
plp_show_subcategories: false OR sub_categories.length === 0 → لا عنصر يُرندَر

plp_subcats_layout
  → 'pills'   → <ul class="subcats subcats--pills">   horizontal scroll
  → 'circles' → <ul class="subcats subcats--circles">
  → 'squares' → <ul class="subcats subcats--squares">
  → 'text'    → <ul class="subcats subcats--text">    no images

plp_subcats_desktop_cols
  → 'auto' → لا inline style → scroll
  → N      → --subcats-cols: N على .subcats wrapper

plp_subcats_show_products
  → 'always'          → شبكة المنتجات تُرندَر دائماً
  → 'hide_when_subcats' + sub_categories.length > 0 → شبكة مخفية (null، لا CSS فقط)

plp_subcats_heading
  → null أو '' → لا عنصر <h2> في الـ DOM
  → قيمة نصية → <h2 class="plp-subcats-heading"> فوق SubcatNav

plp_subcats_bg_color
  → null       → لا inline style، خلفية شفافة
  → '#xxxxxx'  → style={{ '--plp-subcats-bg': value }} على .plp-subcats-wrap

الصورة الغائبة في SubcatNav:
  → !cat.image → <div class="subcats__img-placeholder" aria-hidden="true"> أيقونة زخرفية
  → يُطبَّق على: pills · circles · squares
  → تخطيط text: لا صور — لا placeholder
```

### Filter Chips

```
chips مصدرها:
  1. parseFiltersFromSearch(location.searchStr) → { [groupKey]: string | string[] }
  2. للحصول على التسميات: مطابقة groupKey بـ filters[] (loader data)

chip { key, value, groupLabel, optionLabel }

إزالة chip واحد:
  const params = new URLSearchParams(location.searchStr)
  params.delete(`filters[${key}]`) // للقيمة المفردة
  // أو params.getAll + إعادة ضبط للقيم المتعددة
  navigate(location.pathname + '?' + params.toString())

مسح الكل:
  const params = new URLSearchParams(location.searchStr)
  for (const key of [...params.keys()]) {
    if (key.startsWith('filters[')) params.delete(key)
  }
  navigate(location.pathname + '?' + params.toString())

عداد الفلاتر النشطة:
  = Object.keys(parseFiltersFromSearch(search) ?? {}).length
```

---

## التوافق مع الخلف

| الإعداد | سلوك المتاجر القديمة |
|---------|----------------------|
| `plp_category_header_layout` | default 'banner' + no entity.image → text fallback (لا تغيير بصري) |
| `plp_desktop_columns` | default '4' → `--plp-cols-desktop: 4` → نفس الحال الحالية |
| `plp_tablet_columns` | default '2' → نفس الحال الحالية |
| `plp_mobile_columns` | default '2' → نفس الحال الحالية |
| `plp_show_density_controls` | default true → density controls تظهر (ميزة جديدة، لا regression) |
| `plp_enable_list_view` | default false → list view مخفي (لا تغيير) |
| `plp_show_subcategories` | default true → يظهر فقط عند وجود sub_categories (صفحات بدونها: لا تغيير) |
| `plp_show_filter_chips` | default true → يظهر فقط عند فلاتر نشطة (بدونها: لا تغيير) |
| `plp_show_filter_count_badge` | default true → badge تظهر (ميزة جديدة، لا regression) |
| جميع الباقي | defaults تُنتِج نفس السلوك الحالي |

---

## التغييرات على الملفات

### twilight.json
قسم جديد "صفحة الفئات / القوائم" بـ 23 حقلاً.

### app/components/product/
- `CategoryHeader.tsx` ← **جديد**: 3 تخطيطات، fallback، overlay، scheme
- `SubcatNav.tsx` ← **جديد**: 4 تخطيطات، scrollable, responsive
- `FilterChips.tsx` ← **جديد**: chips من URL، clear individual + all
- `ProductListPage.tsx` ← **تحديث**: ربط المكوّنات + density controls + filter badge

### app/styles/04-components/product-list.scss
- استبدال `gray-*` و`bg-white` بـ FORME tokens
- CSS rules لـ `.plp-banner`, `.plp-head`, `.subcats`, `.plp-chips`
- CSS vars لأعمدة الشبكة + banner heights

### tests/components/product/
- `CategoryHeader.test.tsx` ← +10 tests
- `SubcatNav.test.tsx` ← +10 tests
- `FilterChips.test.tsx` ← +10 tests
- `ProductListPage.test.tsx` ← +10 tests (integration)

---

## القيود التقنية الموثَّقة

| القيد | التفصيل | الحل |
|-------|---------|------|
| `SallaFilters` opaque | لا نستطيع قراءة state داخله مباشرة | نستخدم URL parsing عبر `parseFiltersFromSearch` |
| Filter labels في loader | لا تُتاح دائماً لجميع أنواع الصفحات | نعرض groupKey كـ fallback عند غياب label |
| `sub_categories` depth | نعرض level واحد فقط (direct children) | لا drill-down — navigation لصفحة الفئة الفرعية |
| `products_count` بعد الفلترة | الـ loader لا يُرجع total مُفلتَر | نُظهر `entity.products_count` (قبل الفلترة) فقط |
| DVH في Chrome < 108 | `100dvh` غير مدعوم | `@supports not (height: 1dvh) { --plp-banner-h-d: ... vh }` |
