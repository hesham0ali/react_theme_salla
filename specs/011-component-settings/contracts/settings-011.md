# Settings Contract: 011 — Component Settings

**Date**: 2026-12-07 (مُراجَع بناءً على تعليقات الموافقة)

---

## Hero Carousel — إعدادات جديدة (block-level)

### hero_height_desktop
```json
{
  "id": "hero_height_desktop",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "ارتفاع البطل (سطح المكتب)",
  "description": "يحدد ارتفاع قسم البطل على شاشات سطح المكتب. «أصلي» يحافظ على النسبة الحالية (16:9 مع حدود). «ملء الشاشة» يملأ ارتفاع النافذة بالكامل.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "أصلي — نسبة FORME (الافتراضي)", "value": "original", "key": "hero-height-d-original" }],
  "options": [
    { "label": "أصلي — نسبة FORME (الافتراضي)", "value": "original", "key": "hero-height-d-original" },
    { "label": "مضغوط — 60% من الشاشة", "value": "compact", "key": "hero-height-d-compact" },
    { "label": "متوسط — 75% من الشاشة", "value": "medium", "key": "hero-height-d-medium" },
    { "label": "ملء الشاشة الكاملة", "value": "full", "key": "hero-height-d-full" }
  ]
}
```

### hero_height_mobile
```json
{
  "id": "hero_height_mobile",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "ارتفاع البطل (الجوال)",
  "description": "يحدد ارتفاع قسم البطل على الأجهزة المحمولة — مستقل عن إعداد سطح المكتب. «ملء الشاشة» يتكيف مع ظهور شريط المتصفح.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "أصلي — نسبة FORME (الافتراضي)", "value": "original", "key": "hero-height-m-original" }],
  "options": [
    { "label": "أصلي — نسبة FORME (الافتراضي)", "value": "original", "key": "hero-height-m-original" },
    { "label": "مضغوط — 55% من الشاشة", "value": "compact", "key": "hero-height-m-compact" },
    { "label": "متوسط — 70% من الشاشة", "value": "medium", "key": "hero-height-m-medium" },
    { "label": "ملء الشاشة الكاملة", "value": "full", "key": "hero-height-m-full" }
  ]
}
```

### hero_mobile_align
```json
{
  "id": "hero_mobile_align",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "محاذاة المحتوى على الجوال",
  "description": "يحدد محاذاة النصوص والأزرار أفقياً على الأجهزة المحمولة، بصرف النظر عن محاذاة سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "بداية (الافتراضي)", "value": "start", "key": "hero-align-m-start" }],
  "options": [
    { "label": "بداية (يرث إعداد سطح المكتب)", "value": "start", "key": "hero-align-m-start" },
    { "label": "مركز", "value": "center", "key": "hero-align-m-center" },
    { "label": "نهاية", "value": "end", "key": "hero-align-m-end" }
  ]
}
```

### hero_cta2_style
```json
{
  "id": "hero_cta2_style",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-type-square",
  "label": "نمط الزر الثاني",
  "description": "يتحكم في مظهر زر الدعوة الثاني في جميع شرائح البطل. تبقى ألوان الشريحة الفردية (cta2_bg, cta2_color) فاعلة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "إطار فقط (الافتراضي)", "value": "outline", "key": "hero-cta2-outline" }],
  "options": [
    { "label": "إطار فقط (الافتراضي)", "value": "outline", "key": "hero-cta2-outline" },
    { "label": "مملوء", "value": "solid", "key": "hero-cta2-solid" },
    { "label": "نص رابط", "value": "text-link", "key": "hero-cta2-text" }
  ]
}
```

---

## Hero Carousel — إعدادات per-slide (داخل slides.fields[])

**ملاحظة**: نقطة الارتكاز هي موضع فيزيائي (يسار/يمين/وسط) — نفس المعنى في العربية والإنجليزية.

### slides.desktop_focal
```json
{
  "id": "slides.desktop_focal",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نقطة ارتكاز الصورة (سطح المكتب)",
  "description": "يحدد الجزء المرئي الأساسي من الصورة على سطح المكتب عند القص. اليسار واليمين يشيران إلى الموضع الفيزيائي في الصورة.",
  "source": "Manual",
  "required": false,
  "selected": [{ "label": "وسط (الافتراضي)", "value": "center", "key": "focal-d-center" }],
  "options": [
    { "label": "أعلى - يسار", "value": "top-left", "key": "focal-d-top-left" },
    { "label": "أعلى - وسط", "value": "top-center", "key": "focal-d-top-center" },
    { "label": "أعلى - يمين", "value": "top-right", "key": "focal-d-top-right" },
    { "label": "وسط - يسار", "value": "center-left", "key": "focal-d-center-left" },
    { "label": "وسط (الافتراضي)", "value": "center", "key": "focal-d-center" },
    { "label": "وسط - يمين", "value": "center-right", "key": "focal-d-center-right" },
    { "label": "أسفل - يسار", "value": "bottom-left", "key": "focal-d-bottom-left" },
    { "label": "أسفل - وسط", "value": "bottom-center", "key": "focal-d-bottom-center" },
    { "label": "أسفل - يمين", "value": "bottom-right", "key": "focal-d-bottom-right" }
  ]
}
```

### slides.mobile_focal
```json
{
  "id": "slides.mobile_focal",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نقطة ارتكاز الصورة (الجوال)",
  "description": "يحدد الجزء المرئي الأساسي من الصورة على الجوال. «يرث سطح المكتب» يستخدم نفس إعداد سطح المكتب.",
  "source": "Manual",
  "required": false,
  "selected": [{ "label": "يرث سطح المكتب (الافتراضي)", "value": "inherit-desktop", "key": "focal-m-inherit" }],
  "options": [
    { "label": "يرث سطح المكتب (الافتراضي)", "value": "inherit-desktop", "key": "focal-m-inherit" },
    { "label": "أعلى - يسار", "value": "top-left", "key": "focal-m-top-left" },
    { "label": "أعلى - وسط", "value": "top-center", "key": "focal-m-top-center" },
    { "label": "أعلى - يمين", "value": "top-right", "key": "focal-m-top-right" },
    { "label": "وسط - يسار", "value": "center-left", "key": "focal-m-center-left" },
    { "label": "وسط", "value": "center", "key": "focal-m-center" },
    { "label": "وسط - يمين", "value": "center-right", "key": "focal-m-center-right" },
    { "label": "أسفل - يسار", "value": "bottom-left", "key": "focal-m-bottom-left" },
    { "label": "أسفل - وسط", "value": "bottom-center", "key": "focal-m-bottom-center" },
    { "label": "أسفل - يمين", "value": "bottom-right", "key": "focal-m-bottom-right" }
  ]
}
```

---

## ShopByCategory — إعدادات جديدة

### sbc_layout *(جديد)*
```json
{
  "id": "sbc_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "تخطيط قسم الفئات",
  "description": "«غير متساوية» هو التخطيط الأصلي الحالي. «متساوية» يعرض الفئات في شبكة منتظمة. «شريط متحرك» يعرضها أفقياً بالتمرير.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "غير متساوية (الافتراضي)", "value": "asymmetric", "key": "sbc-layout-asym" }],
  "options": [
    { "label": "غير متساوية (الافتراضي)", "value": "asymmetric", "key": "sbc-layout-asym" },
    { "label": "شبكة متساوية", "value": "uniform", "key": "sbc-layout-uniform" },
    { "label": "شريط متحرك", "value": "carousel", "key": "sbc-layout-carousel" }
  ]
}
```

### sbc_columns_desktop *(جديد — مشروط: sbc_layout = uniform)*
```json
{
  "id": "sbc_columns_desktop",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة الشبكة المتساوية (سطح المكتب)",
  "description": "يحدد عدد الأعمدة في تخطيط «الشبكة المتساوية» على شاشات سطح المكتب. لا يؤثر على التخطيطات الأخرى.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "3 أعمدة (الافتراضي)", "value": "3", "key": "sbc-cols-3" }],
  "options": [
    { "label": "2 أعمدة", "value": "2", "key": "sbc-cols-2" },
    { "label": "3 أعمدة (الافتراضي)", "value": "3", "key": "sbc-cols-3" },
    { "label": "4 أعمدة", "value": "4", "key": "sbc-cols-4" },
    { "label": "5 أعمدة", "value": "5", "key": "sbc-cols-5" }
  ],
  "conditions": [{ "id": "sbc_layout", "operation": "=", "value": "uniform" }]
}
```

### sbc_mobile_layout *(جديد)*
```json
{
  "id": "sbc_mobile_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "تخطيط الجوال",
  "description": "كيفية عرض بطاقات الفئات على الأجهزة المحمولة — شريط متحرك أفقي أو شبكة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "شريط متحرك (الافتراضي)", "value": "carousel", "key": "sbc-m-carousel" }],
  "options": [
    { "label": "شريط متحرك (الافتراضي)", "value": "carousel", "key": "sbc-m-carousel" },
    { "label": "شبكة", "value": "grid", "key": "sbc-m-grid" }
  ]
}
```

### sbc_bg_color *(جديد)*
```json
{
  "id": "sbc_bg_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون خلفية القسم (اختياري)",
  "description": "يُطبَّق على خلفية قسم «تسوق حسب الفئة». اتركه فارغاً للون الخلفية التلقائي.",
  "required": false,
  "value": null
}
```

### sbc_heading_color *(جديد)*
```json
{
  "id": "sbc_heading_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون العنوان (اختياري)",
  "description": "يُطبَّق على عنوان القسم. اتركه فارغاً لاستخدام لون النص التلقائي.",
  "required": false,
  "value": null
}
```

### sbc_text_color *(جديد)*
```json
{
  "id": "sbc_text_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون النص (اختياري)",
  "description": "يُطبَّق على أسماء الفئات وعداد المنتجات. اتركه فارغاً لاستخدام لون النص التلقائي.",
  "required": false,
  "value": null
}
```

### sbc_spacing *(جديد)*
```json
{
  "id": "sbc_spacing",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "المسافة الرأسية للقسم",
  "description": "يتجاوز الإعداد العالمي للمسافات لهذا القسم فقط.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث الإعداد العالمي", "value": "inherit", "key": "sbc-spacing-inherit" }],
  "options": [
    { "label": "يرث الإعداد العالمي", "value": "inherit", "key": "sbc-spacing-inherit" },
    { "label": "متقاربة", "value": "compact", "key": "sbc-spacing-compact" },
    { "label": "متوازنة", "value": "default", "key": "sbc-spacing-default" },
    { "label": "واسعة", "value": "spacious", "key": "sbc-spacing-spacious" }
  ]
}
```

### sbc_radius *(جديد)*
```json
{
  "id": "sbc_radius",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "زوايا بطاقات الفئات",
  "description": "يتجاوز الإعداد العالمي لزوايا العناصر لبطاقات الفئات فقط.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث الإعداد العالمي", "value": "inherit", "key": "sbc-radius-inherit" }],
  "options": [
    { "label": "يرث الإعداد العالمي", "value": "inherit", "key": "sbc-radius-inherit" },
    { "label": "حادة", "value": "sharp", "key": "sbc-radius-sharp" },
    { "label": "خفيفة", "value": "subtle", "key": "sbc-radius-subtle" },
    { "label": "ناعمة", "value": "soft", "key": "sbc-radius-soft" },
    { "label": "مستديرة", "value": "rounded", "key": "sbc-radius-rounded" },
    { "label": "مستديرة جداً", "value": "extra-rounded", "key": "sbc-radius-extra" }
  ]
}
```

### sbc_image_fit
```json
{
  "id": "sbc_image_fit",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "عرض صور الفئات",
  "description": "«ملء الإطار» يقص الصورة لتملأ البطاقة. «إظهار الصورة كاملة» يعرض الصورة كاملة بدون قص.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ملء الإطار (الافتراضي)", "value": "cover", "key": "sbc-fit-cover" }],
  "options": [
    { "label": "ملء الإطار (الافتراضي)", "value": "cover", "key": "sbc-fit-cover" },
    { "label": "إظهار الصورة كاملة", "value": "contain", "key": "sbc-fit-contain" }
  ]
}
```

### sbc_show_count
```json
{
  "id": "sbc_show_count",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-toggle-off",
  "label": "إظهار عدد المنتجات في بطاقة الفئة",
  "description": "يعرض عدد المنتجات أسفل اسم كل فئة. عند الإيقاف لا تُترك مساحة فارغة.",
  "required": false,
  "value": true,
  "selected": true
}
```

### sbc_scheme
```json
{
  "id": "sbc_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "نظام ألوان قسم «تسوق حسب الفئة»",
  "description": "يتيح ضبط نظام الألوان لهذا القسم بشكل مستقل عن النمط العام للصفحة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث النمط العام", "value": "inherit", "key": "sbc-scheme-inherit" }],
  "options": [
    { "label": "يرث النمط العام", "value": "inherit", "key": "sbc-scheme-inherit" },
    { "label": "فاتح دائماً", "value": "light", "key": "sbc-scheme-light" },
    { "label": "داكن دائماً", "value": "dark", "key": "sbc-scheme-dark" }
  ]
}
```

---

## NewArrivals — إعدادات جديدة

### na_layout *(جديد)*
```json
{
  "id": "na_layout",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "تخطيط قسم المنتجات الجديدة",
  "description": "«شريط متحرك» يتيح التمرير الأفقي. «شبكة» تعرض المنتجات في شبكة ثابتة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "شريط متحرك (الافتراضي)", "value": "carousel", "key": "na-layout-carousel" }],
  "options": [
    { "label": "شريط متحرك (الافتراضي)", "value": "carousel", "key": "na-layout-carousel" },
    { "label": "شبكة", "value": "grid", "key": "na-layout-grid" }
  ]
}
```

### na_columns_desktop *(يحل محل na_columns السابق)*
```json
{
  "id": "na_columns_desktop",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة المنتجات (سطح المكتب ≥ 1024px)",
  "description": "عدد المنتجات المرئية في آن واحد على شاشات سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "3 منتجات (الافتراضي)", "value": "3", "key": "na-cols-d-3" }],
  "options": [
    { "label": "2 منتجات", "value": "2", "key": "na-cols-d-2" },
    { "label": "3 منتجات (الافتراضي)", "value": "3", "key": "na-cols-d-3" },
    { "label": "4 منتجات", "value": "4", "key": "na-cols-d-4" },
    { "label": "5 منتجات", "value": "5", "key": "na-cols-d-5" }
  ]
}
```

### na_columns_tablet *(جديد)*
```json
{
  "id": "na_columns_tablet",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة المنتجات (الجهاز اللوحي 768–1023px)",
  "description": "عدد المنتجات في الأجهزة اللوحية — مستقل عن سطح المكتب والجوال.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "2 منتجات (الافتراضي)", "value": "2", "key": "na-cols-t-2" }],
  "options": [
    { "label": "2 منتجات (الافتراضي)", "value": "2", "key": "na-cols-t-2" },
    { "label": "3 منتجات", "value": "3", "key": "na-cols-t-3" }
  ]
}
```

### na_columns_mobile *(جديد)*
```json
{
  "id": "na_columns_mobile",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "أعمدة المنتجات (الجوال < 768px)",
  "description": "عدد المنتجات على الأجهزة المحمولة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "منتج واحد (الافتراضي)", "value": "1", "key": "na-cols-m-1" }],
  "options": [
    { "label": "منتج واحد (الافتراضي)", "value": "1", "key": "na-cols-m-1" },
    { "label": "منتجان", "value": "2", "key": "na-cols-m-2" }
  ]
}
```

### na_autoplay *(جديد — مشروط: na_layout = carousel)*
```json
{
  "id": "na_autoplay",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-play",
  "label": "التشغيل التلقائي للشريط",
  "description": "ينتقل الشريط المتحرك تلقائياً. يتوقف عند حركة المؤشر أو تركيز لوحة المفاتيح ويحترم تفضيل «تقليل الحركة».",
  "required": false,
  "value": false,
  "selected": false,
  "conditions": [{ "id": "na_layout", "operation": "=", "value": "carousel" }]
}
```

### na_bg_color *(جديد)*
```json
{
  "id": "na_bg_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون خلفية القسم (اختياري)",
  "description": "يُطبَّق على خلفية قسم «أحدث المنتجات». اتركه فارغاً لاستخدام الخلفية التلقائية.",
  "required": false,
  "value": null
}
```

### na_heading_color *(جديد)*
```json
{
  "id": "na_heading_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون العنوان (اختياري)",
  "description": "يُطبَّق على عنوان القسم. اتركه فارغاً لاستخدام لون النص التلقائي.",
  "required": false,
  "value": null
}
```

### na_description_color *(جديد)*
```json
{
  "id": "na_description_color",
  "type": "string",
  "format": "color",
  "icon": "sicon-paint-bucket",
  "label": "لون النص الوصفي / العنوان الصغير (اختياري)",
  "description": "يُطبَّق على النص الصغير (eyebrow) وأي نص وصفي. اتركه فارغاً لاستخدام اللون الثانوي التلقائي.",
  "required": false,
  "value": null
}
```

### na_spacing *(جديد)*
```json
{
  "id": "na_spacing",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "المسافة الرأسية للقسم",
  "description": "يتجاوز الإعداد العالمي للمسافات لهذا القسم فقط.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث الإعداد العالمي", "value": "inherit", "key": "na-spacing-inherit" }],
  "options": [
    { "label": "يرث الإعداد العالمي", "value": "inherit", "key": "na-spacing-inherit" },
    { "label": "متقاربة", "value": "compact", "key": "na-spacing-compact" },
    { "label": "متوازنة", "value": "default", "key": "na-spacing-default" },
    { "label": "واسعة", "value": "spacious", "key": "na-spacing-spacious" }
  ]
}
```

### na_show_arrows *(جديد — الإعداد رقم 29)*
```json
{
  "id": "na_show_arrows",
  "type": "boolean",
  "format": "switch",
  "icon": "sicon-arrow-left",
  "label": "إظهار أسهم التنقل (prev/next)",
  "description": "يتحكم في ظهور أزرار الانتقال للأمام والخلف في الشريط. نقاط الجوال تبقى مرئية دائماً.",
  "required": false,
  "value": true,
  "selected": true
}
```

### na_scheme
```json
{
  "id": "na_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "نظام ألوان قسم «أحدث المنتجات»",
  "description": "يتيح ضبط نظام الألوان لهذا القسم بشكل مستقل عن النمط العام للصفحة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث النمط العام", "value": "inherit", "key": "na-scheme-inherit" }],
  "options": [
    { "label": "يرث النمط العام", "value": "inherit", "key": "na-scheme-inherit" },
    { "label": "فاتح دائماً", "value": "light", "key": "na-scheme-light" },
    { "label": "داكن دائماً", "value": "dark", "key": "na-scheme-dark" }
  ]
}
```

### na_card_img_ratio
```json
{
  "id": "na_card_img_ratio",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "نسبة صورة المنتج في هذا القسم",
  "description": "يتجاوز الإعداد العالمي لنسبة صورة البطاقة لهذا القسم فقط. «يرث الإعداد العالمي» يستخدم إعداد «بطاقات المنتجات» في الإعدادات العامة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث الإعداد العالمي (الافتراضي)", "value": "inherit-global", "key": "na-ratio-inherit" }],
  "options": [
    { "label": "يرث الإعداد العالمي (الافتراضي)", "value": "inherit-global", "key": "na-ratio-inherit" },
    { "label": "حسب شكل الصورة", "value": "auto", "key": "na-ratio-auto" },
    { "label": "مربعة (1:1)", "value": "square", "key": "na-ratio-square" },
    { "label": "طولية (3:4)", "value": "portrait", "key": "na-ratio-portrait" },
    { "label": "أفقية (4:3)", "value": "landscape", "key": "na-ratio-landscape" }
  ]
}
```

---

## Modifier Classes & CSS Variables Reference (مُراجَع)

| المعرّف | على عنصر | الآلية |
|---------|---------|--------|
| `forme-hero--h-desktop-compact` | `.forme-hero` | `--hero-height: 60vh` |
| `forme-hero--h-desktop-medium` | `.forme-hero` | `--hero-height: 75vh` |
| `forme-hero--h-desktop-full` | `.forme-hero` | `--hero-height: 100dvh` |
| `forme-hero--h-mobile-compact` | `.forme-hero` | `@mobile: --hero-height: 55svh` |
| `forme-hero--h-mobile-medium` | `.forme-hero` | `@mobile: --hero-height: 70svh` |
| `forme-hero--h-mobile-full` | `.forme-hero` | `@mobile: --hero-height: 100dvh` |
| `forme-hero--mobile-align-center` | `.forme-hero` | `.hero__copy @ mobile: center` |
| `forme-hero--mobile-align-end` | `.forme-hero` | `.hero__copy @ mobile: end` |
| `forme-hero--cta2-solid` | `.forme-hero` | `.btn--hero-secondary: solid` |
| `forme-hero--cta2-text-link` | `.forme-hero` | `.btn--hero-secondary: text link` |
| `--focal-x` / `--focal-y` | `.hero__slide` (inline style) | `object-position` via CSS var |
| `--focal-m-x` / `--focal-m-y` | `.hero__slide` (inline style) | `object-position` mobile via CSS var |
| `forme-sbc--contain` | `.forme-sbc` | `.forme-sbc__img: object-fit: contain` |
| `forme-scheme-light` / `forme-scheme-dark` | SBC / NA root | scheme tokens |
| `forme-na--cols-4` | `.forme-na` | `.forme-na__slide @ desktop: 4 col` |
| `forme-na--ratio-square` | `.forme-na` | aspect-ratio: 1 (isolated) |
| `forme-na--ratio-portrait` | `.forme-na` | aspect-ratio: 3/4 (isolated) |
| `forme-na--ratio-landscape` | `.forme-na` | aspect-ratio: 4/3 (isolated) |
| `forme-na--ratio-auto` | `.forme-na` | auto behavior (isolated) |
