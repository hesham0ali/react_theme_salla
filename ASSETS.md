# Asset register

Every image, icon, font and video the FORME theme ships, uses in its screenshots, documentation
or marketing, or places in a preview store, with its source and licence (constitution
Principle VIII). No asset may show a female model in theme-supplied defaults, placeholders,
preview-store content, Marketplace screenshots or theme marketing materials. Merchants'
own uploaded catalogue imagery is theirs and is not listed here.

Add a row before an asset is used. An asset without a complete row must not ship.

| Asset | Used where | Source | Licence | Commercial Marketplace use confirmed | No female models confirmed | Added |
|---|---|---|---|---|---|---|
| `app/assets/forme-placeholder.svg` | Product image placeholder when a product has no photo (`app/lib/productImage.ts`) | Drawn for FORME in this repository (geometric hanger mark, no people, no text) | Original work of the theme author | Yes | Yes (no people) | 2026-12-03 |

## Storefront Foundation review (T070, 2026-12-05)

The tracked theme asset inventory contains exactly one implementation asset added by the
Storefront Foundation: `app/assets/forme-placeholder.svg`. Its source, ownership, commercial-use
status and no-people status are complete, so T070 passes for the feature's repository assets.

This does **not** approve the current local demo-store/`twilight.preview.json` imagery for a
Marketplace listing. Those merchant/preview uploads are not shipped by the theme and are outside
T070's feature-asset scope, but any image selected for Marketplace screenshots or a partner-run
preview store must be added here with its source and licence first. The current hero preview image
also contains a background female figure and therefore must not be used in FORME-supplied defaults
or Marketplace material under Constitution Principle VIII.

## Not yet licensed (do not ship)

- Imagery in `../react_theme_salla/public/assets/`: only the nine `male/` photos have recorded
  Unsplash sources (`IMAGE_SOURCES.md` there); the six hashed images and the three `product/`
  images have no recorded source. None is used by this theme.
