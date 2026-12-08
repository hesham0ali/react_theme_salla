# Feature Specification: 013 — Promotional Tiles

**Feature Branch**: `001-storefront-foundation`
**Created**: 2026-12-08
**Status**: Draft — awaiting owner approval of planning artifacts

**Input**: Owner-approved product decisions (session 20 interactive clarification)

---

## سياق الميزة

البلاطات الترويجية هي كتلة صفحة رئيسية مخصصة لـ FORME تعرض 1–4 بلاطات صور مع نصوص وأزرار CTA. هي فريدة في التصميم المرجعي FORME ولا يوجد مكوّن محرك مكافئ يلبّي متطلباتها (EnhancedSquareBanners يستخدم CSS background-image، لا يدعم CTA منفصلاً، ولا eyebrow). يُنشأ مكوّن FORME خالص بمفتاح `home.forme-promo-tiles`.

---

## نقاط التوسيع

| نقطة التوسيع | الملف / الآلية | الحالة |
|-------------|---------------|--------|
| Registry key | `home.forme-promo-tiles` عبر `registerHomeComponents` في `app/router.tsx` | جديد |
| مكوّن الكتلة | `app/components/home/PromoTilesBlock.tsx` | جديد |
| الأنماط | `app/styles/04-components/_promo-tiles.scss` | جديد |
| الإعدادات | `twilight.json` → قسم "البلاطات الترويجية" | جديد |
| الكاروسيل | `ScrollCarousel` الموجود في `app/components/common` | إعادة استخدام |
| رموز التصميم | `app/styles/01-settings/forme-tokens.scss` | قائم |

**لا تعديلات على المحرك أو SDK.**
**EnhancedSquareBanners يبقى دون تعديل.**
**جميع DefaultHomeComponents محفوظة في spread.**

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — تخطيطات سطح المكتب (Priority: P1)

تريد تاجرة عرض بلاطتين ترويجيتين كبيرتين جنباً إلى جنب لإبراز عرضين موسميين.

**Independent Test**: ضبط `promo_desktop_layout: two-equal` وإضافة بلاطتين → البلاطتان تملآن العرض المتاح بالتساوي على سطح المكتب.

**Acceptance Scenarios**:

1. **Given** `promo_desktop_layout: two-equal`, **When** بلاطتان, **Then** عمودان متساويان.
2. **Given** `promo_desktop_layout: three-equal`, **When** ثلاث بلاطات, **Then** ثلاثة أعمدة متساوية.
3. **Given** `promo_desktop_layout: asymmetric` و`promo_asymmetric_position: start`, **When** ثلاث بلاطات, **Then** بلاطة كبيرة (2/3 عرض) على اليسار + بلاطتان صغيرتان مكدّستان (1/3).
4. **Given** `promo_desktop_layout: four-equal`, **When** أربع بلاطات, **Then** أربعة أعمدة متساوية.
5. **Given** `promo_desktop_layout: two-equal`, **When** بلاطة واحدة فقط, **Then** البلاطة الواحدة تملأ العرض الكامل.
6. **Given** `promo_desktop_layout: four-equal`, **When** بلاطتان, **Then** البلاطتان تملآن المواضع الأولى دون مساحات فارغة.
7. **Given** صفر بلاطات, **When** تُرسم الكتلة, **Then** لا يظهر شيء (null).

---

### User Story 2 — النص فوق الصورة أو أسفلها (Priority: P1)

تريد تاجرة عنواناً وزر CTA فوق صورة البلاطة مع تراكب ضبابي ليبقى النص مقروءاً.

**Independent Test**: ضبط `tiles[0].text_placement: overlay`, `tiles[0].overlay_type: gradient` → تظهر البلاطة بتراكب متدرج وعنوان مرئي فوق الصورة.

**Acceptance Scenarios**:

1. **Given** `text_placement: overlay`, **When** البلاطة تُرسم, **Then** `.promo-tile__overlay` ظاهر والنص فوق الصورة.
2. **Given** `text_placement: below`, **When** البلاطة تُرسم, **Then** لا `.promo-tile__overlay` والنص في `.promo-tile__caption`.
3. **Given** `overlay_type: none`, **When** `text_placement: overlay`, **Then** لا تراكب والنص مباشرة فوق الصورة.
4. **Given** `text_placement: below` و`content_bg_color` غير null, **Then** `.promo-tile__caption` له لون خلفية مخصص.
5. **Given** جميع حقول النص فارغة, **When** البلاطة بها صورة ورابط, **Then** البلاطة تُرسم بدون أي منطقة نص.

---

### User Story 3 — نسبة أبعاد الصورة (Priority: P1)

تريد تاجرة صوراً portrait (3:4) على سطح المكتب و1:1 مربعة على الجوال.

**Independent Test**: ضبط `promo_aspect_ratio_desktop: portrait` و`promo_aspect_ratio_mobile: square` → الصور portrait على سطح المكتب و1:1 على الجوال.

**Acceptance Scenarios**:

1. **Given** `promo_aspect_ratio_desktop: portrait`, **Then** `--promo-ratio-desktop: 3/4` مُضبَّط على الكتلة.
2. **Given** `promo_aspect_ratio_mobile: square`, **Then** `--promo-ratio-mobile: 1/1` مُضبَّط.
3. **Given** `promo_aspect_ratio_desktop: original`, **Then** الصورة `height: auto` بدون aspect-ratio ثابتة.
4. **Given** `image_fit: contain` على بلاطة, **Then** الصورة `object-fit: contain`.
5. **Given** `desktop_focal: top-left` على بلاطة, **Then** `object-position: left top` (فيزيائي).

---

### User Story 4 — تخطيط الجوال والكاروسيل (Priority: P1)

تريد تاجرة على الجوال عرض البلاطات في كاروسيل أفقي مع رؤية جزء من البلاطة التالية.

**Independent Test**: ضبط `promo_mobile_layout: carousel` → كاروسيل بـ ScrollCarousel مع رؤية جزئية للبلاطة التالية.

**Acceptance Scenarios**:

1. **Given** `promo_mobile_layout: stacked`, **Then** عمود واحد مكدّس على الجوال.
2. **Given** `promo_mobile_layout: two-col`, **Then** عمودان على الجوال.
3. **Given** `promo_mobile_layout: carousel`, **Then** ScrollCarousel مع `peek-next` ظاهر.
4. **Given** `promo_carousel_autoplay: false` (افتراضي), **Then** لا تشغيل تلقائي.
5. **Given** `promo_mobile_layout != carousel`, **Then** لا `show_arrows` ولا `show_pagination` في الـ DOM.

---

### User Story 5 — محتوى البلاطة (Priority: P2)

يريد تاجر إضافة eyebrow "NEW" فوق العنوان وزر CTA منفصل.

**Independent Test**: ضبط `tiles[0].eyebrow: "NEW"`, `tiles[0].title: "صيف 2026"`, `tiles[0].cta_label: "تسوّق الآن"` → `<span class="promo-tile__eyebrow">NEW</span>` ظاهر.

**Acceptance Scenarios**:

1. **Given** `eyebrow` غير فارغ, **Then** `.promo-tile__eyebrow` ظاهر فوق العنوان.
2. **Given** `eyebrow` فارغ, **Then** لا `.promo-tile__eyebrow` ولا مسافة إضافية.
3. **Given** `cta_label` فارغ, **Then** لا `.promo-tile__cta` في الـ DOM.
4. **Given** `cta_style: outline`, **Then** `.promo-tile__cta--outline`.
5. **Given** `cta_style: solid`, **Then** `.promo-tile__cta--solid`.
6. **Given** `cta_style: text-link`, **Then** `.promo-tile__cta--text`.
7. **Given** `clickable_area: tile` و`cta_label` غير فارغ, **Then** CTA داخل `<a>` → يُرسم كـ `<span>` وليس `<a>` متداخلاً.
8. **Given** `clickable_area: cta-only`, **Then** البلاطة `<div>` والـ CTA `<a>` مستقل.

---

### User Story 6 — عنوان القسم والمظهر العام (Priority: P2)

تريد تاجرة عنوان "عروض المجموعة" ووصفاً فوق البلاطات مع خلفية داكنة للقسم.

**Independent Test**: ضبط `promo_section_title: "عروض المجموعة"` و`promo_section_scheme: dark` → العنوان ظاهر والقسم بمظهر داكن.

**Acceptance Scenarios**:

1. **Given** `promo_section_title` غير فارغ, **Then** `<h2 class="promo-section__title">` ظاهر.
2. **Given** `promo_section_eyebrow` غير فارغ, **Then** `<span class="promo-section__eyebrow">` ظاهر.
3. **Given** `promo_section_scheme: dark`, **Then** `forme-scheme-dark` على `.promo-section`.
4. **Given** `promo_section_scheme: inherit`, **Then** لا `forme-scheme-*` class إضافية.
5. **Given** `promo_section_bg_color` غير null, **Then** `--promo-section-bg: <color>` inline style.

---

### User Story 7 — الأداء والإمكانية (Priority: P2)

صورة البلاطة الأولى هي LCP في أغلب الصفحات الرئيسية.

**Independent Test**: صورة البلاطة الأولى (index 0) لها `loading="eager"` وليس `"lazy"`.

**Acceptance Scenarios**:

1. **Given** البلاطة الأولى (index 0), **Then** `loading="eager"`.
2. **Given** بلاطة (index > 0), **Then** `loading="lazy"`.
3. **Given** بلاطة بـ `mobile_image` غير فارغ, **Then** `<picture>` مع `<source media="(max-width: 639px)">` للصورة الجوال.
4. **Given** بلاطة بدون `mobile_image`, **Then** `<img>` عادية بدون `<picture>`.
5. **Given** `promo_image_hover: true`, **Then** `.promo-tile--hover-zoom` على البلاطة.
6. **Given** `promo_image_hover: false`, **Then** لا `.promo-tile--hover-zoom`.

---

## Technical Limitations

| القيد | التفصيل | القرار |
|-------|---------|--------|
| الرؤية الشرطية داخل collection | حقول الكتلة (fields داخل collection) لا تدعم `conditions` بناءً على حقول أخيها في الكتلة — المحرر لا يتيح ذلك | الشرط يُنفَّذ في كود React (الحقول تظهر دائماً في المحرر؛ المكوّن يتجاهل القيم غير ذات الصلة) |
| `format: "url"` vs `format: "text"` | استخدام `format: "url"` لحقل الوجهة (مثل `slides.cta_url` في Hero) | نفس النمط |
| نسبة أبعاد `original` | `aspect-ratio: auto` لا يُطبّق نسبة ثابتة → ارتفاع الصورة يُحدَّد بالصورة نفسها؛ قد يسبب CLS إذا لم تكن أبعاد الصورة معروفة | موثَّق |
| الكاروسيل والـ SSR | `ScrollCarousel` يعمل من جانب العميل فقط؛ الخادم يرندر شبكة ثابتة ثم يحوّل للكاروسيل | موثَّق |
