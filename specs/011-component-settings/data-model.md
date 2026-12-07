# Data Model: 011 — Component Settings

**Date**: 2026-12-07 (مُحدَّث بعد مراجعة الموافقة الموسَّعة) | **Feature**: specs/011-component-settings

---

## الإحصاء الكامل للإعدادات — 29 إعداد

**الحساب**:
- HeroBlock block-level: **4**
- HeroBlock per-slide: **2**
- ShopByCategory: **11**
- NewArrivals: **12**
- **المجموع: 29**

---

### 1. HeroBlock — إعدادات block-level (4 إعدادات)

| المعرّف | النوع / الصيغة | القيمة الافتراضية | الخيارات |
|---------|----------------|-------------------|---------|
| `hero_height_desktop` | `items / dropdown-list` | `original` | `original` · `compact` · `medium` · `full` |
| `hero_height_mobile` | `items / dropdown-list` | `original` | `original` · `compact` · `medium` · `full` |
| `hero_mobile_align` | `items / dropdown-list` | `start` | `start` · `center` · `end` |
| `hero_cta2_style` | `items / dropdown-list` | `outline` | `outline` · `solid` · `text-link` |

### 2. HeroBlock — إعدادات per-slide (2 إعدادات، داخل slides collection)

| المعرّف | النوع / الصيغة | القيمة الافتراضية | الخيارات |
|---------|----------------|-------------------|---------|
| `slides.desktop_focal` | `items / dropdown-list` | `center` | 9 مواضع: top-left · top-center · top-right · center-left · center · center-right · bottom-left · bottom-center · bottom-right |
| `slides.mobile_focal` | `items / dropdown-list` | `inherit-desktop` | نفس الـ 9 مواضع + `inherit-desktop` |

### 3. ShopByCategory — إعدادات block-level (11 إعداداً)

| المعرّف | النوع / الصيغة | القيمة الافتراضية | الخيارات / القيود |
|---------|----------------|-------------------|---------|
| `sbc_layout` | `items / dropdown-list` | `asymmetric` | `asymmetric` · `uniform` · `carousel` |
| `sbc_columns_desktop` | `items / dropdown-list` | `3` | `2` · `3` · `4` · `5` — **مشروط**: يظهر فقط عند `sbc_layout = uniform` |
| `sbc_mobile_layout` | `items / dropdown-list` | `carousel` | `carousel` · `grid` |
| `sbc_bg_color` | `string / color` | `null` | لون اختياري |
| `sbc_heading_color` | `string / color` | `null` | لون اختياري |
| `sbc_text_color` | `string / color` | `null` | لون اختياري |
| `sbc_spacing` | `items / dropdown-list` | `inherit` | `inherit` · `compact` · `default` · `spacious` |
| `sbc_radius` | `items / dropdown-list` | `inherit` | `inherit` · `sharp` · `subtle` · `soft` · `rounded` · `extra-rounded` |
| `sbc_image_fit` | `items / dropdown-list` | `cover` | `cover` · `contain` |
| `sbc_show_count` | `boolean / switch` | `true` | — |
| `sbc_scheme` | `items / dropdown-list` | `inherit` | `inherit` · `light` · `dark` |

### 4. NewArrivals — إعدادات block-level (12 إعداداً)

| المعرّف | النوع / الصيغة | القيمة الافتراضية | الخيارات / القيود |
|---------|----------------|-------------------|---------|
| `na_layout` | `items / dropdown-list` | `carousel` | `carousel` · `grid` |
| `na_columns_desktop` | `items / dropdown-list` | `3` | `2` · `3` · `4` · `5` |
| `na_columns_tablet` | `items / dropdown-list` | `2` | `2` · `3` |
| `na_columns_mobile` | `items / dropdown-list` | `1` | `1` · `2` |
| `na_autoplay` | `boolean / switch` | `false` | — **مشروط**: يظهر فقط عند `na_layout = carousel` |
| `na_show_arrows` | `boolean / switch` | `true` | — يتحكم في ظهور أسهم التنقل (prev/next) في الكاروسيل |
| `na_scheme` | `items / dropdown-list` | `inherit` | `inherit` · `light` · `dark` |
| `na_card_img_ratio` | `items / dropdown-list` | `inherit-global` | `inherit-global` · `auto` · `square` · `portrait` · `landscape` |
| `na_bg_color` | `string / color` | `null` | لون اختياري |
| `na_heading_color` | `string / color` | `null` | لون اختياري |
| `na_description_color` | `string / color` | `null` | لون اختياري |
| `na_spacing` | `items / dropdown-list` | `inherit` | `inherit` · `compact` · `default` · `spacious` |

---

## قرار المعدّ 29: `na_show_arrows`

**المشكلة**: `ScrollCarousel` يُظهر الأسهم تلقائياً عند تجاوز المحتوى للعرض (`!rail?.fits`). لا يوجد تبديل يتحكم فيه التاجر.

**الحل**: إعداد `na_show_arrows` boolean (افتراضي: `true`). عند `false` يُضاف `forme-na--no-arrows` على `.forme-na`؛ CSS تُخفي `.scroll-carousel__nav` داخله. لا تعديل على `ScrollCarousel`.

**الأثر على العدد**: 28 (العقود السابقة) + 1 (`na_show_arrows`) = **29** ✓

---

## مصادر المنتجات — تحقق من دعم Native Picker

**الاستعلام**: هل picker طبيعي (`source: "products"` في twilight.json) يدعم جميع المصادر المُعتمدة؟

**النتيجة**: نعم — `ProductsListSource` في الحزمة (`twilight-theme-engine@1.0.228`) يتضمن:
```
'brands' | 'categories' | 'json' | 'landing-page' | 'latest' | 'offers'
| 'recently' | 'related' | 'selected' | 'tags' | 'top-rated'
| 'wishlist' | 'search' | 'sales' | 'reorder' | 'best_selling'
```

**المصادر المُعتمدة للصفحة الرئيسية** (جميعها موجودة في النوع):
`latest` ✓ | `best_selling` ✓ | `sales` ✓ | `top-rated` ✓ | `categories` ✓ | `selected` ✓ | `brands` ✓ | `tags` ✓ | `offers` ✓

**المصادر السياقية المُستبعدة** (تحتاج سياق الصفحة): `recently` · `wishlist` · `related` · `search` · `reorder`. وكذلك `json` و`landing-page` غير ملائمين للكتل.

---

## قواعد الوراثة والأسبقية

### ارتفاع Hero

```
hero_height_desktop → --hero-height (CSS var على .forme-hero في سياق desktop)
hero_height_mobile  → --hero-height مُعاد تعريفه داخل @media (max-width: 1023px)
```

| قيمة | desktop | mobile | ملاحظة |
|------|---------|--------|--------|
| `original` (default) | لا modifier class → clamp المحفوظ | لا modifier class → clamp المحفوظ | لا تغيير بصري |
| `compact` | `60vh` | `55svh` / `55vh` fallback | |
| `medium` | `75vh` | `70svh` / `70vh` fallback | |
| `full` | `100dvh` / `100vh` fallback | `100dvh` / `100vh` fallback | يملأ المشاهَد |

**ملاحظات**:
- `dvh` = dynamic viewport height — Chrome 108+, Firefox 101+, Safari 15.4+. احتياطي: `vh`.
- `svh` (small viewport) على الجوال — يمنع قطع المحتوى بشريط المتصفح.
- `original` ≠ `full` — الكتلة الحالية تستخدم `clamp(640px, min(56.25vw, calc(100vh - 40px)), 880px)` وليس ملء الشاشة.

### نقطة الارتكاز (Focal Point) — CSS Custom Properties

**المبدأ**: موضع فيزيائي (يسار/يمين/وسط) — نفس المعنى في RTL وLTR.

**تطبيق CSS Variables** (2 قواعد SCSS فقط):
```scss
.hero__img {
  object-position: var(--focal-x, center) var(--focal-y, center);
}
@media (max-width: 1023px) {
  .hero__img {
    object-position:
      var(--focal-m-x, var(--focal-x, center))
      var(--focal-m-y, var(--focal-y, center));
  }
}
```

**خريطة القيم**:
```ts
const FOCAL_MAP: Record<string, [string, string]> = {
  'top-left':     ['left',   'top'],
  'top-center':   ['center', 'top'],
  'top-right':    ['right',  'top'],
  'center-left':  ['left',   'center'],
  'center':       ['center', 'center'],
  'center-right': ['right',  'center'],
  'bottom-left':  ['left',   'bottom'],
  'bottom-center':['center', 'bottom'],
  'bottom-right': ['right',  'bottom'],
};
// 'center' → no vars set (CSS default = center center)
// 'inherit-desktop' → no mobile vars set → CSS cascade يرث desktop
```

**التطبيق في JSX**: inline styles (`--focal-x`, `--focal-y`) على عنصر `.hero__slide`.
موقع desktop focal مختلف عن center → يُضاف `--focal-x`/`--focal-y`.
موقع mobile focal ≠ `inherit-desktop` → يُضاف `--focal-m-x`/`--focal-m-y`.

**الميزات**: 2 قاعدة CSS، لا `[dir]` selectors، mobile يرث desktop تلقائياً، SSR-safe.

### محاذاة المحتوى على الجوال

```
start  → no class (default, يرث slide.align)
center → forme-hero--mobile-align-center → .hero__copy @ mobile: text-align: center
end    → forme-hero--mobile-align-end    → .hero__copy @ mobile: text-align: end
```
فقط داخل `@media (max-width: 1023px)`.

### نمط CTA الثاني

```
outline   → no class (default, btn--hero-ghost الحالي)
solid     → forme-hero--cta2-solid     → filled background
text-link → forme-hero--cta2-text-link → no border, no background
```
Per-slide `cta2_bg` / `cta2_color` كـ inline styles تتغلب دائماً.

**ملاحظة**: اسم class الزر الثاني في JSX هو `btn--hero-ghost`؛ CSS modifiers تستهدفه بـ `.forme-hero--cta2-* .btn--hero-ghost`.

### نظام ألوان SBC / NA

```
inherit / null → no class (يرث النمط العالمي)
light          → forme-scheme-light على عنصر الكتلة الجذر
dark           → forme-scheme-dark  على عنصر الكتلة الجذر
```
يُنفَّذ بـ `resolveScheme(readChoice(data.sbc_scheme), undefined)` من `formePalette.ts`.

### ألوان محلية (SBC + NA)

```
sbc_bg_color / na_bg_color         → --sbc-bg / --na-bg         (inline style على wrapper)
sbc_heading_color / na_heading_color → --sbc-heading-color / --na-heading-color
sbc_text_color / na_description_color → --sbc-text-color / --na-description-color
```
يُطبَّق فقط عند وجود قيمة (`normalizeHex()` من `formePalette.ts`). لا قيمة → لا inline style.

### مسافات SBC / NA

```
inherit  → لا inline style (يرث --forme-section العالمي)
compact  → --sbc-section / --na-section: clamp(40px, 3.6vw + 28px, 80px)
default  → --sbc-section / --na-section: clamp(56px, 5vw + 40px, 112px)
spacious → --sbc-section / --na-section: clamp(72px, 6.4vw + 52px, 144px)
```
نفس `SPACING_MAP` في `formePalette.ts`. يُطبَّق كـ `--sbc-section` / `--na-section` inline style.

### زوايا SBC (`sbc_radius`)

```
inherit       → لا inline style (يرث --forme-radius العالمي)
sharp         → --sbc-radius: 0px
subtle        → --sbc-radius: 2px
soft          → --sbc-radius: 4px
rounded       → --sbc-radius: 8px
extra-rounded → --sbc-radius: 16px
```
نفس `RADIUS_MAP` في `formePalette.ts`.

### تخطيط SBC

```
asymmetric → no layout class (التخطيط الحالي غير المتماثل)
uniform    → forme-sbc--uniform → CSS grid بـ --sbc-cols: N (من sbc_columns_desktop)
carousel   → forme-sbc--carousel → ScrollCarousel أفقي
```
`sbc_columns_desktop` ← `--sbc-cols: N` كـ inline style (يظهر فقط عند `uniform`).
`sbc_mobile_layout` ← `--sbc-mobile-layout: carousel|grid` كـ inline style على wrapper.

### تخطيط NA

```
carousel → لا class (default ScrollCarousel الحالي)
grid     → forme-na--grid → CSS grid بـ --na-cols
```
أعمدة:
```
--na-cols: N         (من na_columns_desktop، desktop ≥ 1024px)
--na-cols-tablet: N  (من na_columns_tablet، 768–1023px)
--na-cols-mobile: N  (من na_columns_mobile، < 768px)
```

### نسبة صور NA

```
inherit-global → لا class (يرث الإعداد العالمي من .app-inner)
auto           → forme-na--ratio-auto
square         → forme-na--ratio-square   → aspect-ratio: 1
portrait       → forme-na--ratio-portrait → aspect-ratio: 3/4
landscape      → forme-na--ratio-landscape → aspect-ratio: 4/3
```
**الحل**: class مخصصة `forme-na--ratio-*` لتجنب تعارض cascade مع `product.scss` (يُستورَد بعد `home-blocks.scss` في `app.scss`).

### أسهم NA (`na_show_arrows`)

```
true (default) → لا class (الأسهم تظهر عند تجاوز المحتوى — سلوك حالي)
false          → forme-na--no-arrows → CSS تُخفي .scroll-carousel__nav
```
`CarouselDots` (mobile pagination) تظل دائماً مرئية — ضرورة accessibility.

---

## قواعد التوافق مع الخلف — جميع الإعدادات الـ 29

| الإعداد | سلوك المتاجر القديمة (بدون القيمة) |
|---------|-------------------------------------|
| `hero_height_desktop` | لا class → clamp المحفوظ → لا تغيير |
| `hero_height_mobile` | لا class → clamp المحفوظ → لا تغيير |
| `hero_mobile_align` | لا class → لا تعديل على .hero__copy → لا تغيير |
| `hero_cta2_style` | لا class → btn--hero-ghost الحالي محفوظ |
| `slides.desktop_focal` | لا CSS vars → object-position: center center الحالي |
| `slides.mobile_focal` | لا CSS vars → يرث desktop focal عبر cascade |
| `sbc_layout` | لا class → التخطيط غير المتماثل الحالي |
| `sbc_columns_desktop` | لا inline style → CSS default |
| `sbc_mobile_layout` | لا inline style → CSS default (carousel) |
| `sbc_bg_color` | لا inline style → خلفية موروثة |
| `sbc_heading_color` | لا inline style → لون موروث |
| `sbc_text_color` | لا inline style → لون موروث |
| `sbc_spacing` | لا inline style → --forme-section العالمي |
| `sbc_radius` | لا inline style → --forme-radius العالمي |
| `sbc_image_fit` | لا class → cover الحالي |
| `sbc_show_count` | قيمة افتراضية true → يظهر العداد كالمعتاد |
| `sbc_scheme` | لا class → يرث النمط العالمي |
| `na_layout` | لا class → carousel الحالي |
| `na_columns_desktop` | لا inline style → CSS default (3 أعمدة) |
| `na_columns_tablet` | لا inline style → CSS default (2 أعمدة) |
| `na_columns_mobile` | لا inline style → CSS default (1 عمود) |
| `na_autoplay` | false → لا autoplay (سلوك حالي) |
| `na_show_arrows` | true (default) → لا class → أسهم تظهر عند الحاجة |
| `na_scheme` | لا class → يرث النمط العالمي |
| `na_card_img_ratio` | لا class → global ratio من .app-inner محفوظ |
| `na_bg_color` | لا inline style → خلفية موروثة |
| `na_heading_color` | لا inline style → لون موروث |
| `na_description_color` | لا inline style → لون موروث |
| `na_spacing` | لا inline style → --forme-section العالمي |

---

## التحقق من القيود الموجودة — Heading / Description / View All

**ShopByCategory**:
- `eyebrow` ✓ (multilanguage، في twilight.json + مُرندَر في JSX)
- `title` ✓ (multilanguage، في twilight.json + مُرندَر في JSX)
- `view_all_url` ✓ (variable-list، يُخفى عند الفراغ — موثَّق في twilight.json)

**NewArrivals**:
- `eyebrow` ✓ (multilanguage، في twilight.json + مُرندَر في JSX)
- `title` ✓ (multilanguage، في twilight.json + مُرندَر في JSX)
- `display_all_url` ✓ (variable-list، يُخفى عند الفراغ)
- FR-N12 (auto-link logic) ← تغيير كود فقط في Phase 5، لا إعداد جديد

---

## خريطة Modifier Classes والـ CSS Variables

| المعرّف | على عنصر | الآلية |
|---------|---------|--------|
| `forme-hero--h-desktop-compact` | `.forme-hero` | `--hero-height: 60vh` |
| `forme-hero--h-desktop-medium` | `.forme-hero` | `--hero-height: 75vh` |
| `forme-hero--h-desktop-full` | `.forme-hero` | `--hero-height: 100dvh` |
| `forme-hero--h-mobile-compact` | `.forme-hero` | `@mobile: --hero-height: 55svh` |
| `forme-hero--h-mobile-medium` | `.forme-hero` | `@mobile: --hero-height: 70svh` |
| `forme-hero--h-mobile-full` | `.forme-hero` | `@mobile: --hero-height: 100dvh` |
| `forme-hero--mobile-align-center` | `.forme-hero` | `.hero__copy @mobile: center` |
| `forme-hero--mobile-align-end` | `.forme-hero` | `.hero__copy @mobile: end` |
| `forme-hero--cta2-solid` | `.forme-hero` | `.btn--hero-ghost: solid bg` |
| `forme-hero--cta2-text-link` | `.forme-hero` | `.btn--hero-ghost: no border/bg` |
| `--focal-x` / `--focal-y` | `.hero__slide` (inline) | `object-position` |
| `--focal-m-x` / `--focal-m-y` | `.hero__slide` (inline) | `object-position` mobile |
| `forme-sbc--contain` | `.forme-sbc` | `object-fit: contain` |
| `forme-sbc--uniform` | `.forme-sbc` | CSS grid uniform |
| `forme-sbc--carousel` | `.forme-sbc` | scroll carousel layout |
| `forme-scheme-light` | SBC / NA root | scheme tokens light |
| `forme-scheme-dark` | SBC / NA root | scheme tokens dark |
| `forme-na--grid` | `.forme-na` | CSS grid layout |
| `forme-na--ratio-auto` | `.forme-na` | aspect-ratio: auto |
| `forme-na--ratio-square` | `.forme-na` | aspect-ratio: 1 |
| `forme-na--ratio-portrait` | `.forme-na` | aspect-ratio: 3/4 |
| `forme-na--ratio-landscape` | `.forme-na` | aspect-ratio: 4/3 |
| `forme-na--no-arrows` | `.forme-na` | `.scroll-carousel__nav: display:none` |

---

## التغييرات على الملفات (محدَّثة)

### twilight.json
- `components[path=home.forme-hero].fields[]` ← +4 block-level + +2 per-slide (داخل `slides.fields[]`)
- `components[path=home.forme-shop-by-category].fields[]` ← +11 حقلاً
- `components[path=home.forme-new-arrivals].fields[]` ← +12 حقلاً

### app/components/home/HeroBlock.tsx
- إضافة `import { readChoice } from '../../lib/formePalette'`
- `HeroSlide` interface: إضافة `desktop_focal?` و`mobile_focal?`
- `FOCAL_MAP` constant (9 entries)
- Modifier classes: height (desktop/mobile), align, cta2, focal inline styles per-slide

### app/components/home/ShopByCategory.tsx
- إضافة `import { readChoice, resolveScheme, normalizeHex } from '../../lib/formePalette'`
- استهلاك: sbc_layout, sbc_columns_desktop, sbc_mobile_layout, colors, spacing, radius, image_fit, show_count, scheme

### app/components/home/NewArrivals.tsx
- إضافة `import { readChoice, resolveScheme, normalizeHex } from '../../lib/formePalette'`
- استهلاك: na_layout, columns (3 breakpoints), autoplay, show_arrows, scheme, card_ratio, colors, spacing
- FR-N12 auto-destination logic

### app/styles/04-components/hero.scss
- `height: var(--hero-height, clamp(...))` على `.forme-hero`
- Height modifiers (desktop/mobile)
- Focal point CSS variable rules (2 قواعد)
- Mobile align modifiers
- CTA2 style modifiers

### app/styles/04-components/home-blocks.scss
- SBC: contain modifier, layout variants (uniform/carousel), color tokens, spacing, radius
- NA: column CSS vars (3 breakpoints), grid layout, ratio modifiers, color tokens, spacing, arrows hide

### tests/
- `HeroBlock.test.tsx` — +18 tests (phases 2+3)
- `ShopByCategory.test.tsx` — +14 tests (phases 4+4B)
- `NewArrivals.test.tsx` — +14 tests (phase 5)
- `tests/integration/011-component-settings.test.tsx` — +3 tests (phase 6)

### No changes needed
- `app/lib/formePalette.ts` ← utilities موجودة
- `app/components/common/ScrollCarousel.tsx` ← لا تعديل (CSS modifier approach)
- `app/components/product/ProductCard.tsx` ← لا تعديل
