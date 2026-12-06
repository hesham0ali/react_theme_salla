---
description: "Feature specification for the FORME Lookbook (shoppable image) home block"
---

# Spec: FORME Lookbook Block

**Feature**: `009-lookbook`
**Block key**: `forme-lookbook`
**Reference**: `hesham0ali/shopify-salla-theme` — `src/dc/Main/Main.view.tsx` `.look` section,
`public/assets/css/forme-theme.css` `.look*`, `.hot*`, `.pop*` rules.

---

## User Story

**US12 — Shoppers discover and buy products directly from an editorial image**

As a shopper on the homepage, I see a full editorial photograph with numbered hotspot pins that
I can tap to reveal individual product details. I can browse each product's name, price, and image
in a compact popover, navigate to its product page, and also scan the numbered list in the copy
column to see all items and the total look price at a glance.

**Acceptance criteria**

| ID | Criterion |
|---|---|
| AC-01 | On desktop (> 1024px), the section is a 12-column CSS grid: `.look__copy` occupies cols 1–4, `.look__media` occupies cols 6–13, vertically centred. |
| AC-02 | On tablet (≤ 1024px), `.look__media` goes full-width first (order 1), `.look__copy` moves below it (order 2), both cols 1–13. |
| AC-03 | On mobile (≤ 640px), `.look__media` extends edge-to-edge (`margin-inline: -10px`). |
| AC-04 | The image is rendered with `object-fit: cover`, `aspect-ratio: 4/5`, and `loading="lazy"`. |
| AC-05 | Each hotspot (`items[i]`) renders a `<button class="hot">` absolutely positioned at `left: X%  top: Y%` where X = `items.x` and Y = `items.y` (clamped 0–100, decimal). The button is offset `margin: -22px 0 0 -22px` so the click target is centred on the coordinate. |
| AC-06 | The hotspot icon is a `+` SVG (12×12px stroke). When the hotspot is active (`is-on`), the icon rotates 45° to form `×` and the circle background fills with `--forme-accent`. |
| AC-07 | A pulse ring animation (`.hot i::before`) plays when the hotspot is not active and `prefers-reduced-motion: no-preference` and `body.no-animate` is not set. |
| AC-08 | Only one popover is open at a time (single-active state via `useState<number|null>`). |
| AC-09 | Clicking an inactive hotspot opens its popover. Clicking the active hotspot closes it. |
| AC-10 | Clicking outside `.look__media` (document `mousedown` listener) closes the active popover. Clicking the image area (not on a hotspot or popover) also closes it. |
| AC-11 | Pressing `Escape` closes the active popover and returns focus to its hotspot button. |
| AC-12 | Each popover contains a close button (`×`) that closes it and returns focus to the hotspot. |
| AC-13 | Each popover shows: product image (92×115px, `object-fit: cover`), product name (`<strong>`), product price (`<em>`), and a "Shop now" link to the product page. Data loaded client-side from the engine product API. |
| AC-14 | While product data is loading, the popover shows skeleton placeholders instead of the product details. The hotspot buttons and their list items render immediately from the collection. |
| AC-15 | Popover position is auto-calculated: if `items.y < 50`, the popover opens below the hotspot; if `items.y ≥ 50`, it opens above. If `items.x > 60`, the popover right-aligns relative to the hotspot. |
| AC-16 | On mobile (≤ 640px), the popover is pinned to the bottom of `.look__media` regardless of hotspot position (`position: absolute; bottom: 12px; inset-inline: 12px; width: auto`). |
| AC-17 | The popover has a `popIn` entrance animation (opacity 0 + translateY(8px) → opacity 1 + none, 0.35s). Suppressed by `prefers-reduced-motion: reduce` and `body.no-animate`. |
| AC-18 | The left copy column contains: optional eyebrow, required heading (h2), optional lede, numbered product list (`.look__items`), and optional CTA button. |
| AC-19 | Each `.look__item` button shows: auto-numbered label (`01`, `02`...), product name (from API; skeleton when loading), and price (from API; skeleton when loading). Clicking it activates the corresponding hotspot. |
| AC-20 | The CTA button (`.btn.btn--primary`) renders only when both `cta_text` and `cta_url` are set. The button label shows `cta_text`. |
| AC-21 | An optional `total_label` block-level field: when set, it replaces the CTA label suffix. The CTA shows the sum of all loaded product prices appended to the label (e.g. "Shop the Look — SAR 1,100"). When products are still loading the price is omitted. |
| AC-22 | Each hotspot button has `aria-expanded`, `aria-label` (product name or generic label while loading), and `aria-controls` referencing the popover `id`. |
| AC-23 | Each popover has `role="dialog"`, `aria-modal="false"`, and `aria-label` (product name). |
| AC-24 | The block renders nothing (returns `null`) when `data.image` is falsy. |
| AC-25 | Multiple block instances on the same homepage have fully independent state. |
| AC-26 | The block is verified in both `/ar` and `/en` routes, on 390px, 768px, and 1440px viewports. |

---

## Data model

### Block-level fields

| Field id | format | Required | Default | Description |
|---|---|---|---|---|
| `image` | `image` | Yes | — | Main lookbook photo (4:5 ideal, e.g. 800×1000px) |
| `eyebrow` | `text` | No | — | Small uppercase label |
| `heading` | `text` | Yes | `t('blocks.lookbook.heading')` | H2 section heading |
| `lede` | `textarea` | No | — | Supporting sentence |
| `cta_text` | `text` | No | — | CTA button label (e.g. "Shop the Look") |
| `cta_url` | `url` | No | — | CTA button destination |
| `total_label` | `text` | No | — | Optional prefix before the total price on the CTA |
| `items` | `collection` (1–5) | Yes | 3 sample items | Hotspot definitions |

### Collection item fields

| Field id | format | Required | Description |
|---|---|---|---|
| `items.product` | `dropdown-list` (source: `products`) | Yes | Salla product — engine delivers product ID |
| `items.x` | `number` (0–100) | Yes | Hotspot X position from physical left edge (%) |
| `items.y` | `number` (0–100) | Yes | Hotspot Y position from top edge (%) |

### Product data (fetched client-side)

After hydration, the component fetches all selected products in one call:
```typescript
product.queries.list({ source: 'selected', source_value: productIds })
```

Fields used per product: `id`, `name`, `url`, `price.amount` (formatted), `thumbnail` (image URL).

If a product is deleted or unavailable, its hotspot renders without data — the popover shows "Product unavailable" and the list item is hidden.

---

## Layout

```
Desktop (> 1024px):
┌───────────────────────┬──────────────────────────────────────────────┐
│  .look__copy (1–4)    │  .look__media (6–13, aspect 4:5)             │
│  eyebrow              │  ┌──────────────────────────────────────┐    │
│  DISPLAY HEADING      │  │                                      │    │
│  lede                 │  │       [image]                        │    │
│                       │  │          ○ hotspot 1                 │    │
│  01  Product A  SAR   │  │                   ○ hotspot 2        │    │
│  02  Product B  SAR   │  │       ○ hotspot 3                    │    │
│  03  Product C  SAR   │  │                                      │    │
│                       │  └──────────────────────────────────────┘    │
│  [CTA — SAR total]    │                                              │
└───────────────────────┴──────────────────────────────────────────────┘

Tablet (≤ 1024px): media full-width first, copy below (order-2)
Mobile (≤ 640px): media edge-to-edge, popovers pinned to bottom
```

---

## Hotspot positioning

```
CSS on each .hot button:
  position: absolute;
  left: {items.x}%;
  top: {items.y}%;
  margin: -22px 0 0 -22px;  /* centres the 44px target on the coordinate */
```

Coordinates are always from the physical left/top edge of the image, regardless of LTR/RTL.

---

## Popover auto-positioning logic

```
openAbove = items.y >= 50
openLeft  = items.x > 60

if openAbove:
  popover: bottom = (100 - items.y)% + 24px; top: auto
else:
  popover: top = items.y% + 24px; bottom: auto

if openLeft:
  popover: right = (100 - items.x)% - 10px; left: auto
else:
  popover: left = items.x%; right: auto

Mobile override (≤ 640px):
  popover: position: absolute; bottom: 12px; inset-inline: 12px; width: auto;
```

---

## Interaction state machine

```
State: activeIndex: number | null  (initial: null)

Events:
  hotspot[i].click →
    if activeIndex === i: setActiveIndex(null)
    else: setActiveIndex(i)

  document.mousedown → (if click is outside .look__media)
    setActiveIndex(null)

  keyboard.Escape →
    setActiveIndex(null)
    focus(hotButtonRefs.current[activeIndex])

  popover.closeButton.click →
    setActiveIndex(null)
    focus(hotButtonRefs.current[activeIndex])

  look__item[i].click →
    setActiveIndex(i)
```

---

## Locale keys (new)

| Key | Arabic | English |
|---|---|---|
| `blocks.lookbook.heading` | ارتدِها على طريقتك | Wear It Your Way |
| `blocks.lookbook.eyebrow` | لوك بوك | Lookbook |
| `blocks.lookbook.shop_now` | تسوّق الآن | Shop now |
| `blocks.lookbook.close` | إغلاق | Close |
| `blocks.lookbook.open_product` | عرض {name} | View {name} |
| `blocks.lookbook.unavailable` | المنتج غير متوفر | Product unavailable |
| `blocks.lookbook.loading` | جارٍ التحميل | Loading |
| `blocks.lookbook.aria` | صورة قابلة للتسوّق | Shoppable lookbook |

---

## twilight.json changes

Add one new entry to the `components` array. See `plan.md` for the full field schema.
Block icon: `sicon-image`. Path: `home.forme-lookbook`.

---

## Constitution check

| Principle | Assessment |
|---|---|
| I — Preserve engine behavior | ✅ Home block registration only. Product data via engine API (`product.queries.list`). |
| II — Supported extension points | ✅ `registerHomeComponents()`. `dropdown-list (source: products)`, `number`, `image`, `text`, `textarea`, `url` — all documented. No drag-and-drop (not supported). |
| III — Consistent FORME design | ✅ Replicates the reference layout and interactions. |
| IV — Real commerce, merchant content | ✅ Products from the merchant's real Salla store. All content via twilight.json. |
| V — Accessible and responsive | ✅ `aria-expanded`, `aria-controls`, `role="dialog"`, Escape key, focus management, responsive layout. |
| VI — Performance | ✅ Image `loading="lazy"`. Product fetch batched (one API call). No new runtime deps beyond existing engine. |
| VII — Arabic RTL | ✅ Hotspot X from physical left (RTL-independent). Popover uses logical CSS for text. Both locale files updated. |
| VIII — Licensed imagery | ✅ Merchant-supplied images only. |
| IX — Marketplace requirements | ✅ No review-relevant features affected. Product data from live Salla API. |
