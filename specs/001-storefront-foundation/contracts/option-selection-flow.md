# Contract: Option selection flow (`OptionSelectionSheet`)

Opened from a card's "Choose options" button for a product with `has_options === true`.

> **Chosen flow (gate G1, 2026-12-03): product-page navigation.** G1 failed: two forms for one
> product render identical option ids, and choosing in the second form changed the first
> (research R2). "Choose options" is an engine `Link` to `product.url`; no sheet ships. The
> sections below describe the rejected in-place sheet and are kept for the record only.

## One safe flow, chosen by gate G1

The first technical task reproduces the duplicate-form risk on a product page (research R2):
with the page's own options form present, open the sheet for the same product and for another
product, choose different options in each, add from each, and inspect the cart lines.

| G1 result | Flow that ships | Rules |
|---|---|---|
| Pass: every add contains exactly its own form's options | In-place sheet | Exactly **one** `OptionSelectionSheet` instance, mounted once in `ThemeLayout` and driven by shared state, so at most one sheet form exists besides the page's. On a product page, the card for that page's own product goes to the page form instead. |
| Fail: any wrong, missing or cross-form options | Product-page navigation | "Choose options" is an engine `Link` to `product.url`; no sheet ships. The page's own form is the only options form. |

Nothing below applies if G1 fails.

## Inputs

- Shared state in `ThemeLayout`: `{ productId, productName, productUrl } | null`; cards call
  `openOptions(product)`; one sheet renders it.

## Behaviour

| State | Entered when | Shows | Leaves when |
|---|---|---|---|
| loading | sheet opens | title, skeleton | detail query resolves / fails |
| ready | `product.queries.detail(id)` succeeds | product image (detail `images[0]` or list image), name, theme `AddToCartForm` in compact mode: `SallaProductOptions`, quantity, price, `SallaAddProductButton` | shopper submits |
| adding | form submitted (`salla.form.onSubmit('cart.addItem', …)`) | button busy | `cart::item.added` → close; `cart::item.added.failed` → ready + error |
| error | detail query fails | message, retry, link to `productUrl` | retry / close |

- Required options are validated by the form and `<salla-product-options>`; nothing is added
  until they are valid (FR-024).
- Price and availability update through `salla.product.getPrice` as options change (engine
  `AddToCartForm` behaviour); unavailable combinations are shown as unavailable and cannot be
  added.
- The detail query uses TanStack Query caching; reopening the same product does not refetch
  while cached.
- SDK listeners are subscribed with one function reference and removed in the effect cleanup.
- Compact mode of `AddToCartForm`: no sticky bar, no `formStartSlot`/`formEndSlot` content that
  belongs to the product page; all option, quantity, gifting and notify behaviour kept.

## Presentation and accessibility

- Phones: bottom sheet (`common/BottomSheet`); tablet/desktop: centred dialog with the same
  content. Both are modal: `role="dialog"`, `aria-modal="true"`, labelled by the title, focus
  trapped (`useDialogFocus`), Escape and backdrop close, focus returns to the card button,
  background scroll locked.
- FORME tokens and type; logical CSS; works at 320 px.
- Motion only with `prefers-reduced-motion: no-preference`.

## Must be proved first (gate G1, quickstart V3)

1. On a product page with its form present: the sheet for the same product and for another
   product each add exactly their own options (repeat 5 times, both languages).
2. Adding a product with required options from a home-page card adds the selected combination.
3. The same on a category page and inside a mega-menu panel.
4. On a product page, a card for the same product does not open a second options form.
