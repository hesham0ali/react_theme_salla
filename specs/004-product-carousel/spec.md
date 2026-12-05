# spec: Product Carousel (New Arrivals)

**Feature:** `004-product-carousel`
**Block key:** `forme-new-arrivals`
**Reference:** `src/dc/Main/Main.view.tsx` lines 509–558 (`.section--alt` / `.track` section)

## What it does

A horizontally scrollable product carousel with an `--alt` section background. Shoppers
see 4 products at desktop, 2.6 at tablet, 1.6 at mobile. A thin progress bar below the
track shows the scroll position. Prev/next buttons appear in the section heading.

## Reference design extraction

### Carousel layout
```
[ eyebrow + h2    ][ view-all link ] [ ← ] [ → ]
[ card ][ card ][ card ][ card ][ card → ]  (overflow clips)
——————[■■■■   ]————  ← progress bar (2px)
```
- `.track`: `display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory`
- Track extends to container edge (negative margin + padding): `margin-inline: 0 calc(-48px); padding-inline: 0 48px`
- Item width: desktop 4-up, tablet 2.6-up, mobile 1.6-up
- Progress bar: `.track__progress` — 2px height, `var(--line)` background, sliding thumb

### Section
- Background: `var(--color-alt)` → maps to `var(--forme-alt)`
- Padding: standard `var(--section)` block padding

### Heading
- Left: eyebrow (accent) + h2 (display font)
- Right: view-all link + prev/next circle buttons (desktop only; hidden on tablet)

## Data source

Uses `product.queries.list()` with merchant-configured source. Source options mirror
the existing `ProductsListSource` type. Default source: `latest`.

The existing `ScrollCarousel` component handles scroll, touch, RTL, drag, and
prev/next nav. A new optional `showProgressBar` prop surfaces the existing
`progress` and `visible` rail state as a visual bar.

## Reuse contract

- **Reuses** `ScrollCarousel` with `showProgressBar={true}`
- **Reuses** `ProductCard` for each item
- **Reuses** `product.queries.list()` for data fetching
- **Does NOT** duplicate any existing product card or carousel logic

## Settings (twilight.json fields)

| id | type/format | label_ar | purpose |
|----|------------|----------|---------|
| `eyebrow` | string/text, multilanguage | نص صغير فوق العنوان | Optional label above h2 |
| `title` | string/text, multilanguage | عنوان القسم | Section h2 |
| `products` | items/dropdown-list, source:products, multichoice | المنتجات | Product source (latest when empty) |
| `limit` | string/text | عدد المنتجات | How many to show (default 8, max 20) |
| `display_all_url` | items/variable-list | رابط 'عرض الكل' | Optional view-all link |

## Adaptations from reference

| Reference | Salla adaptation |
|-----------|-----------------|
| Hardcoded product array | `product.queries.list()` with live store data |
| `v.trackPrev` / `v.trackNext` custom scroll logic | ScrollCarousel handles all scroll logic |
| Inline `left/width` progress thumb | CSS custom properties from ScrollCarousel state |
| `section--alt` class | `s-block--forme-new-arrivals` with `background: var(--forme-alt)` |

## Acceptance criteria

- [ ] 4 products visible at ≥1024px; 2.6 at tablet; 1.6 at mobile — no horizontal overflow
- [ ] Progress bar updates on scroll
- [ ] Prev/next buttons work and are ARIA-accessible
- [ ] Touch/drag scroll works
- [ ] Empty state: block returns null
- [ ] All six FORME presets render correctly
- [ ] RTL Arabic and LTR English both work
- [ ] Uses existing ProductCard (no duplicate card implementation)
- [ ] Alt background applies to full block width
