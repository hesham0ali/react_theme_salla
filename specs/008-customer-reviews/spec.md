---
description: "Feature specification for the FORME Customer Reviews home block"
---

# Spec: FORME Customer Reviews Block

**Feature**: `008-customer-reviews`
**Block key**: `forme-customer-reviews`
**Reference**: `hesham0ali/shopify-salla-theme` — `src/dc/Main/Main.view.tsx` `.revs-sec` section,
`public/assets/css/forme-theme.css` `.revs*`, `.rev*`, `.stars*`, `.shead*` rules.

---

## User Story

**US11 — Shoppers see social proof that builds trust in the brand**

As a shopper on the homepage, I see a section of curated customer reviews in a clean editorial
grid. Each card shows a star rating, a quoted review text in a display typeface, and the
reviewer's name, optional avatar, optional product name, and optional verified badge. The section
header shows the merchant's overall rating and a descriptive heading. The design is minimal,
high-trust, and consistent with FORME's editorial voice.

**Acceptance criteria**

| ID | Criterion |
|---|---|
| AC-01 | On desktop (> 1024px), the grid displays 4 review cards in a single row with vertical separating borders. |
| AC-02 | On tablet (≤ 1024px), the grid is 2 columns × 2 rows; the 3rd card's left border is removed and a top border is added. |
| AC-03 | On mobile (≤ 640px), the grid becomes a horizontal scroll carousel: each card is 84% wide with `scroll-snap-align: start`. The outer border and row borders are removed; each card gets its own full border. |
| AC-04 | The section header (`.shead`) shows: left side — optional eyebrow + required heading (h2); right side — `.rev-summary` (optional aggregate rating). |
| AC-05 | The aggregate rating row shows: a large display-font number, 5 star SVGs (filled to the nearest integer), and an optional descriptor label below. The row is hidden when `avg_rating` is not set. |
| AC-06 | Each review card renders: 5 star SVGs (N filled, 5−N unfilled, where N = `items.stars`), a `<blockquote><q>` quote in display font (20px), and a `.rev__who` figcaption. |
| AC-07 | `.rev__who` contains: an avatar image (44×55px, `object-fit: cover`) when `items.avatar` is set; a fallback initial-letter circle when it is not; reviewer name in bold; optional product name in muted color; optional verified badge (`.ok`) with a checkmark SVG when `items.verified` is true. |
| AC-08 | An optional footer note (`<p className="revs-note">`) renders below the grid when `footer_note` is set. |
| AC-09 | The block renders nothing (returns `null`) when `items` is empty or undefined. |
| AC-10 | Multiple block instances on the same homepage are independent (own items, own heading). |
| AC-11 | Star SVGs use `fill: currentColor`; filled stars are `color: var(--forme-text)`; unfilled stars use `color: var(--forme-border-strong)`. |
| AC-12 | The section uses `--forme-bg` as background, `--forme-border` for the grid borders, and `--forme-muted` for secondary text. No per-block color fields. |
| AC-13 | In RTL, the first card has no inline-start border (logical: `border-inline-start: 0`). The 2-column tablet grid removes the border from the 3rd card's inline-start. |
| AC-14 | The aggregate rating stars are always rendered with 5 SVGs and do not inherit the card star color; they use `color: var(--forme-text)`. |
| AC-15 | All interactive and decorative stars have `aria-hidden="true"`. The card's star span has `role="img"` with an `aria-label` such as "5 out of 5 stars". |
| AC-16 | The block is verified in both `/ar` and `/en` routes, on 390px, 768px, and 1440px viewports. |

---

## Data model

### Block-level fields

| Field id | format | Required | Default | Description |
|---|---|---|---|---|
| `eyebrow` | `text` | No | — | Small uppercase label above the heading |
| `heading` | `text` | Yes | `t('blocks.reviews.heading')` | H2 section heading |
| `avg_rating` | `text` | No | — | Aggregate rating number (e.g. "4.8"), displayed large in header |
| `avg_stars` | `dropdown-list` | No | `5` | Star count for the aggregate display (1–5) |
| `avg_label` | `text` | No | — | Descriptor below the aggregate rating (e.g. "from 420 reviews") |
| `footer_note` | `text` | No | — | Small note below the grid |
| `items` | `collection` (1–4) | Yes | 3 sample items | Review cards |

### Collection item fields

| Field id | format | Required | Description |
|---|---|---|---|
| `items.text` | `textarea` | Yes | Review quote text (max 300 chars) |
| `items.stars` | `dropdown-list` | Yes | Star rating: 1–5 |
| `items.name` | `text` | Yes | Reviewer name (max 60 chars) |
| `items.avatar` | `image` | No | Reviewer avatar photo (44×55px ideal) |
| `items.product` | `text` | No | Product name bought (max 80 chars) |
| `items.verified` | `boolean` | No | Shows verified purchase badge when true |

---

## Layout

```
Desktop (> 1024px):
┌────────────────────────────────────────────────────────────────────────────────────┐
│ .shead                                                                             │
│  left: eyebrow + h2 heading              right: 4.8  ★★★★★  "from 420 reviews"   │
├────────┬────────────────┬────────────────┬────────────────┬────────────────────────┤
│ border │  rev:first     │ border | rev 2 │ border | rev 3 │ border | rev 4         │
│ top    │  ★★★★★         │        │ ★★★★★ │        │ ★★★★★ │         │ ★★★★★       │
│        │  "quote text…" │        │ ...   │        │ ...   │         │ ...          │
│        │  [avatar] Name │        │ ...   │        │ ...   │         │ ...          │
│ border │                │                │                │                        │
│ bottom │                │                │                │                        │
└────────┴────────────────┴────────────────┴────────────────┴────────────────────────┘

Tablet (≤ 1024px): 2 × 2 grid with top borders on row 2
Mobile (≤ 640px): horizontal scroll, 84% card width, full border per card
```

---

## Star rendering

```
5 SVG stars per card:
  position (1–5): filled = position <= stars; unfilled = position > stars
  aria-label on the span: "{stars} out of 5 stars"
  each SVG: aria-hidden="true"
```

Star SVG path (same as reference):
```
M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z
```

---

## Locale keys (new)

| Key | Arabic | English |
|---|---|---|
| `blocks.reviews.heading` | محبوبة من أول ارتداء | Loved Beyond the First Wear |
| `blocks.reviews.verified` | شراء موثّق | Verified purchase |
| `blocks.reviews.stars_label` | {stars} من 5 نجوم | {stars} out of 5 stars |
| `blocks.reviews.aria` | آراء العملاء | Customer reviews |

---

## twilight.json changes

Add one new entry to the `components` array. See `plan.md` for the full field schema.
Block icon: `sicon-star-01`. Path: `home.forme-customer-reviews`.

---

## Constitution check

| Principle | Assessment |
|---|---|
| I — Preserve engine behavior | ✅ Home block registration only. `custom-testimonials` engine block is unchanged. |
| II — Supported extension points | ✅ `registerHomeComponents()` with new key `forme-customer-reviews`. All field types documented. |
| III — Consistent FORME design | ✅ Replicates the reference `.revs-sec` layout and card design exactly. |
| IV — Real commerce, merchant content | ✅ All content via collection. `items.verified` boolean is a merchant assertion, not fake auto-data. |
| V — Accessible and responsive | ✅ Stars have `role="img"` + `aria-label`. RTL-safe borders (logical properties). |
| VI — Performance | ✅ Inline SVG stars (no network). No new runtime deps. `loading="lazy"` on avatars. |
| VII — Arabic RTL | ✅ Logical border properties. Star aria-label uses locale key. Both locale files updated together. |
| VIII — Licensed imagery | ✅ Merchant-supplied avatars only. No default imagery. SVG star is a simple path. |
| IX — Marketplace requirements | ✅ No review-relevant features affected. |

---

## Acceptance testing matrix

| Scenario | Viewport | LTR/RTL | Expected |
|---|---|---|---|
| 4 items, default heading, avg_rating set | 1440px | Both | 4-col grid, header with rating |
| 3 items, no avg_rating | 1440px | Both | 4-col grid (last slot empty), no rev-summary |
| Tablet, 4 items | 768px | Both | 2×2 grid, top borders on row 2 |
| Mobile, 4 items | 390px | Both | Horizontal scroll, 84% card width |
| Star rating 4 (not 5) | 1440px | Both | 4 filled + 1 unfilled star |
| Avatar set | 1440px | Both | 44×55 image in figcaption |
| No avatar | 1440px | Both | Initial letter circle |
| Product name set | 1440px | Both | Muted text below name |
| Verified true | 1440px | Both | ✓ badge in accent color |
| Verified false | 1440px | Both | No badge |
| Footer note set | 1440px | Both | Small note below grid |
| Empty items | any | Both | Block not rendered |
| RTL first card border | 1440px | AR | No inline-start border on first card |
| Multiple instances | 1440px | Both | Each has own items and heading |

---

## Relationship to existing `custom-testimonials` block

The existing `CustomTestimonials.tsx` / `home.custom-testimonials` block remains unchanged.
It uses the `ScrollCarousel` layout and the `testimonial-card` SCSS styling. The new
`forme-customer-reviews` block provides the FORME reference layout (CSS grid + `.rev` card
design) as a distinct, purpose-built homepage block. Merchants can use either.
