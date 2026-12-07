# Research: 011 — Component Settings

**Date**: 2026-12-07 | **Feature**: specs/011-component-settings

---

## RES-01 — Hero Height: الحالة الراهنة ≠ 100vh

**Decision**: `hero_height_desktop: full` يحافظ على المعادلة الحالية (`clamp(640px, min(56.25vw, calc(100vh - 40px)), 880px)`)، وليس `100vh` حرفياً.

**Finding**: `.forme-hero` في `hero.scss:16` يستخدم نسبة عرض 56.25vw (16:9) مع حد أدنى 640px وأقصى 880px. الارتفاع ليس `100vh`. إضافة `--hero-height` كـ CSS variable على العنصر يضمن التوافق:

```scss
.forme-hero { height: var(--hero-height, clamp(640px, min(56.25vw, calc(100vh - 40px)), 880px)); }
```

**Height map**:
| قيمة | desktop | mobile (svh) | mobile (vh fallback) |
|------|---------|--------------|----------------------|
| full | var الافتراضي (clamp المحفوظ) | 100svh | 100vh |
| large | 85vh | 80svh | 80vh |
| medium | 75vh | 70svh | 70vh |
| compact | 60vh | 55svh | 55vh |

**Rationale**: قيمة `full` تُعيد تعيين `--hero-height` إلى العرض عند `full` desktop — أو تتركها دون تعيين لتستخدم `var()` الاحتياطية (الافتراضية). للجوال `full = 100svh` لأن الكتلة على الجوال لا تستخدم نسبة عرض.

**svh support**: Chrome 108+، Firefox 101+، Safari 15.4+. الوضع الاحتياطي: `@supports not (height: 1svh) { .forme-hero--h-mobile-${x} { height: ${y}vh; } }`

---

## RES-02 — object-position: logical keywords غير مدعوم

**Decision**: نقطة ارتكاز الصورة تُطبَّق كـ SCSS بـ `[dir="rtl"]` و`[dir="ltr"]` بدلاً من القيم المنطقية (`start`/`end`) مع `object-position`.

**Finding**: CSS `object-position` لا يدعم الكلمات المنطقية (`start`/`end`) في أي متصفح متاح حالياً. يجب استخدام `left`/`right` ومعالجة RTL يدوياً:

```scss
[dir="ltr"] .forme-hero--focal-top-start .hero__img  { object-position: top left }
[dir="rtl"] .forme-hero--focal-top-start .hero__img  { object-position: top right }
[dir="ltr"] .forme-hero--focal-top-center .hero__img { object-position: top center }
// ... إلخ
```

**نقاط الارتكاز الـ 9** × **اتجاهان** = 18 قاعدة SCSS للـ desktop. Mobile تضاف 8 قواعد إضافية (عدا `inherit-desktop`). إجمالي: 34 قاعدة SCSS قابلة للتوليد تلقائياً بـ SCSS loop.

**البديل المرفوض**: CSS variable inline (`style="--focal-x: left"`) — أعقد ولا يقلل عدد الأسطر ويُدخل JS في منطق تخطيط بصري.

---

## RES-03 — ProductCard Image Ratio Override (Block-level)

**Decision**: NewArrivals يُضيف `product-card-img--${naRatio}` على عنصر `.forme-na` مع SCSS ذي تحديد أعلى للتغلب على الكلاس العالمي من `.app-inner`.

**Finding**: `product.scss:255` يستهدف `.product-card-img--square .s-product-card-vertical`. للتغلب على هذه القاعدة من عنصر أقرب (`.forme-na`) نستخدم تحديد مزدوج:

```scss
.forme-na.product-card-img--square .s-product-card-vertical .s-product-card-image { ... }
```

الوزن: (0,2,0) > (0,1,0) → يتغلب. `inherit-global` = لا يُضاف كلاس على `.forme-na`.

**البديل المرفوض**: `data-na-ratio` attribute — يتطلب SCSS مختلفاً ولا يُعيد استخدام القواعد الموجودة.

---

## RES-04 — ScrollCarousel Columns

**Decision**: CSS modifier class `.forme-na--cols-4` على `.forme-na` wrapper يُغيّر `flex-basis` على `.forme-na__slide`.

**Finding**: `ScrollCarousel` لا يقبل prop لعدد الأعمدة (interface: `children, className, heading, prevLabel, nextLabel, autoPlay, showProgressBar`). التحكم بعدد الأعمدة المرئية يتم بالكامل عبر CSS على المحتوى (`forme-na__slide` flex-basis):

```scss
.forme-na--cols-4 .forme-na__slide {
  @media (min-width: 1024px) {
    flex-basis: calc((100% - 20px * 3) / 4);
  }
}
```

**Default (3 cols)**: `calc((100% - 20px * 2) / 3)` — الكود الحالي في `home-blocks.scss:2176`.

---

## RES-05 — SBC Image Fit

**Decision**: CSS modifier `.forme-sbc--contain` على `.forme-sbc` wrapper يُغيّر `object-fit` على `.forme-sbc__img`.

**Finding**: `home-blocks.scss:1908`: `.forme-sbc__img { object-fit: cover }`. التعديل بسيط:

```scss
.forme-sbc--contain .forme-sbc__img { object-fit: contain; background: var(--forme-alt); }
```

`background: var(--forme-alt)` يملأ المساحة حول الصورة عند `contain` بلون سطح متناسق.

---

## RES-06 — Section Scheme Override (SBC + NA)

**Decision**: إعادة استخدام `resolveScheme()` الموجودة في `formePalette.ts`. نفس نمط Footer.

**Finding**: `resolveScheme(value, legacyBool)` في `formePalette.ts:393`. Footer.tsx يستخدمها هكذا:

```tsx
const { theme } = useTwilight();
const tmSettings = theme?.settings as Record<string, unknown> | undefined;
const footerScheme = resolveScheme(tmSettings?.footer_scheme, tmSettings?.footer_is_dark);
const schemeClass = footerScheme === 'dark' ? ' forme-scheme-dark' : footerScheme === 'light' ? ' forme-scheme-light' : '';
```

لـ SBC و NA: `resolveScheme(data?.sbc_scheme, undefined)` (لا يوجد legacy boolean).

---

## RES-07 — Secondary CTA Style

**Decision**: CSS modifier class `forme-hero--cta2-${style}` على `<section>`. لا يوجد conflict مع `cta2_bg` / `cta2_color` per-slide لأن inline style على العنصر يتغلب دائماً على class-based rules.

**Current**: `.btn--hero-secondary` = outline style (implicit من CSS الحالي). الكلاس الجديد يُضيف SCSS لـ `solid` و`text-link`:

```scss
.forme-hero--cta2-solid .btn--hero-secondary    { background: var(--forme-accent); color: var(--forme-on-accent); border-color: transparent }
.forme-hero--cta2-text-link .btn--hero-secondary { background: transparent; border-color: transparent; padding-inline: 0 }
```

---

## RES-08 — Mobile Align

**Decision**: CSS modifier class `forme-hero--mobile-align-${value}` على `<section>`. يستهدف `.hero__copy` داخل `@media (max-width: 1023px)`.

**Logical CSS**: `start` = `flex-start` و`text-align: start`، `end` = `flex-end` و`text-align: end`. RTL-safe بدون `[dir]` selectors.

---

## RES-09 — SSR Safety

جميع القيم الجديدة تُحسَب من `data` prop (block settings) أو `theme?.settings` المتاحة على الخادم. لا `useEffect` يُطبَّق inline styles أو classes — كل شيء مُحسَب في وقت الرندر. لا FOUC.

الاستثناء الوحيد: نقطة الارتكاز (focal) مُطبَّقة كـ CSS modifier class على `<section>` — مُحسَب من `data.slides[i].desktop_focal` المتاح في الرندر.

---

## RES-10 — twilight.json Field Support

تأكيد: جميع الأنواع المستخدمة موجودة في الكتل الحالية:
- `items` / `dropdown-list` → ✅ موجود في جميع الكتل الثلاث
- `boolean` / `switch` → ✅ موجود
- إضافة حقول داخل `collection.fields[]` → ✅ `slides.cta2_text` و`slides.heading_color` مثال قائم

لا حاجة لأنواع حقول جديدة.

---

## RES-11 — Salla Product Sources (NewArrivals)

**Finding**: `NewArrivals.tsx:36` يستخدم `product.queries.list({ source, sourceValue, perPage })` من `@salla.sa/twilight-theme-engine/api/product`. القيم المدعومة لـ `ProductsListSource` تُحدَّد من engine. الكتلة الحالية تعرض dropdown للـ products في twilight.json. لا تغيير في sources — `na_columns` و`na_scheme` و`na_card_img_ratio` فقط.

---

## RES-13 — SBC Layout Architecture

**Decision**: ثلاثة layout modifiers على `.forme-sbc` wrapper:
- `asymmetric` (default) → لا class → السلوك الحالي (`forme-sbc__grid--N`) محفوظ
- `uniform` → `forme-sbc--uniform` + CSS var `--sbc-cols: N` → `grid-template-columns: repeat(var(--sbc-cols, 3), 1fr)`
- `carousel` → `forme-sbc--carousel` → `ScrollCarousel` wrapper، كل `<li>` يصبح slide

**Mobile**: `--sbc-mobile-layout: carousel|grid` كـ CSS var — SCSS يتعامل معها داخل `@media (max-width: 767px)`.

**Backward compat**: لا class يُضاف عند `sbc_layout: asymmetric` (أو غير مُعيَّن) → السلوك القائم محفوظ تماماً.

---

## RES-14 — SBC/NA Color + Spacing Tokens

**Decision**: CSS custom properties كـ inline styles على wrapper element.

| متغير | نطاق | fallback |
|-------|------|---------|
| `--sbc-bg` | SBC section | `transparent` |
| `--sbc-heading-color` | heading text | `var(--forme-text)` |
| `--sbc-text-color` | card name + meta | `var(--forme-muted)` |
| `--sbc-section` | padding-block | `var(--forme-section)` |
| `--sbc-radius` | card border-radius | `var(--forme-radius)` |
| `--na-bg` | NA section | `transparent` |
| `--na-heading-color` | heading text | `var(--forme-text)` |
| `--na-description-color` | eyebrow text | `var(--forme-muted)` |
| `--na-section` | padding-block | `var(--forme-section)` |

للـ spacing: تُعاد استخدام `SPACING_MAP` من `formePalette.ts` (`compact/default/spacious → clamp()`).
للـ radius: تُعاد استخدام `RADIUS_MAP` من `formePalette.ts` (`sharp/subtle/soft/rounded/extra-rounded → px`).

---

## RES-15 — NA Layout Architecture

**Decision**: تحكم ثلاثي المستويات بـ CSS custom properties:
- Desktop (≥1024px): `--na-cols` (قيم: 2/3/4/5)
- Tablet (768–1023px): `--na-cols-tablet` (قيم: 2/3)
- Mobile (<768px): `--na-cols-mobile` (قيم: 1/2)

للـ carousel: `flex-basis: calc((100% - gap × (N-1)) / N)` per breakpoint.
للـ grid: `grid-template-columns: repeat(var(--na-cols), 1fr)` per breakpoint.

**na_autoplay**: يمرر `autoPlay={true}` لـ ScrollCarousel فقط عند `na_layout === 'carousel'`. يحترم `useMotionAllowed()` القائم على `prefers-reduced-motion`.

**CTA auto-destination (FR-N12)** — بدون setting إضافي:
```tsx
function deriveCtaUrl(source: string, sourceValue: unknown, explicit: string): string {
  if (explicit && explicit !== '#') return explicit;
  if (source === 'categories') return sourceValue ? `/categories/${sourceValue}` : '/categories';
  if (source === 'latest' || source === 'best_selling' || source === 'sales') return '/products';
  if (source === 'brands') return '/brands';
  return '';
}
```

---

## RES-16 — ProductsListSource: مصادر المنزل الصالحة

**محقَّق من**: `node_modules/@salla.sa/twilight-theme-engine/dist/api/product.d.ts`

**الكامل**: `'brands'|'categories'|'json'|'landing-page'|'latest'|'offers'|'recently'|'related'|'selected'|'tags'|'top-rated'|'wishlist'|'search'|'sales'|'reorder'|'best_selling'`

**مناسبة لـ NA (homepage block)**:
| المصدر | المقابل العربي | الحالة |
|---------|---------------|--------|
| `latest` | أحدث المنتجات | ✅ مُنفَّذ في NA |
| `best_selling` | الأكثر مبيعاً | ✅ |
| `sales` | المخفَّضة | ✅ |
| `top-rated` | الأعلى تقييماً | ✅ |
| `categories` | من فئة | ✅ (يحتاج source_value) |
| `selected` | يدوي | ✅ (يحتاج source_value) |
| `brands` | ماركة | ✅ (يحتاج source_value) |
| `tags` | وسم | ✅ (يحتاج source_value) |
| `offers` | العروض | ✅ |

**غير مناسبة** (تحتاج سياق المتسوق/المنتج): `recently`, `wishlist`, `related`, `search`, `reorder`, `json`, `landing-page`

**ملاحظة**: NA لا تُعيِّن هذه المصادر مباشرة — المحرر الأصلي لـ Salla يوفر UI اختيار المصدر في حقل `products` الديناميكي. لا تغيير في twilight.json للمصادر.

---

## RES-12 — قيود مؤكدة

| القيد | الوضع |
|-------|-------|
| CSS `object-position: start` | ❌ غير مدعوم — محلول: SCSS بـ `[dir]` selectors |
| ScrollCarousel columns prop | ❌ لا يوجد — محلول: CSS modifier class |
| SBC grid/carousel layout variants | ⚠️ خارج نطاق 011 — الطلب المعتمد = cover/contain فقط |
| NA grid layout | ⚠️ خارج نطاق 011 — الكتلة carousel فقط |
| NA tablet columns (768–1023px) | ⚠️ خارج نطاق 011 — desktop فقط (≥ 1024px) كما في الموافقة |
| SBC local radius/spacing overrides | ⚠️ خارج نطاق 011 — لم يُوافَق عليه |
| Hero carousel navigation/animation | ✅ موجود من spec 002 — محفوظ |
