# FORME design checklist (gate G6, SC-010)

**Source**: `../react_theme_salla/src/styles.css`, `src/product.css`, `src/components/*.jsx`
(FORME reference), read 2026-12-03. Values are the reference's; adaptations required by Salla
data or the spec are marked **Adapt**.

**How to use**: at T069 (quickstart V10), check every item for each element at `/ar` and `/en`,
desktop (1440 px) and phone (390 px), with a screenshot, and note the visible difference from the
starter. An item passes only when it holds in all four combinations. This file is filled in
at validation time; unchecked items here are not a failure before T069.

Elements: **H** header · **A** announcement bar · **M** mega menu · **N** mobile menu ·
**F** footer · **C** product card.

## 1. Foundation (all elements)

- [ ] Colours come only from semantic tokens (`--forme-*`); no raw hex in component SCSS.
- [ ] Light and dark section schemes follow the reference token roles (bg, alt, text, muted,
      accent, accent-hover, on-accent, accent-text, focus, sale, on-sale, error).
- [ ] Corner radius 2 px (`--r`) on buttons, inputs, size chips, badges 0 px.
- [ ] Page gutter 48 px desktop; max content width 1440 px; reduced gutter on phones per the
      reference's phone container rules (≤ 640 px).
- [ ] Hairlines: 1 px `--line` / `--line-strong` roles for borders and dividers.
- [ ] **Adapt** Fonts: the merchant's `--font-main` everywhere (decision Q3). FORME character
      comes from scale, weight, tracking and case below, not from Archivo / Instrument Sans.
- [ ] Display style: weight 600, tight tracking (−0.03 em), line-height ≈ 1.0 in English;
      in Arabic tracking 0 and line-height ≈ 1.12 (reference `[dir=rtl]` rule).
- [ ] Section heading (`.h2`): 44 px desktop, weight 600, tracking −0.028 em, line-height 1.02;
      Arabic tracking 0.
- [ ] Eyebrow / label style: 12 px, weight 600, tracking 0.14 em, uppercase in English; tracking
      0 and no case change in Arabic.
- [ ] Body lede: 17 px, line-height 1.6, muted colour.
- [ ] Focus: 2 px outline in the focus token, 3 px offset, on every interactive element
      (`:focus-visible`).
- [ ] Motion: easing `cubic-bezier(.2,.7,.1,1)`; durations 0.2–0.4 s for UI; all transitions
      only under `prefers-reduced-motion: no-preference`.

## 2. Buttons and links (H, A, M, N, F, C)

- [ ] Primary button: min-height 52 px, padding-inline 30 px, 13 px, weight 600, tracking
      0.1 em uppercase (Arabic: tracking 0), accent background, on-accent text, accent-hover.
- [ ] Outline button: 1 px border, transparent fill; hover fills.
- [ ] Underline link (`.link-u`): 13 px uppercase, 1 px underline that retracts on hover.
- [ ] Icon button: 44 × 44 px hit area, round, 10 % current-colour hover wash.
- [ ] Circle arrow button: 48 × 48 px, 1 px strong border, fills on hover; arrows mirror in RTL.

## 3. Announcement bar (A)

- [ ] Full-width bar above the header; message centred, 12.5 px, tracking 0.04 em, single line
      with ellipsis on overflow.
- [ ] Previous / next arrow buttons either side of the message (only with 2+ announcements),
      direction-aware.
- [ ] Dark scheme by default (`announcement_is_dark`); merchant colours override with corrected
      text contrast.
- [ ] **Adapt** The reference's fixed "Help / Find a store / Region" side links are not
      reproduced (spec Assumptions); the close control of Salla announcements is kept (C3).

## 4. Header (H)

- [ ] Height 76 px desktop; bottom hairline when solid.
- [ ] Layout: navigation at inline-start, logo centred, actions at inline-end (desktop).
- [ ] Logo: merchant logo image; when only the store name is shown, display style at 26 px,
      weight 700, tracking 0.18 em (Arabic tracking 0).
- [ ] Nav links: 14 px, weight 500, 44 px tall, 14 px inline padding; 1 px underline grows from
      inline-start on hover and focus.
- [ ] Sale-style emphasis uses the sale token only where the merchant's menu marks it (no
      hard-coded "Sale" item).
- [ ] Solid background (bg token, text token) when sticky / scrolled / hovered / focused / menu
      open; **Adapt** transparent-over-hero state only where a page places the header over imagery
      (home blocks spec), legible in both states (FR-008).
- [ ] Language switch styled as a 36 px pill with 1 px current-colour border, 12 px bold.
- [ ] Wishlist and cart badges: small, tabular figures, width reserved (C4).

## 5. Mega menu (M)

- [ ] Full-width panel under the header bar, bg token, hairlines top and bottom.
- [ ] Opens with opacity + 6 px rise (motion allowed), instant otherwise.
- [ ] Column headings: 12 px uppercase, tracking 0.14 em, muted, weight 600 (Arabic: no tracking).
- [ ] Featured tiles: merchant menu images, cover-cropped, label bottom inline-start on a text
      shadow; image scales slightly on hover (motion allowed).
- [ ] **Adapt** Featured products from the merchant's menu render as FORME product cards.

## 6. Mobile menu (N)

- [ ] Opens from the inline-start edge at every width (C5), bg token, hairline under the header.
- [ ] Top-level links: display style, min-height 60 px rows with hairline separators and a
      direction-aware chevron.
- [ ] Optional two-up featured image tiles from merchant menu images.
- [ ] Footer area: language/currency and account actions, separated by a hairline.
- [ ] Slide/fade from `--drawer-x: -24px` (mirrored in RTL) only with motion allowed.

## 7. Footer (F)

- [ ] Dark scheme by default (`footer_is_dark`), light scheme readable when off.
- [ ] Top row: brand block (logo + description + social icons) then link columns.
- [ ] Column headings in the eyebrow style; links 14 px with underline on hover.
- [ ] Bottom row: copyright slot, payment marks, legal/tax information, separated by a hairline.
- [ ] **Adapt** Region list and newsletter of the reference are not part of the footer (spec
      Assumptions); contacts come from `SallaContacts`.

## 8. Product card (C)

- [ ] Media frame uses the merchant ratio (`product_card_img_ratio`); reference default 4:5.
- [ ] Image covers the frame; hover: main image scales to 1.04 over 1 s (motion allowed,
      pointer devices only). **Adapt** second-image swap only if gate G4 approves bulk images.
- [ ] Badges top inline-start, 22 px tall, 10 px bold uppercase tracking 0.12 em, square corners;
      sale badge uses sale/on-sale tokens.
- [ ] Wishlist: 44 px hit area at top inline-end, 34 px round chip at 90 % bg; active heart in
      sale colour.
- [ ] Info stack, 5 px gaps: category-style eyebrow (10.5 px uppercase, muted) where data exists,
      name 15 px weight 500, price 15 px tabular figures; original price struck through in
      muted 13.5 px.
- [ ] Add control: 44 px tall, accent fill, 12 px uppercase; **Adapt** "Choose options" for
      products with options (G1 outcome); sold-out and notify states styled in the same family.
- [ ] Added confirmation in accent-text colour, 12 px bold uppercase.
- [ ] **Adapt** No inline size chips or colour swatches (C6, G4).

## 9. Bilingual and responsive (all)

- [ ] Arabic: all tracking reset to 0, no uppercase transforms, line-heights per §1.
- [ ] Every arrow, chevron, drawer edge and underline origin mirrors in RTL.
- [ ] Phone (≤ 640 px) and tablet (≤ 1024 px) layouts follow the reference's container rules;
      no horizontal scroll from 320 px.
