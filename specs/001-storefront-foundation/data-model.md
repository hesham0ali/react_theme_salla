# Data Model: FORME Storefront Foundation

The theme stores no data of its own. These are the shapes it reads (from Salla) or derives, with
the rules this feature applies. Field names come from the engine types
(`@salla.sa/twilight-theme-engine/types`) and the docs cited in [research.md](research.md).

## Read from Salla

### MenuItem (header and footer menus)
- `id`, `title`, `url`, `target`, `image` (string | null, any level), `children` (use `?? []`),
  `has_children`, `order`.
- Rules: items with no title are dropped (starter `pruneUntitled`); `image` shown only in mega
  panels; `url` rendered as a link, `title` as text.

### Advertisement (announcement bar)
- `id`, `description` (text shown), `title?`, `url?`, `target?`, `icon?`,
  `colors?: { bg, text }`, `pages` (slugs or `all`).
- Derived: `shown = advertisementsFor(ads, pageSlug)` minus ads the shopper closed
  (`statusAd-<id>`), except in the editor preview; none inside the Salla app.
- State per page view: `activeIndex` (0…shown.length−1), changed only by previous/next.

### Store profile (`useTwilight().store`)
- `name`, `url`, logo, description, `settings.is_multilingual`, `settings.currencies_enabled`,
  `settings.tax.{number, certificate}`, `settings.auth`, `scope`.
- Contacts, social profiles, payment methods and trust badges are read by their `<salla-*>`
  components, not by theme code.

### Product (list item, card view)
- `id` (numeric string on lists), `name`, `url`, `image.url` (only image on lists), `subtitle?`,
  `price`, `sale_price?`, `regular_price?`, `starting_price?`, `is_on_sale`, `currency`,
  `promotion_title?`, `preorder?.label`, `has_preorder_campaign?`, `rating?.stars`,
  `is_out_of_stock`, `status` (`sale` | `out` | `out-and-notify` | `hidden`), `type`,
  `has_options?`, `donation?`, `quantity` (null on lists).
- Not on list items by default: `images`, `options`, `skus`, `notify_availability`. The
  `<salla-products-list>` / `<salla-products-slider>` web components document `includes`
  (`images`, `options`); the installed engine's `product.list` does not expose it. Used only if
  gate G4 / research R12 approves it for a list path.
- Derived card state: see [contracts/product-card.md](contracts/product-card.md).

### Product (detail, option sheet only)
- Everything above plus `options[]` (`id`, `name`, `type`, `required`, `details[]`), `images[]`,
  `notify_availability`. Fetched by `product.queries.detail(id)` only when the sheet opens.

### Wishlist (`useWishlist()`)
- `ids: number[]`, `count`, `has(id)`, `toggle(id)`, `loading`, `error`.
- Empty during server render and hydration; guests get Salla's sign-in notice.

### Cart summary
- `count` from `cart::updated` (SDK) and inside `SallaCartSummary`.
- Add outcomes: `cart::item.added`, `cart::item.added.failed`.

### Shopper session
- Guest or signed in (`useUser().isLoggedIn`), active locale and direction
  (`useTranslation`), active currency (`useTwilight().currency`).

## Theme appearance settings (new and existing)

Full declarations in [contracts/theme-settings.md](contracts/theme-settings.md).

| id | Type / format | Default | Validation when read |
|---|---|---|---|
| `forme_palette` (new) | items / dropdown-list | `olive` | normalise string or `[{value}]`; unknown → `olive` |
| `forme_accent_source` (new) | items / dropdown-list | `palette` | unknown → `palette` |
| `forme_color_background` … `forme_color_accent` (new, 5) | string / color | empty | `#RGB` or `#RRGGBB` only; else fall back to `olive` role value |
| `announcement_is_dark` (new) | boolean / switch | `true` | `!== false` |
| `footer_is_dark`, `topnav_is_dark`, `header_*`, `enable_more_menu`, `important_links`, `product_card_layout`, `product_card_img_ratio`, `notify_when_available_in_card`, `enable_add_product_toast` (existing) | unchanged | unchanged | unchanged |

## Derived: FORME palette

- **BasePalette**: `{ bg, surface, text, muted, accent, onAccent }`, all `#RRGGBB`.
  - From a preset, or from the custom settings with per-role fallback.
  - `accent` replaced by `theme.color.primary` when `forme_accent_source` is `store`.
- **SchemeTokens** (light `L` and dark `D`): `bg, alt, text, muted, accent, accentHover,
  onAccent, accentText, focus, sale, onSale, error`.
- Invariants (unit-tested):
  - `contrast(text, bg) ≥ 4.5` and `contrast(text, alt) ≥ 4.5`; same for `muted`.
  - `contrast(onAccent, accent) ≥ 4.5`; `contrast(accentText, bg|alt) ≥ 4.5`.
  - `contrast(focus, bg|alt) ≥ 3`; `contrast(sale|error, bg|alt) ≥ 4.5`;
    `contrast(onSale, sale) ≥ 4.5`.
  - Hold for every preset, for `D` derived from each preset, and for random custom inputs.
- **AdColours**: `bg` kept; `text` passed through `ensure(text, [bg], 4.5)`.

## Option selection sheet state (only if gate G1 passes)

`closed → loading → ready → adding → (closed | ready with error)`; `loading → error`
(detail request failed: show retry and a link to the product page). Transitions in
[contracts/option-selection-flow.md](contracts/option-selection-flow.md).

## New locale keys (both `ar.json` and `en.json`)

| Key | Purpose |
|---|---|
| `blocks.header.wishlist` | Wishlist entry label |
| `blocks.header.wishlist_count` | Accessible label with count (`{count}`) |
| `blocks.header.announcements` | Announcement region label |
| `blocks.header.previous_announcement` / `next_announcement` | Arrow labels |
| `blocks.header.announcement_position` | "{current} of {total}" |
| `blocks.header.close_announcement` | Close button label |
| `blocks.header.open_menu` / `close_menu` | Mobile menu control |
| `blocks.header.submenu_toggle` | Disclosure label for a top-level item (`{title}`) |
| `blocks.header.home` | Logo link label |
| `blocks.product_card.choose_options` | Card action for products with options |
| `blocks.product_card.sale` / `new` / `sold_out` | Badges |
| `blocks.product_card.added` | Confirmation (`{name}`) |
| `blocks.product_card.add_failed` | Error message |
| `blocks.product_card.rating` | Accessible rating (`{rating}`) |
| `blocks.options_sheet.title` | Sheet title (`{name}`) |
| `blocks.options_sheet.loading` / `load_failed` / `retry` | Loading and error states |
| `blocks.options_sheet.view_product` | Fallback link to the product page |
| `blocks.options_sheet.unavailable` | Unavailable combination note |
| `blocks.footer.contact` / `follow_us` / `payment_methods` | Footer area headings |

Keys already present in the starter or the engine are reused, not duplicated. Final names are
confirmed against the existing files in tasks.
