# Implementation Plan: 011 — Component Settings

**Branch**: `001-storefront-foundation` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/011-component-settings/spec.md`

---

## Summary

إضافة 10 إعدادات جديدة قابلة للتهيئة على ثلاث كتل رئيسية:
- **Hero Carousel**: ارتفاع مستقل (desktop+mobile) · نقطة ارتكاز الصورة per-slide · محاذاة المحتوى على الجوال · نمط CTA الثاني
- **ShopByCategory**: نمط عرض الصور (cover/contain) · إظهار/إخفاء عداد المنتجات · نظام ألوان مستقل
- **NewArrivals**: أعمدة desktop · نظام ألوان مستقل · نسبة صورة البطاقة

جميع التغييرات CSS/class-based. لا utilities جديدة. لا network requests إضافية. توافق كامل مع الخلف.

---

## Technical Context

**Language/Version**: TypeScript 5.x + React 18 (TSX)
**Primary Dependencies**: `@salla.sa/twilight-theme-engine` · TanStack Start · SCSS (Sass) · Vitest
**Storage**: N/A
**Testing**: Vitest + @testing-library/react
**Target Platform**: Web (Salla Storefront, SSR at edge)
**Performance Goals**: لا runtime cost — جميع التغييرات CSS class-based بدون JS إضافي
**Constraints**: SSR-safe (لا FOUC)، backward-compatible، `pnpm check:manifest` = 0 errors
**Scale/Scope**: 3 كتل، 10 إعدادات وظيفية + 2 per-slide

---

## Constitution Check

| المبدأ | الحالة | التفاصيل |
|--------|--------|---------|
| I. Preserve Engine Behavior | ✅ | لا fork، لا patch، CSS modifier classes فقط |
| II. Supported Extension Points | ✅ | twilight.json components[] fields — موثَّق ومستخدَم حالياً |
| III. Consistent FORME Design | ✅ | توسيع التوكنات الموجودة، لا أنماط خارجية |
| IV. Real Commerce | ✅ | كل الإعدادات في twilight.json مع تسميات ثنائية اللغة |
| V. Accessible & Responsive | ✅ | svh fallback، logical CSS، RTL/LTR SCSS selectors |
| VI. Performance | ✅ | لا dependencies جديدة، لا requests إضافية |
| VII. Arabic RTL | ✅ | كل التسميات عربية، `[dir]` selectors للـ focal points |
| VIII. Licensed Imagery | ✅ | لا أصول جديدة |
| IX. Marketplace Requirements | ✅ | تعزيز capabilities، لا إزالة |

---

## Project Structure

### Documentation (this feature)

```text
specs/011-component-settings/
├── plan.md              ← هذا الملف
├── spec.md              ← المواصفة
├── research.md          ← القرارات التقنية
├── data-model.md        ← نموذج البيانات والخرائط
├── quickstart.md        ← سيناريوهات QA
├── contracts/
│   └── settings-011.md ← JSON الكامل لكل إعداد
└── tasks.md             ← سيُنشأ بـ /speckit-tasks
```

### Source Code (تغييرات محددة)

```text
twilight.json
├── components[home.forme-hero].fields[]       ← +4 block + 2 per-slide
├── components[home.forme-shop-by-category].fields[] ← +3
└── components[home.forme-new-arrivals].fields[]     ← +3

app/components/home/
├── HeroBlock.tsx         ← +hero height+focal+align+cta2 style logic
├── ShopByCategory.tsx    ← +sbc_image_fit+sbc_show_count+sbc_scheme
└── NewArrivals.tsx       ← +na_columns+na_scheme+na_card_img_ratio

app/styles/04-components/
├── hero.scss             ← +height vars, focal classes, align, cta2
└── home-blocks.scss      ← +SBC contain, NA cols, NA ratio overrides

tests/components/home/
├── HeroBlock.test.tsx    ← +18 tests
├── ShopByCategory.test.tsx ← +3 tests
└── NewArrivals.test.tsx  ← +3 tests
```

---

## Phase 0: Foundation (Shared)

**الهدف**: قراءة الوثائق المطلوبة وتأكيد نقاط التوسيع قبل أي كود.

**ما يجب قراءته**:
1. `https://docs.salla.dev/twilight/react/guide/settings` — تأكيد صيغة `items/dropdown-list` داخل `collection.fields[]`
2. `app/lib/formePalette.ts` — تأكيد signature لـ `resolveScheme()` و`readChoice()`
3. `app/styles/04-components/hero.scss` — فهم جميع قواعد الارتفاع و`forme-hero` classes الحالية
4. `app/styles/04-components/home-blocks.scss:1758+` — فهم SBC grid rules
5. `app/styles/04-components/home-blocks.scss:2087+` — فهم NA slide flex rules
6. `app/styles/04-components/product.scss:237+` — فهم `product-card-img--*` rules

**نتيجة Phase 0**: تأكيد جميع نقاط التوسيع، لا تغيير في الكود.

---

## Phase 1: Hero Carousel

**الهدف**: إضافة 4 إعدادات block-level + 2 per-slide لكتلة Hero.

### 1A. twilight.json — Hero fields

موضع الإضافة: داخل `components[path=home.forme-hero].fields[]` بين `hero-controls-title` static و`hero-layout-title` static.

**إضافة** (block-level, 4 حقول — انظر `contracts/settings-011.md`):
- `hero_height_desktop` (dropdown)
- `hero_height_mobile` (dropdown)
- `hero_mobile_align` (dropdown)
- `hero_cta2_style` (dropdown)

موضع الإضافة per-slide: داخل `slides.fields[]` بعد `slides.image` وقبل `slides.mobile_image`:
- `slides.desktop_focal` (dropdown)
- `slides.mobile_focal` (dropdown)

### 1B. hero.scss — CSS Rules

**ارتفاع**:
```scss
.forme-hero {
  height: var(--hero-height, clamp(640px, min(56.25vw, calc(100vh - 40px)), 880px));
}

// Desktop non-full heights
.forme-hero--h-desktop-large   { --hero-height: 85vh }
.forme-hero--h-desktop-medium  { --hero-height: 75vh }
.forme-hero--h-desktop-compact { --hero-height: 60vh }

// Mobile heights (< 1024px) — svh first, vh fallback
@media (max-width: 1023px) {
  .forme-hero--h-mobile-full    { --hero-height: 100svh; @supports not (height: 1svh) { --hero-height: 100vh } }
  .forme-hero--h-mobile-large   { --hero-height: 80svh;  @supports not (height: 1svh) { --hero-height: 80vh  } }
  .forme-hero--h-mobile-medium  { --hero-height: 70svh;  @supports not (height: 1svh) { --hero-height: 70vh  } }
  .forme-hero--h-mobile-compact { --hero-height: 55svh;  @supports not (height: 1svh) { --hero-height: 55vh  } }
}
```

**محاذاة الجوال**:
```scss
@media (max-width: 1023px) {
  .forme-hero--mobile-align-center .hero__copy {
    text-align: center; align-items: center; justify-content: center;
  }
  .forme-hero--mobile-align-end .hero__copy {
    text-align: end; align-items: flex-end; justify-content: flex-end;
  }
}
```

**نمط CTA2**:
```scss
.forme-hero--cta2-solid .btn--hero-secondary {
  background: var(--cta2-bg, var(--forme-accent));
  color: var(--cta2-color, var(--forme-on-accent));
  border-color: transparent;
}
.forme-hero--cta2-text-link .btn--hero-secondary {
  background: transparent;
  border-color: transparent;
  padding-inline: 0;
  &:hover { text-decoration: underline; }
}
```

**Focal Points** (9 presets × 2 directions, desktop + mobile):
```scss
// LTR + RTL pairs for each of 9 focal presets on .hero__img
// Desktop: .forme-hero--focal-${preset}
// Mobile (<1024px): .forme-hero--mfocal-${preset}
// See data-model.md for full 18-entry table
[dir="ltr"] .forme-hero--focal-top-start .hero__img    { object-position: top left }
[dir="rtl"] .forme-hero--focal-top-start .hero__img    { object-position: top right }
// ... (8 more desktop pairs)
@media (max-width: 1023px) {
  [dir="ltr"] .forme-hero--mfocal-top-start .hero__img  { object-position: top left }
  // ... (8 more mobile pairs)
}
```

### 1C. HeroBlock.tsx — Logic

```tsx
// Height
const heightDesktop = readChoice(data.hero_height_desktop) ?? 'full';
const heightMobile  = readChoice(data.hero_height_mobile)  ?? 'full';
const heightMods = [
  heightDesktop !== 'full' && `forme-hero--h-desktop-${heightDesktop}`,
  `forme-hero--h-mobile-${heightMobile}`,  // always add mobile class (full included)
].filter(Boolean).join(' ');

// Mobile align
const mobileAlign = readChoice(data.hero_mobile_align) ?? 'start';
const alignMod = mobileAlign !== 'start' ? `forme-hero--mobile-align-${mobileAlign}` : '';

// CTA2 style
const cta2Style = readChoice(data.hero_cta2_style) ?? 'outline';
const cta2Mod = cta2Style !== 'outline' ? `forme-hero--cta2-${cta2Style}` : '';

// Per-slide focal (computed inside slides.map):
const dFocal = readChoice(slide.desktop_focal) ?? 'center';
const mFocal = readChoice(slide.mobile_focal) ?? 'inherit-desktop';
const focalMods = [
  dFocal !== 'center' && `forme-hero--focal-${dFocal}`,
  mFocal !== 'inherit-desktop' && `forme-hero--mfocal-${mFocal}`,
].filter(Boolean).join(' ');
// Applied on <section className={`...existing... ${heightMods} ${alignMod} ${cta2Mod} ${focalMods}`}>
```

**ملاحظة**: `readChoice` مستورد من `formePalette.ts` — موجود حالياً في HeroBlock بعد G4 fix.

**SSR safety**: كل classes محسوبة من `data` prop المتاح على الخادم.

### 1D. Tests (HeroBlock.test.tsx) — +18 tests

| المجموعة | الاختبارات |
|----------|-----------|
| Height desktop | full → لا class؛ medium/compact/large → class صحيحة |
| Height mobile | نفسه (3 اختبارات) |
| Mobile align | start → لا class؛ center/end → class |
| CTA2 style | outline → لا class؛ solid/text-link → class |
| Focal desktop | center → لا class؛ top-start/bottom-end → class |
| Focal mobile | inherit-desktop → لا class؛ bottom-center → class |

**Checkpoint**: `pnpm test` + `pnpm typecheck` + `pnpm check:manifest`

---

## Phase 2: ShopByCategory

**الهدف**: إضافة 3 إعدادات على SBC.

### 2A. twilight.json — SBC fields

موضع الإضافة: داخل `components[path=home.forme-shop-by-category].fields[]` بعد `categories` dropdown:
- `sbc_image_fit` (dropdown)
- `sbc_show_count` (boolean)
- `sbc_scheme` (dropdown)

### 2B. home-blocks.scss — SBC Rules

```scss
// Image fit
.forme-sbc--contain .forme-sbc__img {
  object-fit: contain;
  background: var(--forme-alt);
}
// Scheme classes applied on .forme-sbc wrapper
// (forme-scheme-dark / forme-scheme-light already defined in forme-tokens.scss)
```

### 2C. ShopByCategory.tsx — Logic

```tsx
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { readChoice, resolveScheme } from '../../lib/formePalette';

// In component:
const { theme } = useTwilight();
const tmSettings = theme?.settings as Record<string, unknown> | undefined;
// Note: sbc_scheme is a block setting (data prop), not theme setting
const sbcScheme = resolveScheme(readChoice(data?.sbc_scheme), undefined);
const schemeClass = sbcScheme === 'dark' ? ' forme-scheme-dark' : sbcScheme === 'light' ? ' forme-scheme-light' : '';
const imageFit = readChoice(data?.sbc_image_fit) ?? 'cover';
const imageFitClass = imageFit === 'contain' ? ' forme-sbc--contain' : '';
const showCount = data?.sbc_show_count !== false; // default true

// JSX:
<div className={`container`}>
  <div className={`forme-sbc${imageFitClass}${schemeClass}`}>
    {/* ... */}
    {showCount && cat.products_count != null && cat.products_count > 0 && (
      <p className="forme-sbc__meta">...</p>
    )}
  </div>
</div>
```

**ملاحظة مهمة**: `sbc_scheme` هو إعداد block-level (من `data` prop)، ليس إعداد theme-level. يُمرَّر مباشرة من `data.sbc_scheme`.

### 2D. Tests (ShopByCategory.test.tsx) — +3 tests

- `sbc_image_fit: contain` → class `forme-sbc--contain` موجودة
- `sbc_show_count: false` → لا عنصر `.forme-sbc__meta`
- `sbc_scheme: dark` → class `forme-scheme-dark` موجودة

**Checkpoint**: `pnpm test` + `pnpm typecheck` + `pnpm check:manifest`

---

## Phase 3: NewArrivals

**الهدف**: إضافة 3 إعدادات على NA.

### 3A. twilight.json — NA fields

موضع الإضافة: داخل `components[path=home.forme-new-arrivals].fields[]` بعد `display_all_url`:
- `na_columns` (dropdown)
- `na_scheme` (dropdown)
- `na_card_img_ratio` (dropdown)

### 3B. home-blocks.scss — NA Rules

```scss
// 4 columns
@media (min-width: 1024px) {
  .forme-na--cols-4 .forme-na__slide {
    flex-basis: calc((100% - 20px * 3) / 4);
  }
}

// Image ratio overrides (higher specificity = double class)
.forme-na.product-card-img--auto     .s-product-card-vertical .s-product-card-image { /* auto rules */ }
.forme-na.product-card-img--square   .s-product-card-vertical .s-product-card-image { aspect-ratio: 1 }
.forme-na.product-card-img--portrait .s-product-card-vertical .s-product-card-image { aspect-ratio: 3/4 }
.forme-na.product-card-img--landscape .s-product-card-vertical .s-product-card-image { aspect-ratio: 4/3 }
```

### 3C. NewArrivals.tsx — Logic

```tsx
import { readChoice, resolveScheme } from '../../lib/formePalette';

// In component:
const naScheme = resolveScheme(readChoice(data?.na_scheme), undefined);
const schemeClass = naScheme === 'dark' ? ' forme-scheme-dark' : naScheme === 'light' ? ' forme-scheme-light' : '';
const columns = readChoice(data?.na_columns) ?? '3';
const colsClass = columns === '4' ? ' forme-na--cols-4' : '';
const cardRatio = readChoice(data?.na_card_img_ratio) ?? 'inherit-global';
const ratioClass = cardRatio !== 'inherit-global' ? ` product-card-img--${cardRatio}` : '';

// JSX:
<div className="container">
  <div className={`forme-na${colsClass}${ratioClass}${schemeClass}`}>
    ...
  </div>
</div>
```

### 3D. Tests (NewArrivals.test.tsx) — +3 tests

- `na_columns: '4'` → class `forme-na--cols-4` موجودة
- `na_scheme: 'light'` → class `forme-scheme-light` موجودة
- `na_card_img_ratio: 'portrait'` → class `product-card-img--portrait` موجودة، `inherit-global` → لا class

**Checkpoint**: `pnpm test` + `pnpm typecheck` + `pnpm check:manifest`

---

## Phase 4: Integration & QA

**الهدف**: التحقق النهائي من التوافق والتحقق من الكود.

### 4A. Cross-Component Tests

في `tests/integration/011-component-settings.test.tsx` (ملف جديد):
- G4: `forme_animations: false` لا يتأثر بالتغييرات الجديدة في Hero
- SBC scheme لا يتعارض مع نظام الألوان العالمي من `body.colour-mode-dark`
- NA ratio class لا تتعارض مع global `.app-inner.product-card-img--*`

### 4B. Browser QA

تنفيذ السيناريوهات 1–8 من `quickstart.md`:
- سيناريوهات 1–4: Hero
- سيناريوهات 5–6: ShopByCategory
- سيناريوهات 7–8: NewArrivals
- فحص backward compat (سيناريو 9)

**متطلبات QA**:
- `/ar` و`/en` كلاهما
- سطح المكتب (1280px) + جوال (390px)
- LTR + RTL للـ focal points

### 4C. Final Gate

```bash
pnpm test          # 1157 + 24 = 1181+ pass
pnpm typecheck     # 0 errors
pnpm build         # 0 errors
pnpm check:manifest # 0 errors
git diff --check   # clean
```

---

## القيود التقنية الموثَّقة

| القيد | التفاصيل | الحل المُطبَّق |
|-------|---------|--------------|
| `object-position: logical keywords` | لا دعم في أي متصفح | SCSS بـ `[dir="rtl/ltr"]` selectors |
| `ScrollCarousel` بدون columns prop | لا prop — CSS فقط | Modifier class `.forme-na--cols-4` |
| Tablet columns (768-1023px) | خارج نطاق الموافقة | لا تغيير — desktop ≥1024px فقط |
| SBC grid/carousel layout variants | خارج نطاق الموافقة | لا تغيير |
| `svh` في Chrome <108 | دعم محدود | `@supports not (height: 1svh)` fallback إلى `vh` |

---

## Implementation Summary Table

| المرحلة | الكتلة | Settings جديدة | SCSS rules | Tests جديدة |
|---------|--------|---------------|------------|-------------|
| Phase 1 | Hero | 4 block + 2 per-slide | ~40 | +18 |
| Phase 2 | ShopByCategory | 3 | 2 | +3 |
| Phase 3 | NewArrivals | 3 | 5 | +3 |
| Phase 4 | Integration | — | — | +3 |
| **المجموع** | 3 كتل | **12** | **~47** | **+27** |

---

## QA Tasks Outstanding (من المواصفات 001–010)

T048: محرر الثيم (`/__twilight/editor`) — لا يزال مطلوباً، لا يُحتسب حتى تُنفَّذ.
T049: quickstart.md scenarios 1–8 لـ spec 010 — لا يزال مطلوباً.

**لا تُمحى هذه المهام حتى تُنجَز فعلياً في المتصفح.**
