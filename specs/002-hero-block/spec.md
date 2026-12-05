---
description: "Feature specification for the FORME Hero home block"
---

# Spec: FORME Hero Block

**Feature**: `002-hero-block`  
**Branch**: `001-storefront-foundation` (delivered with the storefront foundation)  
**Reference**: `hesham0ali/shopify-salla-theme` — `src/dc/Main/Main.view.tsx` `.hero` section,
`public/assets/css/forme-theme.css` `.hero*` rules.

---

## User Story

**US7 — Shoppers see an impactful branded hero on the homepage**

As a shopper arriving at the homepage, I see a full-screen hero that presents the merchant's
featured campaigns as a crossfade carousel. The header sits transparently over the hero image so
the branded photography fills the full viewport from the very top. The slides advance
automatically; a progress-bar row tracks each slide's remaining time and I can tap a bar or the
previous/next arrows to jump freely. All motion respects my system preference.

**Acceptance criteria**

| ID | Criterion |
|---|---|
| AC-01 | Hero occupies the full viewport width and `clamp(640px, 56.25vw, 880px)` height on desktop; `clamp(580px, 100svh − 38px, 760px)` on phones. |
| AC-02 | The sticky header is transparent (white icons) over the hero; it becomes solid once the user scrolls 60px. |
| AC-03 | Each slide shows a background image with a directional gradient scrim; the active slide's image has a 7-second Ken Burns zoom from `scale(1.07)` to `scale(1)`. |
| AC-04 | Slides transition with a 1.1s crossfade. The outgoing slide's image keeps its scale to avoid a jump; the incoming one starts its Ken Burns from scratch. |
| AC-05 | Copy (eyebrow, title, subtitle, CTAs) staggered-enters from `translateY(18px)` with delays 0 / 120 / 220 / 320 ms on the active slide. |
| AC-06 | A progress-bar row shows one 2px track per slide; the active bar fills left-to-right over 7s. |
| AC-07 | A `tabIndex` counter shows the current slide number and total. |
| AC-08 | Previous and Next buttons (`circbtn`) jump slides; they flip direction in RTL. |
| AC-09 | Auto-advance pauses while the mouse is inside the hero or any element is focused inside it, and resumes when focus or hover is removed. |
| AC-10 | With `prefers-reduced-motion: reduce`: no Ken Burns zoom, no crossfade transition, no progress-bar animation, no auto-advance. Navigation still works. |
| AC-11 | Slide 1's image uses `loading="eager" fetchPriority="high"` for LCP; subsequent slides use `loading="lazy"`. |
| AC-12 | The section has `role="region" aria-roledescription="carousel"`; each slide has `role="group" aria-roledescription="slide" aria-label="{n} / {total}"`; inactive slides have `aria-hidden="true"`. |
| AC-13 | If the merchant sets a mobile-specific image, it replaces the desktop image on screens ≤ 640px. |
| AC-14 | An optional secondary CTA button (ghost style) renders beside the primary one. |
| AC-15 | A slide is omitted when no image is set; the block renders nothing if no slides have images. |
| AC-16 | Arabic copy is right-to-left; text alignment, copy position, and navigation arrow direction are all correct in RTL. |

---

## Data model

### Source

A `collection` field in `twilight.json` named `slides`, max 3 items. Each item:

| Field id | format | Required | Description |
|---|---|---|---|
| `slides.image` | `image` | Yes | Full-screen background photo (1920×1080 ideal) |
| `slides.mobile_image` | `image` | No | Phone-specific crop (≤ 640px breakpoint) |
| `slides.eyebrow` | `text` | No | Small label above the title |
| `slides.title` | `textarea` | No | Headline; newlines render as `white-space: pre-line` |
| `slides.subtitle` | `text` | No | Supporting sentence |
| `slides.cta_text` | `text` | No | Primary CTA button label |
| `slides.cta_url` | `url` | No | Primary CTA destination |
| `slides.cta2_text` | `text` | No | Secondary (ghost) CTA label |
| `slides.cta2_url` | `url` | No | Secondary CTA destination |
| `slides.align` | `dropdown-list` | No | Copy position: `start` (default) or `end` |

### In component

The engine provides `data.slides` as an array of objects with the prefix stripped. The
component filters to slides where `image` is set.

---

## Interactions

### Auto-advance
- Each slide shows for 7 s (`--hero-dur: 7s` CSS variable).
- The interval resets whenever the user manually navigates or when the slide becomes active.
- Auto-advance is off when `prefers-reduced-motion: reduce`.
- Paused (but not off) while the hero section is hovered or has keyboard focus inside it.

### Manual navigation
- Clicking a progress-bar button jumps to that slide (immediately, no animation in
  `prefers-reduced-motion`).
- Prev / Next buttons decrement / increment the current index (wraps).
- Left-arrow / right-arrow keyboard events on the control row: same as Prev / Next.

### Header transparency
- CSS `:has(.forme-hero-block)` on the `body` or via `site-header--home` context makes the
  header transparent over the hero. The existing `.site-header--over-hero` variant in
  `header.scss` is activated automatically via CSS selector — no JS interaction with the header.

---

## Responsive states

| Breakpoint | Height | Specific rules |
|---|---|---|
| Desktop `> 640px` | `clamp(640px, 56.25vw, 880px)` | Full image; copy up to 660px wide; nav arrows visible |
| Phone `≤ 640px` | `clamp(580px, 100svh − 38px, 760px)` | Mobile image if set; title 44px fixed; nav arrows hidden; bars fill row |

RTL: copy right-aligned when `align: start` (start = inline-start, right in RTL); nav arrows
reverse direction via `[dir='rtl'] .hero__circbtn svg { transform: scaleX(-1) }`.
