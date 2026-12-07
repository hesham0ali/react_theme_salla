# Settings Contract: 012 — PLP Category Pages

**Date**: 2026-12-07

---

## Category Header (10 إعدادات)

### plp_category_header_layout
```json
{
  "id": "plp_category_header_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "تخطيط رأس صفحة الفئة",
  "description": "يتحكم في كيفية عرض عنوان الفئة وصورتها. «بنر كامل» يعرض الصورة كبنر بارز. «مضغوط» يضع الصورة بجانب العنوان. «نصي» يعرض العنوان والوصف فقط.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "بنر كامل (الافتراضي)", "value": "banner", "key": "plp-header-banner" }],
  "options": [
    { "label": "بنر كامل (الافتراضي)", "value": "banner", "key": "plp-header-banner" },
    { "label": "مضغوط — صورة بجانب العنوان", "value": "compact", "key": "plp-header-compact" },
    { "label": "نصي فقط", "value": "text", "key": "plp-header-text" }
  ],
  "conditions": [{ "id": "plp_applicable_pages", "operation": "in", "value": "categories" }]
}
```

### plp_banner_height_desktop
```json
{
  "id": "plp_banner_height_desktop",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "ارتفاع البنر (سطح المكتب)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "متوسط — 320px (الافتراضي)", "value": "medium", "key": "plp-bh-d-m" }],
  "options": [
    { "label": "صغير — 240px", "value": "small", "key": "plp-bh-d-s" },
    { "label": "متوسط — 320px (الافتراضي)", "value": "medium", "key": "plp-bh-d-m" },
    { "label": "كبير — 440px", "value": "large", "key": "plp-bh-d-l" },
    { "label": "ملء الشاشة", "value": "full", "key": "plp-bh-d-f" }
  ],
  "conditions": [{ "id": "plp_category_header_layout", "operation": "=", "value": "banner" }]
}
```

### plp_banner_height_mobile
```json
{
  "id": "plp_banner_height_mobile",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "ارتفاع البنر (الجوال)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "صغير — 160px (الافتراضي)", "value": "small", "key": "plp-bh-m-s" }],
  "options": [
    { "label": "صغير — 160px (الافتراضي)", "value": "small", "key": "plp-bh-m-s" },
    { "label": "متوسط — 220px", "value": "medium", "key": "plp-bh-m-m" },
    { "label": "كبير — 300px", "value": "large", "key": "plp-bh-m-l" }
  ],
  "conditions": [{ "id": "plp_category_header_layout", "operation": "=", "value": "banner" }]
}
```

### plp_banner_image_fit
```json
{
  "id": "plp_banner_image_fit",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "عرض صورة البنر",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ملء الإطار (الافتراضي)", "value": "cover", "key": "plp-fit-cover" }],
  "options": [
    { "label": "ملء الإطار (الافتراضي)", "value": "cover", "key": "plp-fit-cover" },
    { "label": "إظهار الصورة كاملة", "value": "contain", "key": "plp-fit-contain" }
  ],
  "conditions": [{ "id": "plp_category_header_layout", "operation": "=", "value": "banner" }]
}
```

### plp_banner_focal_x
```json
{
  "id": "plp_banner_focal_x",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نقطة ارتكاز الصورة (أفقي)",
  "description": "يحدد الجزء المرئي من الصورة أفقياً. يسار/يمين يشير إلى الموضع الفيزيائي.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "وسط (الافتراضي)", "value": "center", "key": "plp-fx-c" }],
  "options": [
    { "label": "يسار", "value": "left", "key": "plp-fx-l" },
    { "label": "وسط (الافتراضي)", "value": "center", "key": "plp-fx-c" },
    { "label": "يمين", "value": "right", "key": "plp-fx-r" }
  ],
  "conditions": [{ "id": "plp_category_header_layout", "operation": "=", "value": "banner" }]
}
```

### plp_banner_focal_y
```json
{
  "id": "plp_banner_focal_y",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نقطة ارتكاز الصورة (رأسي)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "وسط (الافتراضي)", "value": "center", "key": "plp-fy-c" }],
  "options": [
    { "label": "أعلى", "value": "top", "key": "plp-fy-t" },
    { "label": "وسط (الافتراضي)", "value": "center", "key": "plp-fy-c" },
    { "label": "أسفل", "value": "bottom", "key": "plp-fy-b" }
  ],
  "conditions": [{ "id": "plp_category_header_layout", "operation": "=", "value": "banner" }]
}
```

### plp_show_category_description
```json
{
  "id": "plp_show_category_description",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-typography",
  "label": "إظهار وصف الفئة",
  "description": "يعرض وصف الفئة أسفل العنوان عند توفره من لوحة التحكم.",
  "required": false,
  "value": true,
  "selected": true
}
```

### plp_banner_overlay
```json
{
  "id": "plp_banner_overlay",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-layers-01",
  "label": "طبقة تعتيم فوق البنر",
  "description": "تُضاف طبقة شبه شفافة تُحسّن قراءة النص فوق صور البنر الفاتحة.",
  "required": false,
  "value": false,
  "selected": false,
  "conditions": [{ "id": "plp_category_header_layout", "operation": "=", "value": "banner" }]
}
```

### plp_banner_overlay_opacity
```json
{
  "id": "plp_banner_overlay_opacity",
  "type": "number",
  "format": "number",
  "icon": "sicon-layers-01",
  "label": "كثافة طبقة التعتيم (0–80)",
  "required": false,
  "value": 30,
  "minLength": 0,
  "maxLength": 80,
  "conditions": [
    { "id": "plp_category_header_layout", "operation": "=", "value": "banner" },
    { "id": "plp_banner_overlay", "operation": "=", "value": true }
  ]
}
```

### plp_category_header_scheme
```json
{
  "id": "plp_category_header_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "نظام ألوان نص رأس الصفحة",
  "description": "يُطبَّق على نصوص رأس الصفحة (العنوان، الوصف) داخل البنر فقط.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "داكن — نص أبيض (الافتراضي)", "value": "dark", "key": "plp-hs-dark" }],
  "options": [
    { "label": "يرث النمط العام", "value": "inherit", "key": "plp-hs-inherit" },
    { "label": "فاتح — نص داكن", "value": "light", "key": "plp-hs-light" },
    { "label": "داكن — نص أبيض (الافتراضي)", "value": "dark", "key": "plp-hs-dark" }
  ]
}
```

---

## Product Grid (5 إعدادات)

### plp_desktop_columns
```json
{
  "id": "plp_desktop_columns",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة المنتجات (سطح المكتب ≥ 1024px)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "4 أعمدة (الافتراضي)", "value": "4", "key": "plp-dc-4" }],
  "options": [
    { "label": "2 أعمدة", "value": "2", "key": "plp-dc-2" },
    { "label": "3 أعمدة", "value": "3", "key": "plp-dc-3" },
    { "label": "4 أعمدة (الافتراضي)", "value": "4", "key": "plp-dc-4" },
    { "label": "5 أعمدة", "value": "5", "key": "plp-dc-5" }
  ]
}
```

### plp_tablet_columns
```json
{
  "id": "plp_tablet_columns",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة المنتجات (الجهاز اللوحي 768–1023px)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "2 أعمدة (الافتراضي)", "value": "2", "key": "plp-tc-2" }],
  "options": [
    { "label": "2 أعمدة (الافتراضي)", "value": "2", "key": "plp-tc-2" },
    { "label": "3 أعمدة", "value": "3", "key": "plp-tc-3" }
  ]
}
```

### plp_mobile_columns
```json
{
  "id": "plp_mobile_columns",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة المنتجات (الجوال < 768px)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "عمودان (الافتراضي)", "value": "2", "key": "plp-mc-2" }],
  "options": [
    { "label": "عمود واحد", "value": "1", "key": "plp-mc-1" },
    { "label": "عمودان (الافتراضي)", "value": "2", "key": "plp-mc-2" }
  ]
}
```

### plp_show_density_controls
```json
{
  "id": "plp_show_density_controls",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-layout-01",
  "label": "إظهار أزرار كثافة العرض للمتسوق",
  "description": "يُتيح للمتسوق التبديل بين العرض الواسع والمضغوط.",
  "required": false,
  "value": true,
  "selected": true
}
```

### plp_enable_list_view
```json
{
  "id": "plp_enable_list_view",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-right-to-left-list-bullet",
  "label": "تفعيل عرض القائمة الأفقي للمتسوق",
  "description": "يُضيف زر عرض القائمة (Horizontal) لأدوات الكثافة. مُعطَّل افتراضياً.",
  "required": false,
  "value": false,
  "selected": false
}
```

---

## Subcategory Navigation (7 إعدادات)

### plp_show_subcategories
```json
{
  "id": "plp_show_subcategories",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-category",
  "label": "إظهار التصنيفات الفرعية",
  "description": "يعرض التصنيفات الفرعية المباشرة للفئة الحالية أعلى القائمة. يُخفى تلقائياً إذا لم تكن هناك فئات فرعية.",
  "required": false,
  "value": true,
  "selected": true
}
```

### plp_subcats_layout
```json
{
  "id": "plp_subcats_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "تخطيط التصنيفات الفرعية",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "شرائح مصوّرة أفقية (الافتراضي)", "value": "pills", "key": "subcats-pills" }],
  "options": [
    { "label": "شرائح مصوّرة أفقية (الافتراضي)", "value": "pills", "key": "subcats-pills" },
    { "label": "صور دائرية", "value": "circles", "key": "subcats-circles" },
    { "label": "صور مربعة", "value": "squares", "key": "subcats-squares" },
    { "label": "نصوص فقط", "value": "text", "key": "subcats-text" }
  ],
  "conditions": [{ "id": "plp_show_subcategories", "operation": "=", "value": true }]
}
```

### plp_subcats_image_fit
```json
{
  "id": "plp_subcats_image_fit",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "عرض صور التصنيفات الفرعية",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ملء الإطار (الافتراضي)", "value": "cover", "key": "subcats-fit-cover" }],
  "options": [
    { "label": "ملء الإطار (الافتراضي)", "value": "cover", "key": "subcats-fit-cover" },
    { "label": "إظهار الصورة كاملة", "value": "contain", "key": "subcats-fit-contain" }
  ],
  "conditions": [
    { "id": "plp_show_subcategories", "operation": "=", "value": true },
    { "id": "plp_subcats_layout", "operation": "!=", "value": "text" }
  ]
}
```

### plp_subcats_desktop_cols
```json
{
  "id": "plp_subcats_desktop_cols",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "عرض التصنيفات الفرعية (سطح المكتب)",
  "description": "«تمرير» يعرضها في شريط أفقي. اختر عدد أعمدة لعرض شبكة ثابتة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "تمرير أفقي (الافتراضي)", "value": "auto", "key": "subcats-dc-auto" }],
  "options": [
    { "label": "تمرير أفقي (الافتراضي)", "value": "auto", "key": "subcats-dc-auto" },
    { "label": "3 أعمدة", "value": "3", "key": "subcats-dc-3" },
    { "label": "4 أعمدة", "value": "4", "key": "subcats-dc-4" },
    { "label": "5 أعمدة", "value": "5", "key": "subcats-dc-5" },
    { "label": "6 أعمدة", "value": "6", "key": "subcats-dc-6" }
  ],
  "conditions": [{ "id": "plp_show_subcategories", "operation": "=", "value": true }]
}
```

### plp_subcats_show_products
```json
{
  "id": "plp_subcats_show_products",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-products",
  "label": "عرض المنتجات مع التصنيفات الفرعية",
  "description": "«دائماً» يعرض الشبكة بجانب التصنيفات. «إخفاء عند وجود فئات فرعية» يُخفي الشبكة ويُبرز التصنيفات الفرعية فقط.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "إظهار دائماً (الافتراضي)", "value": "always", "key": "subcats-sp-always" }],
  "options": [
    { "label": "إظهار دائماً (الافتراضي)", "value": "always", "key": "subcats-sp-always" },
    { "label": "إخفاء عند وجود فئات فرعية", "value": "hide_when_subcats", "key": "subcats-sp-hide" }
  ],
  "conditions": [{ "id": "plp_show_subcategories", "operation": "=", "value": true }]
}
```

### plp_subcats_heading
```json
{
  "id": "plp_subcats_heading",
  "type": "string",
  "format": "text",
  "icon": "sicon-typography",
  "label": "عنوان قسم التصنيفات الفرعية",
  "description": "نص يظهر فوق التصنيفات الفرعية. اتركه فارغاً لإخفاء العنوان تماماً.",
  "multilanguage": true,
  "required": false,
  "value": null,
  "placeholder": "مثال: تصفح حسب الفئة",
  "minLength": 0,
  "maxLength": 80,
  "conditions": [{ "id": "plp_show_subcategories", "operation": "=", "value": true }]
}
```

### plp_subcats_bg_color
```json
{
  "id": "plp_subcats_bg_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون خلفية قسم التصنيفات الفرعية",
  "description": "يُطبَّق على خلفية قسم التصنيفات الفرعية. اتركه فارغاً لاستخدام الخلفية التلقائية للصفحة. تأكد من تباين كافٍ مع لون النص.",
  "required": false,
  "value": null,
  "conditions": [{ "id": "plp_show_subcategories", "operation": "=", "value": true }]
}
```

---

## Filter Chips (3 إعدادات)

### plp_show_filter_chips
```json
{
  "id": "plp_show_filter_chips",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-filter",
  "label": "إظهار شرائح الفلاتر النشطة",
  "description": "يعرض الفلاتر المُطبَّقة كشرائح قابلة للإزالة أسفل شريط الأدوات.",
  "required": false,
  "value": true,
  "selected": true
}
```

### plp_show_clear_all
```json
{
  "id": "plp_show_clear_all",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-filter",
  "label": "إظهار زر «مسح جميع الفلاتر»",
  "required": false,
  "value": true,
  "selected": true,
  "conditions": [{ "id": "plp_show_filter_chips", "operation": "=", "value": true }]
}
```

### plp_show_filter_count_badge
```json
{
  "id": "plp_show_filter_count_badge",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-filter",
  "label": "إظهار عداد الفلاتر النشطة على زر الفلاتر",
  "description": "يعرض عدد الفلاتر المُطبَّقة على زر الفلاتر في شريط الأدوات.",
  "required": false,
  "value": true,
  "selected": true
}
```

---

## Modifier Classes & CSS Variables Reference

| المعرّف | على عنصر | الآلية |
|---------|---------|--------|
| `--plp-banner-h` | `.plp-banner` | ارتفاع البنر (desktop/mobile via media query) |
| `--plp-focal-x` / `--plp-focal-y` | `img.plp-banner__img` | object-position |
| `--plp-overlay-opacity` | `.plp-overlay` | opacity |
| `--plp-cols-desktop` | `.s-products-list-wrapper` | grid-template-columns |
| `--plp-cols-tablet` | `.s-products-list-wrapper` | @media 768–1023 |
| `--plp-cols-mobile` | `.s-products-list-wrapper` | @media < 768 |
| `--subcats-cols` | `.subcats` | desktop grid cols (عند ≠ auto) |
| `--plp-subcats-bg` | `.plp-subcats-wrap` | لون خلفية قسم التصنيفات (عند قيمة موجودة) |
| `forme-scheme-dark/light` | `.plp-head-wrap` | نظام ألوان نص الرأس |
