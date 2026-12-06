# FORME — Merchant Customization Audit & Proposed Settings Architecture

**Status:** Audit complete. Phase 010 implemented — 23 new settings live.
**Prepared:** 2026-12-05
**Branch:** `001-storefront-foundation`
**Phase 010 implemented:** see CODEX_HANDOFF.md for commit reference

**Phase 010 implementation note (G1–G4, H1–H8, F1):**
All 010-approved settings are implemented. G1–G4 (global design tokens), header scheme and all H* header settings, plus F1 (footer_show_watermark) and footer_scheme are live. See `docs/FORME-THEME-SETTINGS-ARCHITECTURE.md` Appendix A for the full implemented inventory.

---

## 1. Executive Summary

FORME currently exposes **33 functional merchant settings** (21 booleans, 7 dropdowns, 5 color pickers) covering product card layout, header behavior, footer appearance, mobile navigation, and the FORME color palette system. Additionally, all 14 home-block components are FORME custom implementations; the three FORME-branded blocks (Hero, Shop by Category, New Arrivals) carry **~37 component-level fields**, while the remaining 11 blocks are audited in section 4.11.

This audit finds that the current settings are **architecturally sound but incomplete** for a Marketplace-ready theme. The color system is excellent (6 presets + custom with WCAG validation). The gaps fall into five categories:

1. **Layout tokens** (spacing, radius) are hardcoded and not merchant-configurable.
2. **Individual component background/accent colors** are locked to the global palette.
3. **Shop by Category** and **New Arrivals** are missing several quality-of-life controls.
4. **Header and footer** each have useful visibility and appearance controls not yet exposed.
5. **Animation controls** are global for the Hero but missing for all other blocks.

**Recommendation:** implement the 14 P0 and 22 P1 proposed settings in two focused phases before Marketplace submission. P2 settings are optional. P3 settings should not be implemented.

---

## 2. Official Salla Capability Reference

### 2.1 Supported `twilight.json` field types (verified against engine source)

| type/format | DevFieldKind | Description |
|---|---|---|
| `boolean` / `switch` | toggle | On/off toggle |
| `items` / `dropdown-list` | select | Single or multi-select dropdown |
| `items` / `radio-list` | select | Radio-button variant of dropdown |
| `string` / `text` | text | Single-line text input |
| `string` / `textarea` | textarea | Multi-line text input |
| `string` / `url` | text | URL input |
| `string` / `color` | text (color picker) | Hex color picker with text input |
| `string` / `image` | image | Image uploader (CDN) |
| `number` / `number` | number | Numeric input with optional min/max |
| `collection` / `collection` | collection | Repeatable item group with sub-fields |
| `items` / `variable-list` | link | Internal/external URL picker |
| `items` / `dropdown-list` + `source` | entities | Store entity picker |
| `static` / `description` | — | Display-only HTML description |
| `static` / `title` | — | Section title divider |
| `static` / `line` | — | Visual separator line |

### 2.2 Supported entity `source` values

`products` · `categories` · `brands` · `blog_articles` · `blog_categories`

### 2.3 Multilanguage fields

Any field with `"multilanguage": true` lets the merchant enter both Arabic and English text. Supported on `string/text`, `string/textarea`.

### 2.4 Conditional fields

Any field can include `"conditions": [{ "id": "other_field_id", "operation": "=", "value": true }]` to show/hide based on another field's value. Supported operations: `=` (also `==`) and `!=`.

### 2.5 Engine-provided features (via `features` array)

The current `twilight.json` already declares:
- `fonts` — engine provides a native font picker; we do NOT need to implement one
- `color` — engine provides brand color settings; FORME overrides this with its own palette system
- `mega-menu` — engine provides mega-menu support (used in `header_layout: default`)
- `menu-images` — allows image items in menus
- `filters` — enables product listing filter controls

### 2.6 NOT supported (do not propose as settings)

- Rich text / HTML editor
- CSS injection fields
- Multiple color stops / gradients
- Responsive breakpoint controls per-block
- Z-index controls
- Animation keyframe editors
- Number range sliders (only plain number input exists)
- Font size per-element pickers (font scaling is handled via CSS relative units)

---

## 3. Current Settings Inventory

### 3.1 Global theme settings (33 functional, 9 static/visual separators)

#### Product card group (ungrouped in editor)

| id | format | type | default | runtime behavior |
|---|---|---|---|---|
| `product_card_layout` | dropdown | items | `vertical` | Sets `.product-card-img--vertical/horizontal` body class via ThemeLayout |
| `product_card_img_ratio` | dropdown | items | `auto` | Sets `.product-card-img--{ratio}` class; ratios: auto/square/landscape/portrait |
| `squar_photo_bg_image_size` | dropdown | items | `contain` | Affects square photo block cover/contain display |
| `vertical_fixed_products` | switch | boolean | `false` | Fixed products block vertical mode |
| `is_more_button_enabled` | switch | boolean | `—` | Homepage "View All" button |

#### Header group

| id | format | type | default | runtime behavior |
|---|---|---|---|---|
| `header_layout` | dropdown | items | `lite` | Switches between Lite (hamburger) and Default (horizontal nav + topnav) layouts |
| `enable_more_menu` | switch | boolean | `true` | Collapses overflow nav items into "More" dropdown |
| `header_show_store_info` | switch | boolean | `false` | Shows store name/description row below the main bar |
| `header_store_info_home_only` | switch | boolean | `true` | Restricts store info row to homepage only |
| `header_is_sticky` | switch | boolean | `false` | Enables sticky scroll behavior with `.is-scrolled` class |
| `mobile_bottom_nav` | switch | boolean | `true` | Enables the floating bottom navigation bar on mobile |
| `mobile_bottom_nav_categories` | switch | boolean | `true` | Shows Categories tab in the bottom nav bar |
| `mobile_header_menu_btn` | switch | boolean | `false` | Shows hamburger button in the mobile header (auto-forced if nav otherwise inaccessible) |
| `topnav_is_dark` | switch | boolean | `true` | Applies `topnav-is-dark` body class → `.forme-scheme-dark` on topnav |
| `important_links` | switch | boolean | `true` | Shows store important links in topnav |

#### Footer group

| id | format | type | default | runtime behavior |
|---|---|---|---|---|
| `footer_is_dark` | switch | boolean | `true` | Applies `footer-is-dark` body class → `.forme-scheme-dark` on footer |

#### Product page (ungrouped)

| id | format | type | default | runtime behavior |
|---|---|---|---|---|
| `product_show_breadcrumbs` | switch | boolean | `true` | Breadcrumb trail on product detail pages |
| `product_index_show_breadcrumbs` | switch | boolean | `true` | Breadcrumb trail on product listing pages |
| `enable_add_product_toast` | switch | boolean | `true` | Enables the FORME add-to-cart confirmation toast |
| `notify_when_available_in_card` | switch | boolean | `true` | "Notify me" button on sold-out product cards |
| `sticky_add_to_cart` | switch | boolean | `true` | Sticky add-to-cart bar on product detail mobile |
| `product_options_collapsible` | switch | boolean | `true` | Collapsible options panel on product detail |
| `show_tags` | switch | boolean | `true` | Product tags display |
| `slider_background_size` | dropdown | items | `contain` | Product image slider cover/contain mode |
| `imageZoom` | switch | boolean | `false` | Image zoom on product detail slider |

#### FORME color system (ungrouped)

| id | format | type | default | runtime behavior |
|---|---|---|---|---|
| `forme_palette` | dropdown | items | `olive` | 6 presets: monochrome/forest/luxury/ocean/bloom/olive |
| `forme_accent_source` | dropdown | items | `palette` | Whether accent comes from FORME palette or Salla store primary color |
| `forme_color_background` | color | string | `#F7F6F2` | Custom mode: page background (`--forme-l-bg`) |
| `forme_color_surface` | color | string | `#EEEDE9` | Custom mode: card/surface background (`--forme-l-alt`) |
| `forme_color_text` | color | string | `#171717` | Custom mode: primary text (`--forme-l-text`) |
| `forme_color_muted` | color | string | `#5B5B52` | Custom mode: secondary text (`--forme-l-muted`) |
| `forme_color_accent` | color | string | `#565A42` | Custom mode: accent/interactive color (`--forme-l-accent`) |

#### Announcement bar (ungrouped)

| id | format | type | default | runtime behavior |
|---|---|---|---|---|
| `announcement_is_dark` | switch | boolean | `true` | Applies dark scheme to announcement bars without merchant colors |

### 3.2 Component-level settings

#### home.forme-hero (8 non-static global fields + 23 per-slide sub-fields in collection)

**Global:**

| id | format | default | purpose |
|---|---|---|---|
| `slides` | collection (required, 1–3) | 1 slide | The slide collection |
| `hero_animate` | switch | `true` | Master motion toggle (overrides all below) |
| `hero_autoplay` | switch | `true` | Auto-advance slides |
| `hero_slide_duration` | number | `7` | Seconds per slide |
| `hero_ken_burns` | switch | `true` | Slow zoom effect on images |
| `hero_crossfade` | switch | `true` | Fade transition between slides |
| `hero_transition_duration` | number | `1.1` | Fade duration in seconds |
| `hero_animate_text` | switch | `true` | Text entrance animation per slide |
| `hero_control_color` | color | `—` | Progress bars and arrow color |
| `hero_header_overlap` | switch | `true` | Transparent header overlay on first block position |

**Per-slide sub-fields:**

| id | format | purpose |
|---|---|---|
| `slides.image` | image (required) | Desktop background image |
| `slides.mobile_image` | image | Mobile-specific image (optional) |
| `slides.eyebrow` | text | Small label above heading |
| `slides.title` | textarea | Main heading |
| `slides.subtitle` | text | Descriptive subtext |
| `slides.cta_text` | text | Primary CTA label |
| `slides.cta_dest` | dropdown | CTA destination preset (custom/products/categories/brands/contact/blog/account) |
| `slides.cta_url` | url | Custom CTA URL |
| `slides.cta2_text` | text | Secondary CTA label |
| `slides.cta2_dest` | dropdown | Secondary CTA destination preset |
| `slides.cta2_url` | url | Secondary CTA custom URL |
| `slides.align` | dropdown | Text position (start/end) |
| `slides.eyebrow_color` | color | Per-slide eyebrow color override |
| `slides.heading_color` | color | Per-slide heading color override |
| `slides.sub_color` | color | Per-slide subtext color override |
| `slides.cta_bg` | color | Primary button background override |
| `slides.cta_color` | color | Primary button text color override |
| `slides.cta2_bg` | color | Secondary button background override |
| `slides.cta2_color` | color | Secondary button text color override |
| `slides.cta2_border_color` | color | Secondary button border color override |
| `slides.overlay_color` | color | Slide gradient overlay color |
| `slides.overlay_opacity` | number (0–100) | Overlay opacity percentage |

#### home.forme-shop-by-category (4 non-static fields)

| id | format | default | purpose |
|---|---|---|---|
| `eyebrow` | text (multilanguage) | — | Optional small label above heading |
| `title` | text (multilanguage) | — | Section h2 |
| `view_all_url` | variable-list | `[]` | Optional "View all" link |
| `categories` | entities (source: categories, multichoice, required) | — | 2–5 Salla categories |

#### home.forme-new-arrivals (5 non-static fields)

| id | format | default | purpose |
|---|---|---|---|
| `eyebrow` | text (multilanguage) | — | Optional small label above heading |
| `title` | text (multilanguage) | — | Section h2 |
| `products` | entities (source: products, multichoice) | `[]` | Specific products; empty → latest |
| `limit` | text | `"8"` | Number of products (free-text) |
| `display_all_url` | variable-list | `[]` | Optional "View all" link |

---

## 4. Component-by-Component Gap Analysis

### 4.1 Global theme settings

**Missing controls identified:**

| Capability | Current state | Gap severity |
|---|---|---|
| Section vertical spacing | Hardcoded `--forme-section: 112px/72px` | P1 |
| Container max-width | Hardcoded `--forme-max-width: 1440px` | P2 |
| Border radius | Hardcoded `--forme-radius: 2px` | P1 |
| Font selection | Engine provides via `features: ["fonts"]` — **not a gap** | N/A |
| Global animation kill-switch | No global `prefers-reduced-motion` override | P2 |
| Dark mode toggle for the whole page | No page-level `color_mode` default | P1 |

**Assessment:** The color system is complete. Layout tokens and a dark-mode default are the meaningful missing globals.

### 4.2 Announcement Bar

**Current:** Only `announcement_is_dark` (global boolean). The announcement bar itself is fully managed by Salla's store dashboard (content, colors, links, visibility). The theme can only control the scheme (dark/light) for bars without merchant-specified colors.

| Capability | Current state | Gap severity |
|---|---|---|
| Bar visibility toggle | Salla controls visibility per-ad in dashboard — not a theme gap | N/A |
| Bar height | Hardcoded in SCSS | P2 |
| Font size | Inherits body — no gap | N/A |
| Animation timing | Salla/engine controls rotation timing | N/A |
| Desktop-only or mobile-only | Not supported as a Salla theme setting | Unsupported |

**Assessment:** Very little is actionable here. Only bar height could be a P2 addition.

### 4.3 Header

**Current:** 10 functional header settings. Good coverage of layout and mobile behavior.

| Capability | Current state | Gap severity |
|---|---|---|
| Logo max-width | Hardcoded `max-w-[160px]` in CSS | P1 |
| Header height (default layout) | Hardcoded in CSS | P2 |
| Topnav scheme (already has `topnav_is_dark`) | ✓ Covered | — |
| Sticky header | ✓ `header_is_sticky` | — |
| Transparent-on-hero | Automatic when Hero block is in position 0 | — |
| Navigation link weight/style | Engine CSS, not a meaningful merchant setting | P3 |
| Search bar placement | Engine behavior, not a theme setting | P3 |
| Wishlist visibility in header | Engine-controlled, always present — not a theme gap | N/A |
| Cart icon style | Engine web component, cannot style without forking | P3 |

**Assessment:** Logo max-width is the only genuinely useful addition.

### 4.4 Navigation and Mega Menu

**Current:** `header_layout` (lite/default), `enable_more_menu`, `important_links`, `menu-images` feature.

| Capability | Current state | Gap severity |
|---|---|---|
| Mega menu column count | Engine handles column count based on menu data | N/A |
| Dropdown animation speed | Hardcoded CSS | P3 |
| Menu font size | Inherits body — no gap for most merchants | P3 |
| Featured product images in mega menu | Supported via `menu-images` feature already | — |

**Assessment:** No meaningful gaps. Navigation is engine-managed.

### 4.5 Mobile Navigation

**Current:** `mobile_bottom_nav`, `mobile_bottom_nav_categories`, `mobile_header_menu_btn`. Safety fallback for accessibility is automatic.

| Capability | Current state | Gap severity |
|---|---|---|
| Bottom bar icon colors | Inherits FORME tokens — always consistent | — |
| Bottom bar height | Hardcoded 56px | P3 |
| Bottom bar background scheme | Inherits `--forme-bg/text` — consistent | — |
| Account sheet appearance | Engine web component | N/A |

**Assessment:** No meaningful gaps for Marketplace launch.

### 4.6 Footer

**Current:** Only `footer_is_dark` controls the footer's color scheme.

| Capability | Current state | Gap severity |
|---|---|---|
| Hide specific footer areas | Salla dashboard controls footer content | N/A |
| Footer watermark visibility | Hardcoded visible | P1 |
| Footer logo | Salla dashboard setting, not a theme setting | N/A |
| Footer payment methods display | Salla dashboard setting | N/A |
| Footer link columns | Salla menu system | N/A |
| Footer social links | Salla store settings | N/A |
| Footer mobile account sheet | Auto-integration, no settings needed | — |

**Assessment:** Watermark (the large FORME wordmark in the footer) toggle is the most useful addition.

### 4.7 Product Card

**Current:** `product_card_layout`, `product_card_img_ratio`, `notify_when_available_in_card`.

| Capability | Current state | Gap severity |
|---|---|---|
| Wishlist icon position | Hardcoded top-right | P2 |
| Wishlist icon visibility | Engine always shows wishlist — cannot hide without fork | P3 |
| Sale badge style | Hardcoded FORME style | P2 |
| Rating stars visibility | `show_ratings` — engine setting exists via store dashboard | N/A |
| Card border/shadow | Hardcoded none | P2 |
| Hover image switch | Engine behavior, no theme setting needed | — |
| Card corner radius | Currently 0; could use `--forme-radius` global | P1 (via global radius) |
| Quick-add button style | Hardcoded FORME style | P3 |
| Image hover zoom | Hardcoded in CSS | P2 |
| Image hover zoom speed | Hardcoded `1.1s` | P3 |

**Assessment:** Image hover zoom toggle and sale badge visibility are the meaningful additions.

### 4.8 Hero Block

**Current:** Very complete — 10 global fields + 23 per-slide sub-fields.

| Capability | Current state | Gap severity |
|---|---|---|
| Slide count limit | Hardcoded max 3 (by `maxLength: 3`) | ✓ |
| Minimum slide height | Hardcoded 100vh | P1 |
| Content width constraint | Hardcoded in CSS | P2 |
| Navigation dots vs. bars | Hardcoded progress-bar style | P2 |
| Pause on hover | Not implemented | P2 |
| Slide number display | Engine default shows "01 / 03" | — |
| Background image position | Only `--pos` / `--pos-m` via per-slide overlay but not in settings | P1 |

**Assessment:** Image position override per-slide and minimum height are the useful additions. The block is otherwise comprehensive.

### 4.9 Shop by Category

**Current:** 4 fields — eyebrow, title, view_all_url, categories.

| Capability | Current state | Gap severity |
|---|---|---|
| Number of visible cards (max 5) | Hardcoded in component | P1 |
| Section background variant | Hardcoded to `--forme-bg` (default page bg) | P1 |
| Alt background (use `--forme-alt`) | Not offered | P1 |
| Card image object-position | Hardcoded `object-fit: cover` | P2 |
| Show/hide product count in label | Hardcoded visible | P2 |
| Overlay opacity | Hardcoded 50% gradient | P2 |
| Animation enable/disable | Hardcoded hover scale | P1 |
| Grid vs. all-scroll mobile layout | Hardcoded horizontal scroll <480px | P3 |
| Section spacing | Inherits global | P2 |

**Assessment:** Card count, alt background option, and animation toggle are the most valuable additions.

### 4.10 New Arrivals / Product Carousel

**Current:** 5 fields — eyebrow, title, products, limit, display_all_url.

| Capability | Current state | Gap severity |
|---|---|---|
| Product source type (latest/featured/category/brand) | Only entity picker or empty→latest | P1 |
| Section background (currently always `--forme-alt`) | Hardcoded | P1 |
| Animation enable/disable | Hardcoded hover | P2 |
| Autoplay | Not implemented | P2 |
| Show/hide progress bar | Hardcoded visible | P2 |
| Products visible per page desktop | Hardcoded 4 | P1 |
| Section heading visible | Currently conditionally shown | — |

**Assessment:** The product source type selector is the most critical missing feature — merchants cannot currently choose "latest" vs. "category" vs. "brand" explicitly.

### 4.11 Additional Home Blocks (non-FORME-branded)

The following 11 blocks are FORME-custom implementations in `app/components/home/` that are registered in `twilight.json` but were not flagged with the FORME brand name. They are audited below for settings completeness.

| Block (path) | File | Fields in twilight.json | Assessment |
|---|---|---|---|
| `home.enhanced-slider` | `EnhancedSlider.tsx` | `in_container`, `auto_play`, `slides` (collection) | Per-slide color overrides (`title_color`, `subtitle_color`, `btnname_color`) exist as component props but are not in twilight.json fields. The slide backgrounds are hardcoded dark (`bg-dark`). **Gap P2:** per-slide colors not exposed as merchant settings, though this is intentional for a dark-banner block. |
| `home.photos-slider-with-text` | `PhotosSliderWithText.tsx` | `in_container`, `auto_play`, `slides` (collection) | Minimal — slider + text. Adequate. |
| `home.main-links` | `MainLinks.tsx` | `title`, `merge_with_top_component`, `show_controls`, `show_cats`, `categories`, `links` | 6 functional fields; well-covered for a quick-links block. |
| `home.featured-products` | `FeaturedProducts.tsx` | `items` (collection) | Single field. The block is intentionally minimal — merchants just pick products. No gaps. |
| `home.featured-products-special-offer` | `SliderProductsWithHeader.tsx` | `main_product_title`, `main_product`, `items` | Well-structured for a promo block. No actionable gaps. |
| `home.featured-products-special-product` | `FixedProducts.tsx` | `items` (collection) | Single field. Intentionally minimal. |
| `home.slider-products-with-header` | `ProductsSlider.tsx` | `background`, `title`, `description`, `products`, `display_all_url` | **GAP P1:** `ProductsSlider.tsx` reads `data.products.source` from the entity picker and returns `null` if no source is set (`if (!source) return null`). The entity picker forces merchants to select specific products — there is no "latest" or "featured" source option. This is the same structural issue as New Arrivals (NA1) but for this secondary product carousel block. |
| `home.enhanced-square-banners` | `EnhancedSquareBanners.tsx` | `banners` (collection) | Single field. Banner image collection. No actionable gaps. |
| `home.brands` | `Brands.tsx` | `title`, `brands` | 2 fields. Well-covered. |
| `home.custom-testimonials` | `CustomTestimonials.tsx` | `items` (collection) | Single field. Testimonial collection. Well-covered. |
| `home.blog` | `Blog.tsx` | `title`, `description`, `background_color`, `posts` | **GAP P2:** `background_color` is a free-form `string/color` field applied as an inline `backgroundColor` style — it is not tied to the FORME palette system (`--forme-bg`, `--forme-alt`). A merchant setting a hex value that clashes with the FORME palette will break visual consistency. |

#### Proposed settings for section 4.11 blocks

**PS1. Product source for ProductsSlider — `product_source`**

Same proposal as NA1 for `home.forme-new-arrivals`. The block at `home.slider-products-with-header` requires the identical fix: expose a `product_source` dropdown so the block can show `latest`, `sales`, `top-rated`, or `selected` products. Without it the block is invisible to any merchant who doesn't hand-pick product IDs.

| Property | Value |
|---|---|
| **id** | `product_source` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | مصدر المنتجات |
| **label_en** | Products source |
| **options** | `latest` → أحدث المنتجات (افتراضي) · `sales` → العروض · `top-rated` → الأعلى تقييماً · `selected` → مختارة |
| **default** | `latest` |
| **runtime** | Component reads `product_source` and builds `source/source_value` from it; `products` entity picker kept as fallback |
| **priority** | **P1** |

**BL1. Blog section background — `section_bg`**

Replace the free-form `background_color` color picker with a palette-linked dropdown, identical to the SBC2/NA3 pattern already established.

| Property | Value |
|---|---|
| **id** | `section_bg` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | خلفية قسم المدونة |
| **label_en** | Blog section background |
| **options** | `default` → خلفية الصفحة (افتراضي) · `alt` → خلفية بديلة |
| **default** | `default` |
| **runtime** | Toggles CSS class on the `.s-blog` wrapper; `background_color` free-form field deprecated (kept for read-compat, ignored if `section_bg` is set) |
| **priority** | **P2** |
| **rationale** | Current free-form hex bypasses the FORME palette system; a palette-linked dropdown preserves visual consistency. |

---

## 5. Proposed Global Theme Settings Architecture

### 5.1 Proposed settings groups

```
FORME Theme Settings
├── 🎨 المظهر والألوان (Appearance & Colors)
│   ├── لوحة الألوان (Color Palette)      [existing: forme_palette, forme_accent_source, 5 custom colors]
│   ├── النمط الافتراضي (Default Scheme)  [NEW: forme_default_scheme]
│   └── خيارات التخصيص (Layout Tokens)   [NEW: section spacing, border radius]
├── 🏠 رأس الصفحة (Header)
│   ├── [existing 10 settings]
│   └── [NEW: logo_max_width]
├── 📢 شريط الإعلانات (Announcement Bar)
│   └── [existing: announcement_is_dark]
│   └── [NEW: none meaningful enough to add]
├── 🦶 تذييل الصفحة (Footer)
│   ├── [existing: footer_is_dark]
│   └── [NEW: footer_show_watermark]
├── 🛍️ بطاقة المنتج (Product Card)
│   ├── [existing: product_card_layout, product_card_img_ratio, notify_when_available_in_card]
│   └── [NEW: product_card_hover_zoom, product_card_sale_badge]
├── 📱 تجربة صفحة المنتج (Product Page)
│   └── [existing 7 settings — no changes]
└── ⚡ الحركة والانتقالات (Motion & Transitions)
    └── [NEW: global_animations_enabled]
```

### 5.2 Color scheme architecture — no change proposed

The current FORME palette system is well-designed:
- 6 preset palettes with WCAG AA validation
- Custom 5-color picker with auto-correction
- Light/dark derived programmatically from base palette
- Accent source toggle (FORME palette vs. Salla store primary)

**No architectural changes needed.** The only gap is a "default scheme" (light vs. dark page) setting.

---

## 6. Proposed Settings — Full Specification

### 6.1 New global settings

#### G1. Default color mode — `forme_default_scheme`

| Property | Value |
|---|---|
| **id** | `forme_default_scheme` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | النمط الافتراضي للصفحة |
| **label_en** | Default color mode |
| **description_ar** | هل تظهر الصفحة بالوضع الفاتح أم الداكن للزائر الجديد |
| **options** | `light` → فاتح (افتراضي) · `dark` → داكن |
| **default** | `light` |
| **runtime** | Adds `color-mode-dark` or `color-mode-light` body class; `FormeTokens` reads it |
| **priority** | **P0** |
| **rationale** | Fashion stores often prefer a dark aesthetic by default. Currently possible only via `topnav_is_dark`/`footer_is_dark` individually. |
| **risk** | Low — purely a CSS body class toggle, no JS complexity |

#### G2. Border radius — `forme_border_radius`

| Property | Value |
|---|---|
| **id** | `forme_border_radius` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | زوايا العناصر |
| **label_en** | Corner style |
| **options** | `sharp` → حادة (0px) · `subtle` → ناعمة (2px — افتراضي) · `rounded` → مدوّرة (6px) · `pill` → بيضاوية (12px) |
| **default** | `subtle` |
| **runtime** | Sets `--forme-radius` to 0/2/6/12px via `FormeTokens` or `ThemeLayout` body class |
| **priority** | **P1** |
| **rationale** | Border radius shapes the entire theme aesthetic (cards, buttons, inputs, images). A dropdown avoids overwhelming merchants with a free-number input. |
| **risk** | Low — `--forme-radius` is already in the token system |

#### G3. Section spacing — `forme_section_spacing`

| Property | Value |
|---|---|
| **id** | `forme_section_spacing` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | المسافة بين الأقسام |
| **label_en** | Section spacing |
| **options** | `compact` → متراص (80px) · `default` → افتراضي (112px) · `airy` → مريح (144px) |
| **default** | `default` |
| **runtime** | Sets `--forme-section` via inline style or body class; maps to mobile values too |
| **priority** | **P1** |
| **rationale** | Fashion editorial themes live or die on whitespace. Three named options prevent invalid inputs. |
| **risk** | Low — purely a CSS variable override |

#### G4. Global animation enable — `forme_animations`

| Property | Value |
|---|---|
| **id** | `forme_animations` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | تفعيل الحركات والانتقالات |
| **label_en** | Enable animations and transitions |
| **default** | `true` |
| **runtime** | When `false`, adds `no-animate` body class; CSS adds `*, *::before, *::after { transition: none !important; animation: none !important; }` |
| **priority** | **P1** |
| **rationale** | Some merchants need a no-motion site (accessibility, performance). The existing `prefers-reduced-motion` media query already handles OS-level preferences; this lets merchants disable animations globally for all users. |
| **risk** | Low — a single CSS class kills all theme-defined transitions |

### 6.2 New header settings

#### H1. Logo max-width — `header_logo_width`

| Property | Value |
|---|---|
| **id** | `header_logo_width` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | حجم شعار المتجر |
| **label_en** | Logo size |
| **options** | `small` → صغير (96px) · `medium` → متوسط (128px) · `default` → افتراضي (160px) · `large` → كبير (200px) |
| **default** | `default` |
| **runtime** | Maps to `--forme-logo-max-width` CSS variable; Header reads it |
| **priority** | **P1** |
| **rationale** | Logo size is a common first customization for any theme. `max-width: 160px` is good for wide logos but too constraining for square logos. |
| **risk** | Very low |

### 6.3 New footer settings

#### F1. Footer watermark visibility — `footer_show_watermark`

| Property | Value |
|---|---|
| **id** | `footer_show_watermark` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | إظهار علامة FORME المائية في أسفل الصفحة |
| **label_en** | Show FORME watermark in footer |
| **default** | `true` |
| **runtime** | The `.foot__mark` / FORME wordmark div uses `display: none` when `false` |
| **priority** | **P1** |
| **rationale** | The large FORME wordmark is a distinctive design element, but some merchants (especially those with their own brand identity) may want to suppress it. |
| **risk** | Very low |

### 6.4 New product card settings

#### PC1. Image hover zoom — `product_card_hover_zoom`

| Property | Value |
|---|---|
| **id** | `product_card_hover_zoom` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | تكبير الصورة عند التحويم |
| **label_en** | Image zoom on hover |
| **default** | `true` |
| **runtime** | Adds/removes CSS rule controlling `.forme-card__img` hover transform |
| **priority** | **P2** |
| **rationale** | Performance-conscious merchants may prefer a static image. Already has `prefers-reduced-motion` guard. |
| **risk** | Low |

#### PC2. Sale badge — `product_card_sale_badge`

| Property | Value |
|---|---|
| **id** | `product_card_sale_badge` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | إظهار شارة التخفيض على البطاقة |
| **label_en** | Show sale badge |
| **default** | `true` |
| **runtime** | Hides `.forme-card__sale-badge` when `false` |
| **priority** | **P2** |
| **rationale** | Some premium brands prefer not to badge sale items prominently. |
| **risk** | Low |

### 6.5 New Hero settings

#### HE1. Image focal point per slide — `slides.image_position`

| Property | Value |
|---|---|
| **id** | `slides.image_position` (sub-field of `slides` collection) |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | نقطة التركيز في الصورة |
| **label_en** | Image focal point |
| **options** | `center` → وسط · `top` → أعلى · `bottom` → أسفل · `custom` → مخصص |
| **default** | `center` |
| **runtime** | Maps to `object-position` CSS on the slide image |
| **priority** | **P1** |
| **rationale** | Hero images with subjects (models, products) at a specific position are cropped incorrectly without focal point control. Currently there's no way to adjust this. |
| **risk** | Low — adds one CSS property |

#### HE2. Hero minimum height — `hero_height`

| Property | Value |
|---|---|
| **id** | `hero_height` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | ارتفاع قسم البطل |
| **label_en** | Hero height |
| **options** | `compact` → متوسط (70vh) · `default` → ملء الشاشة (100vh — افتراضي) · `tall` → طويل (110vh) |
| **default** | `default` |
| **runtime** | Sets CSS custom property `--hero-height` read by `hero.scss` |
| **priority** | **P1** |
| **rationale** | 100vh is correct for a cinematic hero but overwhelming on stores where shoppers primarily browse product lists. A "compact" mode is commonly requested. |
| **risk** | Low |

#### HE3. Pause hero on hover — `hero_pause_on_hover`

| Property | Value |
|---|---|
| **id** | `hero_pause_on_hover` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | إيقاف مؤقت عند التحويم |
| **label_en** | Pause on hover |
| **default** | `true` |
| **runtime** | The autoplay timer already checks `hovered.current` — this would expose that check as a user-visible setting |
| **priority** | **P2** |
| **rationale** | WCAG 2.1 recommends pausing carousels on hover. This is already implemented; exposing it as a setting allows merchants who know what they're doing to disable it. |
| **risk** | Low |

### 6.6 New Shop by Category settings

#### SBC1. Maximum visible cards — `max_cards`

| Property | Value |
|---|---|
| **id** | `max_cards` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | عدد الفئات المعروضة |
| **label_en** | Number of categories to show |
| **options** | `2` → 2 فئات · `3` → 3 فئات · `4` → 4 فئات · `5` → 5 فئات (افتراضي) |
| **default** | `5` |
| **runtime** | The component already limits to `categories.slice(0, N)` and applies CSS modifier class |
| **priority** | **P1** |
| **rationale** | A merchant may want to highlight only 3 featured categories without deleting others from the picker. Currently all selected categories show (up to 5). |
| **risk** | Very low — the component already handles this |

#### SBC2. Section background — `section_bg`

| Property | Value |
|---|---|
| **id** | `section_bg` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | خلفية القسم |
| **label_en** | Section background |
| **options** | `default` → خلفية الصفحة (افتراضي) · `alt` → خلفية بديلة (فاتحة/داكنة) |
| **default** | `default` |
| **runtime** | Toggles the `s-block--forme-shop-by-category` class to also apply `background: var(--forme-alt)` |
| **priority** | **P1** |
| **rationale** | The reference design shows this section on the page background. Some layouts benefit from an alternating rhythm (page bg → alt bg → page bg). |
| **risk** | Low — a CSS class toggle |

#### SBC3. Hover animation — `show_hover_effects`

| Property | Value |
|---|---|
| **id** | `show_hover_effects` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | تأثيرات التحويم على البطاقات |
| **label_en** | Card hover effects |
| **default** | `true` |
| **runtime** | When `false`, disables image scale and arrow animation via CSS class |
| **priority** | **P1** |
| **rationale** | Performance on lower-end devices, or merchants preferring a static aesthetic. |
| **risk** | Low |

#### SBC4. Show product count — `show_product_count`

| Property | Value |
|---|---|
| **id** | `show_product_count` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | إظهار عدد المنتجات في كل فئة |
| **label_en** | Show product count |
| **default** | `true` |
| **runtime** | The component already conditionally renders the count; this exposes it as a setting |
| **priority** | **P2** |
| **rationale** | Some merchants prefer not to show product counts (empty categories, strategic reasons). |
| **risk** | Very low |

### 6.7 New Product Carousel / New Arrivals settings

#### NA1. Product source — `product_source`

| Property | Value |
|---|---|
| **id** | `product_source` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | مصدر المنتجات |
| **label_en** | Products source |
| **options** | `latest` → أحدث المنتجات (افتراضي) · `sales` → العروض والتخفيضات · `top-rated` → الأعلى تقييماً · `selected` → منتجات مختارة (يدوياً) |
| **default** | `latest` |
| **runtime** | The component reads `data.product_source` and uses it as the `ProductsListSource`; deprecates the ambiguous `products` entity picker |
| **priority** | **P0** |
| **rationale** | Currently there is no clean way to select "show latest products" vs. "show sale products". The `products` entity picker forces the merchant to pick specific product IDs, which loses the "dynamic" behavior. This is the most impactful missing setting. |
| **risk** | Medium — requires updating the component to read from `product_source` in addition to or instead of `products.source`; backward-compatible if `products` field is preserved as a fallback |

#### NA2. Category filter (for category-based source) — `product_category`

| Property | Value |
|---|---|
| **id** | `product_category` |
| **type/format** | `items` / `dropdown-list` with `source: "categories"` |
| **label_ar** | التصنيف (للعرض حسب التصنيف) |
| **label_en** | Category (for category source) |
| **conditions** | `[{ "id": "product_source", "operation": "=", "value": "categories" }]` |
| **default** | `[]` |
| **runtime** | The component passes the category ID as `sourceValue` to `product.queries.list` |
| **priority** | **P1** |
| **rationale** | "New arrivals in Women's clothing" is a common use case. Conditional: only shows when `product_source` is `categories`. |
| **risk** | Low |

#### NA3. Section background — `section_bg`

| Property | Value |
|---|---|
| **id** | `section_bg` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | خلفية القسم |
| **label_en** | Section background |
| **options** | `alt` → خلفية بديلة (افتراضي — FORME) · `default` → خلفية الصفحة |
| **default** | `alt` |
| **runtime** | Toggles the `--forme-alt` background vs. default page background |
| **priority** | **P1** |
| **rationale** | The current hardcoded `--forme-alt` background may clash with other sections. Letting merchants choose preserves the FORME default while allowing flexibility. |
| **risk** | Low |

#### NA4. Products per row — `desktop_columns`

| Property | Value |
|---|---|
| **id** | `desktop_columns` |
| **type/format** | `items` / `dropdown-list` |
| **label_ar** | عدد المنتجات في الصف (سطح المكتب) |
| **label_en** | Products per row (desktop) |
| **options** | `3` → 3 منتجات · `4` → 4 منتجات (افتراضي) · `5` → 5 منتجات |
| **default** | `4` |
| **runtime** | Maps to CSS `flex-basis` calculation for `.forme-na__slide` |
| **priority** | **P1** |
| **rationale** | Stores selling large items (furniture, bags) prefer 3-up; stores selling accessories prefer 5-up. Currently hardcoded to 4. |
| **risk** | Low |

#### NA5. Progress bar visibility — `show_progress_bar`

| Property | Value |
|---|---|
| **id** | `show_progress_bar` |
| **type/format** | `boolean` / `switch` |
| **label_ar** | إظهار شريط التقدم |
| **label_en** | Show scroll progress bar |
| **default** | `true` |
| **runtime** | Controls the `showProgressBar` prop passed to `ScrollCarousel` |
| **priority** | **P2** |
| **rationale** | Some merchants prefer a cleaner carousel without the progress indicator. |
| **risk** | Very low |

---

## 7. Proposed Salla Theme Editor Information Architecture

### 7.1 Proposed settings tree

```
══════════════════════════════════════════════
 FORME إعدادات القالب
══════════════════════════════════════════════

 ◈ المظهر والألوان
 ├─ لوحة الألوان [dropdown, existing]
 │   monochrome · forest · luxury · ocean · bloom · olive
 ├─ النمط الافتراضي [dropdown, NEW G1]
 │   فاتح · داكن
 ├─ اللون المميز (المصدر) [dropdown, existing]
 │   لوحة FORME · لون المتجر
 ├─ [line separator]
 ├─ تخصيص الألوان [5 color pickers, existing — visible when palette=custom]
 │   خلفية · أسطح · نص · ثانوي · مميز
 ├─ [line separator]
 ├─ زوايا العناصر [dropdown, NEW G2]
 │   حادة · ناعمة · مدوّرة · بيضاوية
 ├─ المسافة بين الأقسام [dropdown, NEW G3]
 │   متراص · افتراضي · مريح
 └─ تفعيل الحركات [switch, NEW G4]

 ◈ رأس الصفحة
 ├─ تخطيط رأس الصفحة [dropdown, existing]
 │   المبسّط · الافتراضي
 ├─ حجم الشعار [dropdown, NEW H1]
 │   صغير · متوسط · افتراضي · كبير
 ├─ [line separator]
 ├─ تثبيت القائمة عند التمرير [switch, existing]
 ├─ شريط علوي داكن [switch, existing]
 ├─ عرض القائمة في سطر واحد [switch, existing]
 ├─ عرض معلومات المتجر [switch, existing]
 │   └─ في الصفحة الرئيسية فقط [switch, existing, conditional]
 └─ روابط الصفحات الهامة [switch, existing]

 ◈ التنقل في الجوال
 ├─ شريط التنقل السفلي [switch, existing]
 │   └─ تبويب التصنيفات [switch, existing, conditional]
 └─ زر القائمة في رأس الصفحة على الجوال [switch, existing]

 ◈ الإعلانات
 └─ شريط إعلاني داكن [switch, existing]

 ◈ تذييل الصفحة
 ├─ وضع داكن [switch, existing]
 └─ إظهار علامة FORME المائية [switch, NEW F1]

 ◈ بطاقة المنتج
 ├─ شكل البطاقة [dropdown, existing]
 │   عمودي · أفقي
 ├─ نسبة صورة المنتج [dropdown, existing]
 │   حسب الصورة · مربعة · أفقية · طولية
 ├─ إظهار زر "أعلمني" [switch, existing]
 ├─ إظهار شارة التخفيض [switch, NEW PC2]
 └─ تكبير الصورة عند التحويم [switch, NEW PC1]

 ◈ صفحة المنتج
 ├─ مسار التنقل [switch, existing]
 ├─ مسار التنقل في قائمة المنتجات [switch, existing]
 ├─ إشعار الإضافة للسلة [switch, existing]
 ├─ شريط الإضافة الثابت [switch, existing]
 ├─ خيارات قابلة للطي [switch, existing]
 ├─ إظهار الوسوم [switch, existing]
 ├─ تكبير الصور في السليدر [switch, existing]
 └─ طريقة عرض الصور [dropdown, existing]

══════════════════════════════════════════════
 FORME عناصر الصفحة الرئيسية
══════════════════════════════════════════════

 ◈ FORME Hero (per-block settings)
 ├─ الشرائح [collection]
 │   ├─ صورة الخلفية [image, required]
 │   ├─ صورة الجوال [image]
 │   ├─ نقطة التركيز [dropdown, NEW HE1]
 │   ├─ نص صغير · عنوان · وصف [text fields]
 │   ├─ الزر الرئيسي: نص + وجهة + رابط
 │   ├─ الزر الثاني: نص + وجهة + رابط
 │   ├─ موضع النص [dropdown]
 │   └─ ألوان مخصصة للشريحة [8 color pickers]
 ├─ الحركة والانتقالات [master switch]
 │   ├─ تشغيل تلقائي [switch]
 │   ├─ مدة عرض الشريحة [number]
 │   ├─ تأثير التكبير التدريجي [switch]
 │   ├─ انتقال بالتلاشي [switch]
 │   ├─ مدة الانتقال [number]
 │   └─ تحريك النصوص [switch]
 ├─ ارتفاع قسم البطل [dropdown, NEW HE2]
 ├─ إيقاف عند التحويم [switch, NEW HE3]
 ├─ لون أشرطة التقدم والأسهم [color]
 └─ رأس الصفحة شفاف فوق البطل [switch]

 ◈ تسوق حسب التصنيف (per-block settings)
 ├─ نص فوق العنوان [text, multilanguage]
 ├─ عنوان القسم [text, multilanguage]
 ├─ رابط "عرض الكل" [variable-list]
 ├─ التصنيفات [entities: categories, required]
 ├─ عدد التصنيفات المعروضة [dropdown, NEW SBC1]
 ├─ خلفية القسم [dropdown, NEW SBC2]
 ├─ تأثيرات التحويم [switch, NEW SBC3]
 └─ إظهار عدد المنتجات [switch, NEW SBC4]

 ◈ وصل حديثاً – كاروسيل (per-block settings)
 ├─ نص فوق العنوان [text, multilanguage]
 ├─ عنوان القسم [text, multilanguage]
 ├─ مصدر المنتجات [dropdown, NEW NA1]
 │   أحدث · عروض · أعلى تقييماً · مختارة
 ├─ التصنيف [entities: categories, NEW NA2, conditional]
 ├─ عدد المنتجات [text, existing]
 ├─ رابط "عرض الكل" [variable-list, existing]
 ├─ عدد المنتجات في الصف [dropdown, NEW NA4]
 ├─ خلفية القسم [dropdown, NEW NA3]
 └─ إظهار شريط التقدم [switch, NEW NA5]
```

---

## 8. P0/P1/P2/P3 Prioritization

### P0 — Essential (must have for a professional Marketplace theme)

| Setting | Rationale |
|---|---|
| `forme_default_scheme` (G1) | Merchants need to control whether their store opens in light or dark mode. Currently no mechanism exists. |
| `product_source` for New Arrivals (NA1) | Without this, merchants cannot change what products appear in the carousel without picking individual product IDs. The "New Arrivals" label is misleading if there's no way to actually show latest products vs. sale products. |

### P1 — Recommended (meaningful value, clear use case)

| Setting | Rationale |
|---|---|
| `forme_border_radius` (G2) | Shapes the entire theme aesthetic — high impact on brand feel |
| `forme_section_spacing` (G3) | Whitespace control is essential for fashion-focused themes |
| `forme_animations` (G4) | Accessibility and performance choice |
| `header_logo_width` (H1) | First thing every merchant wants to adjust |
| `footer_show_watermark` (F1) | Merchants with their own brand identity may want to suppress |
| `slides.image_position` (HE1) | Hero images often have important subjects that get cropped |
| `hero_height` (HE2) | 100vh is not right for every store |
| `max_cards` for SBC (SBC1) | Needed to show 3-category layout meaningfully |
| `section_bg` for SBC (SBC2) | Visual rhythm between sections |
| `show_hover_effects` for SBC (SBC3) | Performance and aesthetic choice |
| `product_category` for New Arrivals (NA2) | Category-filtered carousel is a very common use case |
| `section_bg` for New Arrivals (NA3) | The hardcoded alt background may clash |
| `desktop_columns` for New Arrivals (NA4) | 3/4/5 visible products covers most merchant needs |
| `product_source` for ProductsSlider (PS1) | Block renders nothing without a source; identical to NA1 concern |

### P2 — Advanced (useful but not critical)

| Setting | Rationale |
|---|---|
| `hero_pause_on_hover` (HE3) | WCAG best practice, minor UX concern |
| `show_product_count` for SBC (SBC4) | Niche use case |
| `show_progress_bar` for New Arrivals (NA5) | Minor aesthetic preference |
| `product_card_hover_zoom` (PC1) | Performance optimization option |
| `product_card_sale_badge` (PC2) | Brand preference |
| `section_bg` for Blog (BL1) | Palette-consistency; current free-form color is functional but bypasses design system |

### P3 — Not Recommended (should not implement)

| Setting | Rationale |
|---|---|
| Navigation link styles | Engine-managed; customization adds complexity without clear value |
| Cart icon style | Requires forking an engine web component |
| Announcement bar height | Very low merchant demand, potentially breaks text |
| Bottom nav height | Could cause safe-area padding regressions |
| Mobile drawer animation speed | Too technical for a merchant setting |
| Per-pixel spacing controls | Free number inputs risk inaccessible layouts |
| Any CSS injection field | Against constitution principles; security concern |
| Font family pickers (custom) | The engine provides this via `features: ["fonts"]` natively |

---

## 9. Supported Capability References

### 9.1 Verified against engine source (`dist/vite/plugins/twilight-schema.ts`)

All field types listed in Section 2.1 are verified in `DevFieldKind` and `buildTwilightSchema`.
The `DevLookupSource` types in Section 2.2 are verified in `schema-types.d.ts`.
Conditional fields (`conditions` array) are verified as working in the editor.

### 9.2 Verified in existing implementations (this codebase)

- `type: "string", format: "color"` → hex color picker with text input ✓ (5 existing color fields)
- `type: "number", format: "number"` with min/max → ✓ (hero slide duration, overlay opacity)
- `type: "collection", format: "collection"` with sub-fields → ✓ (hero slides)
- `type: "items", format: "dropdown-list", source: "categories", multichoice: true` → ✓ (ShopByCategory)
- `type: "items", format: "variable-list"` → ✓ (view_all_url fields)
- `multilanguage: true` on string fields → ✓ (eyebrow, title fields)
- `conditions` on fields → ✓ (header settings use conditions)

### 9.3 NOT verified / NOT supported

- `type: "string", format: "richtext"` — no such format in engine source
- Slider/range input — no native support; use number or dropdown
- Multi-step/wizard settings — not supported in Salla theme editor
- Icon picker — no native support; use dropdown with icon class names as values

---

## 10. Unsupported Capabilities and Alternatives

| Desired | Unsupported reason | Alternative |
|---|---|---|
| Font selector for heading/body | Engine provides `features: ["fonts"]` natively — but it's a Salla store setting, not a theme field | Leave to engine; note in documentation |
| Per-block animation speed | No number-range slider widget | Use dropdown: slow/default/fast |
| Gradient overlay editor | No gradient format | Per-slide solid color + opacity |
| Grid column count on mobile | Responsive CSS; no breakpoint-aware settings | Hardcode 2-col mobile, let merchant pick desktop |
| RTL/LTR per-block override | Locale is page-global, not per-block | Not needed; engine handles locale |
| Background video | No video format for settings backgrounds | Use Hero block which already supports YouTube |
| Advanced mega-menu templates | Engine `mega-menu` feature already provides layout | No action needed |

---

## 11. Technical Impact Assessment

### 11.1 CSS architecture

All proposed settings map to either:
- **CSS custom properties** on `:root` via `FormeTokens` (G1–G4, H1, F1) — zero layout risk
- **Body class toggles** via `ThemeLayout` (G1 dark mode, G4 no-animate, PC1–PC2, SBC3) — existing pattern, zero risk
- **Component-level CSS class** on the block wrapper (SBC2, NA3 background) — existing pattern
- **Props to existing components** (NA1 source, NA4 columns, NA5 progress bar) — no SCSS changes needed

None of the P0/P1 proposals require new React hooks, engine forks, or third-party dependencies.

### 11.2 SSR compatibility

All CSS-variable and body-class approaches are SSR-safe:
- `FormeTokens` already renders to `<style id="forme-tokens">` in the server HTML
- Body classes set via `useEffect` (client-only) are acceptable for style toggles
- For `forme_default_scheme`: must render as a body class in SSR to avoid FOUC (flash of unstyled content); ThemeLayout needs to read it server-side

**Risk:** `forme_default_scheme` requires the body class to be set server-side, not in `useEffect`. This requires reading the setting during SSR — the same pattern as the existing `mobile_bottom_nav` body class handling.

### 11.3 Backward compatibility

All proposed settings have explicit defaults that match the current hardcoded behavior. A store using the current theme will see zero visual change after the settings are added, because the default values produce the same CSS output as today.

The only backward-compatibility concern is **NA1 (`product_source`)**: the new dropdown must co-exist with the existing `products` entity picker. The component must keep reading `data.products` as a fallback for stores that have already configured the entity picker.

**Migration strategy:** Keep the existing `products` field. If `product_source` is set, it takes precedence. If it's empty/unset, fall back to `data.products?.source` (current behavior). No existing merchant configuration is broken.

### 11.4 RTL/LTR

All proposed CSS tokens and class-based settings are direction-agnostic. The `forme_border_radius` dropdown maps to `--forme-radius` which is already used without direction dependency. No new RTL rules needed.

### 11.5 Accessibility

- `forme_animations: false` body class must NOT disable native browser focus rings or `prefers-reduced-motion` media query behavior — only theme-defined CSS transitions.
- `forme_default_scheme: dark` must still produce compliant contrast — the WCAG validation in `formePalette.ts` already handles this for all 6 presets.
- `hero_height: compact` at 70vh must still accommodate the full text + CTA content without overflow.

### 11.6 Performance

None of the proposed settings introduce new JavaScript bundles, API calls, or render-blocking resources. CSS custom property changes are off the critical path.

### 11.7 Multiple block instances

SBC and New Arrivals settings are component-level (per-block in `twilight.json` `components`). Multiple instances on the same page correctly use independent settings.

---

## 12. Backward Compatibility and Migration

| Setting | Breaking change | Migration |
|---|---|---|
| All new global settings (G1–G4, H1, F1) | None — defaults reproduce current behavior | No migration needed |
| `slides.image_position` (HE1) | None — default `center` is current behavior | No migration needed |
| `hero_height` (HE2) | None — default `default` = current 100vh | No migration needed |
| `max_cards` SBC (SBC1) | None — default `5` = current behavior | No migration needed |
| `product_source` New Arrivals (NA1) | None — `latest` default + `products` field fallback | Existing blocks continue to work |
| `section_bg` New Arrivals (NA3) | None — default `alt` = current `--forme-alt` background | No migration needed |
| `desktop_columns` New Arrivals (NA4) | None — default `4` = current 4-up behavior | No migration needed |

**No schema migrations needed.** New settings with defaults equal to current hardcoded behavior are non-breaking by design.

---

## 13. Recommended Implementation Phases

### Phase A — Global and infrastructure settings (P0 + core P1)

**Prerequisite:** Approve G1–G4, H1, F1 from this document.

1. Add G1 (`forme_default_scheme`) to `twilight.json` and `ThemeLayout` — set body class server-side
2. Add G2 (`forme_border_radius`) to `twilight.json` and `FormeTokens` — sets `--forme-radius`
3. Add G3 (`forme_section_spacing`) to `twilight.json` and `FormeTokens` — sets `--forme-section`
4. Add G4 (`forme_animations`) to `twilight.json` and `ThemeLayout` — sets `no-animate` body class with CSS override
5. Add H1 (`header_logo_width`) to `twilight.json` and `FormeTokens` — sets `--forme-logo-max-width`
6. Add F1 (`footer_show_watermark`) to `twilight.json` and `Footer.tsx`

**Estimated complexity:** 1–2 days. All are single-setting / single-file changes.
**Tests needed:** 1 unit test per new setting in `ThemeLayout.test.tsx` / `FormeTokens.test.tsx`.

### Phase B — New Arrivals P0/P1

**Prerequisite:** Approve NA1–NA4 from this document.

1. Add `product_source` dropdown field to `twilight.json` for `forme-new-arrivals`
2. Update `NewArrivals.tsx` to read `product_source`, fallback to `products.source`
3. Add `product_category` conditional entities field
4. Update `NewArrivals.tsx` to pass `sourceValue` from `product_category`
5. Add `desktop_columns` dropdown and map to CSS variable
6. Add `section_bg` dropdown and toggle CSS class
7. Add `NA5` (`show_progress_bar`)
8. Apply the same `product_source` fix to `ProductsSlider.tsx` (`home.slider-products-with-header`) — PS1

**Estimated complexity:** 1–2 days. Main complexity is NA1/PS1 backward compatibility.
**Tests needed:** Extend `NewArrivals.test.tsx` for new source/column behaviors.

### Phase C — Shop by Category P1

**Prerequisite:** Approve SBC1–SBC3 from this document.

1. Add `max_cards` dropdown → component reads and slices
2. Add `section_bg` dropdown → CSS class toggle
3. Add `show_hover_effects` switch → CSS class toggle
4. Add `show_product_count` switch → component conditional render

**Estimated complexity:** Half a day.
**Tests needed:** Extend `ShopByCategory.test.tsx`.

### Phase D — Hero P1

**Prerequisite:** Approve HE1–HE2 from this document.

1. Add `slides.image_position` to the Hero slides collection
2. Update `HeroBlock.tsx` to apply `object-position` based on the selection
3. Add `hero_height` global field → `FormeTokens` sets `--hero-height`
4. Update `hero.scss` to use `--hero-height`

**Estimated complexity:** Half a day.
**Tests needed:** 2 new Hero component tests.

### Phase E — P2 settings (optional, deferred)

PC1, PC2, SBC4, NA5, HE3 — implement after Phase A–D and browser QA.

---

## 14. Estimated Implementation Complexity

| Phase | Settings | Estimated effort | Risk |
|---|---|---|---|
| A — Global tokens | 6 settings (G1–G4, H1, F1) | 1–2 days | Low |
| B — New Arrivals + ProductsSlider | 7 settings (NA1–NA5, PS1) | 1–2 days | Medium (NA1/PS1 backward compat) |
| C — Shop by Category | 4 settings (SBC1–SBC4) | 0.5 days | Low |
| D — Hero | 2 settings (HE1, HE2) | 0.5 days | Low |
| E — P2 optional | 5 settings | 0.5 days | Low |
| **Total P0+P1** | **16 settings** | **~4–5 days** | Low–medium |
| **Total including P2** | **22 settings** | **~5–6 days** | Low–medium |

---

## 15. QA and Acceptance Criteria

For each implemented setting:

1. **twilight.json validation:** `pnpm check:manifest` 0 errors after addition
2. **TypeScript:** `pnpm typecheck` 0 errors
3. **Unit tests:** at least 1 test per new setting verifying default and non-default values
4. **Build:** `pnpm build` clean
5. **Browser — theme editor:** Setting appears in editor with correct label, type, and conditional logic
6. **Browser — storefront:** Setting change is reflected immediately in the preview
7. **Browser — RTL:** Arabic direction unaffected
8. **Browser — dark mode:** Dark scheme unaffected
9. **Browser — responsive:** No new overflow at 320–1920px
10. **Browser — reduced motion:** `prefers-reduced-motion` media query still respected even with `forme_animations: true`

---

## 16. Decisions Requiring Approval

The following questions need your decision before implementation begins:

| # | Decision | Options | Recommendation |
|---|---|---|---|
| D1 | **Global dark mode default (G1):** should it be a simple light/dark toggle, or should it also control the topnav and footer schemes together? | (a) Single "default scheme" that also overrides `topnav_is_dark` / `footer_is_dark` · (b) Independent of topnav/footer schemes | **(b)** — keep them independent; a dark topnav + light body is a common fashion store pattern |
| D2 | **New Arrivals product source (NA1):** deprecate the existing `products` entity picker in favor of the new source dropdown, or keep both? | (a) Replace entity picker with dropdown + category filter · (b) Keep both (entity picker + source dropdown) | **(a)** — cleaner UX; backward compatibility maintained via code fallback |
| D3 | **Border radius (G2):** named dropdown (sharp/subtle/rounded/pill) vs. number input (0–24px)? | (a) Named dropdown · (b) Number input | **(a)** — number input risks invalid layouts; named options are designer-approved |
| D4 | **Section spacing (G3):** apply to ALL sections globally, or only to FORME custom blocks? | (a) Sets `--forme-section` globally affecting all blocks · (b) Only affects FORME blocks (Hero, SBC, New Arrivals) | **(a)** — global is simpler; (b) would require per-block CSS overrides |
| D5 | **Implement Phase E (P2 settings) before or after Marketplace submission?** | (a) Before submission · (b) After | **(b)** — P2 settings are optional; focus P0/P1 for submission readiness |
| D6 | **Shop by Category section background (SBC2):** offer only `default/alt` (the two FORME palette backgrounds), or add a full custom color picker? | (a) Two-option dropdown · (b) Color picker | **(a)** — color picker risks clashing with the category card overlay; palette-consistent options are safer |
| D7 | **Hero height (HE2):** named dropdown (compact/default/tall) vs. percentage or vh number input? | (a) Named dropdown · (b) Number input (40–120vh) | **(a)** — named options prevent invalid inputs that break the transparent-header overlap |
| D8 | **ProductsSlider (PS1) product_source:** should this be in Phase B alongside New Arrivals, or deferred to a later phase? | (a) Phase B — same fix pattern, low marginal effort · (b) Phase C/D — ship New Arrivals fix first, test it, then apply the same pattern | **(a)** — identical code pattern to NA1; doing both at once is negligible extra cost |
| D9 | **Blog background (BL1):** replace `background_color` free-form field with the palette-linked dropdown, or leave the free-form field available as an override? | (a) Replace — cleaner, palette-consistent · (b) Add `section_bg` as a new field and fall back to `background_color` for stores that already set it | **(b)** — backward-compatible; existing merchant configs preserved |

---

## Appendix A: Complete Proposed Settings Reference

### A1. Summary count

| Category | Existing | Proposed P0 | Proposed P1 | Proposed P2 | Total proposed |
|---|---|---|---|---|---|
| Global | 33 | 1 | 4 | 0 | 5 |
| Header | (included in global) | 0 | 1 | 0 | 1 |
| Footer | (included in global) | 0 | 1 | 0 | 1 |
| Product card | (included in global) | 0 | 0 | 2 | 2 |
| Hero (component) | 10 global + 23 per-slide | 0 | 2 | 1 | 3 |
| Shop by Category | 4 | 0 | 3 | 1 | 4 |
| New Arrivals | 5 | 1 | 4 | 1 | 6 |
| ProductsSlider (slider-products-with-header) | 5 | 0 | 1 | 0 | 1 |
| Blog | 4 | 0 | 0 | 1 | 1 |
| Other 9 blocks | adequate | 0 | 0 | 0 | 0 |
| **Total** | **~120** | **2** | **16** | **6** | **24** |

### A2. Full proposed twilight.json field IDs

```
# New global settings
forme_default_scheme          P0  dropdown  light|dark
forme_border_radius           P1  dropdown  sharp|subtle|rounded|pill
forme_section_spacing         P1  dropdown  compact|default|airy
forme_animations              P1  boolean

# New header setting
header_logo_width             P1  dropdown  small|medium|default|large

# New footer setting
footer_show_watermark         P1  boolean

# New product card settings
product_card_hover_zoom       P2  boolean
product_card_sale_badge       P2  boolean

# New Hero settings (component fields)
hero_height                   P1  dropdown  compact|default|tall
hero_pause_on_hover           P2  boolean
slides.image_position         P1  dropdown  center|top|bottom  (sub-field of slides collection)

# New Shop by Category settings (component fields)
max_cards                     P1  dropdown  2|3|4|5
section_bg                    P1  dropdown  default|alt
show_hover_effects             P1  boolean
show_product_count            P2  boolean

# New New Arrivals settings (component fields)
product_source                P0  dropdown  latest|sales|top-rated|selected
product_category              P1  entities  source:categories (conditional on product_source=categories)
section_bg                    P1  dropdown  alt|default
desktop_columns               P1  dropdown  3|4|5
show_progress_bar             P2  boolean

# New ProductsSlider (slider-products-with-header) settings
product_source                P1  dropdown  latest|sales|top-rated|selected  (same pattern as NA1)

# New Blog settings
section_bg                    P2  dropdown  default|alt  (replaces free-form background_color)
```

---

*End of audit. This document is planning-only. Awaiting review and approval before any implementation begins.*
