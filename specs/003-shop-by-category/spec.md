# spec: Shop by Category

**Feature:** `003-shop-by-category`
**Block key:** `forme-shop-by-category`
**Reference:** `src/dc/Main/Main.view.tsx` lines 411–508 (`.cats` section)

## What it does

A five-card category grid that lets shoppers browse by product category. The cards use
a full-bleed image with a bottom-pinned label (name + product count) and an arrow icon.
The asymmetric desktop grid (one tall card spanning both rows on the inline-start, four
shorter cards in a 2×2 on the inline-end) is the primary visual statement of the section.

## Reference design extraction

### Desktop grid (> 992px)
```
[  A (tall, 2 rows)  ][ B ][ D ]
[                   ][ C ][ E ]
```
- Grid: `grid-template-columns: 1.25fr 1fr 1fr; grid-template-rows: 360px 360px; gap: 16px`
- Card A spans `grid-row: 1 / 3` — the tall hero card
- Cards B–E fill the remaining 2×2 slots

### Tablet (768px–992px)
```
[ A (460px) ][ B (460px) ]
[ C (280px) ][ D (280px) ]
[ E (280px, full width) ]
```
- 2-column grid, 3 explicit rows with specific heights

### Mobile (< 480px)
- Horizontal scroll carousel, each card 72% wide, aspect-ratio 3:4
- Scroll-snap, hidden scrollbar

### Card anatomy
- Full-bleed `<img>`: `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover`
- Bottom gradient overlay: `linear-gradient(0deg, rgba(15,14,12,.5), rgba(15,14,12,0) 50%)`
- Label bar: `position: absolute; left/right: 24px; bottom: 22px; display: flex; align-items: flex-end; justify-content: space-between`
- Name: display font, weight 600, 30px (card A: 44px desktop, 36px tablet, 28px phone); letter-spacing -.02em
- Meta (product count): 12px, uppercase, letter-spacing .12em, weight 600, opacity .9
- Arrow icon: 44×44 circle, `background: var(--img-btn-bg)` (white/dark per scheme); hidden by default; opacity 0 → 1, translateX(-6px) → 0 on hover

### Hover / focus-visible
- Image: `transform: scale(1.045)`, `transition: transform 1.1s var(--ease)`
- Arrow: `opacity: 0 → 1`, `transform: translateX(-6px) → 0`
- Transition disabled with `prefers-reduced-motion: reduce`

### Section heading (`.shead`)
- Left side: eyebrow (accent color, uppercase 11px letter-spaced) + h2 (display font, 44px)
- Right side: "View all" link

## Data source

Merchant selects categories via a `source: "categories"` picker (`type: "items"`,
`format: "dropdown-list"`). The engine delivers each selected category as:
```ts
{ id, name, url, image, products_count, icon }
```

No custom image or title overrides are provided in this block — the category data
supplies both. This matches the constitution: all content comes from Salla.

## Adaptations from reference

| Reference | Salla adaptation |
|-----------|-----------------|
| Hardcoded images and links | Category images and URLs from Salla API |
| Fixed five categories | Merchant selects 2–5; grid adapts (fewer than 5 uses CSS fallback) |
| `var(--on-image)` for label text | Fixed white `#fff` (always on dark overlay) |
| `--img-btn-bg` / `--img-btn-text` | `rgba(255,255,255,0.9)` / `#1a1a1a` (image-on approach, scheme-independent) |

## Settings (twilight.json fields)

| id | type/format | label_ar | purpose |
|----|------------|----------|---------|
| `eyebrow` | string/text, multilanguage | نص صغير فوق العنوان | Optional label above h2 |
| `title` | string/text, multilanguage | عنوان القسم | The section h2 |
| `view_all_url` | items/variable-list | رابط 'عرض الكل' | Optional link in heading |
| `categories` | items/dropdown-list, source:categories, multichoice | التصنيفات | 2–5 categories to display |

## Acceptance criteria

- [ ] Grid renders correctly at 1920/1440/1024/768/390/320 px with no horizontal overflow
- [ ] Card A spans two rows on desktop; adapts to 2-col grid on tablet; horizontal scroll on mobile
- [ ] Category name and product count appear in the card label
- [ ] Arrow icon visible on hover/focus-visible desktop; always visible on mobile
- [ ] Image scale on hover (skipped with prefers-reduced-motion)
- [ ] Block renders nothing when categories array is empty
- [ ] All six FORME presets maintain readable text on card labels
- [ ] RTL and LTR directions work correctly (arrow flips)
- [ ] Accessible: each card link has an accessible name from the visible category name
