# Feature Specification: 012 — PLP Category Pages

**Feature Branch**: `001-storefront-foundation`

**Created**: 2026-12-07

**Status**: Draft

**Scope**: صفحة قائمة المنتجات (PLP) — الفئات والمجموعات وجميع مسارات القوائم.

---

## سياق الاستكشاف

### نقاط التوسيع المُؤكَّدة

| نقطة التوسيع | المفتاح / الملف | الحالة |
|------------|-----------------|--------|
| Registry: `product:list-page` | `app/components/product/ProductListPage.tsx` | ✅ Fork موجود |
| Registry: `product:card` | `app/components/product/ProductCard.tsx` | ✅ Fork موجود |
| مسار الفئات | `/{-$locale}/$slug/c{$id}` | ✅ engine route |
| مسار المنتجات الكامل | `/{-$locale}/products` | ✅ |
| مسار البحث | `/{-$locale}/search` | ✅ |
| مسار العلامات التجارية | `/{-$locale}/brands/$id` | ✅ |
| بيانات الفئة | `source.entity` (Category type) | ✅ image, description, sub_categories, products_count |
| الفلاتر | `useAppliedFilters` + `parseFiltersFromSearch` | ✅ |
| حالة الفلاتر في URL | `filters[k]=v` / `filters[k][]=v` | ✅ موثَّق |

### البيانات المتاحة من loader

```typescript
// ProductListLoaderData
page: { title, slug, id?, breadcrumbs? }
source: { type: ProductListSource, value?, entity?: Category | Brand | Tag }
query: { sort: string, filters?: boolean }
products: Product[]
pagination: { next: string | null }
filters?: Filter[]  // تعريفات مجموعات الفلاتر

// Category (source.type === 'categories' → source.entity as Category)
entity.name           // اسم الفئة
entity.description    // وصف الفئة (اختياري)
entity.image          // صورة/بنر الفئة (string | null)
entity.products_count // عدد المنتجات
entity.sub_categories // التصنيفات الفرعية (Category[])
entity.items          // نفس sub_categories (mirror)
```

### ما هو مُنجَز حالياً في الـ Fork

- Breadcrumb، شريط أدوات بسيط (toolbar)، تبديل grid/list، ترتيب
- فلتر sidebar (desktop) + mobile bottom sheet، كلاهما بـ `SallaFilters`
- Infinite scroll (`ItemsList`), حالات فارغة وخطأ
- Testimonials للفئات، hook slots للتطبيقات
- Sticky toolbar على الجوال
- BrandHeader للعلامات التجارية (موجود)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Category Header Layout (Priority: P1)

تاجرة معها متجر أزياء تريد أن يكون مظهر صفحة الفئة بمستوى brand premium: صورة بنر كامل العرض، اسم الفئة بارز، ووصف مختصر يقنع الزبونة بالتصفح.

**Independent Test**: ضبط `plp_category_header_layout: banner` + صورة فئة موجودة → بنر كامل العرض مع عنوان ووصف ظاهرَين.

**Acceptance Scenarios**:

1. **Given** `plp_category_header_layout: banner` و`entity.image` موجودة، **When** تُحمَّل صفحة الفئة، **Then** بنر كامل العرض يظهر بالارتفاع المضبوط.
2. **Given** `plp_category_header_layout: banner` و`entity.image` غير موجودة، **When** تُحمَّل الصفحة، **Then** تخطيط نصي فقط دون أي مساحة فارغة.
3. **Given** `plp_category_header_layout: compact`، **When** تُحمَّل الصفحة، **Then** صورة صغيرة بجانب العنوان والوصف.
4. **Given** `plp_category_header_layout: text`، **When** تُحمَّل الصفحة، **Then** عنوان ووصف نصيَّان فقط، لا صورة على الإطلاق.
5. **Given** `plp_show_category_description: false`، **When** الفئة بها وصف، **Then** الوصف غير مرئي، لا مساحة فارغة.
6. **Given** `plp_banner_overlay: true`، **When** البنر يظهر، **Then** طبقة شبه شفافة تُحسّن قابلية قراءة النص.

---

### User Story 2 — Subcategory Navigation (Priority: P1)

تاجر متجر إلكترونيات يريد أن يرى الزبون الفئات الفرعية (موبايلات، لابتوبات، أجهزة لوحية) كـ pills مصوّرة أعلى القائمة، لتسريع التنقل.

**Independent Test**: فئة بها sub_categories → ظهور تنقل مصوّر قابل للتمرير أفقياً، كل pill صورة + اسم، النقر ينقل للفئة الفرعية.

**Acceptance Scenarios**:

1. **Given** `plp_show_subcategories: true` وفئة بها `sub_categories > 0`، **When** تُحمَّل الصفحة، **Then** تنقل الفئات الفرعية يظهر فوق الشبكة.
2. **Given** `plp_subcats_layout: pills`، **When** تظهر الفئات الفرعية، **Then** تخطيط pills أفقي قابل للتمرير.
3. **Given** `plp_subcats_layout: circles`، **When** تظهر الفئات الفرعية، **Then** صور دائرية مع الاسم أسفلها.
4. **Given** `plp_show_subcategories: false` أو لا توجد فئات فرعية، **When** تُحمَّل الصفحة، **Then** قسم التصنيفات الفرعية مخفي تماماً.
5. **Given** `plp_subcats_show_products: subcats_only` وفئة بها فئات فرعية، **When** تُحمَّل الصفحة، **Then** شبكة المنتجات مخفية.

---

### User Story 3 — Product Grid Columns (Priority: P1)

تاجر كتب وموسيقى يريد 5 منتجات في الصف على سطح المكتب (بطاقات ضيّقة تناسب الأغلفة). حالياً التخطيط ثابت على 4.

**Independent Test**: ضبط `plp_desktop_columns: 5` → 5 بطاقات في الصف على 1280px.

**Acceptance Scenarios**:

1. **Given** `plp_desktop_columns: 4` (default)، **When** صفحة المنتجات تُحمَّل على 1280px، **Then** 4 بطاقات في الصف — لا تغيير بصري.
2. **Given** `plp_desktop_columns: 3` وفلاتر مفتوحة، **When** تُحمَّل الصفحة، **Then** الشبكة تتكيف مع عرض المنطقة الصحيح.
3. **Given** `plp_show_density_controls: true`، **When** تُحمَّل الصفحة، **Then** أزرار comfortable/compact تظهر في toolbar.
4. **Given** المتسوق يبدّل إلى compact، **When** ينتقل لفئة أخرى، **Then** تفضيله محفوظ.
5. **Given** `plp_mobile_columns: 2`، **When** تُحمَّل الصفحة على < 768px، **Then** بطاقتان في الصف.

---

### User Story 4 — Active Filter Chips (Priority: P1)

متسوقة اختارت عدة فلاتر (اللون: أحمر، السعر: 50-200). تريد رؤية الفلاتر النشطة بوضوح وإزالة كل منها بضغطة واحدة.

**Independent Test**: تطبيق فلتر لون → ظهور chip "اللون: أحمر" مع × للإزالة؛ الضغط على × يُزيل الفلتر ويُحدِّث النتائج.

**Acceptance Scenarios**:

1. **Given** لا فلاتر نشطة، **When** تُحمَّل الصفحة، **Then** قسم الـ chips مخفي تماماً.
2. **Given** فلتر واحد نشط، **When** يظهر، **Then** chip واحد مع تسمية + قيمة + زر ×.
3. **Given** عدة فلاتر نشطة من مجموعات مختلفة، **When** يظهرون، **Then** chip لكل قيمة، وزر "مسح الكل".
4. **Given** المتسوق يضغط × على chip، **When** يتم، **Then** الفلتر يُزال من URL، النتائج تتحدث، chip يختفي.
5. **Given** زر "مسح الكل"، **When** يُضغط، **Then** جميع الفلاتر تُزال، قسم chips يختفي.
6. **Given** URL يحتوي على فلاتر عند التحميل الأول، **When** تُحمَّل الصفحة، **Then** chips تظهر مطابقة لفلاتر URL.

---

### Edge Cases

- **فئة بدون صورة + banner layout**: fallback نصي فوري، لا placeholder/spinner.
- **فئة بدون وصف**: لا مساحة فارغة عند `plp_show_category_description: true`.
- **فئة بدون فئات فرعية**: قسم subcats مخفي حتى لو `plp_show_subcategories: true`.
- **صفحة `/products` (غير-فئة)**: header_layout لا يُطبَّق — عنوان نصي فقط.
- **صفحة البحث**: header_layout لا يُطبَّق — عنوان "نتائج: {keyword}" فقط.
- **5 أعمدة + شريط فلاتر مفتوح**: الشبكة تضيق تلقائياً مع الـ sidebar.
- **RTL + focal point**: focal point فيزيائي (يسار/يمين) — نفس السلوك في RTL وLTR.
- **SVH/DVH fallback**: ارتفاعات البنر تستخدم `dvh` مع `vh` fallback.
- **Chips عند filter من مجموعة واحدة بقيم متعددة**: chip مستقل لكل قيمة.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Phase 2 — Category Header (FR-H)

- **FR-H01**: يجب أن تُعرِّف الكتلة `plp_category_header_layout` dropdown (banner | compact | text، default: banner).
- **FR-H02**: في وضع `banner`: صورة `source.entity.image` كـ full-width banner. الارتفاع يُتحكَّم به بـ `plp_banner_height_desktop` (small: 240px | medium: 320px | large: 440px | full: 100dvh، default: medium) وبـ `plp_banner_height_mobile` (small: 160px | medium: 220px | large: 300px، default: small).
- **FR-H03**: في وضع `banner`: عند غياب `entity.image` يتدهور تلقائياً إلى تخطيط نصي (لا مساحة فارغة).
- **FR-H04**: في وضع `compact`: صورة صغيرة ثابتة (96×96px) بجانب العنوان والوصف.
- **FR-H05**: في وضع `text`: عنوان ووصف فقط، لا عناصر صورية.
- **FR-H06**: `plp_banner_image_fit` dropdown (cover | contain، default: cover) يتحكم في `object-fit` للصورة.
- **FR-H07**: `plp_banner_focal_x` (left | center | right، default: center) و`plp_banner_focal_y` (top | center | bottom، default: center) يتحكمان في `object-position` للصورة.
- **FR-H08**: `plp_show_category_description` boolean (default: true) يُخفي/يُظهر `entity.description`. عند `false` لا مساحة فارغة.
- **FR-H09**: `plp_banner_overlay` boolean (default: false). عند `true` تُضاف طبقة شبه شفافة (opacity من `plp_banner_overlay_opacity`: 0–80، default: 30).
- **FR-H10**: `plp_category_header_scheme` dropdown (inherit | light | dark، default: dark) يُطبَّق على عناصر النص داخل البنر فقط.
- **FR-H11**: جميع تأثيرات الـ header تُطبَّق على صفحات الفئات (`source.type === 'categories'`) فقط. صفحات المنتجات والبحث والعلامات التجارية تحتفظ بتخطيطها الحالي.
- **FR-H12**: Breadcrumbs يستمر في التحكم بـ `product_index_show_breadcrumbs` الموجود (لا تعديل).

#### Phase 3 — Product Grid & Density (FR-G)

- **FR-G01**: `plp_desktop_columns` dropdown (2 | 3 | 4 | 5، default: 4) يتحكم في عدد أعمدة الشبكة عند ≥ 1024px عبر `--plp-cols-desktop` CSS var.
- **FR-G02**: `plp_tablet_columns` dropdown (2 | 3، default: 2) عند 768–1023px عبر `--plp-cols-tablet` CSS var.
- **FR-G03**: `plp_mobile_columns` dropdown (1 | 2، default: 2) عند < 768px عبر `--plp-cols-mobile` CSS var.
- **FR-G04**: `plp_show_density_controls` boolean (default: true). عند `true` تظهر أزرار density في toolbar; عند `false` تُخفى.
- **FR-G05**: أزرار density في toolbar تبدّل بين 2 مستويين: comfortable (قيمة `plp_desktop_columns`) وcompact (قيمة + 1، أقصى 5). تُحفَظ في localStorage.
- **FR-G06**: `plp_enable_list_view` boolean (default: false). عند `true` تُضاف أيقونة list view بجانب density controls.
- **FR-G07**: تغيير density لا يُعيد تعيين الفلاتر أو الترتيب أو الصفحة.
- **FR-G08**: قيم الأعمدة المضبوطة بالتاجر تُطبَّق كـ CSS custom properties inline على عنصر الشبكة. لا modifier classes.

#### Phase 4 — Subcategory Navigation (FR-S)

- **FR-S01**: `plp_show_subcategories` boolean (default: true). يُخفى القسم كله عند `false` أو عند غياب `sub_categories`. لا حاجة لشرط صريح إضافي: عند `sub_categories.length === 0` المكوّن يُرجع null تلقائياً.
- **FR-S02**: `plp_subcats_layout` dropdown (pills | circles | squares | text، default: pills):
  - `pills`: شرائح أفقية بصورة صغيرة + اسم، قابلة للتمرير أفقياً.
  - `circles`: صور دائرية كبيرة + اسم أسفلها. `border-radius: 50%` ثابت — شكل دائري مستقل عن `--forme-radius`.
  - `squares`: صور مربعة + اسم أسفلها. `border-radius: var(--forme-radius, 4px)` — يرث رمز الـ radius العالمي للثيم.
  - `text`: روابط نصية فقط — لا عناصر صورية، لا `<img>` يُرندَر.
  - عند غياب صورة الفئة الفرعية (`!cat.image`): placeholder مربع رمادي فاتح (`--forme-muted-bg`) مع أيقونة category بديلة. لا error state، لا spinner.
- **FR-S03**: `plp_subcats_image_fit` dropdown (cover | contain، default: cover). لا يُطبَّق على تخطيط `text`.
- **FR-S04**: `plp_subcats_show_products` dropdown (always | hide_when_subcats، default: always):
  - `always`: شبكة المنتجات دائماً ظاهرة.
  - `hide_when_subcats`: الشبكة مخفية عند وجود فئات فرعية (`sub_categories.length > 0`). التنفيذ بمنطق شرطي (`null`) لا بـ CSS فقط.
- **FR-S05**: النقر على subcategory ينتقل إلى `subcategory.url` (Link من المحرك، لا `window.location`).
- **FR-S06**: قسم subcats يظهر فوق شريط الأدوات ومنطقة الفلاتر مباشرة.
- **FR-S07**: الشبكة horizontal scroll افتراضياً على mobile. على desktop تتحكم `plp_subcats_desktop_cols` (auto | 3 | 4 | 5 | 6، default: auto — scroll).
- **FR-S08**: `plp_subcats_heading` — حقل نص حر ثنائي اللغة (string, format: text, multilanguage: true، default: null). عند قيمة فارغة أو null: عنوان القسم مخفي تماماً (لا مساحة فارغة). عند قيمة موجودة: `<h2>` فوق SubcatNav يعرض النص. لا boolean visibility toggle منفصل — الفراغ هو التبديل.
- **FR-S09**: `plp_subcats_bg_color` — لون خلفية مخصص (string, format: color، default: null). عند null: خلفية شفافة، يرث من السياق. عند قيمة موجودة: تُطبَّق كـ `--plp-subcats-bg` CSS custom property على wrapper القسم. مطلوب ضمان تباين WCAG AA مع النص فوق الخلفية (يُنبَّه التاجر بالوصف).

#### Phase 5 — Active Filter Chips (FR-F)

- **FR-F01**: `plp_show_filter_chips` boolean (default: true). عند `true` وفلاتر نشطة، يظهر قسم chips.
- **FR-F02**: كل chip يُظهر: اسم مجموعة الفلتر + قيمته + زر إزالة (×).
- **FR-F03**: `useAppliedFilters` هو مصدر الحقيقة لإعادة الاستعلام. للعرض فقط: `parseFiltersFromSearch(location.searchStr)` — مُؤكَّدة في وقت التشغيل (مُصدَّرة من `dist/routes/product-listing.js`). مطابقة مجموعة الفلتر + خيار القيمة بـ `filters` من loader للحصول على التسمية العربية. fallback: مفتاح URL كنص عند غياب label. لا حالة فلترة موازية — كل شيء يمر عبر URL.
- **FR-F04**: على الضغط على × لـ chip: حذف الـ key/value المقابل من URL والاستدعاء بـ `navigate` (لا `window.location`).
- **FR-F05**: "مسح الكل" يُزيل جميع مفاتيح `filters[*]` من URL مع الاحتفاظ بالترتيب وباقي الـ query params.
- **FR-F06**: `plp_show_clear_all` boolean (default: true) يتحكم في ظهور زر "مسح الكل".
- **FR-F07**: `plp_show_filter_count_badge` boolean (default: true). عند `true` يظهر عداد عدد الفلاتر النشطة على زر الفلاتر في toolbar.
- **FR-F08**: عند لا فلاتر نشطة: قسم chips مخفي (لا مساحة فارغة).
- **FR-F09**: Chips متزامنة مع URL — تعمل عند التحميل الأول من رابط يحتوي فلاتر، وعند الرجوع/التقدم في المتصفح.

#### Cross-cutting (FR-X)

- **FR-X01**: جميع الإعدادات الجديدة في `twilight.json` بتسميات ثنائية اللغة وفق معيار FORME.
- **FR-X02**: FORME design tokens (`--forme-*`) تستبدل Tailwind `gray-*` و`bg-white` في `product-list.scss`.
- **FR-X03**: `pnpm check:manifest` يبقى 0 أخطاء بعد جميع التغييرات.
- **FR-X04**: SSR-safe: لا FOUC، inline styles محسوبة وقت الرندر.
- **FR-X05**: RTL/LTR محفوظان — focal points فيزيائية، تخطيط subcats بـ `scroll-snap` يعمل في كلا الاتجاهَين.
- **FR-X06**: جميع التعديلات داخل `ProductListPage.tsx` fork الموجود — لا registry key جديد.

---

## Key Entities

- **ProductListPage** (`app/components/product/ProductListPage.tsx`): الـ fork المسجَّل كـ `product:list-page`. يُضاف إليه جميع المكوّنات الجديدة.
- **CategoryHeader**: مكوّن جديد (`app/components/product/CategoryHeader.tsx`) — 3 تخطيطات، شرط `source.type === 'categories'`.
- **SubcatNav**: مكوّن جديد (`app/components/product/SubcatNav.tsx`) — 4 تخطيطات، يستهلك `sub_categories`.
- **FilterChips**: مكوّن جديد (`app/components/product/FilterChips.tsx`) — chips + clear all، مصدره URL.
- **CatalogToolbar** (موجود): تُضاف إليه density controls + filter count badge.
- **CatalogGrid** (موجود): يقرأ `--plp-cols-*` CSS vars.
- **parseFiltersFromSearch**: utility محرك (`@salla.sa/twilight-theme-engine/routes/product-listing`) — يُستورَد مباشرة.
- **useLocation** (`useTwilight` providers): لقراءة `searchStr` والتنقل.

---

## Success Criteria *(mandatory)*

- **SC-001**: بنر الفئة يظهر في < 100ms من تحميل الصفحة (بيانات من loader، لا fetch إضافي).
- **SC-002**: جميع إعدادات التاجر الجديدة مرئية في محرر الثيم بتسميات عربية واضحة.
- **SC-003**: متاجر بدون الإعدادات الجديدة تبدو مطابقة للحال قبل 012 (zero visual regression).
- **SC-004**: `pnpm test` يمر بـ ≥ 1 اختبار لكل إعداد وظيفي جديد.
- **SC-005**: Filter chips تُزيل الفلاتر بدقة — لا تُؤثِّر على params الترتيب أو صفحة اللغة.
- **SC-006**: الشبكة المخصصة (3/4/5 أعمدة) لا تُكسر ProductCard في أي breakpoint.
- **SC-007**: SubcatNav يعمل بـ keyboard navigation ومتاح لقارئات الشاشة. الـ placeholder عند غياب الصورة يحمل `aria-hidden="true"` ويحتوي على أيقونة زخرفية.
- **SC-009**: `plp_subcats_heading` بقيمة فارغة → لا عنصر `<h2>` في الـ DOM. بقيمة موجودة → `<h2>` يظهر فوق SubcatNav.
- **SC-010**: `plp_subcats_bg_color` بقيمة موجودة → `--plp-subcats-bg` على wrapper بالون المحدد. بقيمة null → لا inline style، الخلفية شفافة.
- **SC-008**: صفحات `/products` و`/search` و`/brands/*` لا تتأثر بإعدادات الـ category header.

---

## Assumptions

- `source.entity` يُتاح للصفحة عبر loader وقت SSR (مؤكَّد من النوع).
- `SallaFilters` يكتب فلاتره إلى URL بصيغة `filters[k]=v` — مؤكَّد من docstring `useAppliedFilters`.
- `parseFiltersFromSearch` يُصدِّره المحرك (مُؤكَّد من `useAppliedFilters.d.ts`).
- label كل option فلتر متاح في `filters` array من loader (`Filter[]`).
- `sub_categories` متاحة وقت SSR ضمن `source.entity` (تُرسَل مع بيانات الفئة من API).
- DVH مدعوم في Target browsers (Chrome 108+، Firefox 101+، Safari 15.4+). Fallback `vh` للقديمة.
