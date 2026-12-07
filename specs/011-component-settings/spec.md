# Feature Specification: 011 — Component Settings

**Feature Branch**: `001-storefront-foundation`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Add configurable block-level settings to Hero Carousel, ShopByCategory, and NewArrivals home blocks — approved interactively."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Hero Height Control (Priority: P1)

A merchant wants their storefront hero to look right on every device. Currently the hero height is determined by a fixed aspect-ratio formula (16:9 clamp, capped at 880px), not a full-viewport height. Some stores want a "medium" or "compact" hero so shoppers see products below the fold without scrolling far; others want a true full-viewport experience.

**Why this priority**: Visual impact — the hero is the first element every visitor sees. Wrong height breaks the first impression and harms conversions.

**Independent Test**: Merchant sets `hero_height_desktop` to "medium" and `hero_height_mobile` to "compact" in the theme editor → saves → opens the storefront → hero is shorter than full-screen on the right device without breaking text, overlays, or header transparency.

**Acceptance Scenarios**:

1. **Given** `hero_height_desktop: original` (default), **When** the page loads on a ≥ 1024px screen, **Then** the hero uses the existing clamp formula — no visual regression from current behavior.
2. **Given** `hero_height_desktop: medium`, **When** the page loads on desktop, **Then** the hero height is ~75vh with the content still vertically centered.
3. **Given** `hero_height_desktop: full`, **When** the page loads on desktop, **Then** the hero genuinely fills the available viewport area (100dvh).
4. **Given** `hero_height_mobile: compact`, **When** the page loads on a < 1024px screen, **Then** the hero height is 55svh — browser chrome does not cause content overflow.
5. **Given** `hero_header_overlap: true` and any height, **When** the hero renders, **Then** the transparent header still overlaps the hero correctly.

---

### User Story 2 — Hero Mobile Content Alignment (Priority: P1)

Merchants set a desktop text alignment per slide (`start` or `end`), but on mobile the layout falls back to whatever the CSS hard-codes. Some stores need centered copy on mobile for a cleaner look; others need start-aligned.

**Why this priority**: Mobile traffic is dominant; misaligned copy on small screens is a common UX complaint.

**Independent Test**: Set `hero_mobile_align: center` → open on a mobile-width viewport → slide copy (eyebrow, title, subtitle, CTAs) is horizontally centered, RTL and LTR both correct.

**Acceptance Scenarios**:

1. **Given** `hero_mobile_align: start` (default), **When** viewed on mobile, **Then** content alignment inherits the slide's desktop `align` value — no visual change from today.
2. **Given** `hero_mobile_align: center`, **When** viewed on mobile, **Then** all copy blocks are centered regardless of desktop align.
3. **Given** an RTL store and `hero_mobile_align: end`, **When** viewed on mobile, **Then** copy aligns to the inline-end (left in RTL) — logical direction respected.

---

### User Story 3 — Secondary CTA Style (Priority: P2)

The second CTA button on a Hero slide is styled as an outline by default. Some merchants want it solid (matches the primary) or as a plain text link for a more minimal look.

**Why this priority**: CTAs are conversion drivers. Brand identity often dictates button style.

**Independent Test**: Set `hero_cta2_style: solid` → open the hero slide with a secondary CTA → the button is filled (solid background), not outlined, and respects per-slide `cta2_bg` / `cta2_color` overrides.

**Acceptance Scenarios**:

1. **Given** `hero_cta2_style: outline` (default), **When** the slide has a secondary CTA, **Then** the button renders with a border and no background fill — identical to current behavior.
2. **Given** `hero_cta2_style: solid`, **When** the slide has `cta2_bg: null`, **Then** the button uses the accent color as background.
3. **Given** `hero_cta2_style: text-link`, **When** the slide has a secondary CTA, **Then** the button renders without border or background — inline link style.
4. **Given** any style and a per-slide `cta2_bg: #FF0000`, **When** the slide renders, **Then** the per-slide color still overrides the style's default background.

---

### User Story 4 — Hero Image Focal Point (Priority: P2)

Merchants upload landscape-format images for the hero. On mobile, `object-fit: cover` crops from the center, cutting off faces, text, or key product detail on the sides or top/bottom.

**Why this priority**: Incorrect image cropping damages the brand feel and may hide the focal product entirely on mobile.

**Independent Test**: Set slide `desktop_focal: top-left` and `mobile_focal: center` → open on both viewports → image displays with the focal area visible, not cropped off.

**Acceptance Scenarios**:

1. **Given** no focal point settings (default), **When** the hero renders, **Then** `object-position: center center` is used — identical to current behavior.
2. **Given** `desktop_focal: top-left`, **When** viewed on desktop, **Then** the image is anchored to the physical top-left corner regardless of text direction.
3. **Given** `mobile_focal: inherit-desktop` (default), **When** viewed on mobile, **Then** the mobile image uses the same focal as the desktop setting via CSS variable cascade.
4. **Given** `mobile_focal: bottom-center`, **When** viewed on mobile, **Then** the mobile image is pinned to the bottom-center regardless of desktop setting.
5. **Given** RTL layout and `desktop_focal: top-right`, **When** viewed on desktop, **Then** the image anchors to the physical top-right corner — same as LTR (focal is direction-neutral).

---

### User Story 5 — ShopByCategory Image Fit (Priority: P1)

Category images come in many formats. With `object-fit: cover` (current default), portrait or illustrated images get cropped and distorted. Merchants with artistic category banners need `contain` mode.

**Why this priority**: Visual integrity of category tiles directly affects click-through rate.

**Independent Test**: Set `sbc_image_fit: contain` → open the storefront → category card images are shown in full without cropping, letterboxed if needed.

**Acceptance Scenarios**:

1. **Given** `sbc_image_fit: cover` (default), **When** ShopByCategory renders, **Then** images fill their card frame — no visual regression.
2. **Given** `sbc_image_fit: contain`, **When** a portrait category image renders, **Then** the full image is visible inside the frame with no cropping.

---

### User Story 6 — ShopByCategory Product Count Visibility (Priority: P2)

Some merchants display categories with no product counts (or categories that are manually curated), making "0 منتج" meaningless noise. Others want to suppress the count entirely for a cleaner UI.

**Why this priority**: UI clutter is a reported pain point; this is a simple boolean fix.

**Independent Test**: Set `sbc_show_count: false` → open the storefront → no product-count text under category names, no empty space left behind.

**Acceptance Scenarios**:

1. **Given** `sbc_show_count: true` (default), **When** ShopByCategory renders, **Then** each category shows its product count if > 0 — no visual regression.
2. **Given** `sbc_show_count: false`, **When** ShopByCategory renders, **Then** no product-count text is rendered under any category name.

---

### User Story 7 — ShopByCategory Section Scheme (Priority: P2)

ShopByCategory uses `var(--forme-bg)` for its background (inherits the global scheme). Some stores want this section to always appear dark regardless of the global scheme (e.g., a fashion store wanting a dark editorial feel for categories while keeping the rest of the page light).

**Why this priority**: Section-level color control is a proven UX pattern already in the header and footer; merchants expect it here too.

**Independent Test**: Global scheme = light, `sbc_scheme: dark` → ShopByCategory renders with dark background and light text; the sections above and below remain in the light scheme.

**Acceptance Scenarios**:

1. **Given** `sbc_scheme: inherit` (default), **When** ShopByCategory renders, **Then** it uses the page's active scheme — no visual regression.
2. **Given** `sbc_scheme: dark` and global scheme = light, **When** ShopByCategory renders, **Then** the block has the dark scheme applied locally.
3. **Given** `sbc_scheme: light` and global scheme = dark, **When** ShopByCategory renders, **Then** the block has the light scheme applied locally.

---

### User Story 8 — NewArrivals Desktop Columns (Priority: P1)

The NewArrivals carousel shows 3 cards per viewport on desktop. Stores with many narrow-image products (books, album covers, apparel) prefer 4 columns to show more without scrolling.

**Why this priority**: Dense product display increases browsable surface; a common e-commerce pattern.

**Independent Test**: Set `na_columns: 4` → open on a 1280px viewport → 4 product cards are visible simultaneously in the carousel, without overflow.

**Acceptance Scenarios**:

1. **Given** `na_columns: 3` (default), **When** NewArrivals renders on desktop, **Then** 3 cards are visible per viewport — no visual regression.
2. **Given** `na_columns: 4`, **When** NewArrivals renders on a wide desktop viewport, **Then** 4 cards are visible simultaneously.
3. **Given** `na_columns: 4`, **When** viewed on mobile (< 768px), **Then** column setting has no effect; mobile shows the standard 1.3-card peek layout.

---

### User Story 9 — NewArrivals Section Scheme (Priority: P2)

Same rationale as ShopByCategory (US7). NewArrivals uses `--forme-alt` background. Merchants want independent dark/light control per section.

**Why this priority**: Consistent with the section-scheme pattern from spec 010 and US7.

**Independent Test**: `na_scheme: dark` with global light → NewArrivals renders with the dark scheme applied to its wrapper element only.

**Acceptance Scenarios**:

1. **Given** `na_scheme: inherit` (default), **When** NewArrivals renders, **Then** it uses the page's active scheme — no visual regression.
2. **Given** `na_scheme: dark` and global = light, **When** NewArrivals renders, **Then** the block uses the dark scheme.

---

### User Story 10 — NewArrivals Card Image Ratio Override (Priority: P3)

The global `product_card_img_ratio` setting applies to all cards site-wide. NewArrivals surfaces the latest products, which may have a different aspect ratio than the merchant's main catalogue. A per-block override avoids distorting "latest" products just to match the global setting.

**Why this priority**: Useful but not blocking; the global setting usually works. P3.

**Independent Test**: Global ratio = square, `na_card_img_ratio: portrait` → NewArrivals cards render with portrait (3:4) images; product listing pages still use square.

**Acceptance Scenarios**:

1. **Given** `na_card_img_ratio: inherit-global` (default), **When** NewArrivals renders, **Then** card images use the global ratio — no visual regression.
2. **Given** `na_card_img_ratio: portrait` and global = square, **When** NewArrivals renders, **Then** card images in this block use the portrait ratio.

---

### Edge Cases

- **Hero with 1 slide and compact height**: No carousel UI; compact height still applies correctly.
- **Hero focal point on mobile image**: When a slide has a separate `mobile_image`, the mobile focal applies to that image, not the desktop one.
- **ShopByCategory with 2 categories**: The asymmetric grid CSS (`forme-sbc__grid--2`) must still work correctly with `contain` image fit.
- **NewArrivals with fewer products than columns**: If the store has only 2 products and `na_columns: 4`, the carousel renders with 2 cards; no empty-slot artifacts.
- **Scheme override with header overlap**: Hero scheme is set via the header; block-level `sbc_scheme` and `na_scheme` must not conflict with the header's own scheme.
- **RTL + focal point**: Image focal points are physical (left/right/center) — identical behavior in RTL and LTR. Only content alignment (`hero_mobile_align`) uses logical start/end.
- **SVH fallback**: Browsers that do not support `svh` (Chrome < 108) must receive a `vh` fallback via `@supports` or CSS cascade.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Hero Carousel

- **FR-H01**: The block MUST expose a `hero_height_desktop` dropdown with values: `original` (default, existing clamp formula) | `compact` (60vh) | `medium` (75vh) | `full` (100dvh, genuinely fills the viewport). `original` preserves the current appearance with no change.
- **FR-H02**: The block MUST expose a `hero_height_mobile` dropdown with the same four values, applied only on viewports < 1024px. Mobile `compact` uses 55svh; `medium` 70svh; `full` 100dvh.
- **FR-H03**: Mobile heights MUST use `svh` units with a `vh` fallback for browsers without svh support.
- **FR-H04**: The block MUST expose a `hero_mobile_align` dropdown (start | center | end) controlling horizontal text alignment on mobile only. Default `start` inherits the per-slide desktop align — no visual regression.
- **FR-H05**: `hero_mobile_align` values MUST map to logical CSS properties (not physical left/right).
- **FR-H06**: The block MUST expose a `hero_cta2_style` dropdown (outline | solid | text-link) applied as a modifier class to the secondary CTA. Default `outline` preserves current appearance.
- **FR-H07**: Per-slide `cta2_bg` and `cta2_color` overrides MUST continue to work regardless of `hero_cta2_style`.
- **FR-H08**: Each slide MUST expose `desktop_focal` and `mobile_focal` dropdowns with 9 physical positional presets (top-left | top-center | top-right | center-left | center | center-right | bottom-left | bottom-center | bottom-right). `mobile_focal` has an additional `inherit-desktop` option (default).
- **FR-H09**: Focal presets MUST map to physical CSS `object-position` values via CSS custom properties (`--focal-x`, `--focal-y`) set as inline styles on the slide element. Exactly 2 SCSS rules: one for desktop, one for mobile. Focal behavior is direction-neutral (identical in RTL and LTR).
- **FR-H10**: When a slide has a `mobile_image`, the mobile focal point MUST apply to that image element, not the desktop image.
- **FR-H11**: All new Hero settings MUST have backward-compatible defaults: existing stored configurations without the new keys MUST render identically to today.

#### ShopByCategory

- **FR-S01**: The block MUST expose an `sbc_image_fit` dropdown (cover | contain, default: cover). Applied as a CSS modifier on `.forme-sbc__img`.
- **FR-S02**: `sbc_image_fit: contain` MUST display the full category image without cropping, centered within its frame.
- **FR-S03**: The block MUST expose an `sbc_show_count` boolean (default: true). When false, the product-count meta line is not rendered; no empty space remains.
- **FR-S04**: The block MUST expose an `sbc_scheme` dropdown (inherit | light | dark, default: inherit) applied via `.forme-scheme-light` / `.forme-scheme-dark` on the block root element. MUST reuse `resolveScheme()` from `formePalette.ts`.
- **FR-S05**: The block MUST expose an `sbc_layout` dropdown (asymmetric | uniform | carousel, default: asymmetric). `asymmetric` preserves the current bespoke grid. `uniform` renders a uniform CSS grid. `carousel` renders categories in a `ScrollCarousel`.
- **FR-S06**: When `sbc_layout: uniform`, the block MUST expose `sbc_columns_desktop` dropdown (2 | 3 | 4 | 5, default: 3). Applied via `--sbc-cols` CSS custom property on the block wrapper. `sbc_columns_desktop` MUST be hidden when layout is not `uniform`.
- **FR-S07**: The block MUST expose `sbc_mobile_layout` dropdown (carousel | grid, default: carousel) controlling mobile layout independently. Applies at viewports < 768px.
- **FR-S08**: The block MUST expose `sbc_bg_color` optional color. When set, applies as `--sbc-bg` CSS custom property on the block wrapper; overrides the inherited background.
- **FR-S09**: The block MUST expose `sbc_heading_color` optional color. Applied as `--sbc-heading-color` on the block wrapper; overrides heading text color.
- **FR-S10**: The block MUST expose `sbc_text_color` optional color. Applied as `--sbc-text-color` on the block wrapper; overrides category name and meta text.
- **FR-S11**: The block MUST expose `sbc_spacing` dropdown (inherit | compact | default | spacious, default: inherit). When non-inherit, applies a `--sbc-section` CSS custom property that overrides the global `--forme-section` for this block's padding only.
- **FR-S12**: The block MUST expose `sbc_radius` dropdown (inherit | sharp | subtle | soft | rounded | extra-rounded, default: inherit). When non-inherit, applies `--sbc-radius` CSS custom property overriding `--forme-radius` for card corners only.

#### NewArrivals

- **FR-N01**: The block MUST expose an `na_layout` dropdown (carousel | grid, default: carousel). `carousel` uses `ScrollCarousel`; `grid` uses a CSS grid layout.
- **FR-N02**: The block MUST expose an `na_columns_desktop` dropdown (2 | 3 | 4 | 5, default: 3) controlling visible cards per viewport on desktop (≥ 1024px). Applied via `--na-cols` CSS custom property. *(Replaces and extends the former `na_columns` 3/4 setting.)*
- **FR-N03**: The block MUST expose an `na_columns_tablet` dropdown (2 | 3, default: 2) for 768px–1023px viewports. Applied via `--na-cols-tablet` CSS custom property.
- **FR-N04**: The block MUST expose an `na_columns_mobile` dropdown (1 | 2, default: 1) for viewports < 768px. Applied via `--na-cols-mobile` CSS custom property.
- **FR-N05**: The block MUST expose an `na_autoplay` boolean (default: false). When true and `na_layout: carousel`, the ScrollCarousel auto-advances. When `na_layout: grid`, this setting has no effect.
- **FR-N06**: The block MUST expose an `na_scheme` dropdown (inherit | light | dark, default: inherit). Same implementation pattern as `sbc_scheme`.
- **FR-N07**: The block MUST expose an `na_card_img_ratio` dropdown (inherit-global | auto | square | portrait | landscape, default: inherit-global). When `inherit-global`, the global `product_card_img_ratio` theme setting applies. Override uses `forme-na--ratio-*` class (see research.md §RES-03).
- **FR-N08**: The block MUST expose `na_bg_color` optional color. Applied as `--na-bg` CSS custom property on the block wrapper.
- **FR-N09**: The block MUST expose `na_heading_color` optional color. Applied as `--na-heading-color` on the block wrapper.
- **FR-N10**: The block MUST expose `na_description_color` optional color (eyebrow/subtitle). Applied as `--na-description-color` on the block wrapper.
- **FR-N11**: The block MUST expose `na_spacing` dropdown (inherit | compact | default | spacious, default: inherit). When non-inherit, applies `--na-section` CSS custom property overriding the global section spacing for this block only.
- **FR-N12**: When `display_all_url` is empty and the product source has a canonical destination (e.g., `categories` → category page; `latest`/`best_selling`/`sales` → `/products`), the View All CTA MUST automatically link to that destination. No new setting required — component logic.
- **FR-N13**: Carousel arrows, pagination dots (mobile), and scroll-progress bar are provided by `ScrollCarousel` and MUST remain functional regardless of `na_columns_desktop` or `na_layout` values.

#### Cross-cutting

- **FR-C01**: All new dropdown settings in `twilight.json` MUST use the `items` / `dropdown-list` format consistent with existing block settings.
- **FR-C02**: All new boolean settings MUST use the `boolean` / `switch` format.
- **FR-C03**: All Arabic labels and descriptions MUST be provided; English-only fields are not acceptable.
- **FR-C04**: `pnpm check:manifest` MUST report 0 errors after all twilight.json changes.
- **FR-C05**: The global G4 animation kill-switch (`forme_animations: false`) MUST continue to work for the Hero — new settings MUST NOT bypass the existing `animateEnabled` logic.

### Key Entities

- **HeroBlock settings** (`data` prop): `hero_height_desktop`, `hero_height_mobile`, `hero_mobile_align`, `hero_cta2_style` (block-level). `slides[].desktop_focal`, `slides[].mobile_focal` (per-slide). `HeroSlide` interface MUST add `desktop_focal?: string`, `mobile_focal?: string`.
- **ShopByCategory settings** (`data` prop): `sbc_image_fit`, `sbc_show_count`, `sbc_scheme`, `sbc_layout`, `sbc_columns_desktop`, `sbc_mobile_layout`, `sbc_bg_color`, `sbc_heading_color`, `sbc_text_color`, `sbc_spacing`, `sbc_radius`.
- **NewArrivals settings** (`data` prop): `na_layout`, `na_columns_desktop`, `na_columns_tablet`, `na_columns_mobile`, `na_autoplay`, `na_scheme`, `na_card_img_ratio`, `na_bg_color`, `na_heading_color`, `na_description_color`, `na_spacing`.
- **resolveScheme()**: Existing utility in `app/lib/formePalette.ts`; reused for all scheme settings.
- **ProductsListSource**: Official engine type. Supported sources for homepage blocks: `latest`, `best_selling`, `sales`, `top-rated`, `categories`, `selected`, `brands`, `tags`, `offers`. Contextual sources (`recently`, `wishlist`, `related`, `search`, `reorder`) are unsuitable for homepage blocks and excluded.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A merchant can configure any of the new settings in the theme editor without reading documentation — labels and descriptions are self-explanatory in Arabic.
- **SC-002**: Existing stores with no new settings configured render identically to today (zero visual regression). Verified by comparing before/after screenshots and running the full test suite.
- **SC-003**: All new settings are reflected in the storefront within one page reload after saving.
- **SC-004**: `pnpm test` passes with ≥ 1 unit test per new functional setting (29 new settings → ≥ 29 new tests).
- **SC-005**: RTL and LTR storefronts display focal points, text alignment, and scheme overrides correctly — verified in both directions.
- **SC-006**: Mobile heights do not trigger browser-chrome overflow on iOS Safari (svh/dvh units used for mobile compact/medium/full).
- **SC-007**: `pnpm typecheck` and `pnpm build` pass with zero errors after all changes.
- **SC-008**: SBC layout variants (asymmetric/uniform/carousel) render all supported category counts (2–5) without visual artifacts or empty slots.
- **SC-009**: NA layout variants (carousel/grid) display the configured column count on desktop/tablet/mobile without overflow.

---

## Assumptions

- Salla's theme engine delivers `items` dropdown fields in block data as either a plain string or `[{value: "..."}]` — the `readChoice()` utility in `formePalette.ts` handles both. New dropdowns will use the same pattern.
- The `resolveScheme()` utility already handles `inherit | light | dark` — no new utility function is needed for scheme settings.
- CSS `svh` unit is supported in all target browsers (Chrome 108+, Firefox 101+, Safari 15.4+). A `vh` fallback via `@supports` or cascade is provided for older browsers.
- Block-level settings in `twilight.json` `components[]` do not require a `pnpm check:manifest` schema update (existing field types: `items`, `boolean`, `string`/`text`/`color`/`image`/`url`, `number`, `collection`, `static` are all used in existing blocks).
- RTL/LTR logical CSS (`start`/`end`) is supported in the target browser set.
- `ScrollCarousel` in NewArrivals accepts a column-count modifier class externally without internal changes — or the component is updated to accept a `columns` prop.
- The `ProductCard` component accepts a `layout` and `imgRatio` prop override at the call site.
