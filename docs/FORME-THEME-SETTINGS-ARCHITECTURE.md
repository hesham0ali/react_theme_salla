# FORME — Global Theme Settings Architecture

**Status:** 010 storefront behavior complete; merchant settings UX remediation proposed and awaiting approval.
**Date:** 2026-12-06
**Branch:** `001-storefront-foundation`
**Last implementation commit:** see CODEX_HANDOFF.md
**Automated test baseline:** 1139 / 1139 passing (82 test files)
**Related document:** `docs/merchant-customization-audit.md` (full field-level audit, 2026-12-05)
**UX follow-up:** `specs/010-theme-settings/ux-remediation-plan.md` (post-implementation independent review)

---

## 1. Executive Summary

> **Post-implementation review (2026-12-06):** The implementation is functionally complete, but
> this document's earlier category proposal overestimated editor capabilities and undercounted the
> current manifest. The authoritative UX remediation proposal is now
> `specs/010-theme-settings/ux-remediation-plan.md`. It inventories all **55 functional global
> settings plus 9 static entries**, distinguishes production dashboard support from the local 1.0.228
> editor, and defines an ordered, backward-compatible information architecture. No implementation
> change is authorized by that plan.

This document is the authoritative architectural reference for FORME's merchant customization
system. It sits above the per-component audit (`merchant-customization-audit.md`) and governs:

- How global settings relate to component-level settings
- Which features belong in `twilight.json` vs. in Salla's native store dashboard
- The naming, inheritance, and ordering conventions for all settings
- Pending product decisions that must be approved before any implementation begins

**Current state:** 55 functional global settings + 9 static entries. The settings are functionally
available but are ordered by implementation history rather than merchant task. The installed local
editor drops static entries and renders colour fields as text, so it cannot be treated as a pixel-
accurate representation of the production merchant editor.

**Current planning scope:** Settings UX and information architecture only. Application code,
`twilight.json`, engine code, and commits remain frozen until the follow-up is approved.

---

## 2. Relationship to Existing Documentation

| Document | Purpose |
|---|---|
| `docs/merchant-customization-audit.md` | Field-level audit: existing inventory, gap analysis, proposed settings with priorities (P0–P3), implementation phases A–E. The source of truth for per-field decisions. |
| `docs/FORME-MASTER-PLAN.md` | Project-level roadmap: phase sequence, QA inventory, blockers, decisions M1–M10. |
| `.specify/memory/constitution.md` | Principles I–IX governing all FORME development. Principle II (supported extension points) and Principle IV (real commerce, merchant-managed content) are most relevant to settings design. |
| **This document** | Architecture layer: inheritance model, category hierarchy, naming conventions, Header detailed design, decision log. |

Do not repeat content from the audit in this document. Reference section numbers where appropriate.

---

## 3. Official Salla Capability Summary

The current React reference documents six semantic types: `boolean`, `items`, `string`, `number`,
`collection`, and `static`. Documented formats include `switch`, `dropdown`, `dropdown-list`,
`variable-list`, `text`, `textarea`, `hidden`, `image`, `url`, `email`, `color`, `icon`, `integer`,
`number`, `numeric`, `collection`, `title`, `line`, and `description`.

Important corrections to the pre-010 audit:

- `radio-list` is not in the current Twilight React reference and must not be proposed.
- FORME's existing `header`/`footer` group assignments are part of the 010 contract and must be
  preserved. Arbitrary additional or nested/collapsible group types are not documented; use array
  order plus plain `static/title|description|line` entries for the remaining IA.
- Per-option visual previews are not documented for global settings.
- Per-setting localized `label`/`description` objects are not documented; `multilanguage` applies
  to a merchant-entered text value, not to the editor UI.
- `conditions` are supported. The installed local editor handles `=`, `==`, and `!=`; production
  changes should use the documented `=` form unless another operation is verified in the portal.
- A generic hidden/deprecated flag does not exist. `string/hidden` is not a safe replacement for a
  saved boolean or dropdown.

The complete production/local/traditional distinction and evidence links are in the 010 UX
follow-up plan §2.

---

## 4. Existing Settings Inventory — Classified (historical pre-010 view)

This section records the inventory that preceded 010 and is retained for decision history. It is
not the current count or UX proposal. The current inventory is 55 functional global settings plus
9 static entries; see the UX follow-up plan §§3–5.

For the full field-by-field table see audit §3.1–3.2. Classification summary:

### 4.1 Pre-010 global settings (33 functional)

| Group | IDs | Classification |
|---|---|---|
| Product card | `product_card_layout`, `product_card_img_ratio`, `squar_photo_bg_image_size`, `vertical_fixed_products`, `is_more_button_enabled` | Keep — functional, proven |
| **Header** | `header_layout`, `enable_more_menu`, `header_show_store_info`, `header_store_info_home_only`, `header_is_sticky`, `mobile_bottom_nav`, `mobile_bottom_nav_categories`, `mobile_header_menu_btn`, `topnav_is_dark`, `important_links` | Keep — functional; subject to expansion decisions below |
| Footer | `footer_is_dark` | Keep; `footer_show_watermark` proposed (audit F1) |
| Product page | `product_show_breadcrumbs`, `product_index_show_breadcrumbs`, `enable_add_product_toast`, `notify_when_available_in_card`, `sticky_add_to_cart`, `product_options_collapsible`, `show_tags`, `slider_background_size`, `imageZoom` | Keep |
| FORME colors | `forme_palette`, `forme_accent_source`, `forme_color_background`, `forme_color_surface`, `forme_color_text`, `forme_color_muted`, `forme_color_accent` | Keep — color system is excellent |
| Announcement | `announcement_is_dark` | Keep |

### 4.2 Component-level settings

| Component | Classification |
|---|---|
| `home.forme-hero` (10 global + 23 per-slide) | Keep; HE1 `slides.image_position` and HE2 `hero_height` proposed (audit §6.5) |
| `home.forme-shop-by-category` (4 fields) | Keep; SBC1–SBC4 proposed (audit §6.6) |
| `home.forme-new-arrivals` (5 fields) | Keep; NA1–NA5 proposed (audit §6.7) |

### 4.3 Settings needing improvement before Marketplace submission

| ID | Issue |
|---|---|
| `header_is_sticky` | Default `false` matches FORME reference design; consider expanding to dropdown if `compact-on-scroll` is approved |
| `topnav_is_dark` | No complementary `topnav_show` toggle; topnav visibility is implicit in layout |
| `is_more_button_enabled` | Missing group assignment (no `groups: ["header"]`) |
| `squar_photo_bg_image_size` | Unclear label; belongs in a "Home Blocks" group |
| `vertical_fixed_products` | Belongs in a "Home Blocks" group |

---

## 5. Proposed Information Architecture (superseded)

The hierarchy below was the implementation-era proposal. It is superseded for merchant UX by
`specs/010-theme-settings/ux-remediation-plan.md` §4 because it assumes grouping behavior that is
not documented for Twilight React and does not include all post-010 fields.

### 5.1 Settings category hierarchy

The theme editor presents settings in declaration order within `twilight.json`.
Proposed logical grouping (combining `groups` tags and visual dividers):

```
══════════════════════════════════════════════════
 FORME إعدادات القالب
══════════════════════════════════════════════════

▶ 🎨 المظهر والألوان (Appearance & Colors)
  ├─ لوحة الألوان                   [dropdown, existing: forme_palette]
  ├─ النمط الافتراضي للصفحة          [dropdown, ✅APPROVED G1: forme_default_scheme  light|dark]
  ├─ اللون المميز                   [dropdown, existing: forme_accent_source]
  ├─ ── [line] ──
  ├─ ألوان مخصصة                    [5 color pickers, existing — visible when palette=custom]
  ├─ ── [line] ──
  ├─ زوايا العناصر                  [dropdown, ✅APPROVED G2: forme_border_radius  sharp|subtle(default,2px)|soft|rounded|extra-rounded]
  ├─ المسافة بين الأقسام             [dropdown, ✅APPROVED G3: forme_section_spacing  compact|default|spacious]
  └─ تفعيل الحركات والانتقالات       [switch, ✅APPROVED G4: forme_animations  pre-launch]

▶ 🏠 رأس الصفحة (Header)
  ├─ تخطيط رأس الصفحة               [dropdown, existing: header_layout  lite|default]
  ├─ نظام الألوان                   [dropdown, ✅APPROVED: header_scheme  inherit|light|dark]
  ├─ ── [line] ──
  ├─ حجم الشعار (سطح مكتب)           [dropdown, ✅APPROVED H-A: header_logo_width  small|medium|default|large]
  ├─ حجم الشعار (جوال)               [dropdown, ✅APPROVED H-A: header_logo_width_mobile  small|medium|default]
  ├─ شعار للوضع الداكن               [image, ✅APPROVED H-B: header_logo_dark]
  ├─ شعار الرأس الشفاف               [image, ✅APPROVED H-B: header_logo_transparent]
  ├─ ── [line] ──
  ├─ سلوك التمرير (سطح مكتب)         [dropdown, ✅APPROVED H-C: header_scroll_desktop  static|sticky|compact|smart-hide]
  ├─ سلوك التمرير (جوال)             [dropdown, ✅APPROVED H-C: header_scroll_mobile  static|sticky|compact|smart-hide]
  ├─ ── [line] ──
  ├─ رأس الصفحة بعرض الشاشة          [switch, ✅APPROVED H-D: header_full_width]
  ├─ لون خلفية رأس الصفحة            [color, ✅APPROVED H-E: header_bg_color  optional]
  ├─ أيقونة السلة                   [dropdown, ✅APPROVED H-G: header_cart_icon  bag|cart|basket]
  ├─ ظل رأس الصفحة                  [switch, ✅APPROVED H-H: header_show_shadow]
  ├─ ── [line] ──
  ├─ عرض القائمة في سطر واحد         [switch, existing: enable_more_menu]
  ├─ عرض معلومات المتجر              [switch, existing: header_show_store_info]
  │   └─ في الصفحة الرئيسية فقط     [switch, existing: header_store_info_home_only]
  └─ روابط الصفحات الهامة            [switch, existing: important_links]

▶ 📱 التنقل في الجوال (Mobile Navigation)
  ├─ شريط التنقل السفلي              [switch, existing: mobile_bottom_nav]
  │   └─ تبويب التصنيفات             [switch, existing: mobile_bottom_nav_categories]
  └─ زر القائمة في رأس الصفحة (جوال) [switch, existing: mobile_header_menu_btn]

▶ 📢 شريط الإعلانات (Announcement Bar)
  └─ شريط إعلاني داكن               [switch, existing: announcement_is_dark]

▶ 🦶 تذييل الصفحة (Footer)
  ├─ نظام الألوان                   [dropdown, ✅APPROVED: footer_scheme  inherit|light|dark]
  ├─ وضع داكن (legacy)              [switch, existing: footer_is_dark  — fallback only]
  └─ إظهار علامة FORME المائية       [switch, APPROVED F1: footer_show_watermark]

▶ 🛍️ بطاقة المنتج (Product Card)
  ├─ شكل البطاقة                    [dropdown, existing: product_card_layout]
  ├─ نسبة صورة المنتج                [dropdown, existing: product_card_img_ratio]
  ├─ إظهار زر "أعلمني"              [switch, existing: notify_when_available_in_card]
  ├─ إظهار شارة التخفيض              [switch, P2 post-launch: product_card_sale_badge]
  └─ تكبير الصورة عند التحويم        [switch, P2 post-launch: product_card_hover_zoom]

▶ 📄 صفحة المنتج (Product Page)
  └─ [9 existing settings — no pending changes]
```

### 5.2 Excluded candidate categories

| Candidate | Reason excluded |
|---|---|
| Typography / Font | Engine provides via `features: ["fonts"]` natively — not a theme gap |
| Search | Engine `SallaSearch` component; no meaningful theme-level controls |
| Cart (global) | `SallaCartSummary` is a native component; limited theme control without forking |
| Global Layout & Spacing | Covered by G2 (radius) and G3 (spacing) — no other tokens worth exposing |
| Buttons, Borders, Visual Styling | Radius covered by G2; borders follow the palette — no additional controls |
| Animations & Transitions | Covered by G4 (global kill-switch) — per-block animation already in Hero |

---

## 6. Global Settings Inheritance Model

```
Salla Native Store Settings
  └─ font families, brand color, store logo, announcement bars, menus,
     reviews, cart, wishlist, account — these are NOT duplicated in twilight.json

FORME Global Settings (twilight.json settings[])
  └─ define the default values for all theme components
  └─ applied via: CSS custom properties on :root (FormeTokens.tsx)
                  body class toggles (ThemeLayout.tsx)
                  direct component reads (Header.tsx, Footer.tsx)

FORME Component Settings (twilight.json components[n].fields[])
  └─ override global defaults for a specific block instance
  └─ applied via: component-local CSS classes or inline styles
  └─ RULE: component settings override global settings; they never conflict with native settings
```

### 6.1 Inheritance rules

1. **A component setting should only exist when it meaningfully differs from the global default.**
   Do not add per-block color pickers that duplicate the global palette.

2. **Global settings define the "off" state; component settings define opt-in variations.**
   Example: `forme_animations: true` is global default; `hero_animate: false` turns off for one block.

3. **Native Salla settings take precedence over theme settings for content.**
   The theme controls presentation only. Store name, logo, colors, menus are from Salla.

4. **Color system inheritance:**
   `forme_palette` → palette CSS tokens → global components
   `forme_color_*` custom fields → override tokens (only when `forme_palette = custom`)
   Per-component color overrides (e.g. `slides.heading_color`) → override per instance

---

## 7. Component Override Rules

| Override type | Supported | Pattern |
|---|---|---|
| Background per-block | ✓ | `section_bg: default|alt` dropdown → CSS class toggle |
| Animation per-block | ✓ | `hero_animate: boolean` → CSS class modifier |
| Color per-slide | ✓ | CSS custom properties via `style={}` on the block |
| Layout per-block | ✓ | Specific fields per block (e.g. `slides.align`) |
| Font per-block | ✗ | No font subsets; use global `features: ["fonts"]` |
| Radius per-block | ✗ | Global radius token applies everywhere consistently |
| Spacing per-block | ✗ | Global spacing applies; individual blocks can have inner padding |

---

## 8. Setting ID Naming Conventions

### Prefixes
- `forme_*` — global FORME identity tokens (palette, colors, spacing, radius)
- `header_*` — global header behavior settings
- `mobile_*` — mobile-specific global settings
- `footer_*` — global footer settings
- `product_card_*` — global product card settings
- `product_*` — product page settings (non-card)
- `announcement_*` — announcement bar settings
- `topnav_*` — header top navigation bar settings

### Component-level (block fields)
- Use flat, descriptive IDs: `section_bg`, `max_cards`, `product_source`
- Sub-fields in collections: `slides.image`, `slides.align`
- Do not prefix with the block name inside the block's own fields array

### Anti-patterns (avoid)
- Avoid abbreviations unless standard: use `background` not `bg` in IDs
  - **Exception:** `section_bg` is established — keep for consistency across blocks
- Avoid generic names that could collide across blocks: prefer `product_category` over `category`
- Never use camelCase: `hero_control_color` not `heroControlColor`

---

## 9. Backward Compatibility Policy

### Non-breaking changes (safe to add at any time)
- New boolean settings with `"value": true/false` matching current hardcoded behavior
- New dropdown settings with a default value matching current hardcoded behavior
- New color settings with the current hardcoded hex as default
- New component fields with defaults that produce the same visual output

### Requiring caution
- **Renaming** an existing setting ID: breaks all stores that saved a value — **forbidden**
- **Changing the default** of an existing setting: changes appearance for existing stores — only if the old default was a bug
- **Converting boolean → dropdown** (e.g. `header_is_sticky` → `header_scroll_behavior`): requires maintaining the boolean as a fallback or migration logic in the component

### Current IDs locked (never rename)
All 33 existing global IDs and all existing component field IDs. See audit §3.1.

---

## 10. Header — Detailed Architecture

### 10.1 Current implementation summary

**Files:**
- `app/components/layout/Header.tsx` — React component (370 lines)
- `app/components/layout/HeaderMainMenu.tsx` — Desktop mega-menu (default layout)
- `app/components/layout/HeaderNav.tsx` — Slide-in drawer navigation
- `app/components/layout/HeaderTopnav.tsx` — Top bar with links/lang/currency (default only)
- `app/styles/04-components/header.scss` — All header CSS (~1000 lines)

**Two layouts:**
- **lite** (default): centered logo + hamburger button + actions. Mobile and desktop use the same bar.
- **default**: top bar (HeaderTopnav) + horizontal mega-menu row + actions. Mobile collapses to burger.

**Logo rendering:**
```tsx
<Image src={store?.logo} alt="" priority width={140} height={48} />
```
- Always uses native Salla store logo (`store?.logo`)
- Hardcoded `width={140} height={48}` — no theme setting yet
- No alternate logos

**Scroll / sticky state:**
```tsx
const stickyEnabled = theme?.settings?.header_is_sticky !== false;
// Sets `scrolled` boolean → adds `.is-scrolled` class to `.site-header__bar`
```
- Default: `header_is_sticky` missing = treated as `true` (always sticky)
  > Note: `twilight.json` declares `header_is_sticky.value: false` and `selected: false`,
  > so the default from the merchant's perspective is NOT sticky.
- Binary: sticky or not sticky. No intermediate states.

**Transparent hero mode:**
```scss
/* hero.scss */
body:has([data-home-block="0"] .forme-hero-block) .site-header--home .site-header__bar:not(.is-scrolled) {
  background-color: transparent; color: #FFFFFF; border-color: transparent;
}
```
- Triggered by Hero block at position 0 when `hero_header_overlap: true`
- No theme setting to control this behavior independently of the Hero block
- Color forced to `#FFFFFF` on transparent — not customizable

**Actions in header:**
- `SallaUserMenu` — native component, not customizable
- Wishlist link with `sicon-heart` icon and count badge — theme-owned
- `SallaCartSummary` with custom `ShoppingBagIcon` — native container, custom icon slot
- Search button opening native `SallaSearch` modal

### 10.2 Native vs. theme-controlled features

| Feature | Controlled by | Customizable? |
|---|---|---|
| Store logo URL | Salla store dashboard | ✗ (use it via `store.logo`) |
| Logo size / max-width | Theme CSS hardcode | ✓ via CSS token |
| Alternate logo for transparent state | — not implemented | ✓ feasible (image field + code) |
| Navigation content | Salla menus dashboard | ✗ |
| Navigation layout (mega-menu) | Engine `features: ["mega-menu"]` | Partial — `enable_more_menu` toggle |
| Search UI | Native `SallaSearch` component | ✗ (the modal is engine-managed) |
| Account menu | Native `SallaUserMenu` component | ✗ |
| Wishlist | Theme-owned `WishlistButton` | ✓ — icon, visibility |
| Cart icon | Theme slot in `SallaCartSummary` | ✓ — custom SVG in icon slot |
| Cart badge/count | Native `SallaCartSummary` | ✗ |
| Cart total display | — not shown | ✗ (requires forking `SallaCartSummary`) |
| Language/currency switcher | Native `SallaLocalizationModal` | ✗ |
| Announcement bar | Salla ads dashboard | Partial — scheme only via `announcement_is_dark` |

### 10.3 Candidate settings catalogue

Each candidate is evaluated below. Status: `✓ Approved` / `⚑ Pending decision` / `✗ Dismissed`.

---

#### **H1 — Logo size** `header_logo_width`
**Status:** `✅ APPROVED` — desktop size dropdown (small/medium/default/large)
**Type:** `items / dropdown-list`
**Options:** `small` 96px · `medium` 128px · `default` 160px · `large` 200px
**Default:** `default` (160px — matches current hardcode)
**Implementation:** Sets `--forme-logo-max-width` CSS custom property in `FormeTokens.tsx`.
  `Header.tsx` removes the hardcoded `width={140}` from `<Image>` and uses the CSS token.
**Risk:** Very low — CSS-only change.

---

#### **H2 — Separate mobile logo size** `header_logo_width_mobile`
**Status:** `✅ APPROVED` — independent mobile size dropdown
**Type:** `items / dropdown-list`
**Options:** `small` 72px · `medium` 96px · `default` 120px
**Default:** `default` (matches current mobile behavior)
**Conditions:** Could show only when `header_logo_width != default`, but conditions only support `=`/`!=` — keep it always visible if approved.
**Implementation:** Sets `--forme-logo-max-width-mobile` CSS custom property; header.scss media query reads it.
**Assessment:** Low merchant value unless logo aspect ratios vary widely. Most stores use the same logo everywhere.
**Recommendation:** Consider only if H-A is approved and feedback indicates need.

---

#### **H3 — Alternate logo for transparent state** `header_logo_transparent`
**Status:** `✅ APPROVED` — plus `header_logo_dark` added for dark mode. Priority: transparent → dark → native. CSS-switching only.
**Type:** `string / image`
**Label_ar:** شعار للرأس الشفاف (اختياري)
**Label_en:** Alternate logo for transparent header
**Description:** Displays when the header is transparent over a full-bleed image. Commonly used for a white or high-contrast version of the logo.
**Default:** empty (falls back to `store.logo`)
**Implementation:**
1. Add `header_logo_transparent` to `twilight.json` settings
2. Modify `Header.tsx` to detect transparent state and conditionally render the alternate image
3. The transparent detection requires new logic: `isOverHero && !scrolled` (combining the CSS state into a React signal — see note below)

**Implementation challenge:** The transparent state is currently CSS-only (`:has(...)` selector in hero.scss). To show a different logo image reactively, React needs to know if it's in transparent mode. Options:
- (a) Add a React state that checks `document.querySelector('[data-home-block="0"] .forme-hero-block')` after mount
- (b) Pass `isOverHero` as context from the router (checks if first block is a Hero with overlap)
- (c) Use CSS content-visibility hack (not recommended)

Option (a) is the simplest — a `useEffect` that sets `isOverHero` state once on mount.

**Risk:** Medium — requires Header.tsx modification and new state.
**Priority:** P2.

---

#### **H4 — Logo alignment in lite layout** `header_logo_align`
**Status:** `✗ Dismissed`
**Reason:** The lite layout's centered logo is a defining FORME design characteristic. Making it configurable undermines the layout's visual identity without meaningful merchant benefit. Merchants wanting a left-aligned logo should use the default layout.

---

#### **H5 — Scroll behavior expansion** `header_scroll_desktop` / `header_scroll_mobile`
**Status:** `✅ APPROVED` — Four modes (static/sticky/compact/smart-hide), independent desktop+mobile dropdowns. Interaction guards required.
**Current situation:** `header_is_sticky: boolean` (default false).
**Proposal:** Expand to a dropdown that replaces (or complements) the existing switch.

**Option A — New dropdown replacing the boolean:**
```
header_scroll_behavior: static | sticky | compact
```
- `static` → header stays in document flow, no pinning (equivalent to `header_is_sticky: false`)
- `sticky` → header pins at top (equivalent to `header_is_sticky: true`)
- `compact` → sticky + header reduces its height when scrolled (new CSS on `.is-scrolled`)

**Breaking change with Option A:** Any merchant who set `header_is_sticky: true` would lose the saved value. Migration: code reads `header_scroll_behavior` first, falls back to `header_is_sticky`.

**Option B — Keep boolean, add separate `header_compact_on_scroll` switch:**
- Keep `header_is_sticky` as-is
- Add `header_compact_on_scroll: boolean` with condition `header_is_sticky = true`
- Cleaner backward compat, slightly more settings clutter

**Implementation (compact mode):**
When `.is-scrolled` and compact enabled:
```css
.forme-compact-on-scroll .site-header__bar.is-scrolled {
  --forme-header-height: 56px; /* reduced from default 72px */
}
```
Needs `ThemeLayout.tsx` to add `forme-compact-on-scroll` body class.

**Risk:** Low for Option B, Medium for Option A (migration logic needed).
**Recommendation:** Option B — backward compatible, low risk.

---

#### **H6 — Smart hide** (now part of H5 `header_scroll_* = smart-hide`)
**Status:** `✅ APPROVED` — incorporated into H5 as one of the four scroll modes.
**Type:** `boolean / switch`
**Description:** Header hides when user scrolls down and reappears when user scrolls up.
**Implementation:**
```ts
// New scroll direction tracker in Header.tsx:
const [hidden, setHidden] = useState(false);
useEffect(() => {
  let last = window.scrollY;
  const onScroll = () => {
    const curr = window.scrollY;
    setHidden(curr > last && curr > 100); // hide after 100px
    last = curr;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}, []);
```
Adds `site-header--hidden` class → `transform: translateY(-100%)` with `transition`.
**Condition:** Only applies when sticky is enabled.
**Risk:** Low — straightforward CSS/JS pattern.
**Merchant value:** Medium — improves mobile reading experience.

---

#### **H7 — Header container width** `header_full_width`
**Status:** `✅ APPROVED` — contained (default) vs. full-width. RTL/LTR + padding preserved.
**Type:** `boolean / switch`
**Label_ar:** رأس الصفحة بعرض الشاشة الكاملة
**Label_en:** Full-width header
**Description:** When off, the header content is constrained to the site max-width (`--forme-max-width`). When on, the header bar extends edge-to-edge.
**Current behavior:** Already uses `.container` class → constrained width.
**Implementation:** Remove `.container` from `site-header__bar-inner` when setting is on. Or use a CSS class override.
**Risk:** Very low — CSS class toggle.
**Merchant value:** Medium — edge-to-edge headers are common in modern themes.

---

#### **H8 — Transparent header fallback text color** `header_transparent_text_color`
**Status:** `✗ Dismissed`
**Reason:** The transparent header currently hardcodes `color: #FFFFFF` — which is the correct default over a full-bleed photographic hero. Exposing this as a setting would require merchants to maintain contrast manually. Keep the auto-white approach; H3 (alternate logo) is the right way to handle contrast needs.

---

#### **H9 — Header background color override** `header_bg_color`
**Status:** `✅ APPROVED` — optional color field, falls back to `--forme-bg`.
**Type:** `string / color`
**Label_ar:** لون خلفية رأس الصفحة (اختياري)
**Label_en:** Header background color override
**Description:** When set, the header background uses this color instead of `--forme-bg`. Leave empty to use the global background color.
**Implementation:** Conditional `background-color` via CSS variable `--forme-header-bg`. `FormeTokens.tsx` sets it only when provided.
**Use case:** Stores where the header should stand out from the page background (e.g. white header on off-white page).
**Risk:** Low — a nullable CSS token.
**Concerns:** Could break contrast if set incorrectly. Need fallback to `--forme-bg`.

---

#### **H10 — Sticky header background** `header_sticky_bg_color`
**Status:** `✗ Dismissed`
**Reason:** The sticky state uses the same background as the opaque state. Adding a separate sticky color adds complexity without clear merchant benefit. If H9 is approved, the sticky state automatically benefits from it.

---

#### **H11 — Header bottom border** `header_show_border`
**Status:** `⚑ Pending decision H-F`
**Type:** `boolean / switch`
**Label_ar:** عرض حد سفلي لرأس الصفحة
**Label_en:** Show header bottom border
**Default:** Current behavior uses `border-b border-transparent` with `border-color: var(--forme-border)` on sticky. Merchant expects the border to appear on scroll. This is already the behavior.
**Assessment:** The current behavior (transparent border → visible on scroll) is correct and needs no setting. **Dismiss.**

---

#### **H12 — Wishlist button visibility** `header_show_wishlist`
**Status:** `✗ Dismissed`
**Reason:** Constitution Principle I prohibits removing engine-provided behavior (wishlist). The wishlist is an e-commerce feature; hiding it harms the merchant's store. Engine `SallaUserMenu` and the wishlist are always expected to be present.

---

#### **H13 — Cart icon variant** `header_cart_icon`
**Status:** `✅ APPROVED` — 3 options: bag (default) · cart · basket.
**Type:** `items / dropdown-list`
**Options:** Icon class names or reference keys for 2–3 curated cart icon SVGs
**Current:** `ShoppingBagIcon` (a bag/pouch shape)
**Candidates:** Shopping bag · Shopping cart · Shopping basket
**Implementation:** `Header.tsx` reads the setting and renders the appropriate SVG from `icons.tsx`.
**Risk:** Low — just swapping the SVG within the existing `SallaCartSummary` icon slot.
**Merchant value:** Medium — icon choice affects brand personality.
**Note:** The Salla editor does not support a native icon picker (see audit §9.3). Use a dropdown with named options mapped to SVG keys.

---

#### **H14 — Navigation alignment (default layout)** `header_nav_align`
**Status:** `✗ Dismissed`
**Reason:** In the default layout the mega-menu fills the available center space, which is correct for a full navigation. Left-aligning would waste space; right-aligning would be unconventional for Arabic RTL. No meaningful value for FORME.

---

#### **H15 — Header shadow** `header_show_shadow`
**Status:** `✅ APPROVED` — applied only when sticky + solid background. Not in transparent/merged state.
**Type:** `boolean / switch`
**Label_ar:** ظل سفلي لرأس الصفحة
**Label_en:** Header drop shadow
**Default:** `false` (current behavior — no shadow)
**Implementation:** Adds `shadow-sm` on sticky state via CSS class modifier.
**Assessment:** Very simple. Useful for stores where the header background is the same as the page background, making the header hard to distinguish on scroll.

---

### 10.4 Dismissed candidates — summary

| Candidate | Reason |
|---|---|
| Logo alignment (H4) | Defining FORME design element |
| Transparent text color override (H8) | Breaks contrast if misused; keep white auto |
| Sticky background separate from opaque (H10) | No meaningful value |
| Header bottom border (H11) | Current behavior is already correct |
| Wishlist visibility (H12) | Constitution I — do not remove engine features |
| Nav alignment (H14) | No value for FORME |

### 10.5 Dismissed native-integration candidates

| Feature | Reason dismissed |
|---|---|
| Search bar always-visible in desktop | Requires significant UI work; native modal is polished |
| Cart total price display | Requires forking `SallaCartSummary` — against Constitution II |
| Language/currency switcher placement | Native `SallaLocalizationModal` — not a theme setting |
| Animated logo | No animated image format in Salla CDN; risk of performance regression |

---

## 11. Remaining Categories — Brief Summaries

### 11.1 Navigation & Mobile Menu
No architectural gaps beyond existing settings. See audit §4.4–4.5.
Pending: none. All decisions in the audit are uncontroversial.

### 11.2 Announcement Bar
Only `announcement_is_dark` is actionable. Salla controls bar content. See audit §4.2.
Pending: none. No meaningful additions for Marketplace launch.

### 11.3 Footer
Only `footer_is_dark` and `footer_show_watermark` (F1) are needed. See audit §4.6.
Pending: F1 approval (from D5 decision in audit).

### 11.4 Product Card
See audit §4.7. PC1 (hover zoom) and PC2 (sale badge) are P2.
Pending: D5 from audit (implement P2 before or after Marketplace submission).

### 11.5 Product Page
9 existing settings — well-covered. No architectural changes needed. See audit §4.8.

### 11.6 Global Tokens (Appearance & Colors)
G1 (default scheme), G2 (border radius), G3 (section spacing), G4 (animations) are in the audit §6.1.
Pending: D1–D4 from audit.

### 11.7 Homepage Blocks
Hero: HE1, HE2 pending (audit §6.5).
Shop by Category: SBC1–SBC3 pending (audit §6.6).
New Arrivals: NA1–NA4 pending (audit §6.7).
Blog: BL1 pending (audit §6.7 / section 4.11).
ProductsSlider: PS1 pending (audit section 4.11).

---

## 12. Decision Log

### Previously recorded decisions (audit D1–D9) — STATUS UPDATED

| Decision | Question | Resolution | Status |
|---|---|---|---|
| D1 | Dark mode default — also control topnav/footer? | **Global scheme is independent. Header and Footer each get their own scheme dropdown (inherit/light/dark) alongside the existing topnav_is_dark / footer_is_dark for backward compat.** | ✅ Approved |
| D2 | New Arrivals product source — replace entity picker? | (a) Replace — code fallback to `products` field for existing merchants | ⬜ Pending block spec |
| D3 | Border radius — named dropdown vs. number input? | **Named presets: sharp(0px) · soft(4px) · rounded(8px) · extra-rounded(16px). Semantic token — not applied to circular elements (avatars, badges, icons).** | ✅ Approved |
| D4 | Section spacing — global or FORME blocks only? | **Global, with explicit exclusions: does NOT apply to Header, Footer, Announcement Bar, compact utility components. Fluid responsive interpolation.** | ✅ Approved |
| D5 | P2 settings — before or after Marketplace submission? | **forme_animations promoted to pre-launch. PC1/PC2/SBC4/NA5/HE3 remain P2 post-launch.** | ✅ Approved |
| D6 | Shop by Category background — two options or color picker? | (a) Two options (default/alt) | ⬜ Pending block spec |
| D7 | Hero height — named dropdown vs. vh number input? | (a) Named dropdown | ⬜ Pending block spec |
| D8 | ProductsSlider fix — same phase as New Arrivals? | (a) Same phase | ⬜ Pending block spec |
| D9 | Blog background — replace field or add new field? | (b) Add new field | ⬜ Pending block spec |

### Header-specific decisions — ALL APPROVED

| Decision | Approved Resolution |
|---|---|
| **H-A** | Two independent logo size dropdowns: `header_logo_width` (desktop) and `header_logo_width_mobile` (mobile). |
| **H-B** | Two optional image upload fields: `header_logo_dark` (dark mode alternate) and `header_logo_transparent` (transparent/merged alternate). Priority: transparent → dark → store native. CSS-based switching (no React state). SSR-compatible. All fields optional. Included in initial Marketplace release. |
| **H-C** | Four scroll modes via two dropdowns (`header_scroll_desktop` + `header_scroll_mobile`): static / sticky / compact / smart-hide. Backward compat with `header_is_sticky`. Interaction guards: no hide when nav/search/interactions are active. Lightweight JS, no new deps. `prefers-reduced-motion` respected. |
| **H-D** | `header_full_width` switch: contained (default) vs. edge-to-edge. Preserves padding and RTL/LTR. |
| **H-E** | `header_bg_color` optional color field. Falls back to `--forme-bg`. WCAG contrast responsibility noted. |
| **H-F** | (Dismissed: border behavior already correct.) |
| **H-G** | `header_cart_icon` dropdown: bag (default) · cart · basket. SVG swap in `SallaCartSummary` icon slot. |
| **H-H** | `header_show_shadow` switch: shadow only when sticky + solid background. Not shown in transparent/merged state. |

### Global settings decisions — ALL APPROVED

| Setting | Approved specification |
|---|---|
| **G1 — Global scheme** `forme_default_scheme` | Dropdown: light / dark. Controls global page scheme only. `header_scheme` (inherit/light/dark) and `footer_scheme` (inherit/light/dark) added as independent settings. Backward compat: code reads new settings first, falls back to `topnav_is_dark` / `footer_is_dark`. WCAG AA enforced across all 6 presets + custom. |
| **G2 — Border radius** `forme_border_radius` | Dropdown presets: sharp(0px) · subtle(2px, default — preserves existing FORME appearance) · soft(4px) · rounded(8px) · extra-rounded(16px). SCSS static `--forme-radius: 2px` on `:root` is NOT changed. `subtle` is the approved default (zero visual regression). Semantic token — not applied to circular elements (avatars, badges, icons, hotspots). |
| **G3 — Section spacing** `forme_section_spacing` | Dropdown presets: compact(80px/40px) · default(112px/56px) · spacious(144px/72px). Fluid responsive interpolation. Excluded: Header, Footer, Announcement Bar, compact utility components. No doubled spacing between adjacent sections. |
| **G4 — Animations** `forme_animations` | Switch (default: on). Pre-launch priority. `no-animate` body class → `*, *::before, *::after { transition: none !important; animation: none !important; }`. Does NOT disable native focus rings or `prefers-reduced-motion`. |

---

## 13. Setting ID Naming — Header Conventions

| ID | Label_ar | Label_en | Type | Default |
|---|---|---|---|---|
| `header_layout` | تخطيط رأس الصفحة | Header layout | dropdown | `lite` |
| `header_logo_width` | حجم الشعار | Logo size | dropdown | `default` (160px) |
| `header_logo_transparent` | شعار الرأس الشفاف | Transparent header logo | image | empty |
| `header_scroll_behavior` | سلوك التمرير | Scroll behavior | dropdown | `static` |
| `header_compact_on_scroll` | تصغير الرأس عند التمرير | Compact on scroll | switch | `false` |
| `header_hide_on_scroll` | إخفاء الرأس عند التمرير للأسفل | Hide on downscroll | switch | `false` |
| `header_full_width` | رأس الصفحة بعرض الشاشة | Full-width header | switch | `false` |
| `header_bg_color` | لون خلفية رأس الصفحة | Header background color | color | empty |
| `header_cart_icon` | أيقونة السلة | Cart icon | dropdown | `bag` |
| `header_show_shadow` | ظل رأس الصفحة | Header shadow | switch | `false` |

---

## 14. QA and Browser Editor Requirements

For every approved Header setting, before marking implementation complete:

| Check | Requirement |
|---|---|
| `pnpm check:manifest` | 0 errors after twilight.json change |
| `pnpm typecheck` | 0 errors |
| `pnpm test` | Existing 1139-test baseline remains green |
| `pnpm build` | Exit 0 |
| **Browser — theme editor** | Setting appears with correct label (AR/EN), type, and conditional logic |
| **Browser — storefront** | Setting change reflected immediately in preview |
| **Browser — RTL** | Arabic layout unaffected |
| **Browser — transparent hero** | Transparent ↔ opaque transition still works with logo change |
| **Browser — sticky** | Scroll behavior matches setting |
| **Browser — responsive** | No new overflow at 320–1920px |
| **Browser — reduced motion** | `prefers-reduced-motion` respected |

---

## Appendix A: Full Implemented Settings Inventory (010 — Complete)

**Implementation status:** ✅ All 22 new settings implemented and tested. The earlier “23” count
was an arithmetic/documentation error; 33 pre-010 functional settings + 22 additions = 55 current
functional settings, matching `twilight.json` and specification 010 §Overview.

```
# ─── NEW global settings ──────────────────────────────────────────────────────
# ID                         Pri  Type      Options / Notes                     Status
forme_default_scheme         P0  dropdown  light|dark                          ✅ Implemented (Phase 1)
forme_border_radius          P1  dropdown  sharp(0)|subtle(2,default)|soft(4)|rounded(8)|extra-rounded(16) ✅ Implemented (Phase 1)
forme_section_spacing        P1  dropdown  compact(80/40)|default(112/56)|spacious(144/72) ✅ Implemented (Phase 1)
forme_animations             P0  boolean   global animation kill-switch        ✅ Implemented (Phase 1)

# ─── NEW scheme settings ──────────────────────────────────────────────────────
header_scheme                P0  dropdown  inherit|light|dark                  ✅ Implemented (Phase 1)
footer_scheme                P0  dropdown  inherit|light|dark                  ✅ Implemented (Phase 1)

# ─── NEW header logo settings ─────────────────────────────────────────────────
header_logo_width            P1  dropdown  small(96)|medium(128)|default(160)|large(200) ✅ Implemented (Phase 2)
header_logo_width_mobile     P1  dropdown  small(72)|medium(96)|default(120)   ✅ Implemented (Phase 2)
header_logo_dark             P1  image     optional dark-mode alternate logo   ✅ Implemented (Phase 2)
header_logo_transparent      P1  image     optional transparent-state logo     ✅ Implemented (Phase 2)

# ─── NEW header scroll settings ───────────────────────────────────────────────
header_scroll_desktop        P1  dropdown  static|sticky|compact|smart-hide    ✅ Implemented (Phase 2)
header_scroll_mobile         P1  dropdown  static|sticky|compact|smart-hide    ✅ Implemented (Phase 2)

# ─── NEW header appearance settings ──────────────────────────────────────────
header_full_width            P1  boolean   edge-to-edge header bar             ✅ Implemented (Phase 2)
header_bg_color              P1  color     optional header background (light)  ✅ Implemented (Phase 2)
header_text_color            P1  color     optional header text/icon (light)   ✅ Implemented (Phase 2)
header_border_color          P1  color     optional header border (light)      ✅ Implemented (Phase 2)
header_bg_color_dark         P1  color     optional header background (dark)   ✅ Implemented (Phase 2)
header_text_color_dark       P1  color     optional header text/icon (dark)    ✅ Implemented (Phase 2)
header_border_color_dark     P1  color     optional header border (dark)       ✅ Implemented (Phase 2)
header_cart_icon             P1  dropdown  bag|cart|basket                     ✅ Implemented (Phase 2)
header_show_shadow           P1  boolean   shadow when sticky+solid            ✅ Implemented (Phase 2)

# ─── NEW footer settings ──────────────────────────────────────────────────────
footer_show_watermark        P2  boolean   FORME wordmark visibility           ✅ Implemented (Phase 3)

# ─── EXISTING settings (keep as-is; backward compat preserved) ────────────────
header_layout                P0  dropdown  lite|default                        [existing]
enable_more_menu             P0  boolean   single-line nav + More overflow     [existing]
header_show_store_info       P0  boolean   store intro below bar               [existing]
header_store_info_home_only  P0  boolean   restrict intro to home page         [existing]
header_is_sticky             P0  boolean   legacy sticky toggle (fallback)     [existing — superseded by header_scroll_*]
mobile_bottom_nav            P0  boolean   mobile bottom nav bar               [existing]
mobile_bottom_nav_categories P0  boolean   categories tab in bottom nav        [existing]
mobile_header_menu_btn       P0  boolean   hamburger in mobile header          [existing]
topnav_is_dark               P0  boolean   legacy dark topnav (fallback)       [existing — superseded by header_scheme]
footer_is_dark               P0  boolean   legacy dark footer (fallback)       [existing — superseded by footer_scheme]
important_links              P0  boolean   important links in topnav           [existing]
```

### Consuming Components

| Setting(s) | Consumed By | CSS Output |
|---|---|---|
| `forme_default_scheme` | `ThemeLayout.tsx` (body class), `formeLayoutCss()` (SSR `:root` block) | `body.colour-mode-dark`, dark scheme `:root` tokens |
| `forme_border_radius` | `formeLayoutCss()` → `FormeTokens.tsx` | `--forme-radius` |
| `forme_section_spacing` | `formeLayoutCss()` → `FormeTokens.tsx` | `--forme-section-override` (clamp()) |
| `forme_animations` | `ThemeLayout.tsx` (body class) | `body.no-animate` |
| `header_scheme` | `Header.tsx` (element class) | `header.forme-scheme-dark/light` |
| `footer_scheme` | `Footer.tsx` (element class) | `footer.forme-scheme-dark/light` |
| `header_logo_width` | `formeLayoutCss()` → `FormeTokens.tsx` | `--forme-logo-max-width` |
| `header_logo_width_mobile` | `formeLayoutCss()` → `FormeTokens.tsx` | `--forme-logo-max-width-mobile` |
| `header_logo_dark` | `Header.tsx` (conditional `<Image>`) | CSS opacity switch |
| `header_logo_transparent` | `Header.tsx` (conditional `<Image>`) | CSS opacity switch via `.site-header--over-hero` |
| `header_scroll_desktop/mobile` | `Header.tsx`, `ThemeLayout.tsx` (body class) | `body.header-compact-on-scroll`, `body.header-smart-hide` |
| `header_full_width` | `ThemeLayout.tsx` (body class) | `body.header-full-width` |
| `header_bg/text/border_color` (×6) | `formeLayoutCss()` → `FormeTokens.tsx` | `--forme-header-bg/text/border` (light + dark) |
| `header_cart_icon` | `Header.tsx` (SVG icon slot) | — |
| `header_show_shadow` | `ThemeLayout.tsx` (body class) | `body.header-shadow` |
| `footer_show_watermark` | `Footer.tsx` (conditional render) | — |

## Appendix B: Global Color Scheme Inheritance Model

```
                    forme_default_scheme (light | dark)
                           ↓
              applies to: page background, body text,
                          cards, product areas
                           │
              ┌────────────┴────────────┐
              ↓                         ↓
    header_scheme                 footer_scheme
  (inherit | light | dark)      (inherit | light | dark)
              │                         │
      inherit → follows                 inherit → follows
      forme_default_scheme         forme_default_scheme
      light/dark → independent     light/dark → independent
              │
              ├── Transparent state: always white text overlay
              │   (not affected by header_scheme)
              └── Alternate logos override native logo
                  only when that logo field is set

Backward compatibility fallback:
  header_scheme not set → read topnav_is_dark → 'dark' or 'light'
  footer_scheme not set → read footer_is_dark  → 'dark' or 'light'
  header_scroll_* not set → read header_is_sticky → 'sticky' or 'static'
```

---

*Document version 2.1 — 010 storefront implementation complete; settings UX follow-up pending approval.*
*Production editor verification remains required because local editor 1.0.228 is not presentation-equivalent.*
