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

- [ ] T026 [US5] Add `sbc_image_fit` dropdown to `twilight.json` inside `components[path=home.forme-shop-by-category].fields[]` after `categories` — exact JSON from `contracts/settings-011.md §sbc_image_fit`; cover(default)/contain
- [ ] T027 [P] [US6] Add `sbc_show_count` boolean to same location after `sbc_image_fit` — exact JSON from `contracts/settings-011.md §sbc_show_count`; value: true (default)
- [ ] T028 [P] [US7] Add `sbc_scheme` dropdown to same location after `sbc_show_count` — exact JSON from `contracts/settings-011.md §sbc_scheme`; inherit(default)/light/dark
- [ ] T029 Run `pnpm check:manifest` — verify 0 errors

### 4B. home-blocks.scss — SBC CSS Rules

- [ ] T030 [P] [US5] Edit `app/styles/04-components/home-blocks.scss` — after existing `.forme-sbc__img` rule (~line 1908): add `.forme-sbc--contain .forme-sbc__img { object-fit: contain; background: var(--forme-alt) }`

### 4C. ShopByCategory.tsx — Logic

- [ ] T031 [US5] Edit `app/components/home/ShopByCategory.tsx` — add imports: `import { readChoice, resolveScheme } from '../../lib/formePalette'`. Derive: `imageFit = readChoice(data?.sbc_image_fit) ?? 'cover'`; `imageFitClass = imageFit === 'contain' ? ' forme-sbc--contain' : ''`; `showCount = data?.sbc_show_count !== false`; `sbcScheme = resolveScheme(readChoice(data?.sbc_scheme), undefined)`; `schemeClass = sbcScheme === 'dark' ? ' forme-scheme-dark' : sbcScheme === 'light' ? ' forme-scheme-light' : ''`. Apply `${imageFitClass}${schemeClass}` on `.forme-sbc` div. Wrap `<p className="forme-sbc__meta">` in `{showCount && cat.products_count != null && cat.products_count > 0 && ( ... )}`

### 4D. ShopByCategory.test.tsx — Tests

- [ ] T032 [P] [US5] Edit `tests/components/home/ShopByCategory.test.tsx` — add test: `sbc_image_fit: 'contain'` → `.forme-sbc--contain` class exists on wrapper; `sbc_image_fit: 'cover'` (or unset) → no `forme-sbc--contain`
- [ ] T033 [P] [US6] Edit `tests/components/home/ShopByCategory.test.tsx` — add test: `sbc_show_count: false` → no `.forme-sbc__meta` elements rendered; `sbc_show_count: true` (default) → `.forme-sbc__meta` present when category has `products_count > 0`
- [ ] T034 [P] [US7] Edit `tests/components/home/ShopByCategory.test.tsx` — add test: `sbc_scheme: 'dark'` → `.forme-scheme-dark` on wrapper; `sbc_scheme: 'light'` → `.forme-scheme-light`; `sbc_scheme: 'inherit'` (or unset) → neither class

**Phase 4 Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 4B: ShopByCategory — Layout, Columns, Colors, Spacing, Radius (FR-S05–FR-S12)

**Goal**: Merchants control SBC layout variant, uniform-grid column count, mobile layout, and optional color/spacing/radius overrides.

**Independent Test**: `sbc_layout: uniform` + `sbc_columns_desktop: 4` → `.forme-sbc--uniform` + `--sbc-cols: 4`. `sbc_layout: carousel` → `.forme-sbc--carousel`. `sbc_bg_color: #111` → `--sbc-bg: #111` as inline style. `sbc_spacing: compact` → `--sbc-section` on wrapper.

### 4B-A. twilight.json — SBC expanded fields

- [ ] T053 [P] [US-S05] Add `sbc_layout` dropdown to `twilight.json` SBC component before `sbc_image_fit` — JSON from `contracts/settings-011.md §sbc_layout`; asymmetric(default)/uniform/carousel
- [ ] T054 [P] [US-S06] Add `sbc_columns_desktop` dropdown after `sbc_layout` with condition `sbc_layout = uniform` — JSON from `contracts/settings-011.md §sbc_columns_desktop`; 2/3/4/5, default 3
- [ ] T055 [P] [US-S07] Add `sbc_mobile_layout` dropdown after `sbc_columns_desktop` — JSON from `contracts §sbc_mobile_layout`; carousel(default)/grid
- [ ] T056 [P] [US-S08] Add `sbc_bg_color` color field after `sbc_mobile_layout` — JSON from contracts
- [ ] T057 [P] [US-S09] Add `sbc_heading_color` color field after `sbc_bg_color` — JSON from contracts
- [ ] T058 [P] [US-S10] Add `sbc_text_color` color field after `sbc_heading_color` — JSON from contracts
- [ ] T059 [P] [US-S11] Add `sbc_spacing` dropdown after `sbc_text_color` — inherit(default)/compact/default/spacious
- [ ] T060 [P] [US-S12] Add `sbc_radius` dropdown after `sbc_spacing` — inherit(default)/sharp/subtle/soft/rounded/extra-rounded
- [ ] T061 Run `pnpm check:manifest` — 0 errors

### 4B-B. home-blocks.scss — SBC layout + tokens CSS

- [ ] T062 [P] [US-S05] Edit `app/styles/04-components/home-blocks.scss` — add `.forme-sbc--uniform` CSS grid rules: `display: grid; grid-template-columns: repeat(var(--sbc-cols, 3), 1fr)`. Add `.forme-sbc--carousel` rules wrapping items in scroll layout (reuses scroll-carousel patterns)
- [ ] T063 [P] [US-S08] Edit `app/styles/04-components/home-blocks.scss` — add SBC color token rules: `.forme-sbc { background: var(--sbc-bg, transparent); --forme-heading: var(--sbc-heading-color, var(--forme-text)); --forme-muted: var(--sbc-text-color, var(--forme-muted)) }`. Add spacing rule: `.forme-sbc { padding-block: var(--sbc-section, var(--forme-section)) }`. Add radius rule: `.forme-sbc__card { border-radius: var(--sbc-radius, var(--forme-radius)) }`

### 4B-C. ShopByCategory.tsx — Layout + Token Logic

- [ ] T064 [US-S05] Edit `app/components/home/ShopByCategory.tsx` — derive `sbcLayout = readChoice(data?.sbc_layout) ?? 'asymmetric'`; `layoutClass = sbcLayout !== 'asymmetric' ? \` forme-sbc--${sbcLayout}\` : ''`; `colsDesktop = readChoice(data?.sbc_columns_desktop) ?? '3'`; `mobileLayout = readChoice(data?.sbc_mobile_layout) ?? 'carousel'`; apply `--sbc-cols: ${colsDesktop}` as inline style when `sbcLayout === 'uniform'`; apply `--sbc-mobile-layout: ${mobileLayout}` as inline style on wrapper
- [ ] T065 [P] [US-S08] Edit `app/components/home/ShopByCategory.tsx` — derive color inline styles: `bgColor = normalizeHex(data?.sbc_bg_color)`; `headingColor = normalizeHex(data?.sbc_heading_color)`; `textColor = normalizeHex(data?.sbc_text_color)`. Map to `--sbc-bg`, `--sbc-heading-color`, `--sbc-text-color` as inline styles on wrapper when non-null
- [ ] T066 [P] [US-S11] Edit `app/components/home/ShopByCategory.tsx` — derive `sbcSpacing = readChoice(data?.sbc_spacing) ?? 'inherit'`; `sbcRadius = readChoice(data?.sbc_radius) ?? 'inherit'`. Map to spacing clamp values and radius px values via lookup maps. Apply as inline CSS vars `--sbc-section` and `--sbc-radius` when non-inherit. Reuse `SPACING_MAP` and `RADIUS_MAP` from `formePalette.ts`.
- [ ] T067 [P] [US-S05] Edit `app/components/home/ShopByCategory.tsx` — when `sbcLayout === 'carousel'`, wrap the `<ul className="forme-sbc__grid">` items in `<ScrollCarousel>` with appropriate heading and labels. Import `ScrollCarousel` from `../common`

### 4B-D. ShopByCategory.test.tsx — Tests

- [ ] T068 [P] [US-S05] Edit `tests/components/home/ShopByCategory.test.tsx` — add: `sbc_layout: 'uniform'` → `.forme-sbc--uniform` + `--sbc-cols: 3` (default); `sbc_layout: 'uniform' + sbc_columns_desktop: '4'` → `--sbc-cols: 4`; `sbc_layout: 'carousel'` → `.forme-sbc--carousel`; `sbc_layout: 'asymmetric'` (or unset) → no layout class
- [ ] T069 [P] [US-S08] Edit `tests/components/home/ShopByCategory.test.tsx` — add: `sbc_bg_color: '#111111'` → `--sbc-bg: #111111` inline; unset → no `--sbc-bg`. Add `sbc_spacing: 'compact'` → `--sbc-section` inline; `inherit` → no inline var
- [ ] T070 [P] [US-S12] Edit `tests/components/home/ShopByCategory.test.tsx` — add: `sbc_radius: 'rounded'` → `--sbc-radius: 8px` inline; `inherit` → no inline var

**Phase 4B Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 5: NewArrivals — Full Expansion (FR-N01–FR-N13)

**Goal**: Merchants control NA layout, 3-breakpoint columns, autoplay, scheme, card ratio, colors, and spacing.

**Independent Test**: `na_layout: grid` → `.forme-na--grid`; `na_columns_desktop: '5'` → `--na-cols: 5`; `na_columns_tablet: '3'` → `--na-cols-tablet: 3`; `na_columns_mobile: '2'` → `--na-cols-mobile: 2`; `na_autoplay: true + carousel` → autoplay active; `na_bg_color: '#111'` → `--na-bg: #111111` inline; `na_card_img_ratio: 'portrait'` → `.forme-na--ratio-portrait`.

### 5A. twilight.json — NA fields (full expansion)

- [ ] T035 [US-N01] Add `na_layout` dropdown to `twilight.json` inside `components[path=home.forme-new-arrivals].fields[]` after `display_all_url` — JSON from `contracts/settings-011.md §na_layout`; carousel(default)/grid
- [ ] T035b [P] [US-N02] Add `na_columns_desktop` dropdown after `na_layout` — JSON from contracts; 2/3(default)/4/5
- [ ] T035c [P] [US-N03] Add `na_columns_tablet` dropdown after `na_columns_desktop` — JSON from contracts; 2(default)/3
- [ ] T035d [P] [US-N04] Add `na_columns_mobile` dropdown after `na_columns_tablet` — JSON from contracts; 1(default)/2
- [ ] T035e [P] [US-N05] Add `na_autoplay` boolean after `na_columns_mobile` with condition `na_layout = carousel` — JSON from contracts; default false
- [ ] T035f [P] [US-N-ARR] Add `na_show_arrows` boolean after `na_autoplay` — JSON from `contracts/settings-011.md §na_show_arrows`; default true
- [ ] T036 [P] [US-N06] Add `na_scheme` dropdown after `na_show_arrows` — JSON from contracts; inherit(default)/light/dark
- [ ] T037 [P] [US-N07] Add `na_card_img_ratio` dropdown after `na_scheme` — JSON from contracts; inherit-global(default)/auto/square/portrait/landscape
- [ ] T037b [P] [US-N08] Add `na_bg_color`, `na_heading_color`, `na_description_color` color fields after `na_card_img_ratio` — JSON from contracts; all optional
- [ ] T037c [P] [US-N11] Add `na_spacing` dropdown after color fields — inherit(default)/compact/default/spacious
- [ ] T038 Run `pnpm check:manifest` — verify 0 errors

### 5B. home-blocks.scss — NA CSS Rules (full)

- [ ] T039 [P] [US-N02] Edit `app/styles/04-components/home-blocks.scss` — replace `forme-na--cols-4` rule with CSS variable approach: `.forme-na { --na-cols: 3; --na-cols-tablet: 2; --na-cols-mobile: 1 }`. Apply flex-basis and grid rules at 3 breakpoints using `--na-cols`/`--na-cols-tablet`/`--na-cols-mobile`
- [ ] T039b [P] [US-N01] Edit `app/styles/04-components/home-blocks.scss` — add `.forme-na--grid` rules: CSS grid with `grid-template-columns: repeat(var(--na-cols), 1fr)` at 3 breakpoints. No horizontal overflow.
- [ ] T040 [P] [US-N07] Edit `app/styles/04-components/home-blocks.scss` — add `forme-na--ratio-*` rules for square/portrait/landscape/auto — same approach as original plan; see `data-model.md §Ratio approach`
- [ ] T040b [P] [US-N08] Edit `app/styles/04-components/home-blocks.scss` — add NA token rules: background, heading color, description color, section spacing via CSS vars
- [ ] T040c [P] [US-N-ARR] Edit `app/styles/04-components/home-blocks.scss` — add `.forme-na--no-arrows .scroll-carousel__nav { display: none }` to hide arrows when setting is off

### 5C. NewArrivals.tsx — Logic (full)

- [ ] T041 [US-N01] Edit `app/components/home/NewArrivals.tsx` — add imports: `import { readChoice, resolveScheme, normalizeHex } from '../../lib/formePalette'`. Derive all new settings: `naLayout`, column CSS vars, `autoplay`, `naScheme`, `cardRatio`, color inline styles, `naSpacing`. Pass `autoPlay={autoplay}` to `<ScrollCarousel>` when layout=carousel. Implement FR-N12 CTA auto-destination logic.

### 5D. NewArrivals.test.tsx — Tests

- [ ] T042 [P] [US-N01] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_layout: 'grid'` → `.forme-na--grid`; carousel/unset → no `forme-na--grid`
- [ ] T042b [P] [US-N02] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_columns_desktop: '5'` → `--na-cols: 5`; `na_columns_tablet: '3'` → `--na-cols-tablet: 3`; `na_columns_mobile: '2'` → `--na-cols-mobile: 2`; unset → `--na-cols: 3` default
- [ ] T042c [P] [US-N05] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_autoplay: true + layout carousel` → `autoPlay={true}` on ScrollCarousel; `na_autoplay: true + layout grid` → autoPlay NOT passed
- [ ] T042d [P] [US-N-ARR] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_show_arrows: false` → `forme-na--no-arrows` class on wrapper; `na_show_arrows: true` (or unset) → no `forme-na--no-arrows`
- [ ] T043 [P] [US-N06] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_scheme: 'dark'` → `.forme-scheme-dark`; `na_scheme: 'light'` → `.forme-scheme-light`; unset → neither
- [ ] T044 [P] [US-N07] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_card_img_ratio: 'portrait'` → `.forme-na--ratio-portrait`; NO `product-card-img--portrait`; `inherit-global` → no `forme-na--ratio-*`
- [ ] T044b [P] [US-N08] Edit `tests/components/home/NewArrivals.test.tsx` — add: `na_bg_color: '#111111'` → `--na-bg: #111111` inline; `na_spacing: 'compact'` → `--na-section` inline; unset → no inline vars

**Phase 5 Checkpoint**: `pnpm test && pnpm typecheck && pnpm check:manifest`

---

## Phase 6: Integration & Cross-Cutting

**Purpose**: Verify that all 3 components work together without scheme, ratio, or animation conflicts.

- [ ] T045 Create `tests/integration/011-component-settings.test.tsx` — test 1: G4 `forme_animations: false` on HeroBlock with `hero_height_desktop: compact` → both `forme-hero--no-animate` AND `forme-hero--h-desktop-compact` present simultaneously; test 2: NA `na_scheme: dark` and global `colour-mode-dark` body class — `.forme-scheme-dark` on `.forme-na` wrapper does not duplicate or contradict global scheme; test 3: NA `na_card_img_ratio: square` class `forme-na--ratio-square` present without any `product-card-img--*` on the same element (cascade isolation confirmed at DOM level)
- [ ] T046 [P] Verify backward compatibility — add test to `tests/integration/011-component-settings.test.tsx`: render all 3 components with no new settings → no new modifier classes added; all existing tests in HeroBlock, ShopByCategory, NewArrivals test files still pass unmodified (run `pnpm test` and confirm count ≥ 1157 from before + 24 new)
- [ ] T047 Final gate: `pnpm test` (expect ≥ 1210 pass) + `pnpm typecheck` + `pnpm build` + `pnpm check:manifest` + `git diff --check` — all must report success. Commit message: "feat: 011 component settings — Hero/SBC/NA block customization"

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

## Implementation Summary

| Phase | Tasks | New Tests | Settings Covered |
|-------|-------|-----------|------------------|
| 1 (Setup) | T001–T004 | — | — |
| 2 (Hero height/align/CTA2) | T005–T019 | +12 | hero_height_desktop, hero_height_mobile, hero_mobile_align, hero_cta2_style |
| 3 (Hero focal) | T020–T025 | +6 | slides.desktop_focal, slides.mobile_focal |
| 4 (SBC) | T026–T034 | +3 | sbc_image_fit, sbc_show_count, sbc_scheme |
| 5 (NA) | T035–T044 | +3 | na_columns, na_scheme, na_card_img_ratio |
| 6 (Integration) | T045–T047 | +3 | cross-component |
| 7 (Browser QA) | T048–T052 | — | all + spec 010 carry-forward |
| **Total** | **52 tasks** | **+27 tests** | **12 new settings** |

---

## Notes

- `original` height → no class added → CSS `var()` fallback = current clamp behavior → zero visual regression
- Focal points use physical presets (left/right not start/end) → consistent in both RTL and LTR
- NA ratio uses `forme-na--ratio-*` not `product-card-img--*` → avoids cascade conflict (product.scss loaded after home-blocks.scss in app.scss)
- T048–T050 (spec 011 browser QA) and T051–T052 (spec 010 carry-forward) require `pnpm dev` and cannot be marked passing without real browser execution
