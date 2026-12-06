---
description: "Feature specification for the FORME Story Section home block"
---

# Spec: FORME Story Section Block

**Feature**: `007-story-section`
**Block key**: `forme-story`
**Reference**: `hesham0ali/shopify-salla-theme` — `src/dc/Main/Main.view.tsx` `.story` section,
`public/assets/css/forme-theme.css` `.story*` and `.display` rules.

---

## User Story

**US10 — Shoppers connect with the brand's editorial identity**

As a shopper on the homepage, I see a full-width editorial section that pairs a large portrait
photograph (or video loop) with a compelling heading, a supporting paragraph, and a numbered list
of brand values. The section is clean, editorial in feel, and directly communicates the merchant's
story and philosophy. The CTA takes me to the merchant's about or collections page.

**Acceptance criteria**

| ID | Criterion |
|---|---|
| AC-01 | On desktop (> 1024px) the section is a 12-column CSS grid: `story__media` occupies cols 1–7, `story__copy` occupies cols 9–12, vertically centred. |
| AC-02 | On tablet (≤ 1024px) the grid becomes 50/50: media cols 1–6, copy cols 7–12. The numbered list is hidden. |
| AC-03 | On mobile (≤ 640px) both columns are full-width stacked: media on top, copy below. The image aspect-ratio changes from 6:7 to 4:5. |
| AC-04 | The image renders with `object-fit: cover`. Focal position is set by `image_focal`: `top` → `50% 20%`, `center` (default) → `50% 50%`, `bottom` → `50% 80%`. |
| AC-05 | When `video_url` is set, a `<video autoplay muted loop playsinline>` renders over the image. The image remains as a poster visible until the video loads. When `prefers-reduced-motion: reduce`, the video is hidden and the image shown. |
| AC-06 | When `tag` is set, a chip (`story__tag`) is absolutely positioned at `inset-inline-start: 24px; bottom: 24px` on the media. Its background is `--forme-bg`. When `tag` is empty, no chip is rendered. |
| AC-07 | The copy column contains: optional `eyebrow` (accent color), required display heading (`story__title`), optional `lede`, the numbered list (always shown if items present), optional CTA button. |
| AC-08 | The CTA renders a `btn btn--primary` anchor only when both `cta_text` and `cta_url` are set. |
| AC-09 | Each numbered list item shows an auto-generated two-digit number (`01`, `02`, ...) in accent color, an item heading in bold, and an optional description in muted color. |
| AC-10 | On tablet (≤ 1024px), `.story__list` has `display: none`. On mobile (≤ 640px), it is visible again. |
| AC-11 | The story copy column applies a scroll-reveal animation: `opacity: 0; transform: translateY(20px)` → `opacity: 1; transform: none` (0.7s, `var(--forme-ease)`) when the element enters the viewport. |
| AC-12 | When `prefers-reduced-motion: reduce` or the global `no-animate` body class is active (G4 toggle), the reveal animation is skipped — the copy is immediately visible at full opacity. |
| AC-13 | The reveal uses `IntersectionObserver` (threshold 0.1) on the copy element. No animation runs server-side; the initial SSR HTML renders the copy at full opacity. |
| AC-14 | If `image` is not set, the block renders nothing (returns `null`). |
| AC-15 | Multiple Story block instances on the same homepage each have independent reveal state. |
| AC-16 | The block is verified in both `/ar` and `/en` routes, on 390px, 768px, and 1440px viewports. |
| AC-17 | In RTL (Arabic), the CSS grid mirrors naturally (image on the right, copy on the left), the tag chip uses `inset-inline-start` (logical), and the numbered list alignment is correct. |

---

## Data model

### Block-level fields in `twilight.json`

| Field id | format | Required | Default | Description |
|---|---|---|---|---|
| `image` | `image` | Yes | — | Main story image (portrait, 6:7 ideal) |
| `image_focal` | `dropdown-list` | No | `center` | Image focal point: `top` / `center` / `bottom` |
| `video_url` | `url` | No | — | Direct video file URL (MP4/WebM). Plays over image when set. |
| `tag` | `text` | No | — | Chip text on the image (e.g. "The FORME Standard") |
| `eyebrow` | `text` | No | — | Small uppercase label above the heading |
| `title` | `text` | Yes | — | Display heading (large, `clamp(44px, 4.6cqw, 72px)`) |
| `lede` | `textarea` | No | — | Supporting paragraph |
| `cta_text` | `text` | No | — | CTA button label |
| `cta_url` | `url` | No | — | CTA button destination |
| `items` | `collection` (1–5) | Yes | 3 sample items | Numbered brand values list |
| `items.heading` | `text` | Yes | — | Item heading (max 60 chars) |
| `items.description` | `text` | No | — | Item description (max 120 chars) |

### In component

The engine provides `data.image`, `data.title`, `data.items` (array with prefix stripped), etc.
The component returns `null` when `data.image` is falsy.

Focal point mapping:

| `image_focal` value | CSS `object-position` |
|---|---|
| `top` | `50% 20%` |
| `center` (default) | `50% 50%` |
| `bottom` | `50% 80%` |

Auto-numbering: `String(index + 1).padStart(2, '0')` — produces `01`, `02`, `03`...

---

## Layout

```
Desktop (> 1024px):
┌────────────────────────────────────────────┬──────────────────────────────┐
│  story__media  (cols 1–7, aspect 6:7)      │  story__copy  (cols 9–12)    │
│  ┌──────────────────────────────────────┐  │  eyebrow                     │
│  │                                      │  │  DISPLAY HEADING             │
│  │          image / video               │  │  (clamp 44–72px)             │
│  │                                      │  │                              │
│  │                                      │  │  Lede paragraph              │
│  │  ┌────────────────────┐              │  │                              │
│  │  │ story__tag chip    │              │  │  01  Item heading            │
│  └──┴────────────────────┴──────────────┘  │      Item description        │
│                                            │  02  Item heading            │
│                                            │  03  Item heading            │
│                                            │                              │
│                                            │  [  CTA Button  ]            │
└────────────────────────────────────────────┴──────────────────────────────┘

Tablet (≤ 1024px):
┌───────────────────────────┬───────────────────────────┐
│  story__media  (cols 1–6) │  story__copy  (cols 7–12) │
│         image             │  heading + lede + CTA     │
│                           │  (numbered list hidden)   │
└───────────────────────────┴───────────────────────────┘

Mobile (≤ 640px):
┌──────────────────────────────────┐
│  story__media (cols 1–12, 4:5)   │
├──────────────────────────────────┤
│  story__copy  (cols 1–12)        │
│  heading + lede + list + CTA     │
└──────────────────────────────────┘
```

---

## Scroll-reveal design

The reveal is a progressive enhancement — SSR HTML renders at full opacity.

```
Client-side only (useEffect):
1. If motionAllowed is false (prefers-reduced-motion or no-animate): do nothing.
2. Otherwise:
   a. Add CSS class `will-animate` to story__copy → triggers opacity:0, translateY(20px)
   b. Create IntersectionObserver (threshold 0.1)
   c. When element enters viewport: add `is-revealed` → transitions to opacity:1, translateY(0)
   d. Disconnect observer after first reveal (animate only once)
```

---

## Locale keys (new)

| Key | Arabic | English |
|---|---|---|
| `blocks.story.aria` | قصة المتجر | Brand story |

---

## twilight.json changes

Add one new entry to the `components` array. See `plan.md` for the full field schema.

---

## Constitution check

| Principle | Assessment |
|---|---|
| I — Preserve engine behavior | ✅ Home block registration only. No engine forks. |
| II — Supported extension points | ✅ `registerHomeComponents()` with `forme-story`. `image`, `text`, `textarea`, `url`, `dropdown-list`, `collection` field types — all documented. |
| III — Consistent FORME design | ✅ Replicates the reference layout and typography. `display` heading uses FORME font variables. |
| IV — Real commerce, merchant content | ✅ All content via twilight.json. No hardcoded text except locale defaults. |
| V — Accessible and responsive | ✅ Image has alt text from locale. Video has `prefers-reduced-motion` guard. Reveal respects G4 + reduced-motion. Responsive at 390/768/1024/1440px. |
| VI — Performance | ✅ Image uses `loading="lazy"`. Video deferred until JS (SSR shows image). No new runtime dependencies. `IntersectionObserver` is native. |
| VII — Arabic RTL | ✅ CSS grid mirrors in RTL. `inset-inline-start` for the tag chip. Both locale files updated together. |
| VIII — Licensed imagery | ✅ Merchant-supplied images only. No default theme imagery. |
| IX — Marketplace requirements | ✅ No review-relevant features affected. |

---

## Acceptance testing matrix

| Scenario | Viewport | LTR/RTL | Expected |
|---|---|---|---|
| Default content (3 items, image, CTA) | 1440px | Both | 7+5 column grid, numbered list visible |
| No image (image field empty) | any | Both | Block not rendered |
| Focal point top | 1440px | Both | Image shows top portion |
| Focal point bottom | 1440px | Both | Image shows bottom portion |
| video_url set | 1440px | Both | Video plays over image, no sound |
| video_url + reduced-motion | 1440px | Both | Image shown, no video |
| Tag chip set | 1440px | Both | Chip at bottom-left of image |
| Tag chip empty | 1440px | Both | No chip element |
| CTA both fields set | 1440px | Both | btn--primary renders with correct href |
| CTA one field only | 1440px | Both | No button rendered |
| Tablet layout | 768px | Both | 50/50 grid, numbered list hidden |
| Mobile layout | 390px | Both | Stacked, 4:5 aspect, list visible |
| Scroll reveal | 1440px | Both | Copy fades in when scrolled to view |
| Reveal with G4 no-animate | 1440px | Both | Copy immediately visible, no transition |
| Reveal with reduced-motion | 1440px | Both | Copy immediately visible, no transition |
| RTL image position | 1440px | AR | Image on right, copy on left |
| RTL tag chip | 1440px | AR | Chip on inline-start (right side in RTL) |
| Multiple instances | 1440px | Both | Each reveals independently |
