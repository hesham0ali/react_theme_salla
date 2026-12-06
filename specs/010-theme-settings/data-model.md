# Data Model: 010 — Global Theme Settings & Header Customization

**Date**: 2026-12-06

---

## New `twilight.json` Settings — Full Schema

### Phase 1 — Global Design Tokens

#### `forme_default_scheme`
```json
{
  "id": "forme_default_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "النمط الافتراضي للصفحة",
  "description": "يحدد مظهر المتجر الافتراضي لجميع الزوار. يمكن تجاوزه لرأس الصفحة وتذييلها باستقلالية.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "فاتح", "value": "light", "key": "forme-scheme-light" }],
  "options": [
    { "label": "فاتح", "value": "light", "key": "forme-scheme-light" },
    { "label": "داكن", "value": "dark", "key": "forme-scheme-dark" }
  ]
}
```

#### `header_scheme`
```json
{
  "id": "header_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "نظام ألوان رأس الصفحة",
  "description": "يتيح ضبط نظام الألوان في رأس الصفحة بشكل مستقل عن النمط العام.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث النمط العام", "value": "inherit", "key": "header-scheme-inherit" }],
  "options": [
    { "label": "يرث النمط العام", "value": "inherit", "key": "header-scheme-inherit" },
    { "label": "فاتح دائماً", "value": "light", "key": "header-scheme-light" },
    { "label": "داكن دائماً", "value": "dark", "key": "header-scheme-dark" }
  ],
  "groups": ["header"]
}
```

#### `footer_scheme`
```json
{
  "id": "footer_scheme",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-color-palette",
  "label": "نظام ألوان تذييل الصفحة",
  "description": "يتيح ضبط نظام الألوان في تذييل الصفحة بشكل مستقل عن النمط العام.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "يرث النمط العام", "value": "inherit", "key": "footer-scheme-inherit" }],
  "options": [
    { "label": "يرث النمط العام", "value": "inherit", "key": "footer-scheme-inherit" },
    { "label": "فاتح دائماً", "value": "light", "key": "footer-scheme-light" },
    { "label": "داكن دائماً", "value": "dark", "key": "footer-scheme-dark" }
  ],
  "groups": ["footer"]
}
```

#### `forme_border_radius`
```json
{
  "id": "forme_border_radius",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "زوايا العناصر",
  "description": "يطبَّق على البطاقات والأزرار والحقول وعناصر التخطيط. لا يؤثر على الأيقونات الدائرية والشارات والصور المستديرة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ناعمة خفيفة — FORME (2px)", "value": "subtle", "key": "forme-radius-subtle" }],
  "options": [
    { "label": "حادة (0px)", "value": "sharp", "key": "forme-radius-sharp" },
    { "label": "ناعمة خفيفة — الافتراضي FORME (2px)", "value": "subtle", "key": "forme-radius-subtle" },
    { "label": "ناعمة (4px)", "value": "soft", "key": "forme-radius-soft" },
    { "label": "مدوّرة (8px)", "value": "rounded", "key": "forme-radius-rounded" },
    { "label": "إضافية (16px)", "value": "extra-rounded", "key": "forme-radius-extra" }
  ]
}
```

#### `forme_section_spacing`
```json
{
  "id": "forme_section_spacing",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-layout-01",
  "label": "المسافة بين الأقسام",
  "description": "المسافة الرأسية بين أقسام الصفحة الرئيسية. لا تؤثر على رأس الصفحة أو تذييلها.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "افتراضي", "value": "default", "key": "forme-spacing-default" }],
  "options": [
    { "label": "متراص (80px)", "value": "compact", "key": "forme-spacing-compact" },
    { "label": "افتراضي — FORME (112px)", "value": "default", "key": "forme-spacing-default" },
    { "label": "مريح (144px)", "value": "spacious", "key": "forme-spacing-spacious" }
  ]
}
```

#### `forme_animations`
```json
{
  "id": "forme_animations",
  "type": "boolean",
  "icon": "sicon-move",
  "label": "تفعيل الحركات والانتقالات",
  "description": "عند التعطيل تُزال جميع تأثيرات الحركة من القالب. مفيد لتحسين الأداء أو تجربة الزوار الذين يفضلون تقليل الحركة.",
  "format": "switch",
  "required": false,
  "value": true,
  "selected": true
}
```

---

### Phase 2 — Header Settings

#### `header_logo_width`
```json
{
  "id": "header_logo_width",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "حجم الشعار (سطح المكتب)",
  "description": "الحد الأقصى لعرض الشعار على شاشات سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "افتراضي (160px)", "value": "default", "key": "logo-width-default" }],
  "options": [
    { "label": "صغير (96px)", "value": "small", "key": "logo-width-small" },
    { "label": "متوسط (128px)", "value": "medium", "key": "logo-width-medium" },
    { "label": "افتراضي — FORME (160px)", "value": "default", "key": "logo-width-default" },
    { "label": "كبير (200px)", "value": "large", "key": "logo-width-large" }
  ],
  "groups": ["header"]
}
```

#### `header_logo_width_mobile`
```json
{
  "id": "header_logo_width_mobile",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-image",
  "label": "حجم الشعار (الجوال)",
  "description": "الحد الأقصى لعرض الشعار على الأجهزة المحمولة — مستقل عن إعداد سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "افتراضي (120px)", "value": "default", "key": "logo-width-m-default" }],
  "options": [
    { "label": "صغير (72px)", "value": "small", "key": "logo-width-m-small" },
    { "label": "متوسط (96px)", "value": "medium", "key": "logo-width-m-medium" },
    { "label": "افتراضي — FORME (120px)", "value": "default", "key": "logo-width-m-default" }
  ],
  "groups": ["header"]
}
```

#### `header_logo_dark`
```json
{
  "id": "header_logo_dark",
  "type": "string",
  "icon": "sicon-image",
  "label": "شعار للوضع الداكن (اختياري)",
  "description": "يظهر تلقائياً حين يكون نظام الألوان داكناً. اتركه فارغاً لاستخدام شعار المتجر الأصلي.",
  "format": "image",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_logo_transparent`
```json
{
  "id": "header_logo_transparent",
  "type": "string",
  "icon": "sicon-image",
  "label": "شعار الرأس الشفاف (اختياري)",
  "description": "يظهر تلقائياً حين يكون رأس الصفحة شفافاً فوق صورة البطل (العنصر الأول). الأولوية: هذا الشعار > شعار الوضع الداكن > الشعار الأصلي.",
  "format": "image",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_scroll_desktop`
```json
{
  "id": "header_scroll_desktop",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "سلوك التمرير (سطح المكتب)",
  "description": "يحدد كيف يتصرف رأس الصفحة عند التمرير على شاشات سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ثابت", "value": "static", "key": "scroll-desktop-static" }],
  "options": [
    { "label": "ثابت (الافتراضي) — لا يتثبت", "value": "static", "key": "scroll-desktop-static" },
    { "label": "مثبّت — يبقى في أعلى الصفحة", "value": "sticky", "key": "scroll-desktop-sticky" },
    { "label": "مضغوط — يصغر عند التمرير", "value": "compact", "key": "scroll-desktop-compact" },
    { "label": "إخفاء ذكي — يختفي عند النزول ويعود عند الصعود", "value": "smart-hide", "key": "scroll-desktop-smart" }
  ],
  "groups": ["header"]
}
```

#### `header_scroll_mobile`
```json
{
  "id": "header_scroll_mobile",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-move",
  "label": "سلوك التمرير (الجوال)",
  "description": "يحدد كيف يتصرف رأس الصفحة عند التمرير على الأجهزة المحمولة — مستقل عن إعداد سطح المكتب.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "ثابت", "value": "static", "key": "scroll-mobile-static" }],
  "options": [
    { "label": "ثابت (الافتراضي) — لا يتثبت", "value": "static", "key": "scroll-mobile-static" },
    { "label": "مثبّت — يبقى في أعلى الصفحة", "value": "sticky", "key": "scroll-mobile-sticky" },
    { "label": "مضغوط — يصغر عند التمرير", "value": "compact", "key": "scroll-mobile-compact" },
    { "label": "إخفاء ذكي — يختفي عند النزول ويعود عند الصعود", "value": "smart-hide", "key": "scroll-mobile-smart-hide" }
  ],
  "groups": ["header"]
}
```

#### `header_full_width`
```json
{
  "id": "header_full_width",
  "type": "boolean",
  "icon": "sicon-layout-01",
  "label": "رأس الصفحة بعرض الشاشة الكاملة",
  "description": "عند التفعيل يمتد رأس الصفحة من حافة إلى حافة بدلاً من الحاوية المقيدة بالعرض الأقصى.",
  "format": "switch",
  "required": false,
  "value": false,
  "selected": false,
  "groups": ["header"]
}
```

#### `header_bg_color`
```json
{
  "id": "header_bg_color",
  "type": "string",
  "icon": "sicon-paint-bucket",
  "label": "لون خلفية رأس الصفحة (اختياري)",
  "description": "لون مخصص لخلفية رأس الصفحة عند وجوده. اتركه فارغاً لاستخدام لون خلفية الصفحة. لا يظهر في وضع الرأس الشفاف.",
  "format": "color",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_text_color`
```json
{
  "id": "header_text_color",
  "type": "string",
  "icon": "sicon-paint-bucket",
  "label": "لون نصوص وأيقونات الرأس (فاتح — اختياري)",
  "description": "يطبَّق على النصوص والأيقونات في رأس الصفحة حين يكون بالوضع الفاتح. اتركه فارغاً لاشتقاق اللون تلقائياً حسب خلفية الرأس.",
  "format": "color",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_border_color`
```json
{
  "id": "header_border_color",
  "type": "string",
  "icon": "sicon-paint-bucket",
  "label": "لون حدود الرأس (فاتح — اختياري)",
  "description": "الخط الفاصل أسفل رأس الصفحة في الوضع الفاتح. اتركه فارغاً لاستخدام لون الحد الافتراضي.",
  "format": "color",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_bg_color_dark`
```json
{
  "id": "header_bg_color_dark",
  "type": "string",
  "icon": "sicon-paint-bucket",
  "label": "لون خلفية الرأس (داكن — اختياري)",
  "description": "يطبَّق على خلفية رأس الصفحة حين يكون بالوضع الداكن. اتركه فارغاً لاستخدام خلفية النمط الداكن.",
  "format": "color",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_text_color_dark`
```json
{
  "id": "header_text_color_dark",
  "type": "string",
  "icon": "sicon-paint-bucket",
  "label": "لون نصوص وأيقونات الرأس (داكن — اختياري)",
  "description": "يطبَّق على النصوص والأيقونات في رأس الصفحة حين يكون بالوضع الداكن. اتركه فارغاً لاشتقاق اللون تلقائياً.",
  "format": "color",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_border_color_dark`
```json
{
  "id": "header_border_color_dark",
  "type": "string",
  "icon": "sicon-paint-bucket",
  "label": "لون حدود الرأس (داكن — اختياري)",
  "description": "الخط الفاصل أسفل رأس الصفحة في الوضع الداكن. اتركه فارغاً لاستخدام لون الحد الافتراضي.",
  "format": "color",
  "required": false,
  "value": null,
  "groups": ["header"]
}
```

#### `header_cart_icon`
```json
{
  "id": "header_cart_icon",
  "type": "items",
  "format": "dropdown-list",
  "icon": "sicon-bag",
  "label": "أيقونة السلة",
  "description": "أيقونة زر السلة في رأس الصفحة.",
  "source": "Manual",
  "required": true,
  "selected": [{ "label": "حقيبة (الافتراضي)", "value": "bag", "key": "cart-icon-bag" }],
  "options": [
    { "label": "حقيبة (الافتراضي)", "value": "bag", "key": "cart-icon-bag" },
    { "label": "عربة تسوق", "value": "cart", "key": "cart-icon-cart" },
    { "label": "سلة", "value": "basket", "key": "cart-icon-basket" }
  ],
  "groups": ["header"]
}
```

#### `header_show_shadow`
```json
{
  "id": "header_show_shadow",
  "type": "boolean",
  "icon": "sicon-layers-01",
  "label": "ظل سفلي لرأس الصفحة",
  "description": "يضيف ظلاً خفيفاً أسفل رأس الصفحة عند التثبيت. لا يظهر في وضع الرأس الشفاف.",
  "format": "switch",
  "required": false,
  "value": false,
  "selected": false,
  "groups": ["header"]
}
```

---

### Phase 3 — Footer

#### `footer_show_watermark`
```json
{
  "id": "footer_show_watermark",
  "type": "boolean",
  "icon": "sicon-layers-01",
  "label": "إظهار علامة FORME المائية في أسفل الصفحة",
  "description": "الكلمة الكبيرة FORME في أسفل الصفحة. عند التعطيل لا تترك مساحة فارغة.",
  "format": "switch",
  "required": false,
  "value": true,
  "selected": true,
  "groups": ["footer"]
}
```

---

## CSS Token Contracts

### New tokens output by `FormeTokens.tsx`

| Token | Type | Maps from | Default |
|---|---|---|---|
| `--forme-radius` | CSS length | `forme_border_radius` | `2px` (subtle — FORME default; SCSS static value unchanged) |
| `--forme-section-override` | CSS `clamp()` or unset | `forme_section_spacing` | unset → SCSS media-query fallback applies |
| `--forme-logo-max-width` | CSS length | `header_logo_width` | `160px` |
| `--forme-logo-max-width-mobile` | CSS length | `header_logo_width_mobile` | `120px` |
| `--forme-header-bg` | CSS color | `header_bg_color` | unset (inherits `--forme-bg`) |
| `--forme-header-text` | CSS color | `header_text_color` | unset (falls back to `--forme-header-contrast-text` then `--forme-text`) |
| `--forme-header-border` | CSS color | `header_border_color` | unset (inherits `--forme-border`) |
| `--forme-header-bg-dark` | CSS color | `header_bg_color_dark` | unset (inherits `--forme-bg` in dark context) |
| `--forme-header-text-dark` | CSS color | `header_text_color_dark` | unset (falls back to `--forme-header-contrast-text-dark` then `--forme-text`) |
| `--forme-header-border-dark` | CSS color | `header_border_color_dark` | unset (inherits `--forme-border` in dark context) |
| `--forme-header-contrast-text` | CSS color | derived from `header_bg_color` luminance | unset — fallback only when `header_text_color` not set |
| `--forme-header-contrast-text-dark` | CSS color | derived from `header_bg_color_dark` luminance | unset — fallback only when `header_text_color_dark` not set |

> `--forme-section-override` feeds into `--forme-section` via SCSS: `:root { --forme-section: var(--forme-section-override, 112px); }` and `@media (max-width:640px) { --forme-section: var(--forme-section-override, 72px); }`. When the override is a `clamp()` value, it adapts fluidly to any viewport and overrides both breakpoints.

### Token value maps

**`forme_border_radius` → `--forme-radius`:**
| Setting value | CSS value | Notes |
|---|---|---|
| `sharp` | `0px` | — |
| `subtle` (default) | `2px` | Matches existing FORME appearance — no visual change for existing stores |
| `soft` | `4px` | — |
| `rounded` | `8px` | — |
| `extra-rounded` | `16px` | — |

> The SCSS static fallback `--forme-radius: 2px` on `:root` is NOT changed. When `forme_border_radius` is unset or `subtle`, `formeLayoutCss()` outputs `--forme-radius: 2px` explicitly (matching the SCSS value). Zero visual regression for all existing stores.

**`forme_section_spacing` → `--forme-section-override` (fluid `clamp()`):**
| Setting value | `--forme-section-override` value | At 320px viewport | At 1440px viewport |
|---|---|---|---|
| `compact` | `clamp(40px, 3.6vw + 28px, 80px)` | 40px | 80px |
| `default` | `clamp(56px, 5vw + 40px, 112px)` | 56px | 112px |
| `spacious` | `clamp(72px, 6.4vw + 52px, 144px)` | 72px | 144px |
| unset | — (not output) | 72px (SCSS media-query fallback) | 112px (SCSS `:root` fallback) |

> The clamp formula interpolates linearly across the viewport range 320px–1440px. No separate mobile token needed — the clamp handles all viewport sizes. The SCSS media-query fallback is preserved for backward compat when the setting is unset.

**`header_logo_width` → `--forme-logo-max-width`:**
| Setting value | CSS value |
|---|---|
| `small` | `96px` |
| `medium` | `128px` |
| `default` | `160px` |
| `large` | `200px` |

**`header_logo_width_mobile` → `--forme-logo-max-width-mobile`:**
| Setting value | CSS value |
|---|---|
| `small` | `72px` |
| `medium` | `96px` |
| `default` | `120px` |

---

## Body Classes Applied by `ThemeLayout.tsx` (new)

| Class | Trigger | CSS effect |
|---|---|---|
| `colour-mode-dark` | `forme_default_scheme === 'dark'` | `:root` dark scheme via `useDocumentClass` |
| `no-animate` | `forme_animations === false` | Disables all theme transitions |
| `header-compact-on-scroll` | `header_scroll_* === 'compact'` on active viewport | Compact height on `.is-scrolled` |
| `header-smart-hide` | `header_scroll_* === 'smart-hide'` on active viewport | Transform + hide class |
| `header-full-width` | `header_full_width === true` | Removes container max-width |
| `header-shadow` | `header_show_shadow === true` | Box shadow on sticky+solid |

---

## Backward Compatibility Fallback Map

| Old setting | New setting | Fallback logic in code |
|---|---|---|
| `topnav_is_dark: true/false` | `header_scheme` | If `header_scheme` unset: `topnav_is_dark ? 'dark' : 'light'`. Both preserved in `twilight.json`. |
| `footer_is_dark: true/false` | `footer_scheme` | If `footer_scheme` unset: `footer_is_dark ? 'dark' : 'light'`. |
| `header_is_sticky: true/false` | `header_scroll_desktop` / `header_scroll_mobile` | If `header_scroll_*` unset: `header_is_sticky ? 'sticky' : 'static'`. |

---

## SCSS Changes

| File | Change |
|---|---|
| `app/styles/01-settings/forme-tokens.scss` | **Do NOT change** `--forme-radius: 2px` (static default preserved). Change `--forme-section: 112px` → `--forme-section: var(--forme-section-override, 112px)` and `@media(max-width:640px) { --forme-section: var(--forme-section-override, 72px); }`. Add `body.colour-mode-dark { @include forme-scheme('dark'); }`. |
| `app/styles/04-components/header.scss` | Add: compact-on-scroll height rules, smart-hide transform + transition, full-width override, shadow conditional, logo token usage, alternate logo CSS switching. |

---

## TypeScript Changes

| File | Change |
|---|---|
| `app/lib/formePalette.ts` | Add `FormeLayoutSettings` interface, `formeLayoutCss()` function (outputs `--forme-radius`, `--forme-section-override` with `clamp()`, logo-width tokens, `--forme-header-bg/text/border` for light and `--forme-header-bg/text/border-dark` for dark, plus auto-contrast fallback tokens derived from background luminance when text color is not set). |
| `app/components/layout/FormeTokens.tsx` | Extend to call `formeLayoutCss()` and append to `<style>` output. |
| `app/components/layout/ThemeLayout.tsx` | Read new settings; apply new body classes via `useEffect` or `useDocumentClass`. |
| `app/components/layout/Header.tsx` | Read new header settings; apply scroll behavior; render alternate logos; render cart icon variant; apply header scheme class. |
| `app/components/layout/Footer.tsx` | Read `footer_scheme` and `footer_show_watermark`; apply scheme class; conditional watermark render. |
| `app/components/icons.tsx` | Add `ShoppingCartIcon`, `ShoppingBasketIcon`. |
