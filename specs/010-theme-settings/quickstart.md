# Quickstart Validation Guide: 010 — Global Theme Settings & Header Customization

**Prerequisites:**
- `pnpm dev` running (started by the developer)
- Local Salla store accessible at `http://localhost:5173/{store-domain}`
- Theme editor accessible at `http://localhost:5173/__twilight/editor`
- A homepage with a FORME Hero block at first position (block index 0, as required by `[data-home-block="0"]` in hero.scss)

---

## Validation Scenario 1: Global Tokens (Phase 1)

**Prerequisite:** Phase 1 implementation complete.

### 1a. Border radius
1. Open theme editor
2. Confirm default is **ناعمة خفيفة — الافتراضي FORME (2px)** — ✅ no visual change from pre-010
3. Set **زوايا العناصر** → `مدوّرة (8px)`
4. Open storefront at `/ar`
5. ✅ Product cards, buttons, and input fields have visibly rounded corners (~8px)
6. ✅ Avatar images, circular icons, and rating stars are unaffected (still circular)
7. Set back to **ناعمة خفيفة (2px)** and reload
8. ✅ Appearance is identical to pre-010 baseline (zero visual regression)

### 1b. Section spacing
1. Set **المسافة بين الأقسام** → `متراص (80px)`
2. Reload storefront
3. ✅ Vertical gaps between homepage blocks are noticeably smaller
4. ✅ Header and footer padding are unaffected
5. Set back to `افتراضي (112px)` and reload
6. ✅ Baseline restored

### 1c. Dark mode default — SSR and FOUC validation (FR-030, U2)
1. Set **النمط الافتراضي للصفحة** → `داكن`
2. **Hard-reload** storefront at `/ar` (Ctrl+Shift+R / Cmd+Shift+R — bypass cache)
3. ✅ Page renders dark on first paint — no flash of light background before dark mode applies
4. ✅ Existing hero images still visible and readable
5. ✅ WCAG AA contrast maintained in Lighthouse accessibility check (run Lighthouse → Accessibility)
6. Set **تفعيل الحركات والانتقالات** → off; hard-reload
7. ✅ No entrance animations visible on first paint (no fade-in, no slide-in) — animations are suppressed before anything renders
8. Set **تفعيل الحركات والانتقالات** back to on; reload
9. ✅ Animations present as expected

### 1d. Animations kill-switch
1. Set **تفعيل الحركات والانتقالات** → off
2. Reload storefront
3. ✅ No hover transitions on product cards, no hero crossfade animation
4. ✅ Keyboard focus rings still visible
5. Set back to on and reload
6. ✅ Animations restored

---

## Validation Scenario 2: Header Logo (Phase 2)

### 2a. Logo sizes
1. Set **حجم الشعار (سطح المكتب)** → `صغير (96px)`
2. Reload at desktop viewport (1440px)
3. ✅ Logo is visibly smaller, aspect ratio preserved, no layout shift
4. Set **حجم الشعار (الجوال)** → `متوسط (96px)`
6. Resize to 390px viewport
7. ✅ Mobile logo is 96px max-width, layout stable

### 2b. Alternate logos + CLS measurement (SC-008, C2)
1. Open Chrome DevTools → Performance tab → enable "Screenshots" and "Web Vitals"
2. Upload a **white version** of the store logo as **شعار الرأس الشفاف**
3. Navigate to homepage (Hero block at first position, block index 0)
4. Before scrolling: ✅ White alternate logo shown in transparent header
5. Scroll down past hero: ✅ Native store logo appears (smooth opacity transition)
6. ✅ No visible layout jump — logo container maintains consistent height throughout transition
7. Check Performance recording: ✅ CLS value attributable to logo section = 0.000 (zero layout shift)
8. Upload a **different logo** as **شعار للوضع الداكن**
9. Set page scheme to dark; reload
10. ✅ Dark mode logo shown in solid header states
11. ✅ Transparent logo still takes priority when header is transparent
12. Document the CLS measurement result in the QA report

---

## Validation Scenario 3: Scroll Behavior (Phase 2)

### 3a. Compact on scroll
1. Set **سلوك التمرير (سطح المكتب)** → `مضغوط`
2. At desktop viewport, scroll down on the homepage
3. ✅ Header pins to top AND reduces in height on scroll
4. Scroll back to top
5. ✅ Header returns to full height

### 3b. Smart-hide
1. Set **سلوك التمرير (الجوال)** → `إخفاء ذكي`
2. At mobile viewport (390px), scroll down
3. ✅ Header slides up and hides
4. Scroll up
5. ✅ Header slides down and reappears
6. Open navigation drawer and scroll
7. ✅ Header does NOT hide while drawer is open
8. Open search and scroll
9. ✅ Header does NOT hide while search is open
10. Set `prefers-reduced-motion: reduce` in OS/browser settings
11. Scroll down
12. ✅ Header still hides/shows but without CSS animation (instant)

### 3c. Backward compat
1. Remove `header_scroll_desktop` and `header_scroll_mobile` from saved merchant config (simulate a fresh install with only `header_is_sticky: true`)
2. Reload storefront
3. ✅ Header behaves as `sticky` (pins on scroll) — backward compat works

---

## Validation Scenario 4: Header Appearance (Phase 2)

### 4a. Full-width header
1. Set **رأس الصفحة بعرض الشاشة الكاملة** → on
2. Reload at 1440px viewport
3. ✅ Header bar extends edge-to-edge, no max-width constraint
4. ✅ Appropriate horizontal padding present on both sides
5. Switch to `/en` (LTR) and verify at same viewport
6. ✅ RTL/LTR alignment correct

### 4b. Custom header background
1. Set **لون خلفية رأس الصفحة** → `#FFFFFF` (pure white)
2. Reload when page background is FORME's off-white `#F7F6F2`
3. ✅ Header background is pure white, visually distinct from page
4. Navigate to homepage with transparent Hero
5. ✅ Header is still transparent over the hero (custom bg NOT applied)

### 4c. Cart icon
1. Set **أيقونة السلة** → `عربة تسوق`
2. Reload storefront
3. ✅ Cart icon in header shows cart shape (not bag)
4. ✅ Cart badge/count still works correctly

### 4d. Shadow
1. Enable **ظل سفلي لرأس الصفحة**
2. Set scroll mode to `sticky`
3. Scroll down
4. ✅ Subtle shadow visible under sticky header
5. Navigate to homepage, scroll before hero (transparent state)
6. ✅ No shadow in transparent state

---

## Validation Scenario 5: Header and Footer Schemes (Phase 1 extended)

### 5a. Independent header scheme
1. Set page to **داكن**, set **نظام ألوان رأس الصفحة** → `فاتح دائماً`
2. Reload at `/ar`
3. ✅ Page is dark, header is light
4. ✅ Existing `topnav_is_dark: true` merchants see no change with `header_scheme: inherit`

### 5b. Independent footer scheme
1. Set **نظام ألوان تذييل الصفحة** → `داكن دائماً` with page in light mode
2. ✅ Page is light, footer is dark
3. ✅ `footer_is_dark: false` merchants see no change with `footer_scheme: inherit`

---

## Validation Scenario 6: Footer Watermark

1. Set **إظهار علامة FORME المائية** → off
2. Reload storefront and scroll to footer
3. ✅ FORME wordmark not visible
4. ✅ No empty vertical gap in footer
5. Set back to on
6. ✅ Watermark reappears

---

## Validation Scenario 7: Cross-Setting Compatibility

1. Configure: dark scheme + light header + transparent logo + compact desktop scroll + pure white header bg
2. Load homepage at desktop
3. ✅ Transparent state: white logo shown, no background visible, no shadow
4. Scroll past hero
5. ✅ Solid state: native logo shown, white header bg, compact height, shadow if enabled
6. Switch to `/en`
7. ✅ All behaviors correct in LTR
8. All 993 baseline tests still pass: `pnpm test`
9. `pnpm check:manifest` → 0 errors
10. `pnpm typecheck` → 0 errors
11. `pnpm build` → exit 0

---

## Validation Scenario 8: Header Background Auto-Contrast (FR-032, A2)

**Prerequisite:** Phase 2 (US4) implementation complete.

1. Set **لون خلفية رأس الصفحة** → `#000000` (pure black)
2. Reload storefront at `/ar`
3. ✅ Header background is black
4. ✅ Header text, icons, and navigation links are automatically light-colored (white or near-white) — not invisible against the black background
5. ✅ No manual merchant action required — contrast is auto-derived
6. Set **لون خلفية رأس الصفحة** → `#FFFFFF` (pure white)
7. ✅ Header text and icons are automatically dark-colored (not invisible against white)
8. For both values, verify WCAG AA contrast ratio ≥ 4.5:1 using Chrome DevTools → Accessibility → Inspect Element → contrast ratio
9. Remove custom header background (clear field)
10. ✅ Header returns to global palette background and text colors — no regression
11. ✅ No shadow or layout shift from the color change

---

## Automated Test Commands

```bash
# After each phase, run:
pnpm test
pnpm typecheck
pnpm check:manifest
pnpm build
```

**Expected**: All tests pass. 0 errors from typecheck and manifest check.

**New test files to create:**
- `tests/unit/components/FormeTokens.test.tsx` — extend with layout token tests
- `tests/unit/components/Header.test.tsx` — extend with new settings tests
- `tests/unit/components/Footer.test.tsx` — add `footer_show_watermark` and `footer_scheme` tests
- `tests/unit/components/ThemeLayout.test.tsx` — add body class tests for new settings
