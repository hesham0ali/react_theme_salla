# Contract: FORME product card

Registered for every engine and theme list:

```text
registry.register('product:card', ProductCard)
registry.override('product:card', ProductCard)   // app/router.tsx, module scope, before first render
```

Must not render the engine `ProductCard` (it resolves back to this component).

Scope: every list rendered by the theme or the engine's React components. Lists drawn inside
`<salla-products-list>` / `<salla-products-slider>` web components use this card only if gate
G3 validates their `product-card-component` option; otherwise Salla's card there is styled to
match (FR-021, research R7).

## Props (same as the engine's `ProductCardProps`)

`product`, `layout` (`vertical` default | `horizontal` | `fullImage` | `minimal` | `special`),
`className`, `withShadow`, `withQuantity`, `withoutAddButton`, `index`, `imagePriority`,
`sizes`. Theme lists keep passing `useProductCardLayout()` for grids; sliders pass `vertical`.

## Content (from list data only; no per-product requests)

| Element | Source | Shown when |
|---|---|---|
| Image (fixed frame from `product_card_img_ratio`) | `image.url`, else FORME placeholder | always |
| Second image on hover | `images[1]`, present only when the list path requests `images` (R12) | `(hover: hover)`, motion allowed, and gate G4 approved it for that list path; otherwise a hover treatment of the main image |
| Name, linked | `name`, `url` | always |
| Subtitle | `subtitle` | present and layout ≠ `minimal` |
| Price | `sale_price` + struck `regular_price` / "from" `starting_price` / `price`, via `useMoney().format` with the active currency | not a donation that can donate |
| Badge | `preorder.label` → `promotion_title` → remaining quantity (`withQuantity`) → sold out | first that applies |
| Sale indicator | `is_on_sale && sale_price` | on sale |
| Rating | `rating.stars` | present |
| Wishlist toggle | `useWishlist()`; `aria-pressed`; `data-id` kept for wishlist apps | always (position by layout) |
| Add control | see below | `!withoutAddButton` |
| `special` quantity indicator | `quantity` | layout `special` |

## Add control decision

| Condition | Control | Outcome |
|---|---|---|
| `is_out_of_stock` and notify on (`notify_when_available_in_card !== false`, type not `donating`/`financial_support`) | `SallaAddProductButton` status `out-and-notify` | Salla's notify flow |
| `is_out_of_stock` otherwise | `SallaAddProductButton` status from `product.status` (`out`) | disabled "sold out" |
| `has_options === true` | FORME "Choose options" button | the single option flow chosen by gate G1: the one `OptionSelectionSheet` instance, or navigation to the product page ([option-selection-flow.md](option-selection-flow.md)) |
| otherwise | `SallaAddProductButton` (`productId`, `productStatus`, `productType`, `hasPreOrder`) | quick add; booking/donation/pre-order handled by the web component |

On the product page, a card for the page's own product with options goes to the page's form
instead of opening the sheet (duplicate `product-id` risk, research R2). Inline option chips are
not rendered (C6) unless gate G4 approves bulk `options`.

## Feedback

- Success: existing `AddProductToast` (body:end hook, `enable_add_product_toast`) names the
  product; header cart count updates via `SallaCartSummary` / `cart::updated`.
- Failure: the web component's `failed` event / `cart::item.added.failed` → Salla's error notice;
  count unchanged.

## States and classes

Root keeps `s-product-card-entry` and `data-product-id` (apps and analytics rely on them),
plus FORME classes: `forme-card`, `forme-card--{layout}`, `is-sale`, `is-sold-out`,
`has-options`, `is-placeholder`. Hover treatment only on `(hover: hover)` devices and with
motion allowed.

## Accessibility

One link to the product per card for the image + name (the image link is `aria-hidden` /
`tabindex=-1` duplicate, or a single wrapping link); button labels from locale keys; badges
are text, not colour only; sale price announced with original price ("was …").
