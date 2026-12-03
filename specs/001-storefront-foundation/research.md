# Research: FORME Storefront Foundation

**Feature**: `specs/001-storefront-foundation/spec.md` | **Date**: 2026-12-03

Sources checked (2026-12-03). The `salla_themes_docs` MCP tool returned 404 for the whole React
docs set, so public Markdown pages under `https://docs.salla.dev/twilight/react/` were used:
`components/home-blocks`, `recipes/replace-the-product-card`, `guide/settings`, `guide/styling`,
`data/theme`, `data/product`, `hooks/use-wishlist`, `components/modal`,
`api/modules/advertisement`, `sdk/cart`, `slots/page-frame`,
`web-components/salla-add-product-button`, `web-components/salla-cart-summary`,
`local-development/design-requirements`, `local-development/review-requirements`,
`web-components/salla-products-list`, `web-components/salla-products-slider`.
Starter code: `app/` at commit `ca53a05`. Installed engine: `@salla.sa/twilight-theme-engine`
1.0.228 (its `tailwind/**/*.tsx.txt` source copies and `dist/types`), Salla SDK
`@salla.sa/twilight` 3.0.85, `@salla.sa/twilight-components` 3.0.85.

Each finding is labelled **[docs]**, **[starter]** or **[engine source]** by where it was
confirmed. Nothing here relies on an API that was not seen in one of those places.

---

## R1. Six palette presets plus custom colours, with guaranteed contrast

**Decision**

1. Merchant settings (all verified formats, see R8):
   - `forme_palette` — `items` / `dropdown-list`, options `monochrome`, `forest`, `luxury`,
     `ocean`, `bloom`, `olive` (default), `custom`.
   - `forme_color_background`, `forme_color_surface`, `forme_color_text`, `forme_color_muted`,
     `forme_color_accent` — `string` / `color`, read only when `forme_palette` is `custom`.
     An empty or invalid value falls back to the `olive` preset's value for that role.
   - `forme_accent_source` — `items` / `dropdown-list`, `palette` (default) or `store`.
     `palette`: the accent is the preset's accent, or `forme_color_accent` when `custom`.
     `store`: the accent is the merchant's dashboard primary colour (`theme.color.primary`).
   - `announcement_is_dark` — `boolean` / `switch`, default on; the scheme for announcement bars
     that have no merchant colours.
   - The existing `footer_is_dark` and `topnav_is_dark` keep selecting the footer and top bar
     schemes.
2. A pure function, `app/lib/formePalette.ts`, ported from the reference's `theme.js`
   (`buildTheme`, `ensure`, `contrast`, `mix`), turns the five base colours plus the accent into
   two contrast-checked scheme token sets: light (`--forme-l-*`) and dark (`--forme-d-*`).
   Targets: text and muted ≥ 4.5:1 on background and surface, on-accent ≥ 4.5:1 on accent,
   accent-as-text ≥ 4.5:1, focus ring and accent-as-UI ≥ 3:1, sale and error ≥ 4.5:1. A colour
   that misses its target is moved toward black or white until it passes (the reference's
   `ensure`); the merchant's background and surface are kept as chosen.
3. `app/components/layout/FormeTokens.tsx` renders one `<style>` element in `ThemeLayout`
   containing `:root{…}` with the resolved tokens. Every value written there is a normalised
   `#RRGGBB` produced by `formePalette` — merchant strings never reach the stylesheet
   unvalidated. Using `:root` (not a wrapper `style` attribute) means portalled UI (drawers,
   sheets, the option sheet, engine modals) inherits the tokens.
4. When `forme_accent_source` is `palette` (default), `FormeTokens` also sets
   `--color-primary`, `--color-primary-dark`, `--color-primary-light` and
   `--color-primary-reverse` on `:root` to the resolved accent family, so `<salla-*>` web
   components and Tailwind `primary` utilities match FORME. With `store` those engine tokens
   are left untouched and the FORME accent follows them.
5. Semantic layer: `app/styles/01-settings/forme-tokens.scss` maps scheme tokens to semantic
   tokens (`--forme-bg`, `--forme-text`, `--forme-accent`, …) on `:root, .forme-scheme-light`
   and `.forme-scheme-dark`, as in the reference's `styles.css`. Components use only semantic
   tokens.
6. Merchant announcement colours (`ad.colors.bg` / `ad.colors.text`, R5) are honoured; the text
   colour is passed through the same `ensure` against the merchant background so it stays
   ≥ 4.5:1.

**Rationale**: the theme's colours come from merchant settings ([docs] `guide/styling`: tokens
can be added under `:root`; [docs] `data/theme`: `color.primary`, `reverse_text`, and the
`--color-primary*` family). Presets can be proved compliant by unit tests; custom colours are
made compliant by construction rather than by trusting the merchant's input. A `<style>` from
React renders on the server, so there is no flash and no DOM patching. Defaulting to the
palette accent gives every store the FORME look out of the box (decision Q1); merchants who
want their dashboard brand colour select `store`, which leaves the engine's brand tokens
authoritative.

**Alternatives considered**
- Presets only: rejected by the owner (FR-030 requires custom colours).
- Custom colours used verbatim with a warning: rejected — FR-030 requires readable output.
- Store primary colour as the default accent: rejected by the owner (Q1); kept as the explicit
  `store` option.
- Never overriding `--color-primary`: rejected — with the palette accent as default, web
  components would show the dashboard colour while FORME elements show the palette accent.
- Writing variables with `useDocumentClass`: its docs cover classes and attributes on
  `<html>`/`<body>`, not CSS custom properties; not used.
- Conditional visibility of the custom colour fields in the theme editor: not found in the
  docs or in the manifest checker; not relied on. Each custom field's description says it
  applies only when `forme_palette` is `custom`.

**Preset check (2026-12-03)**: the six reference presets already meet the light-scheme targets
without correction. Lowest ratios: muted on surface 4.9:1 (bloom), on-accent 6.1:1 (ocean),
accent as text on surface 5.3:1 (luxury, ocean). Dark-scheme values are derived and corrected
by `ensure`, and are proved by the unit tests.

**Colour-role mapping (six reference tokens → five editable colours + derived values)**

| Reference token | Editable setting (custom palette) | Resolved value |
|---|---|---|
| `bg` | `forme_color_background` | as entered (validated hex), else the `olive` value |
| `surface` | `forme_color_surface` | as entered, else `olive` |
| `text` | `forme_color_text` | `ensure(text, [bg, surface], 4.5)` |
| `muted` | `forme_color_muted` | `ensure(muted, [bg, surface], 4.5)` |
| `accent` | `forme_color_accent` (used only when `forme_accent_source = palette`) | `palette` (default): preset accent or the entered colour; `store`: `theme.color.primary` |
| `onAccent` | **not editable — derived** | `ensure('#FFFFFF', [accent], 4.5)`, falling back toward black; i.e. white or a dark tone, whichever passes |

Further derived values (light scheme): `accentHover` (accent mixed 16 % toward black or white,
by the on-accent's lightness), `accentText` (`ensure(accent, [bg, surface], 4.5)`), `focus`
(`ensure(accent, [bg, surface], 3)`), `sale` (`ensure(#9C3F2A, …, 4.5)`), `onSale`, `error`
(`ensure(#A3321F, …, 4.5)`). Dark scheme: `bg` is the darker of text/bg pushed to luminance
≤ 0.045, then `text`, `alt`, `muted`, `accent`, `onAccent`, `accentText`, `focus`, `sale`,
`onSale`, `error` derived with the reference's targets (text ≥ 7:1 on dark bg). All formulas
come from the reference's `buildTheme`; the full token list is in
[contracts/design-tokens.md](contracts/design-tokens.md).

**Decision (Q1, agreed)**: `forme_accent_source` defaults to `palette`; `store` is an explicit
merchant option.

---

## R2. Option selection from a card without per-product list requests

**Findings**
- **By default**, list items carry one `image` (URL only), `has_options` (list-side flag) and no
  `options`, `images` or `skus` [docs] `data/product`, [engine source] `dist/types/index.d.ts`.
- **Capability to validate**: the `<salla-products-list>` and `<salla-products-slider>` web
  components document an `includes` property ("Supported values are `options` … and `images`")
  that requests extra data with each product [docs] their web-component pages. The installed
  engine's React data path does **not** expose it: `product.list(params)` /
  `ProductsListParams` (engine 1.0.228) has no `includes` field, and the starter's home and
  category lists use the React `SallaProductsList` from `@salla.sa/twilight-components-react`
  with that loader, not the web component [engine source], [starter]. Whether the underlying
  list API accepts an equivalent parameter through a documented path, and at what payload cost,
  is decided by R12, not assumed.
- `has_options` does not say whether any option is required; `ProductOption.required` exists
  only on detail data [engine source].
- The engine card adds through `<salla-add-product-button>` [engine source]
  `tailwind/components/product/ProductCard.tsx.txt`. That button calls
  `salla.cart.addItem({ id, quantity, endpoint: 'quickAdd' })` and validates a
  `<salla-product-options>` with the same `product-id` if one is in the document
  [components source] `salla-add-product-button2.js`, [docs] its web-component page. What the
  quick-add endpoint does for a product whose options are required is decided server-side and
  is **not documented** [docs] `sdk/cart`; the SDK has no client-side redirect for it
  [SDK source].
- The engine's `AddToCartForm` (exported from `@salla.sa/twilight-theme-engine/product`) renders
  `SallaProductOptions` + `SallaAddProductButton` in a `<form>` that submits through
  `salla.form.onSubmit('cart.addItem', …)` and refreshes the price with
  `salla.product.getPrice` on change [engine source]. The starter has a fork of it at
  `app/components/product/AddToCartForm.tsx` (props `product`, `stickyAddToCart`,
  `giftingIntro`, `formStartSlot`, `formEndSlot`) [starter].
- Product detail is fetched with `product.queries.detail(id)` from
  `@salla.sa/twilight-theme-engine/api/product` [engine source `dist/api/product.d.ts`],
  already used by the starter with TanStack Query.

**Decision**
- Card with `has_options !== true` and status `sale`: add with `SallaAddProductButton`
  (unchanged engine behaviour: booking, donation, pre-order, notify and quick-buy rules stay in
  the web component).
- Card with `has_options === true` and not sold out: the add control is a FORME button
  "Choose options". Subject to the gate below, it opens the single `OptionSelectionSheet`
  instance; if the gate fails, it navigates to the product page instead. Only when opened does the sheet fetch that
  product's detail (one request per shopper action, cached by TanStack Query), then render the
  theme's `AddToCartForm` in a compact mode (no sticky bar). The form validates every required
  option, shows the selected combination's price and availability, and adds through the same
  SDK submit path as the product page. On `cart::item.added` the sheet closes; on
  `cart::item.added.failed` it stays open with the error.
- Inline option chips on cards: **not offered by default** (C6). They are reconsidered only if
  R12 approves bulk options for the list paths that render cards.
- Cards make no product requests while rendering (FR-028).

**Rationale**: reuses the product page's documented, engine-supported option form instead of
inventing an option API; the detail request is user-initiated, not per list item.

**Alternatives considered**
- Quick-add through the button for every product and rely on the server: rejected — behaviour
  for required options is undocumented and FR-024 requires a working selection flow.
- Link to the product page for products with options: rejected as primary (spec requires a
  selection flow); kept as the error fallback inside the sheet if the detail request fails.
- Prefetch details for visible cards: rejected — per-product requests (FR-028, review rule).

**Risk and gate (first technical task)**: `<salla-add-product-button>` finds its options with
`document.querySelector('salla-product-options[product-id="…"]')` [components source], so two
options forms for the same product in one document could validate or read the wrong one. The
first task reproduces this on a product page: open the sheet from a card for the page's own
product (and for a different product) while the page form is present, choose different options
in each, add from each, and inspect the cart lines.

- **Pass** (each add contains exactly its own form's options, every time): keep the in-place
  sheet, with exactly **one** sheet instance mounted in `ThemeLayout` (one options form at most
  besides the page's), and on the product page the card for the page's own product goes to the
  page form instead of opening the sheet.
- **Fail** (any wrong, missing or cross-form options): use the single safe fallback — the card's
  "Choose options" action navigates to the product page (engine `Link`) where the page's own
  form is the only options form. No in-place sheet ships.

FR-024 allows either outcome; it forbids adding a wrong combination. Quickstart V3.

---

## R3. Live wishlist and cart counts

- Wishlist: `useWishlist()` returns `ids`, `count`, `has`, `add`, `remove`, `toggle`,
  `loading`, `error`; one shared store, updated when the SDK changes items elsewhere. During SSR
  and hydration `ids` is empty; a guest gets Salla's sign-in notice and `toggle` resolves
  `false` [docs] `hooks/use-wishlist`.
  **Decision**: the header gains a wishlist entry point (the starter's desktop header has none)
  linking with the engine `Link` to the account wishlist route, showing `count` once hydrated.
  The badge reserves its width so it causes no shift. Cards keep `WishlistHeartButton` with
  `aria-pressed`.
- Cart: the header's `SallaCartSummary` "updates itself whenever the cart changes" and links to
  the cart [docs] `web-components/salla-cart-summary`; the SDK fires `cart::updated` with a
  summary including `count` [docs] `sdk/cart`; `MobileBottomBar` already subscribes to it with
  the same function reference and cleanup [starter].
  **Decision**: keep both; restyle only.

**Supported**: yes. No spec change needed, but the spec should note counts appear after the
page loads (decision C4, applied to FR-015).

---

## R4. Announcement bar with several announcements and previous/next controls

- Data: `advertisement.queries.list()` returns every active ad in one request; ads have
  `description`, optional `title`, `url`, `target`, `icon`, `colors: { bg, text }`, and
  `pages`; `advertisementsFor(ads, slug)` filters for a page. No rotation is provided by the
  engine. Closing an ad is recorded under `statusAd-<id>` [docs] `api/modules/advertisement`.
- The starter's `PageAdvertisements` fork renders every matching ad stacked, keeps the close
  behaviour, skips ads inside the Salla app, and keeps page matching in the editor preview
  [starter], recorded in `FORKS.md`.

**Decision**: keep the fork's data, matching, dismissal, in-app and preview rules; change only
its presentation: with one ad it is a single bar; with several it shows one at a time with
previous/next buttons (labelled, direction-aware), a position indicator, `aria-live="polite"`
for the change, and no automatic rotation (so nothing moves without user action; satisfies
reduced motion). Each ad keeps its close button. Update the `FORKS.md` row.

**Supported**: yes, as theme presentation over documented data. Spec correction C3 adds the
existing dismiss and merchant-colour behaviour to FR-006.

---

## R5. Navigation and mega menu

- Data: `menu.queries.header()` [starter `HeaderMainMenu.tsx`], `MenuItem` has `title`, `url`,
  `image` (per item, any level), `children`, `target` [engine source types]. Overflow into a
  "More" item is controlled by `enable_more_menu` [starter `lib/menuOverflow.ts`]. Panels can
  show featured products through one list request per panel [starter].
- Accessibility gap in the starter: panels open on `mouseenter`/`focus` but there is no
  `aria-expanded`, no Escape handling and no explicit close when focus leaves.

**Decision**: keep data, overflow and featured products; add a disclosure pattern — the
top-level item gets `aria-expanded` and `aria-controls`; Escape closes and returns focus to the
top-level item; focus leaving the item and panel closes it; no focus trap (FR-031). FORME
styling for columns and menu images.

---

## R6. Header, mobile menu, entry points, footer

[starter] and [docs] `slots/page-frame`:
- `Header.tsx` (theme-owned) renders `header:start` / `header:end` hook slots, `SallaSearch`
  (opened via `search::open`), `SallaUserMenu`, `SallaCartSummary`, the store-info intro,
  `HeaderTopnav`, `HeaderMainMenu`, `HeaderNav` (mobile drawer) and honours `header_layout`,
  `header_is_sticky`, `header_show_store_info`, `header_store_info_home_only`,
  `topnav_is_dark`, `important_links`, `enable_more_menu`.
- Language and currency: `openStoreSwitcher` dispatches `localization::open`
  (`SallaLocalizationModal`) or opens the Salla app's sheets; mounted only when the store is
  multilingual or has currencies enabled [starter `lib/storeSwitchers.ts`, `ThemeLayout.tsx`].
- Mobile drawer `HeaderNav` uses `useDialogFocus` (Tab trap, focus return) and Escape
  [starter]. `MobileBottomBar`, `MobileAccountSheet`, `ImportantLinksSheet`,
  `MobilePageTitleBar` exist [starter].
- Footer fork renders `footer:start`, `copyright`, `footer:end` slots, `SallaContacts`,
  `SallaSocial`, `SallaPayments`, `SallaTrustBadges`, `SallaAppsIcons`, `SallaMenu`, the tax
  number and certificate, and honours `footer_is_dark` [starter].

**Decision**: restyle all of these to FORME; behaviour, settings and slots unchanged. Add the
wishlist entry (R3). C5 (agreed): the drawer already opens from the inline-start edge from
768 px up (`header.scss`, `inset-inline-start: 0`); below 768 px it is a bottom sheet. Change
only the phone presentation of `.site-nav-drawer` to the same inline-start panel (full width
or near full width, clearing the bottom bar); its focus trap, Escape walk-back and drill-in
columns are unchanged.

---

## R7. The product card everywhere

- `registry.register('product:card', X)` then `registry.override('product:card', X)`; the card
  must keep wishlist, add-to-cart via `salla-add-product-button`, out-of-stock state and badges;
  it must not render the engine `ProductCard` (infinite loop) [docs] recipe.
- Engine card props: `product`, `layout` (`vertical` | `horizontal` | `fullImage` | `minimal` |
  `special`), `className`, `withShadow`, `withQuantity`, `withoutAddButton`, `index`,
  `imagePriority`, `sizes`; it shows `preorder.label`, `promotion_title`, remaining quantity,
  sale / starting / regular price, `rating.stars`, `subtitle`, donation state, and maps
  sold-out to `out-and-notify` when `notify_when_available_in_card !== false` [engine source].
- The starter's `ProductCard.tsx` wraps the engine card and changes its DOM after render
  (`setAttribute`, inline `display: none`, `MutationObserver`) and is **not registered** — only
  theme-owned lists use it [starter].

**Decision**: replace the wrapper with a FORME card that renders its own markup with the
engine `Image` and `useMoney`, supports every layout and prop above, and is registered with
`register` + `override` in `app/router.tsx`. This removes the DOM patching (constitution
Principle II) and extends the card to engine-rendered lists.

**Web-component lists (capability to validate)**: lists drawn inside `<salla-*>` web
components do not use the React registry. `<salla-products-list>` and
`<salla-products-slider>` document `product-card-component` — the tag of a custom element that
"receives the product through its `product` property", falling back to `salla-product-card`
when no such element is registered [docs]. The docs do not say how the element must be
registered, the documented default (`custom-salla-product-card`) and the fallback text are
inconsistent, and a React card would need a custom-element wrapper. Tasks therefore:
1. Inventory every card-rendering list path on home, category, search, brand, tag, wishlist and
   product pages (and the search modal), recording for each: React registry path, React
   `SallaProductsList`/`SallaProductsSlider` with a theme render prop, or a `<salla-*>` web
   component.
2. For web-component paths only, prototype a custom-element card on a demo store and confirm
   the property contract. Adopt it only if it works in both directions and keeps add-to-cart,
   wishlist and sold-out behaviour; otherwise style Salla's card to match FORME (C2, FR-021).

**Second-image hover (C1)**: by default list items have only `image`. A second image is shown
only if R12 approves bulk `images` for the paths that render cards; otherwise the card uses a
hover treatment of the main image.

---

## R8. Setting formats and the manifest

[engine source] `dist/chunk-*.js` used by `twilight-check-manifest`: allowed types `string`,
`boolean`, `collection`, `number`, `items`, `static`; `string` formats include `color`,
`image`, `url`, `text`, `textarea`, `icon`; `items` formats `dropdown`, `dropdown-list`,
`variable-list`; `boolean` format `switch`. [docs] `guide/settings`: read through
`useTheme().settings`; booleans that default on test `!== false`; dropdowns arrive as a string
or `[{ value }]` and must be normalised. The starter's `twilight.json` already uses
`string`/`color` (component field) and Arabic-only setting labels.

**Decision (Q2, agreed)**: bilingual `{ ar, en }` setting labels are not documented, so new
settings follow the starter's Arabic-string labels and descriptions; revisit if Salla documents
the object form.

---

## R9. Typography

The reference uses Archivo (display), Instrument Sans (UI) and IBM Plex Sans Arabic. The engine
sets `--font-main` from the merchant's chosen font [docs] `guide/styling`; Tailwind
`fontFamily.primary` maps to it [starter].

**Decision (Q3, agreed)**: this feature uses `--font-main` for all text and expresses FORME
typography through the reference's scale, weights, letter-spacing, case and line-heights. A
bundled FORME display font is out of scope.

---

## R10. Motion, RTL, responsiveness, performance

- Motion: CSS transitions only (menu panels, sheet, announcement change, card hover), all
  inside `@media (prefers-reduced-motion: no-preference)`. No animation library (the reference's
  GSAP is not needed here). No new runtime dependencies.
- RTL/LTR: logical properties and Tailwind logical utilities; direction-aware icons flip via
  `[dir='rtl']`; tests render both directions.
- Responsive: starter breakpoints (`app/styles/01-settings/breakpoints.scss`) — compact header
  below `lg`; card grid untouched (list layouts belong to later specs).
- Performance: header, announcement, menu and card reserve their space; the card image keeps a
  fixed aspect frame from `product_card_img_ratio`; critical CSS (`critical.scss`,
  `critical-product.scss`) includes header and card styles so first paint is styled.

---

## R11. Licensed imagery and the default placeholder

- The starter's product placeholder is a Raed theme asset on Salla's CDN
  (`lib/productImage.ts`). FORME ships its own neutral, imagery-free SVG placeholder (no people)
  and records it in a new asset register.
- This feature ships no photographs. Preview-store and screenshot imagery is sourced later;
  every asset is recorded in `ASSETS.md` (source, licence, commercial-use confirmation,
  confirmation it shows no female models) per constitution Principle VIII. Reference images
  from `../react_theme_salla` are not copied.

---

## R12. Measured decision: bulk `images` / `options` with list data

**Question**: should card lists request product images and/or options in bulk (C1 second image,
C6 inline chips), instead of the default light list items?

**Preconditions (all must hold, else the answer is "no")**
1. A documented path exists for each list that renders cards: `includes` on the
   `<salla-products-list>` / `<salla-products-slider>` web components, or a documented
   equivalent on the engine's `product.list` data path. No undocumented query parameter is
   added to the engine client.
2. The request count does not change: still one request per list page, never per product.

**Measurement (demo store, before any implementation that depends on it)**
- Lists: home "latest" (15 products), a category page (first page), search results, a
  products slider block. Each with: no includes, `images`, `options`, both.
- Record per case, median of 5 cold runs on a throttled mobile profile:
  response bytes (compressed) per page, response time, and Lighthouse performance on that page.

**Decision rule (proposed thresholds, confirmed or adjusted when the numbers exist)**
- `images` is approved for a list path if compressed bytes grow ≤ 25 % and ≤ 30 KB per page,
  response time grows ≤ 150 ms median, and Lighthouse performance does not drop by more than
  2 points.
- `options` is approved only if the same limits hold **and** the resulting chips can add
  through the single safe flow of R2 without a second options form.
- Otherwise: not approved; cards keep the main-image hover and the "Choose options" action.

**Outcome recorded in**: this section (table of measurements and the decision), before the
card tasks that depend on it.

