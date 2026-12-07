# Tasks: 011 — Component Settings

**Input**: Design documents from `specs/011-component-settings/`
**Spec**: spec.md | **Plan**: plan.md | **Data model**: data-model.md | **Contracts**: contracts/settings-011.md | **Validation**: quickstart.md

**Tests**: Required — SC-004 mandates ≥1 unit test per new functional setting (12 new settings → ≥12 new tests).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no cross-task dependencies)
- **[Story]**: User story label (US1–US10 from spec.md)

---

## Phase 1: Setup (Read-only prereqs)

**Purpose**: Read required docs before any code change. No implementation.

- [x] T001 Read `app/styles/04-components/hero.scss` lines 1–50 — confirm current height rule and all existing `forme-hero--*` modifier classes before editing
- [x] T002 [P] Read `app/lib/formePalette.ts` — confirm signature of `readChoice()` before using it in HeroBlock.tsx
- [x] T003 [P] Read `app/styles/04-components/home-blocks.scss` lines 2087–2200 — confirm `.forme-na__slide` flex-basis formula before writing `forme-na--cols-4` rule
- [x] T004 [P] Read `app/styles/04-components/home-blocks.scss` lines 1758–1950 — confirm `.forme-sbc__img` rules before writing `forme-sbc--contain`

**Checkpoint**: All extension points confirmed.

---

## Phase 2: Hero Carousel — Height + Align + CTA2 Style (US1–US3, P1)

**Goal**: Merchants can control Hero height independently on desktop and mobile, mobile content alignment, and secondary CTA style.

**Independent Test**: Open theme editor → set `hero_height_desktop: compact` → storefront shows shorter hero on desktop. Set `hero_height_mobile: full` → mobile fills viewport. Set `hero_mobile_align: center` → copy is centered on mobile. Set `hero_cta2_style: solid` → secondary CTA is filled.

### 2A. twilight.json — Hero block-level settings

- [x] T005 [US1] Add `hero_height_desktop` dropdown to `twilight.json` inside `components[path=home.forme-hero].fields[]` before `hero-layout-title` static — exact JSON from `contracts/settings-011.md §hero_height_desktop`; options: original(default)/compact/medium/full
- [x] T006 [P] [US1] Add `hero_height_mobile` dropdown to `twilight.json` same location after `hero_height_desktop` — exact JSON from `contracts/settings-011.md §hero_height_mobile`; options: original(default)/compact/medium/full
- [x] T007 [P] [US2] Add `hero_mobile_align` dropdown to `twilight.json` same location — exact JSON from `contracts/settings-011.md §hero_mobile_align`; options: start(default)/center/end
- [x] T008 [P] [US3] Add `hero_cta2_style` dropdown to `twilight.json` same location — exact JSON from `contracts/settings-011.md §hero_cta2_style`; options: outline(default)/solid/text-link
- [x] T009 Run `pnpm check:manifest` — verify 0 errors after all 4 fields added

### 2B. hero.scss — Height, Align, CTA2 CSS Rules

- [x] T010 [US1] Edit `app/styles/04-components/hero.scss` — change line 16 from `height: clamp(...)` to `height: var(--hero-height, clamp(640px, min(56.25vw, calc(100vh - 40px)), 880px))`. Add modifier classes: `forme-hero--h-desktop-compact { --hero-height: 60vh }`, `forme-hero--h-desktop-medium { --hero-height: 75vh }`, `forme-hero--h-desktop-full { --hero-height: 100dvh; @supports not (height: 1dvh) { --hero-height: 100vh } }`. Then `@media (max-width: 1023px)` block: `forme-hero--h-mobile-compact { --hero-height: 55svh; @supports not (height: 1svh) { --hero-height: 55vh } }`, medium (70svh/70vh), full (100dvh/100vh)
- [x] T011 [P] [US2] Edit `app/styles/04-components/hero.scss` — add `@media (max-width: 1023px)` rules for mobile align
- [x] T012 [P] [US3] Edit `app/styles/04-components/hero.scss` — add CTA2 style modifier classes (solid/text-link target `.btn--hero-ghost`)

### 2C. HeroBlock.tsx — Logic

- [x] T013 [US1] Edit `app/components/home/HeroBlock.tsx` — derive height modifier classes; import readChoice; append to heroMods array
- [x] T014 [P] [US2] Edit `app/components/home/HeroBlock.tsx` — derive alignMod; append to heroMods array
- [x] T015 [P] [US3] Edit `app/components/home/HeroBlock.tsx` — derive cta2Mod; append to heroMods array

### 2D. HeroBlock.test.tsx — Tests

- [x] T016 [P] [US1] Edit `tests/components/home/HeroBlock.test.tsx` — added describe "Hero height desktop" (6 tests incl. backward compat + array format)
- [x] T017 [P] [US1] Edit `tests/components/home/HeroBlock.test.tsx` — added describe "Hero height mobile" (4 tests)
- [x] T018 [P] [US2] Edit `tests/components/home/HeroBlock.test.tsx` — added describe "Hero mobile align" (4 tests)
- [x] T019 [P] [US3] Edit `tests/components/home/HeroBlock.test.tsx` — added describe "Hero CTA2 style" (5 tests incl. per-slide color override check)

**Phase 2 Checkpoint**: ✅ pnpm test (1188/1188) + pnpm typecheck (0 errors) + pnpm check:manifest (0 errors)

---

## Phase 3: Hero Carousel — Focal Points (US4, P2)

**Goal**: Each Hero slide shows the merchant-chosen focal area of its image on both desktop and mobile, independent of text direction.

**Independent Test**: Set `slides[0].desktop_focal: top-left` → section slide element has inline style `--focal-x: left; --focal-y: top`. Set `slides[0].mobile_focal: bottom-center` → slide has `--focal-m-x: center; --focal-m-y: bottom`. Set `mobile_focal: inherit-desktop` → no `--focal-m-*` vars.

### 3A. twilight.json — Focal per-slide fields

- [x] T020 [US4] Add `slides.desktop_focal` dropdown to `twilight.json` inside slides.fields[] after `slides.mobile_image` — 9 physical presets, default: center
- [x] T021 [P] [US4] Add `slides.mobile_focal` dropdown to same slides.fields[] after `slides.desktop_focal` — 9 presets + inherit-desktop (default)
- [x] T022 Run `pnpm check:manifest` — ✅ 0 errors

### 3B. hero.scss — Focal CSS Variables

- [x] T023 [US4] Edit `app/styles/04-components/hero.scss` — added 2 CSS rules for focal point CSS variables on `.hero__img` (desktop + mobile cascade)

### 3C. HeroBlock.tsx — Interface + Inline Style per Slide

- [x] T023b [US4] Edit `app/components/home/HeroBlock.tsx` — added `desktop_focal?` and `mobile_focal?` to HeroSlide interface (accepts string | Array<{value?}>); added FOCAL_MAP constant before interface

- [x] T024 [US4] Edit `app/components/home/HeroBlock.tsx` — FOCAL_MAP with 9 entries; per-slide focal computed in slides.map(); inline CSS vars set conditionally

### 3D. HeroBlock.test.tsx — Tests

- [x] T025 [P] [US4] Edit `tests/components/home/HeroBlock.test.tsx` — added "Focal point — desktop" (5 tests) and "Focal point — mobile" (5 tests); all coverage from spec

**Phase 3 Checkpoint**: ✅ pnpm test (1188/1188) + pnpm typecheck (0 errors) + pnpm check:manifest (0 errors) + pnpm build (✓)

---

## Phase 4: ShopByCategory — Image Fit + Count + Scheme (US5–US7, P1–P2)

**Goal**: Merchants control SBC image display mode, product count visibility, and section color scheme independently.

**Independent Test**: Set `sbc_image_fit: contain` → `.forme-sbc--contain` class on SBC root. Set `sbc_show_count: false` → no `.forme-sbc__meta` element. Set `sbc_scheme: dark` → `.forme-scheme-dark` on SBC root.

### 4A. twilight.json — SBC fields

- [x] T026 [US5] Add `sbc_image_fit` dropdown to `twilight.json` — ✅ done in combined SBC expansion
- [x] T027 [P] [US6] Add `sbc_show_count` boolean — ✅ done
- [x] T028 [P] [US7] Add `sbc_scheme` dropdown — ✅ done
- [x] T029 Run `pnpm check:manifest` — ✅ 0 errors

### 4B. home-blocks.scss — SBC CSS Rules

- [x] T030 [P] [US5] Edit `app/styles/04-components/home-blocks.scss` — ✅ added `.forme-sbc--contain` rule and all SBC modifier CSS

### 4C. ShopByCategory.tsx — Logic

- [x] T031 [US5] Edit `app/components/home/ShopByCategory.tsx` — ✅ full rewrite with all 11 settings

### 4D. ShopByCategory.test.tsx — Tests

- [x] T032 [P] [US5] Tests for sbc_image_fit — ✅ 3 tests in Image fit describe block
- [x] T033 [P] [US6] Tests for sbc_show_count — ✅ 3 tests in Show count describe block
- [x] T034 [P] [US7] Tests for sbc_scheme — ✅ 4 tests in Scheme describe block

**Phase 4 Checkpoint**: ✅ pnpm test (1226/1226) + pnpm typecheck (0) + pnpm check:manifest (0)

---

## Phase 4B: ShopByCategory — Layout, Columns, Colors, Spacing, Radius (FR-S05–FR-S12)

**Goal**: Merchants control SBC layout variant, uniform-grid column count, mobile layout, and optional color/spacing/radius overrides.

**Independent Test**: `sbc_layout: uniform` + `sbc_columns_desktop: 4` → `.forme-sbc--uniform` + `--sbc-cols: 4`. `sbc_layout: carousel` → `.forme-sbc--carousel`. `sbc_bg_color: #111` → `--sbc-bg: #111` as inline style. `sbc_spacing: compact` → `--sbc-section` on wrapper.

### 4B-A. twilight.json — SBC expanded fields

- [x] T053 [P] [US-S05] Add `sbc_layout` dropdown — ✅ done (combined with all SBC fields)
- [x] T054 [P] [US-S06] Add `sbc_columns_desktop` with condition sbc_layout=uniform — ✅ done
- [x] T055 [P] [US-S07] Add `sbc_mobile_layout` — ✅ done
- [x] T056 [P] [US-S08] Add `sbc_bg_color` — ✅ done
- [x] T057 [P] [US-S09] Add `sbc_heading_color` — ✅ done
- [x] T058 [P] [US-S10] Add `sbc_text_color` — ✅ done
- [x] T059 [P] [US-S11] Add `sbc_spacing` — ✅ done
- [x] T060 [P] [US-S12] Add `sbc_radius` — ✅ done
- [x] T061 Run `pnpm check:manifest` — ✅ 0 errors

### 4B-B. home-blocks.scss — SBC layout + tokens CSS

- [x] T062 [P] [US-S05] Added `.forme-sbc--uniform` (grid + slot resets), `.forme-sbc--carousel` (slide rules), `.forme-sbc--m-grid` (mobile override) ✅
- [x] T063 [P] [US-S08] Added SBC color/spacing/radius tokens (bg, heading color, text color, padding-block, border-radius) ✅

### 4B-C. ShopByCategory.tsx — Layout + Token Logic

- [x] T064 [US-S05] Full layout logic (sbcLayout, layoutClass, colsDesktop → --sbc-cols, carousel → ScrollCarousel) ✅
- [x] T065 [P] [US-S08] Color inline styles (--sbc-bg, --sbc-heading-color, --sbc-text-color) ✅
- [x] T066 [P] [US-S11] Spacing + radius from SPACING_MAP/RADIUS_MAP (exported from formePalette.ts) ✅
- [x] T067 [P] [US-S05] ScrollCarousel import + carousel branch with heading passthrough ✅

### 4B-D. ShopByCategory.test.tsx — Tests

- [x] T068 [P] [US-S05] Layout variants (5 tests), uniform columns (4 tests), carousel slides ✅
- [x] T069 [P] [US-S08] Local colors (5 tests), spacing (4 tests) ✅
- [x] T070 [P] [US-S12] Radius (5 tests), combined coexistence (2 tests) ✅

**Phase 4B Checkpoint**: ✅ pnpm test (1226/1226) + pnpm typecheck (0) + pnpm check:manifest (0) + pnpm build (✓)

---

## Phase 5: NewArrivals — Full Expansion (FR-N01–FR-N13)

**Goal**: Merchants control NA layout, 3-breakpoint columns, autoplay, scheme, card ratio, colors, and spacing.

**Independent Test**: `na_layout: grid` → `.forme-na--grid`; `na_columns_desktop: '5'` → `--na-cols: 5`; `na_columns_tablet: '3'` → `--na-cols-tablet: 3`; `na_columns_mobile: '2'` → `--na-cols-mobile: 2`; `na_autoplay: true + carousel` → autoplay active; `na_bg_color: '#111'` → `--na-bg: #111111` inline; `na_card_img_ratio: 'portrait'` → `.forme-na--ratio-portrait`.

### 5A. twilight.json — NA fields (full expansion)

- [x] T035 [US-N01] Add `na_layout` dropdown — ✅ done
- [x] T035b [P] [US-N02] Add `na_columns_desktop` — ✅ done
- [x] T035c [P] [US-N03] Add `na_columns_tablet` — ✅ done
- [x] T035d [P] [US-N04] Add `na_columns_mobile` — ✅ done
- [x] T035e [P] [US-N05] Add `na_autoplay` boolean (condition na_layout=carousel) — ✅ done
- [x] T035f [P] [US-N-ARR] Add `na_show_arrows` boolean — ✅ done (29th setting)
- [x] T036 [P] [US-N06] Add `na_scheme` — ✅ done
- [x] T037 [P] [US-N07] Add `na_card_img_ratio` — ✅ done
- [x] T037b [P] [US-N08] Add `na_bg_color`, `na_heading_color`, `na_description_color` — ✅ done
- [x] T037c [P] [US-N11] Add `na_spacing` — ✅ done
- [x] T038 Run `pnpm check:manifest` — ✅ 0 errors

### 5B. home-blocks.scss — NA CSS Rules (full)

- [x] T039 [P] [US-N02] Added `forme-na--custom-cols` override for custom column counts (backward-safe: existing hardcoded widths preserved when no columns set) ✅
- [x] T039b [P] [US-N01] Added `.forme-na--grid .forme-na__grid-track` with 3-breakpoint CSS grid ✅
- [x] T040 [P] [US-N07] Added `forme-na--ratio-*` rules (square/portrait/landscape/auto, scoped to avoid cascade conflict) ✅
- [x] T040b [P] [US-N08] Added NA color/spacing tokens (--na-bg, --na-heading-color, --na-description-color, --na-section) ✅
- [x] T040c [P] [US-N-ARR] Added `.forme-na--no-arrows .scroll-carousel__nav { display: none }` ✅

### 5C. NewArrivals.tsx — Logic (full)

- [x] T041 [US-N01] Full rewrite with all 12 settings; useTwilight for autoplay/G4; FR-N12 auto-destination; SOURCE_AUTO_DEST map ✅

### 5D. NewArrivals.test.tsx — Tests

- [x] T042 [P] [US-N01] Layout tests (3 tests including source support for all 9 sources) ✅
- [x] T042b [P] [US-N02] Column tests (5 tests) ✅
- [x] T042c [P] [US-N05] Autoplay tests (4 tests including G4 kill-switch + grid no-effect) ✅
- [x] T042d [P] [US-N-ARR] Arrow visibility tests (3 tests) ✅
- [x] T043 [P] [US-N06] Scheme tests (4 tests) ✅
- [x] T044 [P] [US-N07] Ratio tests (5 tests including cascade isolation) ✅
- [x] T044b [P] [US-N08] Color + spacing tests (6 tests) ✅

**Phase 5 Checkpoint**: ✅ pnpm test (1267/1267) + pnpm typecheck (0) + pnpm check:manifest (0)

---

## Phase 6: Integration & Cross-Cutting

**Purpose**: Verify that all 3 components work together without scheme, ratio, or animation conflicts.

- [x] T045 Created `tests/integration/011-component-settings.test.tsx` — G4+height coexistence, backward compat, scheme scoping, instance isolation, Hero+SBC coexistence ✅
- [x] T046 [P] Backward compat verified — no 011 settings → no new modifier classes; 1274/1274 pass ✅
- [x] T047 Final gate ✅: pnpm test (1274/1274) + pnpm typecheck (0) + pnpm build (✓) + pnpm check:manifest (0) + git diff --check (clean)

---

## Phase 7: Browser QA (requires `pnpm dev`)

**Purpose**: Visual verification using `quickstart.md` scenarios.

- [ ] T048 ⚠️ BROWSER-ONLY — Run `quickstart.md` scenarios 1–4 (Hero) on `localhost:5173/ar` and `/en`: height compact on desktop → ~60% viewport; height full → fills viewport; mobile align center → copy centered on < 768px; CTA2 solid → filled button; focal top-left on LTR → image anchors top-left; backward compat (no settings = no visual change). Document PASS/FAIL per scenario.
- [ ] T049 ⚠️ BROWSER-ONLY — Run `quickstart.md` scenarios 5–6 (ShopByCategory): `sbc_image_fit: contain` → no crop on portrait images; `sbc_show_count: false` → no count text; `sbc_scheme: dark` with light global → SBC section dark only. Document PASS/FAIL.
- [ ] T050 ⚠️ BROWSER-ONLY — Run `quickstart.md` scenarios 7–9 (NewArrivals + SBC extended): `na_columns_desktop: 4` → 4 cards; `na_layout: grid` → CSS grid; `na_scheme: dark` → NA dark; `sbc_layout: uniform` → uniform grid; `sbc_layout: carousel` → scroll. Document PASS/FAIL.
- [ ] T051 ⚠️ BROWSER-ONLY [From spec 010] — Verify theme editor UI (`/__twilight/editor`): all settings visible with correct Arabic labels; groups correct; bilingual labels verified. **Carried forward from spec 010 T048 — still blocking.**
- [ ] T052 ⚠️ BROWSER-ONLY [From spec 010] — Run spec 010 `quickstart.md` scenarios 1–8 and document PASS/FAIL. **Carried forward from spec 010 T049 — still blocking.**

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Hero height/align/CTA2)**: Depends on Phase 1 — independent of Phases 3–5
- **Phase 3 (Hero focal)**: Depends on Phase 1 — can run after Phase 2 or in parallel (different tasks)
- **Phase 4 (SBC)**: Depends on Phase 1 — independent of Phases 2–3
- **Phase 5 (NA)**: Depends on Phase 1 — independent of Phases 2–4
- **Phase 6 (Integration)**: Depends on Phases 2–5 all complete
- **Phase 7 (Browser QA)**: Depends on Phase 6

### Parallel Opportunities Within Phases

- **Phase 2**: T005–T008 (twilight.json fields) all [P] within their story — can be added in one edit pass
- **Phase 2**: T010–T012 (SCSS) [P] — different sections of hero.scss
- **Phase 2**: T013–T015 (HeroBlock.tsx logic) [P] — different derivations, same `<section>` className
- **Phase 2**: T016–T019 (tests) all [P]
- **Phases 2/4/5**: Can proceed in parallel (different components, different files)

### Cross-Phase Parallelism

Phases 2, 3, 4, and 5 may proceed simultaneously once Phase 1 is complete, since they touch different files:

| Phase | Files owned |
|-------|-------------|
| 2 + 3 | hero.scss, HeroBlock.tsx, HeroBlock.test.tsx, twilight.json (hero component) |
| 4 | home-blocks.scss (SBC section), ShopByCategory.tsx, ShopByCategory.test.tsx, twilight.json (SBC component) |
| 5 | home-blocks.scss (NA section), NewArrivals.tsx, NewArrivals.test.tsx, twilight.json (NA component) |

---

## Implementation Summary (مُحدَّث بعد المطابقة النهائية)

| Phase | Tasks | New Tests | Settings Covered |
|-------|-------|-----------|------------------|
| 1 (Setup) | T001–T004 ✅ | — | — |
| 2 (Hero height/align/CTA2) | T005–T019 ✅ | +12 | hero_height_desktop, hero_height_mobile, hero_mobile_align, hero_cta2_style |
| 3 (Hero focal) | T020–T025 ✅ | +6 | slides.desktop_focal, slides.mobile_focal |
| 4 (SBC core) | T026–T034 ✅ | +3 | sbc_image_fit, sbc_show_count, sbc_scheme |
| 4B (SBC expanded) | T053–T070 ✅ | +35 | sbc_layout, sbc_columns_desktop, sbc_mobile_layout, sbc_bg_color, sbc_heading_color, sbc_text_color, sbc_spacing, sbc_radius |
| 5 (NA full) | T035–T044b ✅ | +41 | na_layout, na_columns_(d/t/m), na_autoplay, na_show_arrows, na_scheme, na_card_img_ratio, na_bg_color, na_heading_color, na_description_color, na_spacing |
| 6 (Integration) | T045–T047 ✅ | +7 | cross-component coexistence + backward compat |
| 7 (Browser QA) | T048–T052 ⚠️ OPEN | — | all 011 + spec 010 carry-forward |
| **Total** | **85 tasks (80 ✅ + 5 ⚠️ browser-only)** | **+104 tests** | **29 new settings** |

### جرد الإعدادات الدقيق

| الكتلة | إعدادات 011 الجديدة | الحساب |
|--------|----------------------|--------|
| Hero block-level | 4 | hero_height_desktop · hero_height_mobile · hero_mobile_align · hero_cta2_style |
| Hero per-slide | 2 | slides.desktop_focal · slides.mobile_focal |
| ShopByCategory | 11 | sbc_layout · sbc_columns_desktop · sbc_mobile_layout · sbc_image_fit · sbc_show_count · sbc_scheme · sbc_bg_color · sbc_heading_color · sbc_text_color · sbc_spacing · sbc_radius |
| NewArrivals | 12 | na_layout · na_columns_desktop · na_columns_tablet · na_columns_mobile · na_autoplay · na_show_arrows · na_scheme · na_card_img_ratio · na_bg_color · na_heading_color · na_description_color · na_spacing |
| **المجموع** | **29** | 4 + 2 + 11 + 12 = 29 ✓ |

### تقييد رؤية نقاط التنقل (CarouselDots)

**القرار المُعتمد**: `CarouselDots` تُخفي نفسها تلقائياً عندما تتسع جميع الشرائح في العرض (`pages < 2`).
لا توجد إعداد تاجر معتمد لإخفاء النقاط يدوياً — النقاط ضرورة accessibility على الجوال.
`na_show_arrows` يتحكم في الأسهم فقط (الإعداد رقم 29).
هذا قرار تصميمي موثَّق وليس ثغرة.

---

## Notes

- `original` height → no class added → CSS `var()` fallback = current clamp behavior → zero visual regression
- Focal points use physical presets (left/right not start/end) → consistent in both RTL and LTR
- NA ratio uses `forme-na--ratio-*` not `product-card-img--*` → avoids cascade conflict (product.scss loaded after home-blocks.scss in app.scss)
- T048–T050 (spec 011 browser QA) and T051–T052 (spec 010 carry-forward) require `pnpm dev` and cannot be marked passing without real browser execution
