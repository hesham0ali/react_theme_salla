# Implementation Plan: 013 — Promotional Tiles

**Branch**: `001-storefront-foundation` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

---

## ملخص

إنشاء مكوّن FORME خالص `PromoTilesBlock.tsx` مسجَّل بمفتاح `home.forme-promo-tiles`. الكتلة تدعم 1–4 بلاطات مع 4 تخطيطات لسطح المكتب و3 تخطيطات للجوال وحقول محتوى غنية لكل بلاطة.

**لا تعديلات على المحرك أو SDK.**
**EnhancedSquareBanners والمكوّنات الأخرى تبقى دون تعديل.**

---

## Constitution Check

| المبدأ | الحالة |
|--------|--------|
| I. Preserve Engine Behavior | ✅ لا تعديل على المحرك، DefaultHomeComponents محفوظة في spread |
| II. Supported Extension Points | ✅ registerHomeComponents — نمط موثَّق في AGENTS.md |
| III. FORME Design | ✅ tokens, radius, spacing, motion — جميعها من `forme-tokens.scss` |
| IV. Real Commerce | ✅ بيانات من twilight.json — الحد الأقصى 4 بلاطات |
| V. Accessible & Responsive | ✅ RTL, keyboard nav, WCAG contrast, picture element |
| VI. Performance | ✅ eager للأولى، lazy للبقية، picture للجوال، CSS Grid بدون JS |
| VII. Arabic RTL | ✅ تسميات عربية، محاذاة logical (start/end) |
| VIII. Licensed Imagery | ✅ لا assets مضمّنة |
| IX. Marketplace Requirements | ✅ مكوّن جديد يعزز القدرات |

---

## Project Structure

```text
specs/013-promotional-tiles/
├── spec.md         ✅
├── plan.md         ← هذا الملف
├── tasks.md
├── analysis.md
└── contracts/
    └── settings-013.md ✅

app/components/home/
└── PromoTilesBlock.tsx   ← جديد

app/components/home/index.ts  ← إضافة export

app/styles/04-components/
└── _promo-tiles.scss         ← جديد

app/router.tsx ← إضافة PromoTilesBlock في registerHomeComponents

twilight.json ← قسم جديد "البلاطات الترويجية" (21 إعداداً + collection 20 حقلاً)

locales/ar.json ← مفاتيح مشتركة
locales/en.json ← مفاتيح مشتركة

tests/components/home/
└── PromoTilesBlock.test.tsx  ← جديد
```

---

## الأطوار

### Phase 1: Setup (قراءة وتحقق)
قراءة الملفات المتأثرة قبل أي تعديل.

### Phase 2: twilight.json
إضافة قسم "البلاطات الترويجية" مع 21 إعداداً و20 حقلاً في collection.
التحقق بـ `pnpm check:manifest`.

### Phase 3: PromoTilesBlock.tsx (جديد)
المكوّن الرئيسي: تخطيطات، صور، نصوص، CTA، كاروسيل.

### Phase 4: _promo-tiles.scss (جديد)
أنماط CSS Grid/Flexbox، aspect-ratio، overlay، CTA، hover.

### Phase 5: router.tsx + index.ts
تسجيل المكوّن في `registerHomeComponents`.

### Phase 6: Tests
+22 اختباراً موزَّعة على 7 مجموعات (user stories).

### Phase 7: Translations
إضافة مفاتيح `blocks.home.promo_*` إلى `ar.json` و`en.json`.

### Phase 8: Final Gate
`pnpm test && pnpm typecheck && pnpm build && pnpm check:manifest` — جميعها نظيفة.

### Phase 9: Browser QA
يتطلب `pnpm dev` — مؤجَّل.

---

## الملفات المتأثرة

| الملف | نوع التغيير |
|-------|------------|
| `twilight.json` | إضافة (قسم + collection) |
| `app/components/home/PromoTilesBlock.tsx` | جديد |
| `app/components/home/index.ts` | إضافة export |
| `app/styles/04-components/_promo-tiles.scss` | جديد |
| `app/router.tsx` | إضافة في registerHomeComponents |
| `locales/ar.json` | إضافة مفاتيح |
| `locales/en.json` | إضافة مفاتيح |
| `tests/components/home/PromoTilesBlock.test.tsx` | جديد |

---

## التبعيات

| التبعية | الحالة |
|---------|--------|
| `ScrollCarousel` | موجود في `app/components/common` |
| `Link`, `Image` | موجودان في `@salla.sa/twilight-theme-engine/common` |
| `useTranslation` | موجود في المحرك |
| `useTheme` / `settings` | نمط موثَّق في AGENTS.md |
| `useMotionAllowed` | موجود في `app/hooks` |
| `forme-tokens.scss` | موجود |
| `SPACING_MAP` / `RADIUS_MAP` | مصدَّران من `formePalette.ts` |

---

## القيود التقنية

| القيد | التفصيل |
|-------|---------|
| لا conditions داخل collection | الحقول الشرطية (overlay_type, text_v_align…) تُعرَض دائماً في المحرر؛ المكوّن يتجاهل القيم غير ذات الصلة |
| `format: original` → لا aspect-ratio | الصورة `height: auto` — قد يسبب CLS |
| الكاروسيل والـ SSR | الخادم يرندر شبكة ثابتة، الكاروسيل يُفعَّل في العميل |
| maxLength للبلاطات | Salla تدعم 4 items في collection كحد أقصى معقول |

---

## معيار القبول

| المعيار | الهدف |
|---------|-------|
| `pnpm test` | ≥ 1366 اختباراً (1344 + 22 جديداً) |
| `pnpm typecheck` | 0 أخطاء |
| `pnpm build` | ✓ نظيف |
| `pnpm check:manifest` | 0 أخطاء، 0 تحذيرات |
| التسجيل | `home.forme-promo-tiles` يظهر في twilight.json |
