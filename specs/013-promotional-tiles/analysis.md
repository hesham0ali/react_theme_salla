# Consistency Analysis: 013 — Promotional Tiles

**Date**: 2026-12-08
**Performed after**: session 20 — reconciled inventory + planning

---

## 1. نتيجة التحليل الموجز

| المعيار | الحالة |
|---------|--------|
| تغطية النطاق المعتمَد | ✅ جميع المتطلبات المعتمدة في session 20 مغطاة |
| اتساق spec ↔ contracts | ✅ كل إعداد في spec له عقد في contracts/settings-013.md |
| اتساق spec ↔ tasks | ✅ كل user story له مهام واختبارات مقابلة |
| اتساق contracts ↔ tasks | ✅ 21 إعداداً كتلة + 20 حقلاً في T006–T013 |
| اتساق plan ↔ tasks | ✅ 9 أطوار في plan لها مهام في tasks |
| لا تغييرات على المحرك | ✅ |
| Registry key موثَّق | ✅ `home.forme-promo-tiles` |
| لا تكرار للإعدادات الموجودة | ✅ لا تداخل مع 010/011/012 |
| DefaultHomeComponents محفوظة | ✅ spread في T025 |
| التراجع عن القيود التقنية | ✅ موثَّقة في spec.md وcontracts |

---

## 2. الجرد النهائي للإعدادات

### إعدادات الكتلة (21)

| المجموعة | العدد | المعرِّفات |
|----------|-------|-----------|
| محتوى القسم | 4 | promo_section_eyebrow, promo_section_title, promo_section_description, promo_section_heading_align |
| تخطيط وأبعاد | 6 | promo_desktop_layout, promo_asymmetric_position, promo_mobile_layout, promo_section_width, promo_aspect_ratio_desktop, promo_aspect_ratio_mobile |
| مسافات وزوايا | 3 | promo_section_spacing, promo_section_radius, promo_tile_gap |
| ألوان ومظهر | 5 | promo_section_scheme, promo_section_bg_color, promo_section_title_color, promo_section_description_color, promo_image_hover |
| كاروسيل وحركة | 3 | promo_carousel_show_arrows, promo_carousel_show_pagination, promo_carousel_autoplay |
| **المجموع** | **21** | — |

### حقول البلاطة (20)

| المجموعة | العدد | المعرِّفات |
|----------|-------|-----------|
| الصور | 5 | tiles.image, tiles.mobile_image, tiles.image_fit, tiles.desktop_focal, tiles.mobile_focal |
| محتوى النص | 3 | tiles.eyebrow, tiles.title, tiles.description |
| الزر والوجهة | 5 | tiles.url, tiles.cta_label, tiles.cta_style, tiles.clickable_area, tiles.cta_color |
| موضع النص والمحاذاة | 3 | tiles.text_placement, tiles.text_h_align, tiles.text_v_align |
| التراكب والألوان | 4 | tiles.overlay_type, tiles.overlay_opacity, tiles.text_color, tiles.content_bg_color |
| **المجموع** | **20** | — |

**الكلي: 41 (21 + 20)**

---

## 3. مصفوفة قابلية التتبع (Traceability Matrix)

### تخطيطات سطح المكتب

| المتطلَب المعتمَد | FR | إعداد الكتلة | مهمة التنفيذ | اختبار آلي | QA المتصفح |
|-----------------|----|----|------|----------|----|
| 4 تخطيطات (2/3/asym/4) | FR-L01 | promo_desktop_layout | T007, T017 | T027 (5 اختبارات) | T031 |
| تخطيط غير متماثل (start/end) | FR-L02 | promo_asymmetric_position | T008, T017 | T027 | T031 |
| بلاطة واحدة = عرض كامل | FR-L03 | — (منطق React) | T017 | T027 | T031 |
| تكيّف سلس عند نقص البلاطات | FR-L04 | — (منطق React) | T017 | T027 | T031 |
| RTL/LTR | FR-L05 | — (logical CSS) | T021 | T027 | T039 |

### تخطيطات الجوال

| المتطلَب المعتمَد | FR | إعداد الكتلة | مهمة التنفيذ | اختبار آلي | QA المتصفح |
|-----------------|----|----|------|----------|----|
| 3 تخطيطات (stacked/two-col/carousel) | FR-M01 | promo_mobile_layout | T008, T018 | T027 (3 اختبارات) | T032 |
| جهاز لوحي يرث سطح المكتب | FR-M02 | — (CSS media) | T022 | — | T032 |
| كاروسيل مع جزء من البلاطة التالية | FR-M03 | — (ScrollCarousel) | T018 | T027 | T032 |
| الكاروسيل: أسهم + نقاط | FR-M04 | promo_carousel_show_arrows/pagination | T011, T018 | T027 | T032 |
| Autoplay معطَّل افتراضياً | FR-M05 | promo_carousel_autoplay | T011 | T027 | T032 |
| تعطيل autoplay عند hover | FR-M06 | — (ScrollCarousel) | — | — | T032 |

### أبعاد الصورة وجودتها

| المتطلَب المعتمَد | FR | إعداد | مهمة | اختبار | QA |
|-----------------|----|----|------|------|----|
| نسبة أبعاد سطح المكتب (5 خيارات) | FR-I01 | promo_aspect_ratio_desktop | T008, T020 | T027 (2) | T035 |
| نسبة أبعاد الجوال (5 خيارات) | FR-I02 | promo_aspect_ratio_mobile | T008, T020 | T027 (1) | T035 |
| صورة جوال مستقلة | FR-I03 | tiles.mobile_image | T012, T019 | — | T035 |
| cover/contain | FR-I04 | tiles.image_fit | T012, T019 | — | T035 |
| focal point desktop | FR-I05 | tiles.desktop_focal | T012, T019 | — | T035 |
| focal point جوال (مع إرث) | FR-I06 | tiles.mobile_focal | T012, T019 | — | T035 |
| eager للأولى / lazy للبقية | FR-I07 | — (index) | T019 | T027 (2) | T035 |
| picture element للجوال | FR-I08 | — | T019 | T027 | T035 |

### محتوى النص

| المتطلَب المعتمَد | FR | إعداد | مهمة | اختبار | QA |
|-----------------|----|----|------|------|----|
| eyebrow فوق العنوان (يُخفى عند فراغ) | FR-C01 | tiles.eyebrow | T012, T019 | T027 (2) | T033/T034 |
| عنوان البلاطة | FR-C02 | tiles.title | T012, T019 | — | T033/T034 |
| وصف مختصر | FR-C03 | tiles.description | T012, T019 | — | T033/T034 |
| eyebrow القسم | FR-C04 | promo_section_eyebrow | T007, T016 | T027 | T037 |
| عنوان القسم | FR-C05 | promo_section_title | T007, T016 | T027 (2) | T037 |
| وصف القسم | FR-C06 | promo_section_description | T007, T016 | — | T037 |
| محاذاة رأس القسم | FR-C07 | promo_section_heading_align | T007, T016 | — | T037 |
| ألوان مخصصة للعنوان والوصف | FR-C08 | promo_section_title/desc_color | T010, T020 | — | T037 |

### النص overlay/below

| المتطلَب المعتمَد | FR | إعداد | مهمة | اختبار | QA |
|-----------------|----|----|------|------|----|
| overlay vs below لكل بلاطة | FR-T01 | tiles.text_placement | T012, T019 | T027 (2) | T033/T034 |
| محاذاة أفقية | FR-T02 | tiles.text_h_align | T012, T019 | — | T033 |
| موضع رأسي (overlay فقط) | FR-T03 | tiles.text_v_align | T012, T019 | — | T033 |
| نوع التراكب (gradient/solid/none) | FR-T04 | tiles.overlay_type | T012, T019 | T027 (1) | T033 |
| كثافة التراكب | FR-T05 | tiles.overlay_opacity | T012, T019 | — | T033 |
| لون مخصص للنص | FR-T06 | tiles.text_color | T012, T019 | — | T033 |
| خلفية منطقة below | FR-T07 | tiles.content_bg_color | T012, T019 | T027 (1) | T034 |
| تباين آمن | FR-T08 | — (قيم افتراضية) | T019, T022 | — | T033 |

### CTA والوجهة

| المتطلَب المعتمَد | FR | إعداد | مهمة | اختبار | QA |
|-----------------|----|----|------|------|----|
| CTA مخفي عند فراغ label أو url | FR-B01 | tiles.cta_label + tiles.url | T019 | T027 (1) | T036 |
| 3 أنماط CTA | FR-B02 | tiles.cta_style | T012, T019 | — | T036 |
| clickable_area: tile vs cta-only | FR-B03 | tiles.clickable_area | T012, T019 | T027 (2) | T036 |
| لا عناصر تفاعلية متداخلة | FR-B04 | — (منطق React) | T019 | T027 | T036 |
| لون مخصص CTA | FR-B05 | tiles.cta_color | T012, T019 | — | T036 |
| Hover/focus/active states | FR-B06 | — (CSS) | T022 | — | T036 |

### المظهر العام والتوافق

| المتطلَب المعتمَد | FR | إعداد | مهمة | اختبار | QA |
|-----------------|----|----|------|------|----|
| نظام ألوان القسم | FR-A01 | promo_section_scheme | T010, T021 | T027 (1) | T040 |
| خلفية القسم | FR-A02 | promo_section_bg_color | T010, T020 | — | T040 |
| عرض القسم (contained/full) | FR-A03 | promo_section_width | T008, T017 | — | T031 |
| مسافة القسم | FR-A04 | promo_section_spacing | T009, T020 | — | T031 |
| زوايا البلاطات | FR-A05 | promo_section_radius | T009, T020 | — | T031 |
| الفجوة بين البلاطات | FR-A06 | promo_tile_gap | T009, T020 | — | T031 |
| hover zoom image | FR-A07 | promo_image_hover | T010, T019 | T027 (1) | T038 |
| prefers-reduced-motion | FR-A08 | — (CSS/useMotionAllowed) | T019, T022 | — | T038 |
| forme_animations global | FR-A09 | — (useMotionAllowed) | T019 | — | T038 |
| dark/light mode | FR-A10 | promo_section_scheme | T021 | — | T040 |
| نسخ متعددة مستقلة | FR-A11 | — (data.position) | T014 | — | T031 |
| SSR + hydration | FR-A12 | — (استخدام ScrollCarousel) | T018 | — | T032 |

---

## 4. القيود التقنية الموثَّقة

| ID | القيد | الأثر | الحل |
|----|-------|-------|------|
| **LM-01** | لا conditions داخل collection items | حقول overlay_type, text_v_align…تظهر دائماً في المحرر | المكوّن يتجاهل القيم غير ذات الصلة — لا مشكلة وظيفية |
| **LM-02** | `aspect-ratio: original` | لا نسبة ثابتة → `height: auto` → قد يسبب CLS | موثَّق للمالك؛ الحل: تقديم placeholder أثناء التحميل |
| **LM-03** | الكاروسيل والـ SSR | تُرسم الشبكة الثابتة أولاً ثم يتحول للكاروسيل | موثَّق — ScrollCarousel نمط موجود في المشروع |
| **LM-04** | collection maxLength | الحد الأقصى الموصى به 4 بلاطات (Salla تدعم أكثر لكن التخطيطات 2/3/4) | مُضبَّط في twilight.json `maxLength: 4` |

---

## 5. نتائج التحليل الإضافية

### تداخل مع الإعدادات الموجودة
- **لا تداخل**: بادئة `promo_` تُميّز جميع الإعدادات عن 010 (`forme_*`) و011 (`hero_*`, `sbc_*`, `na_*`) و012 (`plp_*`).

### التراجع عن التنفيذ
- EnhancedSquareBanners، PhotosSlider، EnhancedSlider: لا تعديل.
- DefaultHomeComponents: spread محفوظ.
- إعدادات 010/011/012: لا تعديل.

### اتساق FORME Design System
- جميع الألوان من `--forme-*` tokens.
- `--forme-radius` محترَم في `promo_section_radius: inherit`.
- `--forme-section` محترَم في `promo_section_spacing: inherit`.
- `useMotionAllowed` و`forme_animations` محترَمان في hover zoom.
- `@include forme-motion()` مستخدَم للانتقالات.

### الإمكانية (Accessibility)
- `clickable_area: tile` → `<a>` واحدة، CTA كـ `<span>`.
- `clickable_area: cta-only` → `<a>` مستقلة على CTA.
- لا `<a>` متداخلة في أي حالة.
- ألوان CTA مع accessible defaults.
- keyboard focus visible عند تعطيل الحركة.

---

## 6. ملخص النتائج

| المقياس | القيمة |
|---------|--------|
| إعدادات كتلة جديدة | 21 |
| حقول بلاطة جديدة | 20 |
| مجموع الحقول | 41 |
| مهام التنفيذ | 40 (T001–T040) |
| اختبارات آلية جديدة | +22 |
| الهدف المتوقع | ≥ 1366 اختباراً |
| مهام Browser QA | 10 (T031–T040) |
| قيود تقنية موثَّقة | 4 (LM-01–LM-04) |
| متطلبات غير مغطاة | 0 |
| تعارضات مع الإعدادات الموجودة | 0 |
