---
description: "Manual QA checklist for FORME Hero Block phase 2 merchant customization features"
---

# Manual QA — Hero Block Phase 2

Run with `pnpm dev` connected to the Salla demo store. Each item maps to an H-QA ID in tasks.md.

## Legend

- `[x]` = verified pass
- `[ ]` = not yet verified
- `[!]` = verified fail (describe below)
- **AR** = Arabic RTL, **EN** = English LTR

---

## 1. Hero / Header Overlap (`hero_header_overlap`)

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ01 | Load AR home with hero in position 0 (default config). | Header bar transparent (white icons, gradient scrim). `[data-home-block="0"]` contains `.forme-hero-block`. | [ ] |
| HQ02 | Move hero to position 2 in the Salla dashboard homepage blocks. Reload. | Header bar NOT transparent on home page — it shows with its normal background. | [ ] |
| HQ03 | Disable / remove the hero block from the homepage. Reload. | Header NOT transparent (no `.forme-hero-block` in DOM). | [ ] |
| HQ04 | Set `hero_header_overlap: false` via theme editor. Reload. | Hero renders without negative top margin. Header sits above hero (not overlapping) with its normal background. | [ ] |
| HQ05 | Add a second hero block at position 1 (if dashboad allows). Keep `hero_header_overlap: true` on both. | Only position-0 hero triggers transparency. Position-1 hero has no effect. | [ ] |
| HQ06 | With hero at position 0 and an active announcement bar. | Announcement bar shows; header still transparent over hero. | [ ] |
| HQ07 | Test on mobile (390 px) with hero at position 0 and overlap on. | Header bar transparent; hero `margin-top: -64px` (phone header height). | [ ] |
| HQ08 | Test on mobile (390 px) with `hero_header_overlap: false`. | Hero full height from top-of-content (no negative margin); header above. | [ ] |

---

## 2. Animation Settings

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ09 | Set `hero_animate: false` in theme editor. Reload. | No Ken Burns zoom on images, no crossfade between slides, no staggered text entry, no autoplay. Manual prev/next still works. | [ ] |
| HQ10 | Set `hero_animate: true`, `hero_autoplay: false`. | Slide does not advance automatically. Manual navigation works. | [ ] |
| HQ11 | Set `hero_slide_duration: 3` (seconds). Enable autoplay. | Slide advances every ≈3 seconds (not 7). | [ ] |
| HQ12 | Set `hero_transition_duration: 3` (seconds). Navigate slides. | Crossfade takes noticeably longer (≈3 s) compared to default 1.1 s. | [ ] |
| HQ13 | Set `hero_ken_burns: false`. Leave crossfade/text on. | Images do not scale (no zoom). Crossfade and text animation still work. | [ ] |
| HQ14 | Set `hero_crossfade: false`. Leave ken burns/text on. | Slide transition is instant (no fade). Ken Burns and text animation work. | [ ] |
| HQ15 | Set `hero_animate_text: false`. Leave others on. | Text/CTAs appear immediately without stagger. Ken Burns and crossfade work. | [ ] |
| HQ16 | Enable OS reduced-motion (`prefers-reduced-motion: reduce`). All animation settings on. | No Ken Burns, no crossfade, no text stagger, no autoplay regardless of settings. Navigation works. | [ ] |

---

## 3. Color Customization (per-slide)

Set each color in the theme editor under a slide's "ألوان الشريحة" section.

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ17 | Set `eyebrow_color: #FF0000` (red) on slide 1. | Eyebrow text appears red on that slide; unchanged on other slides. | [ ] |
| HQ18 | Set `heading_color: #00FF00` (green) on slide 1. | Heading text appears green. | [ ] |
| HQ19 | Set `sub_color: #FFFF00` (yellow). | Subtext appears yellow. | [ ] |
| HQ20 | Set `cta_bg: #FF00FF` and `cta_color: #FFFFFF`. | Primary CTA button has magenta background with white text. | [ ] |
| HQ21 | Set `cta2_bg`, `cta2_color`, `cta2_border_color`. | Secondary (ghost) button reflects all three overrides. | [ ] |
| HQ22 | Set `overlay_color: #0000FF` (blue), `overlay_opacity: 40`. | A blue tint at 40% opacity overlays the slide image, visible over the gradient scrim. | [ ] |
| HQ23 | Set `overlay_color` without `overlay_opacity` (or set to 0). | No visible overlay — `.hero__overlay` element absent. | [ ] |
| HQ24 | Set `hero_control_color: #FF6600` (orange) globally. | Progress bars, counter text, and prev/next button borders/icons appear orange on all slides. | [ ] |
| HQ25 | Leave all color fields empty (default). | All text white, CTA uses FORME palette defaults, progress bars white. | [ ] |
| HQ26 | Test AR and EN: color settings apply correctly in both directions. | Same color in both locales; no direction-specific rendering differences. | [ ] |

---

## 4. CTA Destination

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ27 | Set `cta_dest: "products"`. Click primary CTA. | Navigates to `/ar/products` (AR) or `/en/products` (EN). | [ ] |
| HQ28 | Set `cta_dest: "categories"`. Click primary CTA. | Navigates to `/ar/categories` (AR). | [ ] |
| HQ29 | Set `cta_dest: "brands"`. Click. | Navigates to `/ar/brands`. | [ ] |
| HQ30 | Set `cta_dest: "custom"`, `cta_url: "/collections/summer"`. Click. | Navigates to `/collections/summer` (the custom URL takes effect). | [ ] |
| HQ31 | Leave both `cta_dest` empty / "custom" and `cta_url` empty. | CTA navigates to `/` (safe fallback). | [ ] |
| HQ32 | Test secondary CTA with `cta2_dest` and `cta2_url` same as above. | Same behavior for the ghost button. | [ ] |

---

## 5. Mobile Navigation Settings

Verify at 390 px (use browser DevTools device emulation in the theme editor or a phone device).

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ33 | Default config (`mobile_bottom_nav: true`, `mobile_bottom_nav_categories: true`, `mobile_header_menu_btn: false`). | Mobile bottom bar visible. Categories tab present. Hamburger hidden in header on home page. | [ ] |
| HQ34 | Set `mobile_bottom_nav: false`. | Bottom bar absent. Hamburger visible in mobile header on ALL pages (safe fallback). Page footer has no extra bottom padding. | [ ] |
| HQ35 | Set `mobile_bottom_nav_categories: false` (bar still enabled). | Categories tab absent from bottom bar. Hamburger visible in header (safe fallback because nav is unreachable via bar). | [ ] |
| HQ36 | Set `mobile_header_menu_btn: true` (bar and categories both enabled). | Hamburger shows in header AND bottom bar categories tab shows. Both provide drawer access. | [ ] |
| HQ37 | With `mobile_bottom_nav: true`: open Account tab, verify footer content is in the account sheet. | `<Footer inSheet />` renders with logo, description, social links in the account sheet. | [ ] |
| HQ38 | Verify footer page-level content visible at mobile with bottom bar active. | Footer columns visible below the last block; bottom padding clears the bottom bar. | [ ] |

---

## 6. Mobile Footer

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ39 | At 390 px, scroll to bottom of home page (bottom bar active). | Footer content visible. Bottom bar does not cover the copyright row (there is clearance). | [ ] |
| HQ40 | At 390 px, `mobile_bottom_nav: false`. Scroll to bottom. | Footer visible. No excessive bottom padding (bar is absent). | [ ] |
| HQ41 | Toggle `footer_is_dark: false` in theme editor. Reload. | Footer shows in light mode (light background, dark text). | [ ] |
| HQ42 | Dark mode active, footer links visible at 390 px. | White text on dark background, links readable. | [ ] |

---

## 7. Desktop Regression

After all mobile changes, verify desktop behavior is unchanged.

| ID | Steps | Expected | Status |
|---|---|---|---|
| HQ43 | Desktop 1440 px: footer renders with all 4 columns. | No regression in layout, colors, or link stacking. | [ ] |
| HQ44 | Desktop 1440 px: header sticky triggers correctly when `header_is_sticky: true`. | Mechanism confirmed working (earlier verified via CSS injection). | [ ] |
| HQ45 | Desktop 1440 px: hero with overlap on; scroll down and back up. | Header transitions from transparent to solid on scroll; hero + header layout intact. | [ ] |

---

## Automated test coverage summary (for reference)

| Feature | Test count | File |
|---|---|---|
| `resolveCta` function | 11 | tests/components/home/HeroBlock.test.tsx |
| Hero animation modifiers | 11 | tests/components/home/HeroBlock.test.tsx |
| Hero overlap class | 3 | tests/components/home/HeroBlock.test.tsx |
| Per-slide colors / overlay | 7 | tests/components/home/HeroBlock.test.tsx |
| Control color | 2 | tests/components/home/HeroBlock.test.tsx |
| CTA destination rendering | 4 | tests/components/home/HeroBlock.test.tsx |
| Mobile nav safety fallback | 8 | tests/lib/mobileNav.test.ts |
| Mobile footer clearance CSS | 2 | tests/styles/mobile-footer.test.ts |
| Mobile search scoping CSS | 1 | tests/styles/mobile-page-title.test.ts |
| **Total** | **832** | all files |
