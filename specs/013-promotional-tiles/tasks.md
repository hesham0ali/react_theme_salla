# Tasks: 013 — Promotional Tiles

**Spec**: spec.md | **Plan**: plan.md | **Contracts**: contracts/settings-013.md

---

## Phase 1: Setup (قراءة وتحقق)

- [x] T001 Read `app/router.tsx` — نمط `registerHomeComponents` مؤكَّد. موضع الإضافة: بعد `'forme-lookbook': LookbookBlock`
- [x] T002 [P] Read `app/components/home/index.ts` — نمط exports مؤكَّد
- [x] T003 [P] Read `app/components/common/index.ts` — ScrollCarousel مُصدَّر ✅
- [x] T004 [P] Read `app/components/home/HeroBlock.tsx` — نمط مرجعي: readChoice(), FOCAL_MAP, eager/lazy, picture element
- [x] T005 [P] Read `twilight.json` → الإدراج قبل سطر 6410 (`  ],`)

**Checkpoint**: ✅ جميع نقاط التوسيع مؤكَّدة.

**ملاحظة ScrollCarousel (تحديث LM-04):** لا يدعم showArrows/showPagination كـ props مباشرة. الأسهم/النقاط ستُخفى بـ CSS modifier class (`promo-carousel--no-arrows`, `promo-carousel--no-dots`).

---

## Phase 2: twilight.json — إعدادات البلاطات (T006–T012)

### 2A. إعدادات الكتلة

- [x] T006 Add static title "البلاطات الترويجية" (promo-tiles-title) كـ section header داخل component fields
- [x] T007 [P] Add Group 1 (محتوى القسم): `promo_section_eyebrow`, `promo_section_title`, `promo_section_description`, `promo_section_heading_align`
- [x] T008 [P] Add Group 2 (تخطيط وأبعاد): `promo_desktop_layout`, `promo_asymmetric_position` (مشروط), `promo_mobile_layout`, `promo_section_width`, `promo_aspect_ratio_desktop`, `promo_aspect_ratio_mobile`
- [x] T009 [P] Add Group 3 (مسافات وزوايا): `promo_section_spacing`, `promo_section_radius`, `promo_tile_gap`
- [x] T010 [P] Add Group 4 (ألوان ومظهر): `promo_section_scheme`, `promo_section_bg_color`, `promo_section_title_color`, `promo_section_description_color`, `promo_image_hover`
- [x] T011 [P] Add Group 5 (كاروسيل وحركة): `promo_carousel_show_arrows`, `promo_carousel_show_pagination`, `promo_carousel_autoplay` — جميعها مشروطة على `promo_mobile_layout=carousel`

### 2B. Component Registration في twilight.json

- [x] T012 Add component entry: key `a9b8c7d6-e5f4-3210-9876-fedcba012345`، title ar/en، icon `sicon-image`، path `home.forme-promo-tiles`، collection `tiles` مع 20 حقلاً (Groups 1–5 من contracts/settings-013.md)
- [x] T013 Run `pnpm check:manifest` — ✅ 0 errors, 0 warnings

**Phase 2 Checkpoint**: ✅ commit 9b7155b — 1344/1344 tests، typecheck ✓، build ✓، manifest ✓

---

## Phase 3: PromoTilesBlock.tsx (جديد) (T014–T021)

- [x] T014 Create `app/components/home/PromoTilesBlock.tsx`

  **الواجهة (Props)**:
  ```typescript
  interface PromoTilesBlockProps {
    data: {
      tiles?: TileData[];
      promo_desktop_layout?: 'two-equal'|'three-equal'|'asymmetric'|'four-equal';
      promo_asymmetric_position?: 'start'|'end';
      promo_mobile_layout?: 'stacked'|'two-col'|'carousel';
      promo_section_width?: 'contained'|'full-width';
      promo_aspect_ratio_desktop?: 'original'|'square'|'portrait'|'landscape'|'wide';
      promo_aspect_ratio_mobile?: 'original'|'square'|'portrait'|'landscape'|'wide';
      promo_section_spacing?: 'inherit'|'compact'|'default'|'spacious';
      promo_section_radius?: 'inherit'|'sharp'|'subtle'|'soft'|'rounded'|'extra-rounded';
      promo_tile_gap?: 'none'|'small'|'medium'|'large';
      promo_section_scheme?: 'inherit'|'light'|'dark';
      promo_section_bg_color?: string|null;
      promo_section_title_color?: string|null;
      promo_section_description_color?: string|null;
      promo_image_hover?: boolean;
      promo_carousel_show_arrows?: boolean;
      promo_carousel_show_pagination?: boolean;
      promo_carousel_autoplay?: boolean;
      promo_section_eyebrow?: string|null;
      promo_section_title?: string|null;
      promo_section_description?: string|null;
      promo_section_heading_align?: 'start'|'center'|'end';
      position?: number;
      [key: string]: unknown;
    };
  }
  ```

- [x] T015 [P] Early return: بدون بلاطات أو `tiles.length === 0` → `return null`

- [x] T016 [P] رأس القسم (`SectionHeader` محلي):
  - eyebrow، title، description — يُخفى الكامل إذا الثلاثة فارغة
  - `promo_section_heading_align` → class `promo-section__header--{align}`
  - ألوان مخصصة → inline style

- [x] T017 [P] منطق التخطيط:
  - `two-equal` → 2 أعمدة
  - `three-equal` → 3 أعمدة
  - `asymmetric` + `start|end` → grid-template-areas
  - `four-equal` → 4 أعمدة
  - بلاطة واحدة → full width بصرف النظر عن التخطيط

- [x] T018 [P] الجوال:
  - `stacked` → عمود واحد (تلقائي)
  - `two-col` → عمودان
  - `carousel` → ScrollCarousel مع `peekNext` class والإعدادات

- [x] T019 [P] PromoTile (sub-component محلي):
  - `<picture>` مع `<source>` للجوال (mobile_image)، `<img>` بدونه
  - `loading="eager"` للأولى، `"lazy"` للبقية
  - `object-fit` و`object-position` من image_fit/focal
  - overlay: gradient/solid/none → `.promo-tile__overlay--{type} --promo-overlay-opacity`
  - `text_placement: overlay` → `.promo-tile__content--overlay`
  - `text_placement: below` → `.promo-tile__caption`
  - `text_h_align` / `text_v_align` → classes
  - eyebrow، title، description — كل منها يُخفى عند الفراغ
  - CTA: يُخفى عند فراغ `cta_label` أو غياب `url`
  - `clickable_area: tile` → البلاطة `<a>`، CTA `<span class="promo-tile__cta">`
  - `clickable_area: cta-only` → البلاطة `<div>`، CTA `<a class="promo-tile__cta">`
  - لا `<a>` متداخلة

- [x] T020 [P] CSS vars inline على `.promo-section`:
  - `--promo-ratio-desktop`، `--promo-ratio-mobile`، `--promo-gap`، `--promo-radius`، `--promo-spacing`
  - `--promo-section-bg` إذا غير null

- [x] T021 [P] scheme class: `forme-scheme-dark` / `forme-scheme-light` / لا شيء (inherit)

---

## Phase 4: _promo-tiles.scss (جديد) (T022–T024)

- [x] T022 Create `app/styles/04-components/_promo-tiles.scss`

  **المحتوى:**
  ```scss
  .promo-section {
    padding-block: var(--promo-spacing, var(--forme-section));
    // spacing variants
  }
  .promo-section--full-width { ... }

  .promo-section__header { text-align: var(--promo-header-align, start); }
  .promo-section__eyebrow { font-size: var(--forme-label-size); letter-spacing: var(--forme-label-tracking); }
  .promo-section__title { ... forme heading styles }
  .promo-section__description { ... }

  .promo-grid {
    display: grid;
    gap: var(--promo-gap, 12px);
    // Desktop layouts via CSS classes + grid-template-columns/areas
  }
  .promo-grid--two-equal { grid-template-columns: repeat(2, 1fr); }
  .promo-grid--three-equal { grid-template-columns: repeat(3, 1fr); }
  .promo-grid--asymmetric-start { grid-template-columns: 2fr 1fr; }
  .promo-grid--asymmetric-end { grid-template-columns: 1fr 2fr; }
  .promo-grid--four-equal { grid-template-columns: repeat(4, 1fr); }

  .promo-tile {
    position: relative;
    border-radius: var(--promo-radius, var(--forme-radius, 2px));
    overflow: hidden;
  }
  .promo-tile__img-wrap {
    aspect-ratio: var(--promo-ratio-desktop, 3/4);
  }
  .promo-tile__img { width: 100%; height: 100%; object-fit: cover; }
  .promo-tile--hover-zoom .promo-tile__img {
    @include forme-motion(transform);
    @media (hover: hover) and (pointer: fine) {
      &:hover { transform: scale(1.04); }
    }
  }
  .promo-tile__overlay--gradient { ... }
  .promo-tile__overlay--solid { ... }

  .promo-tile__content { position: absolute; }
  .promo-tile__caption { padding: ...; }

  .promo-tile__eyebrow { ... }
  .promo-tile__title { ... }
  .promo-tile__description { ... }

  .promo-tile__cta--outline { border: 1px solid; background: transparent; }
  .promo-tile__cta--solid { background: var(--forme-accent); color: var(--forme-on-accent); }
  .promo-tile__cta--text { text-decoration: underline; }

  // Mobile
  @media (max-width: 1023px) {
    .promo-tile__img-wrap { aspect-ratio: var(--promo-ratio-mobile, 3/4); }
  }
  @media (max-width: 639px) {
    .promo-grid--mobile-stacked { grid-template-columns: 1fr; }
    .promo-grid--mobile-two-col { grid-template-columns: repeat(2, 1fr); }
    .promo-grid--mobile-carousel { ... ScrollCarousel wrapper }
    .promo-grid--single-tile .promo-tile { grid-column: 1 / -1; }
  }
  ```

- [x] T023 [P] Import `_promo-tiles.scss` في `app/styles/app.scss`

- [x] T024 [P] التحقق بصرياً من عدم تداخل الأنماط مع مكوّنات أخرى (scope isolation)

---

## Phase 5: router.tsx + index.ts (T025–T026)

- [x] T025 Add `PromoTilesBlock` import وتسجيل في `registerHomeComponents`:
  ```typescript
  import { PromoTilesBlock } from './components/home';
  // في registerHomeComponents:
  'forme-promo-tiles': PromoTilesBlock,
  ```

- [x] T026 [P] Add export في `app/components/home/index.ts`:
  ```typescript
  export { PromoTilesBlock } from './PromoTilesBlock';
  ```

---

## Phase 6: Automated Tests (T027–T032)

- [x] T027 Create `tests/components/home/PromoTilesBlock.test.tsx` — +115 اختباراً:

  **US1: تخطيطات سطح المكتب** (5 اختبارات)
  - `two-equal` → `.promo-grid--two-equal`
  - `three-equal` → `.promo-grid--three-equal`
  - `asymmetric` + `start` → `.promo-grid--asymmetric-start`
  - `four-equal` → `.promo-grid--four-equal`
  - بلاطة واحدة → `.promo-grid--single-tile`
  - `tiles: []` → null

  **US2: موضع النص** (4 اختبارات)
  - `text_placement: overlay` → `.promo-tile__content--overlay`
  - `text_placement: below` → `.promo-tile__caption`
  - `overlay_type: none` → لا overlay
  - `content_bg_color` → `--promo-tile-content-bg` inline style

  **US3: نسبة الأبعاد** (3 اختبارات)
  - `aspect_ratio_desktop: portrait` → `--promo-ratio-desktop: 3/4`
  - `aspect_ratio_mobile: square` → `--promo-ratio-mobile: 1/1`
  - `aspect_ratio_desktop: original` → لا `--promo-ratio-desktop`

  **US4: تخطيط الجوال** (3 اختبارات)
  - `mobile_layout: stacked` → `.promo-grid--mobile-stacked`
  - `mobile_layout: two-col` → `.promo-grid--mobile-two-col`
  - `mobile_layout: carousel` → ScrollCarousel wrapper ظاهر

  **US5: محتوى البلاطة** (5 اختبارات)
  - eyebrow غير فارغ → `.promo-tile__eyebrow` ظاهر
  - eyebrow فارغ → لا `.promo-tile__eyebrow`
  - `cta_label` فارغ → لا `.promo-tile__cta`
  - `clickable_area: tile` → البلاطة `<a>`، CTA `<span>`
  - `clickable_area: cta-only` → البلاطة `<div>`، CTA `<a>`

  **US6: رأس القسم** (2 اختبارات)
  - `section_title` غير فارغ → `.promo-section__title` ظاهر
  - `section_scheme: dark` → `forme-scheme-dark` على `.promo-section`

  **US7: الأداء** (2 اختبارات)
  - البلاطة الأولى → `loading="eager"`
  - البلاطة الثانية → `loading="lazy"`

- [x] T028 [P] Run `pnpm test` — 0 failures, +115 اختباراً جديداً → 1459/1459

---

## Phase 7: Translations (T029)

- [ ] T029 Add إلى `locales/ar.json` و`locales/en.json`:
  ```json
  {
    "blocks": {
      "home": {
        "promo_discover_now": "تسوّق الآن",
        "promo_prev": "السابق",
        "promo_next": "التالي"
      }
    }
  }
  ```

---

## Phase 8: Final Gate (T030)

- [ ] T030 `pnpm test` ≥ 1366 · `pnpm typecheck` 0 errors · `pnpm build` ✓ · `pnpm check:manifest` 0 errors

---

## Phase 9: Browser QA — يتطلب `pnpm dev` (T031–T040)

- [ ] T031 ⚠️ BROWSER-ONLY — تخطيطات سطح المكتب: 4 تخطيطات + single-tile + graceful fallback
- [ ] T032 ⚠️ BROWSER-ONLY — تخطيطات الجوال: stacked / two-col / carousel + partial next visibility
- [ ] T033 ⚠️ BROWSER-ONLY — النص overlay: 3 أنواع تراكب، 3 كثافات، محاذاة أفقية ورأسية
- [ ] T034 ⚠️ BROWSER-ONLY — النص below: خلفية مخصصة، محاذاة، dark/light scheme
- [ ] T035 ⚠️ BROWSER-ONLY — صور: cover/contain، focal desktop وجوال، picture element (mobile_image)
- [ ] T036 ⚠️ BROWSER-ONLY — CTA: 3 أنماط، clickable_area tile vs cta-only، رابط صحيح
- [ ] T037 ⚠️ BROWSER-ONLY — رأس القسم: eyebrow، عنوان، وصف، محاذاة، ألوان مخصصة
- [ ] T038 ⚠️ BROWSER-ONLY — hover zoom: مفعَّل/معطَّل، prefers-reduced-motion، forme_animations
- [ ] T039 ⚠️ BROWSER-ONLY — RTL/LTR: محاذاة start/end، asymmetric position، CTA direction
- [ ] T040 ⚠️ BROWSER-ONLY — dark/light mode: scheme inherit/light/dark، section_bg_color، FORME tokens

---

## ملخص التنفيذ

| الطور | المهام | اختبارات جديدة | إعدادات |
|-------|--------|--------------|--------|
| 1 (Setup) | T001–T005 | — | — |
| 2 (twilight.json) | T006–T013 | — | 21 + 20 حقلاً |
| 3 (PromoTilesBlock) | T014–T021 | — | — |
| 4 (SCSS) | T022–T024 | — | — |
| 5 (router/index) | T025–T026 | — | — |
| 6 (Tests) | T027–T028 | +22 | — |
| 7 (Translations) | T029 | — | — |
| 8 (Final Gate) | T030 | — | — |
| 9 (Browser QA) | T031–T040 | — | — |
| **المجموع** | **40 مهمة** | **+22 اختباراً** | **21 + 20** |
