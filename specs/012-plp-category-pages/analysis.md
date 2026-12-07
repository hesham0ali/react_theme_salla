# Consistency Analysis: 012 — PLP Category Pages

**Date**: 2026-12-07 | **Performed after**: planning corrections session

---

## 1. نتيجة التحليل الموجز

| المعيار | الحالة |
|---------|--------|
| تغطية النطاق المعتمَد | ✅ جميع المتطلبات مغطاة (25 إعداداً، 4 مجموعات) |
| اتساق spec ↔ contracts | ✅ كل إعداد في spec له عقد في contracts |
| اتساق spec ↔ tasks | ✅ كل FR له مهمة واختبار مقابل |
| اتساق data-model ↔ contracts | ✅ 25 إعداداً في الاثنين |
| اتساق plan ↔ tasks | ✅ كل مرحلة في plan لها مهام في tasks |
| لا تغييرات على المحرك | ✅ |
| Registry keys موثَّقة | ✅ product:list-page@router.tsx:50 |
| carry-forward QA محدَّد | ✅ 5 مهام بمعرِّفات صريحة (T058–T062) |

---

## 2. الإعدادات — جرد نهائي (25 إعداداً)

| المجموعة | العدد | المعرِّفات |
|----------|-------|-----------|
| Category Header | 10 | plp_category_header_layout, plp_banner_height_desktop, plp_banner_height_mobile, plp_banner_image_fit, plp_banner_focal_x, plp_banner_focal_y, plp_show_category_description, plp_banner_overlay, plp_banner_overlay_opacity, plp_category_header_scheme |
| Product Grid | 5 | plp_desktop_columns, plp_tablet_columns, plp_mobile_columns, plp_show_density_controls, plp_enable_list_view |
| Subcategory Navigation | 7 | plp_show_subcategories, plp_subcats_layout, plp_subcats_image_fit, plp_subcats_desktop_cols, plp_subcats_show_products, plp_subcats_heading, plp_subcats_bg_color |
| Filter Chips | 3 | plp_show_filter_chips, plp_show_clear_all, plp_show_filter_count_badge |
| **المجموع** | **25** | — |

---

## 3. تغطية المتطلبات المعتمَدة

### أ. Category Header
| المتطلَب | FR | إعداد | مهام | اختبارات | QA |
|---------|----|----|------|----------|----|
| Full-width banner | FR-H02 | ✅ | T016-T021 | T025 | T053 |
| Compact | FR-H04 | ✅ | T016 | T025 | T053 |
| Text-only | FR-H05 | ✅ | T016 | T025 | T053 |
| Desktop/Mobile heights | FR-H02 | ✅×2 | T017-T021 | T025 | T053 |
| Cover/Contain | FR-H06 | ✅ | T016 | T025 | T053 |
| Focal point | FR-H07 | ✅×2 | T016 | T025 | T053 |
| Description visibility | FR-H08 | ✅ | T011 | T025 | T053 |
| Breadcrumbs (existing) | FR-H12 | ♻️ موجود | — | — | T053 |
| Dark overlay | FR-H09 | ✅ | T012 | T025 | T053 |
| Overlay intensity | FR-H | ✅ | T013 | T025 | T053 |
| Text fallback (no image) | FR-H03 | ✅ | T016 | T025 | T053 |

### ب. Active Filter Chips
| المتطلَب | FR | إعداد | مهام | اختبارات | QA |
|---------|----|----|------|----------|----|
| useAppliedFilters native | FR-F03 | — | T045 | T048 | T056 |
| Human-readable labels | FR-F02-F03 | — | T045 | T048 | T056 |
| Individual removal | FR-F04 | — | T045 | T048 | T056 |
| Clear All | FR-F05 | ✅ | T045-T046 | T048 | T056 |
| Filter count badge | FR-F07 | ✅ | T047 | T048 | T056 |
| Chip visibility control | FR-F01 | ✅ | T043 | T048 | T056 |
| Clear All visibility | FR-F06 | ✅ | T043 | T048 | T056 |
| URL sync / back-fwd | FR-F09 | — | T045 | T048 | T056 |
| Multi-value chips | FR-F03 | — | T045 | T048 | T056 |
| No parallel state | FR-F03 | — | T045 | T048 | T056 |

### ج. Product Grid
| المتطلَب | FR | إعداد | مهام | اختبارات | QA |
|---------|----|----|------|----------|----|
| Desktop 2/3/4/5 | FR-G01 | ✅ | T026,T030-T031 | T034 | T055 |
| Tablet 2/3 | FR-G02 | ✅ | T026,T030-T031 | T034 | T055 |
| Mobile 1/2 | FR-G03 | ✅ | T026,T030-T031 | T034 | T055 |
| Comfortable/Compact | FR-G05 | — | T032 | T034 | T055 |
| Density visibility | FR-G04 | ✅ | T027,T032 | T034 | T055 |
| List view optional | FR-G06 | ✅ | T027,T033 | T034 | T055 |
| Preserve prefs | FR-G05 | — | T032 | T034 | T055 |
| No filter reset | FR-G07 | — | T032 | T034 | T055 |
| Reuse ProductCard | FR-X06 | — | — | — | ✅ |

### د. Subcategory Navigation
| المتطلَب | FR | إعداد | مهام | اختبارات | QA |
|---------|----|----|------|----------|----|
| Show/hide | FR-S01 | ✅ | T035 | T042 | T054 |
| Pills | FR-S02 | ✅ | T037 | T042 | T054 |
| Circles | FR-S02 | ✅ | T037 | T042 | T054 |
| Squares | FR-S02 | ✅ | T037 | T042 | T054 |
| Text-only | FR-S02 | ✅ | T037 | T042 | T054 |
| Cover/Contain | FR-S03 | ✅ | T038 | T042 | T054 |
| Global radius inherit | FR-S02 | ✅ (CSS var) | T038 | T042 | T054 |
| Layout-specific shape | FR-S02 | ✅ (circles 50%) | T038 | T042 | T054 |
| Missing-image fallback | FR-S02 | ✅ (placeholder) | T039 | T042 | T054 |
| Horizontal scroll / grid | FR-S07 | ✅ | T038 | T042 | T054 |
| Desktop columns | FR-S07 | ✅ | T035 | T042 | T054 |
| **Optional section heading** | **FR-S08** | **✅** | **T035b,T037** | **T042** | **T054** |
| **Optional background color** | **FR-S09** | **✅** | **T035c,T037** | **T042** | **T054** |
| Subcats + Products | FR-S04 | ✅ | T040-T041 | T042 | T054 |
| Subcats-only mode | FR-S04 | ✅ | T041 | T042 | T054 |
| Native URLs | FR-S05 | — | T037 | T042 | T054 |

---

## 4. القيود التقنية الموثَّقة

| القيد | الدليل | الحل |
|-------|--------|------|
| `SallaFilters` opaque state | لا API داخلي | URL parsing عبر `parseFiltersFromSearch` |
| `parseFiltersFromSearch` وقت تشغيل | ✅ مُؤكَّدة في `dist/routes/product-listing.js` → `chunk-5LCOQIUZ.js` | مُؤكَّدة — يمكن الاعتماد عليها |
| Filter labels | لا تتاح دائماً لجميع أنواع الصفحات | groupKey كـ fallback |
| sub_categories depth = 1 | loader API | level واحد فقط — documented |
| products_count قبل الفلترة | loader API | يُعرض كما هو |
| DVH < Chrome 108 | @supports fallback | `@supports not (height: 1dvh)` |
| `plp_subcats_bg_color` تباين | قرار التاجر | توضيح في وصف الإعداد |

---

## 5. ما تم حله من نتائج التحليل السابقة

| النتيجة السابقة | الحل |
|----------------|------|
| ❌ Missing FR-S08 (heading) | ✅ FR-S08 مضاف + إعداد + مهام T035b,T037 |
| ❌ Missing FR-S09 (bg color) | ✅ FR-S09 مضاف + إعداد + مهام T035c,T037 |
| ❌ data-model "24" خطأ | ✅ صُحِّح إلى "25" |
| ❌ T058–T062 وصف مبهم | ✅ معرِّفات صريحة (011-T048 إلى 011-T052 / 010-T048/T049) |
| ❌ quickstart.md غائب | ✅ أُنشئ |
| ❌ analysis.md غائب | ✅ هذا الملف |
| ❌ FR-S02 بدون radius | ✅ موثَّق: circles=50%, squares=var(--forme-radius) |
| ⚠️ filter approach | ✅ useAppliedFilters = مصدر الاستعلام، parseFiltersFromSearch = عرض فقط |

---

## 6. مهام Browser QA الحاملة من المواصفات السابقة

| معرِّف 012 | المصدر الأصلي | الموضوع |
|-----------|--------------|---------|
| T058 | 011-T048 | Hero settings browser QA |
| T059 | 011-T049 | ShopByCategory browser QA |
| T060 | 011-T050 | NewArrivals browser QA |
| T061 | 011-T051 ← 010-T048 | Theme editor 010 settings display |
| T062 | 011-T052 ← 010-T049 | quickstart.md 010 scenarios 1–8 |

ملاحظة: 011-T051 و011-T052 هما carry-forward من 010-T048 و010-T049 على التوالي. لا تعداد مزدوج.

---

## 7. الحالة النهائية

- **spec.md**: مكتمل، 4 مجموعات وظيفية، FR-S08 + FR-S09 مضافَان
- **plan.md**: مكتمل، 6 مراحل + QA، approach الفلاتر موثَّق
- **data-model.md**: مكتمل، 25 إعداداً، inheritance rules موثَّقة
- **contracts/settings-012.md**: مكتمل، 25 عقداً كاملاً
- **tasks.md**: مكتمل، 64 مهمة، carry-forward صريح
- **quickstart.md**: مكتمل، 10 سيناريوهات QA
- **analysis.md**: هذا الملف
