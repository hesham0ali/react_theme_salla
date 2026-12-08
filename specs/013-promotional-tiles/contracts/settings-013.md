# Settings Contract: 013 — Promotional Tiles

**Date**: 2026-12-08
**Component path**: `home.forme-promo-tiles`

> **الجرد المصحَّح النهائي:** 21 إعداداً على مستوى الكتلة + 20 حقلاً لكل بلاطة.
> محسوب وفق تصحيحات صاحب المشروع (session 20).

---

## أولاً: إعدادات الكتلة (block-level — twilight.json settings)

تُعلَن ضمن `fields` الكتلة (خارج collection البلاطات).

---

### المجموعة 1: محتوى القسم

#### promo_section_eyebrow
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-format-text-alt",
  "id": "promo_section_eyebrow",
  "label": "نص eyebrow فوق عنوان القسم (اختياري)",
  "description": "يظهر فوق عنوان القسم بحجم صغير وتباعد أحرف FORME. اتركه فارغاً لإخفائه.",
  "required": false,
  "value": null,
  "placeholder": "مجموعة جديدة",
  "minLength": 0,
  "maxLength": 60
}
```

#### promo_section_title
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-typography",
  "id": "promo_section_title",
  "label": "عنوان القسم (اختياري)",
  "description": "يظهر أعلى البلاطات. اتركه فارغاً لإخفاء رأس القسم.",
  "required": false,
  "value": null,
  "placeholder": "عروض المجموعة",
  "minLength": 0,
  "maxLength": 120
}
```

#### promo_section_description
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-typography",
  "id": "promo_section_description",
  "label": "وصف القسم (اختياري)",
  "description": "نص فرعي أسفل عنوان القسم.",
  "required": false,
  "value": null,
  "placeholder": "اكتشف أحدث التصاميم",
  "minLength": 0,
  "maxLength": 220
}
```

#### promo_section_heading_align
```json
{
  "id": "promo_section_heading_align",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-align-center",
  "label": "محاذاة عنوان القسم",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يسار (الافتراضي)", "value": "start", "key": "psha-start" }],
  "options": [
    { "label": "يسار (الافتراضي)", "value": "start", "key": "psha-start" },
    { "label": "وسط", "value": "center", "key": "psha-center" },
    { "label": "يمين", "value": "end", "key": "psha-end" }
  ]
}
```

---

### المجموعة 2: التخطيط والأبعاد

#### promo_desktop_layout
```json
{
  "id": "promo_desktop_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "تخطيط سطح المكتب",
  "description": "يتحكم في عدد البلاطات وتوزيعها على سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "بلاطتان متساويتان (الافتراضي)", "value": "two-equal", "key": "pdl-two" }],
  "options": [
    { "label": "بلاطتان متساويتان (الافتراضي)", "value": "two-equal", "key": "pdl-two" },
    { "label": "ثلاث بلاطات متساوية", "value": "three-equal", "key": "pdl-three" },
    { "label": "كبيرة + صغيرتان مكدّستان", "value": "asymmetric", "key": "pdl-asym" },
    { "label": "أربع بلاطات متساوية", "value": "four-equal", "key": "pdl-four" }
  ]
}
```

#### promo_asymmetric_position
```json
{
  "id": "promo_asymmetric_position",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "موضع البلاطة الكبيرة",
  "description": "في تخطيط «كبيرة + صغيرتان»: هل البلاطة الكبيرة على يسار المتسوق أم يمينه؟",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "بداية السطر (الافتراضي)", "value": "start", "key": "pap-start" }],
  "options": [
    { "label": "بداية السطر (الافتراضي)", "value": "start", "key": "pap-start" },
    { "label": "نهاية السطر", "value": "end", "key": "pap-end" }
  ],
  "conditions": [{ "id": "promo_desktop_layout", "operation": "=", "value": "asymmetric" }]
}
```

#### promo_mobile_layout
```json
{
  "id": "promo_mobile_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-mobile-01",
  "label": "تخطيط الجوال",
  "description": "مستقل عن تخطيط سطح المكتب. الجهاز اللوحي يرث تخطيط سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "عمود مكدّس (الافتراضي)", "value": "stacked", "key": "pml-stacked" }],
  "options": [
    { "label": "عمود مكدّس (الافتراضي)", "value": "stacked", "key": "pml-stacked" },
    { "label": "عمودان", "value": "two-col", "key": "pml-two" },
    { "label": "كاروسيل أفقي", "value": "carousel", "key": "pml-carousel" }
  ]
}
```

#### promo_section_width
```json
{
  "id": "promo_section_width",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "عرض القسم",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "داخل الحاوية (الافتراضي)", "value": "contained", "key": "psw-cont" }],
  "options": [
    { "label": "داخل الحاوية (الافتراضي)", "value": "contained", "key": "psw-cont" },
    { "label": "كامل العرض", "value": "full-width", "key": "psw-full" }
  ]
}
```

#### promo_aspect_ratio_desktop
```json
{
  "id": "promo_aspect_ratio_desktop",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نسبة أبعاد الصورة (سطح المكتب)",
  "description": "الجهاز اللوحي يرث نفس هذا الإعداد.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "طولانية 3:4 (الافتراضي)", "value": "portrait", "key": "pard-portrait" }],
  "options": [
    { "label": "كما هي (الأصلية)", "value": "original", "key": "pard-orig" },
    { "label": "مربعة 1:1", "value": "square", "key": "pard-sq" },
    { "label": "طولانية 3:4 (الافتراضي)", "value": "portrait", "key": "pard-portrait" },
    { "label": "أفقية 4:3", "value": "landscape", "key": "pard-land" },
    { "label": "عريضة 16:9", "value": "wide", "key": "pard-wide" }
  ]
}
```

#### promo_aspect_ratio_mobile
```json
{
  "id": "promo_aspect_ratio_mobile",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-mobile-01",
  "label": "نسبة أبعاد الصورة (الجوال)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "طولانية 3:4 (الافتراضي)", "value": "portrait", "key": "parm-portrait" }],
  "options": [
    { "label": "كما هي (الأصلية)", "value": "original", "key": "parm-orig" },
    { "label": "مربعة 1:1", "value": "square", "key": "parm-sq" },
    { "label": "طولانية 3:4 (الافتراضي)", "value": "portrait", "key": "parm-portrait" },
    { "label": "أفقية 4:3", "value": "landscape", "key": "parm-land" },
    { "label": "عريضة 16:9", "value": "wide", "key": "parm-wide" }
  ]
}
```

---

### المجموعة 3: المسافات والزوايا

#### promo_section_spacing
```json
{
  "id": "promo_section_spacing",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-spacing",
  "label": "مسافة القسم (أعلى وأسفل)",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "افتراضي (يرث --forme-section)", "value": "inherit", "key": "pss-inherit" }],
  "options": [
    { "label": "افتراضي (يرث --forme-section)", "value": "inherit", "key": "pss-inherit" },
    { "label": "مضغوط", "value": "compact", "key": "pss-compact" },
    { "label": "متوسط", "value": "default", "key": "pss-default" },
    { "label": "فسيح", "value": "spacious", "key": "pss-spacious" }
  ]
}
```

#### promo_section_radius
```json
{
  "id": "promo_section_radius",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-corner-radius",
  "label": "زوايا البلاطات",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث --forme-radius (الافتراضي)", "value": "inherit", "key": "psr-inherit" }],
  "options": [
    { "label": "يرث --forme-radius (الافتراضي)", "value": "inherit", "key": "psr-inherit" },
    { "label": "حادة — 0px", "value": "sharp", "key": "psr-sharp" },
    { "label": "خفيفة — 2px", "value": "subtle", "key": "psr-subtle" },
    { "label": "ناعمة — 4px", "value": "soft", "key": "psr-soft" },
    { "label": "مستديرة — 8px", "value": "rounded", "key": "psr-rounded" },
    { "label": "مستديرة جداً — 16px", "value": "extra-rounded", "key": "psr-xround" }
  ]
}
```

#### promo_tile_gap
```json
{
  "id": "promo_tile_gap",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-spacing",
  "label": "الفجوة بين البلاطات",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "متوسطة — 12px (الافتراضي)", "value": "medium", "key": "ptg-med" }],
  "options": [
    { "label": "بدون فجوة — 0", "value": "none", "key": "ptg-none" },
    { "label": "صغيرة — 4px", "value": "small", "key": "ptg-sm" },
    { "label": "متوسطة — 12px (الافتراضي)", "value": "medium", "key": "ptg-med" },
    { "label": "كبيرة — 24px", "value": "large", "key": "ptg-lg" }
  ]
}
```

---

### المجموعة 4: الألوان والمظهر

#### promo_section_scheme
```json
{
  "id": "promo_section_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "نظام ألوان القسم",
  "description": "يُطبَّق على عنوان القسم ووصفه. استخدم «يرث» لاستخدام نظام الصفحة الافتراضي.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث النظام العام (الافتراضي)", "value": "inherit", "key": "pssch-inherit" }],
  "options": [
    { "label": "يرث النظام العام (الافتراضي)", "value": "inherit", "key": "pssch-inherit" },
    { "label": "فاتح — نص داكن", "value": "light", "key": "pssch-light" },
    { "label": "داكن — نص فاتح", "value": "dark", "key": "pssch-dark" }
  ]
}
```

#### promo_section_bg_color
```json
{
  "id": "promo_section_bg_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون خلفية القسم (اختياري)",
  "description": "لون مخصص خلف البلاطات. اتركه فارغاً لاستخدام الخلفية الافتراضية.",
  "required": false,
  "value": null
}
```

#### promo_section_title_color
```json
{
  "id": "promo_section_title_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون عنوان القسم (اختياري)",
  "description": "يتجاوز لون النص من نظام الألوان. اتركه فارغاً لاستخدام --forme-text.",
  "required": false,
  "value": null
}
```

#### promo_section_description_color
```json
{
  "id": "promo_section_description_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون وصف القسم (اختياري)",
  "required": false,
  "value": null
}
```

#### promo_image_hover
```json
{
  "id": "promo_image_hover",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-pointer",
  "label": "تكبير خفيف للصورة عند hover",
  "description": "scale ~1.04 لمدة 400ms عند مرور الماوس. يحترم prefers-reduced-motion وإعداد الحركة العام.",
  "required": false,
  "value": true,
  "selected": true
}
```

---

### المجموعة 5: الكاروسيل والحركة (مشروطة)

#### promo_carousel_show_arrows
```json
{
  "id": "promo_carousel_show_arrows",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-arrow-right",
  "label": "إظهار أسهم التنقل في الكاروسيل",
  "required": false,
  "value": true,
  "selected": true,
  "conditions": [{ "id": "promo_mobile_layout", "operation": "=", "value": "carousel" }]
}
```

#### promo_carousel_show_pagination
```json
{
  "id": "promo_carousel_show_pagination",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-dots-horizontal",
  "label": "إظهار نقاط الصفحة في الكاروسيل",
  "required": false,
  "value": true,
  "selected": true,
  "conditions": [{ "id": "promo_mobile_layout", "operation": "=", "value": "carousel" }]
}
```

#### promo_carousel_autoplay
```json
{
  "id": "promo_carousel_autoplay",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-play",
  "label": "تشغيل الكاروسيل تلقائياً",
  "description": "مُعطَّل افتراضياً. يتوقف عند hover والتركيز.",
  "required": false,
  "value": false,
  "selected": false,
  "conditions": [{ "id": "promo_mobile_layout", "operation": "=", "value": "carousel" }]
}
```

**مجموع إعدادات الكتلة: 21**

---

## ثانياً: حقول البلاطة (per-tile — داخل collection)**

تُعلَن ضمن `fields` داخل collection البلاطات (`tiles`).

> **قيد تقني:** حقول الكتلة (fields) داخل collection لا تدعم `conditions` بناءً على حقول أخيها في نفس الكتلة. جميع الحقول تظهر في المحرر. المنطق الشرطي يُنفَّذ في كود React.

---

### المجموعة 1: الصور

#### tiles.image
```json
{
  "type": "string",
  "format": "image",
  "icon": "sicon-image",
  "id": "tiles.image",
  "label": "صورة البلاطة",
  "description": "المقاس الموصى به: 1200×1600 بكسل (portrait 3:4).",
  "required": true,
  "value": null
}
```

#### tiles.mobile_image
```json
{
  "type": "string",
  "format": "image",
  "icon": "sicon-mobile-01",
  "id": "tiles.mobile_image",
  "label": "صورة الجوال (اختياري)",
  "description": "قصاصة مخصصة ≤ 639px. تُستخدم الصورة الرئيسية عند الفراغ.",
  "required": false,
  "value": null
}
```

#### tiles.image_fit
```json
{
  "id": "tiles.image_fit",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "عرض الصورة",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ملء الإطار — cover (الافتراضي)", "value": "cover", "key": "tif-cover" }],
  "options": [
    { "label": "ملء الإطار — cover (الافتراضي)", "value": "cover", "key": "tif-cover" },
    { "label": "إظهار كاملة — contain", "value": "contain", "key": "tif-contain" }
  ]
}
```

#### tiles.desktop_focal
```json
{
  "id": "tiles.desktop_focal",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نقطة ارتكاز الصورة (سطح المكتب)",
  "description": "الجزء المرئي الأساسي عند القص. اليسار/اليمين: موضع فيزيائي.",
  "source": "Manual",
  "required": false,
  "selected": [{ "label": "وسط (الافتراضي)", "value": "center", "key": "tdf-center" }],
  "options": [
    { "label": "أعلى - يسار", "value": "top-left", "key": "tdf-tl" },
    { "label": "أعلى - وسط", "value": "top-center", "key": "tdf-tc" },
    { "label": "أعلى - يمين", "value": "top-right", "key": "tdf-tr" },
    { "label": "وسط - يسار", "value": "center-left", "key": "tdf-cl" },
    { "label": "وسط (الافتراضي)", "value": "center", "key": "tdf-center" },
    { "label": "وسط - يمين", "value": "center-right", "key": "tdf-cr" },
    { "label": "أسفل - يسار", "value": "bottom-left", "key": "tdf-bl" },
    { "label": "أسفل - وسط", "value": "bottom-center", "key": "tdf-bc" },
    { "label": "أسفل - يمين", "value": "bottom-right", "key": "tdf-br" }
  ]
}
```

#### tiles.mobile_focal
```json
{
  "id": "tiles.mobile_focal",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-mobile-01",
  "label": "نقطة ارتكاز الصورة (الجوال)",
  "description": "«يرث سطح المكتب» يستخدم نفس إعداد سطح المكتب.",
  "source": "Manual",
  "required": false,
  "selected": [{ "label": "يرث سطح المكتب (الافتراضي)", "value": "inherit-desktop", "key": "tmf-inherit" }],
  "options": [
    { "label": "يرث سطح المكتب (الافتراضي)", "value": "inherit-desktop", "key": "tmf-inherit" },
    { "label": "أعلى - يسار", "value": "top-left", "key": "tmf-tl" },
    { "label": "أعلى - وسط", "value": "top-center", "key": "tmf-tc" },
    { "label": "أعلى - يمين", "value": "top-right", "key": "tmf-tr" },
    { "label": "وسط - يسار", "value": "center-left", "key": "tmf-cl" },
    { "label": "وسط", "value": "center", "key": "tmf-center" },
    { "label": "وسط - يمين", "value": "center-right", "key": "tmf-cr" },
    { "label": "أسفل - يسار", "value": "bottom-left", "key": "tmf-bl" },
    { "label": "أسفل - وسط", "value": "bottom-center", "key": "tmf-bc" },
    { "label": "أسفل - يمين", "value": "bottom-right", "key": "tmf-br" }
  ]
}
```

---

### المجموعة 2: محتوى النص

#### tiles.eyebrow
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-format-text-alt",
  "id": "tiles.eyebrow",
  "label": "نص eyebrow فوق العنوان (اختياري)",
  "description": "نص صغير فوق العنوان (مثال: «جديد» أو «حصري»). الأحرف العربية بدون تكبير قسري.",
  "required": false,
  "value": null,
  "placeholder": "جديد",
  "minLength": 0,
  "maxLength": 40
}
```

#### tiles.title
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-typography",
  "id": "tiles.title",
  "label": "عنوان البلاطة",
  "required": false,
  "value": null,
  "placeholder": "مجموعة الصيف",
  "minLength": 0,
  "maxLength": 80
}
```

#### tiles.description
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-typography",
  "id": "tiles.description",
  "label": "وصف مختصر (اختياري)",
  "required": false,
  "value": null,
  "placeholder": "أحدث التصاميم لهذا الموسم",
  "minLength": 0,
  "maxLength": 160
}
```

---

### المجموعة 3: الزر والوجهة

#### tiles.url
```json
{
  "type": "string",
  "format": "url",
  "icon": "sicon-link",
  "id": "tiles.url",
  "label": "وجهة البلاطة (رابط)",
  "description": "رابط نسبي (/products/summer) أو رابط خارجي كامل. يُستخدَم للبلاطة كاملة أو للزر بحسب إعداد «منطقة النقر».",
  "required": false,
  "value": null
}
```

#### tiles.cta_label
```json
{
  "type": "string",
  "format": "text",
  "icon": "sicon-type-square",
  "id": "tiles.cta_label",
  "label": "نص زر CTA (اختياري)",
  "description": "يُخفى الزر تلقائياً عند الفراغ أو عند غياب الرابط.",
  "required": false,
  "value": null,
  "placeholder": "تسوّق الآن",
  "minLength": 0,
  "maxLength": 40
}
```

#### tiles.cta_style
```json
{
  "id": "tiles.cta_style",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-type-square",
  "label": "نمط زر CTA",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "إطار (outline) — الافتراضي", "value": "outline", "key": "tcs-outline" }],
  "options": [
    { "label": "إطار (outline) — الافتراضي", "value": "outline", "key": "tcs-outline" },
    { "label": "مصمت (solid)", "value": "solid", "key": "tcs-solid" },
    { "label": "رابط نصي (text-link)", "value": "text-link", "key": "tcs-text" }
  ]
}
```

#### tiles.clickable_area
```json
{
  "id": "tiles.clickable_area",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-pointer",
  "label": "منطقة النقر",
  "description": "«البلاطة كاملة»: البلاطة بأكملها قابلة للنقر والزر يُرسم كـ <span>. «الزر فقط»: يُتيح تضمين روابط متعددة مستقبلاً دون عناصر تفاعلية متداخلة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "البلاطة كاملة (الافتراضي)", "value": "tile", "key": "tca-tile" }],
  "options": [
    { "label": "البلاطة كاملة (الافتراضي)", "value": "tile", "key": "tca-tile" },
    { "label": "الزر فقط", "value": "cta-only", "key": "tca-cta" }
  ]
}
```

#### tiles.cta_color
```json
{
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "id": "tiles.cta_color",
  "label": "لون مخصص لزر CTA (اختياري)",
  "description": "يتجاوز لون الزر الافتراضي. تأكد من تباين كافٍ مع الخلفية.",
  "required": false,
  "value": null
}
```

---

### المجموعة 4: موضع النص والمحاذاة

#### tiles.text_placement
```json
{
  "id": "tiles.text_placement",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layers-01",
  "label": "موضع النص",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "فوق الصورة (overlay) — الافتراضي", "value": "overlay", "key": "ttp-overlay" }],
  "options": [
    { "label": "فوق الصورة (overlay) — الافتراضي", "value": "overlay", "key": "ttp-overlay" },
    { "label": "أسفل الصورة (below)", "value": "below", "key": "ttp-below" }
  ]
}
```

#### tiles.text_h_align
```json
{
  "id": "tiles.text_h_align",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-align-center",
  "label": "محاذاة النص أفقياً",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يسار (start) — الافتراضي", "value": "start", "key": "ttha-start" }],
  "options": [
    { "label": "يسار (start) — الافتراضي", "value": "start", "key": "ttha-start" },
    { "label": "وسط (center)", "value": "center", "key": "ttha-center" },
    { "label": "يمين (end)", "value": "end", "key": "ttha-end" }
  ]
}
```

#### tiles.text_v_align
```json
{
  "id": "tiles.text_v_align",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-align-center",
  "label": "موضع النص رأسياً (overlay فقط)",
  "description": "يُطبَّق فقط عند text_placement = overlay. يُتجاهَل في وضع below.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "أسفل (bottom) — الافتراضي", "value": "bottom", "key": "ttva-bottom" }],
  "options": [
    { "label": "أعلى (top)", "value": "top", "key": "ttva-top" },
    { "label": "وسط (center)", "value": "center", "key": "ttva-center" },
    { "label": "أسفل (bottom) — الافتراضي", "value": "bottom", "key": "ttva-bottom" }
  ]
}
```

---

### المجموعة 5: التراكب والألوان المخصصة

#### tiles.overlay_type
```json
{
  "id": "tiles.overlay_type",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layers-01",
  "label": "نوع التراكب (overlay فقط)",
  "description": "يُطبَّق فقط عند text_placement = overlay.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "متدرج (gradient) — الافتراضي", "value": "gradient", "key": "tot-gradient" }],
  "options": [
    { "label": "متدرج (gradient) — الافتراضي", "value": "gradient", "key": "tot-gradient" },
    { "label": "صلب (solid)", "value": "solid", "key": "tot-solid" },
    { "label": "بدون تراكب", "value": "none", "key": "tot-none" }
  ]
}
```

#### tiles.overlay_opacity
```json
{
  "id": "tiles.overlay_opacity",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layers-01",
  "label": "كثافة التراكب",
  "description": "يُطبَّق فقط عند overlay_type ≠ none.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "متوسطة (الافتراضي)", "value": "medium", "key": "too-medium" }],
  "options": [
    { "label": "خفيفة", "value": "light", "key": "too-light" },
    { "label": "متوسطة (الافتراضي)", "value": "medium", "key": "too-medium" },
    { "label": "قوية", "value": "strong", "key": "too-strong" }
  ]
}
```

#### tiles.text_color
```json
{
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "id": "tiles.text_color",
  "label": "لون مخصص للنص (overlay فقط، اختياري)",
  "description": "يُطبَّق فقط عند text_placement = overlay. تأكد من تباين كافٍ.",
  "required": false,
  "value": null
}
```

#### tiles.content_bg_color
```json
{
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "id": "tiles.content_bg_color",
  "label": "لون خلفية منطقة النص (below فقط، اختياري)",
  "description": "يُطبَّق فقط عند text_placement = below. اتركه فارغاً للخلفية الافتراضية.",
  "required": false,
  "value": null
}
```

**مجموع حقول البلاطة: 20**

---

## ملخص الجرد النهائي

| المصدر | العدد |
|--------|-------|
| إعدادات الكتلة (block-level) | **21** |
| حقول البلاطة (per-tile) | **20** |
| **المجموع الكلي** | **41** |

---

## خريطة CSS Variables

| المتغير | يُضبَط على | المصدر |
|---------|-----------|--------|
| `--promo-ratio-desktop` | `.promo-section` | `promo_aspect_ratio_desktop` |
| `--promo-ratio-mobile` | `.promo-section` (media) | `promo_aspect_ratio_mobile` |
| `--promo-gap` | `.promo-grid` | `promo_tile_gap` |
| `--promo-radius` | `.promo-tile` | `promo_section_radius` |
| `--promo-spacing` | `.promo-section` | `promo_section_spacing` |
| `--promo-section-bg` | `.promo-section` | `promo_section_bg_color` |
| `--promo-section-title-color` | `.promo-section__header` | `promo_section_title_color` |
| `--promo-section-desc-color` | `.promo-section__header` | `promo_section_description_color` |
| `--promo-tile-focal-x` | `.promo-tile__img` | `tiles.desktop_focal` (X component) |
| `--promo-tile-focal-y` | `.promo-tile__img` | `tiles.desktop_focal` (Y component) |
| `--promo-tile-focal-x-mobile` | `.promo-tile__img` (media) | `tiles.mobile_focal` |
| `--promo-tile-focal-y-mobile` | `.promo-tile__img` (media) | `tiles.mobile_focal` |
| `--promo-tile-content-bg` | `.promo-tile__caption` | `tiles.content_bg_color` |
| `--promo-tile-cta-color` | `.promo-tile__cta` | `tiles.cta_color` |
| `--promo-tile-text-color` | `.promo-tile__content` | `tiles.text_color` |
| `--promo-overlay-opacity` | `.promo-tile__overlay` | `tiles.overlay_opacity` → قيم: 0.25/0.45/0.65 |
