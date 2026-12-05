# tasks: Shop by Category

## Implementation

- [X] S001 Add `ShopByCategory` component in `app/components/home/ShopByCategory.tsx`
- [X] S002 Add SCSS for shop-by-category layout in `app/styles/04-components/home-blocks.scss`
- [X] S003 Add `forme-shop-by-category` component entry to `twilight.json`
- [X] S004 Add locale keys to `locales/ar.json` and `locales/en.json`
- [X] S005 Export from `app/components/home/index.ts`
- [X] S006 Register in `app/router.tsx` via `registerHomeComponents` and `registerHomeComponentConfig`

## Tests

- [X] S007 Add `tests/components/home/ShopByCategory.test.tsx`

## QA (requires developer — add block to demo store homepage in theme editor)

**Before running QA:** reload `http://localhost:5173/__twilight/editor` once in your browser.
The local editor caches `virtual:twilight/schema`; if the browser was closed when
`twilight.json` was last modified, it will not show the new block until you reload.
(This is not a code issue — the dev server serves the correct schema; only the browser tab
needs refreshing.)

- [ ] S008 Grid at 1920/1440/1024/768/390/320 px: no horizontal overflow, correct column layout AR + EN
- [ ] S009 Desktop hover: image scales to 1.045, arrow circle fades in; reduced-motion suppresses both
- [ ] S010 Tablet: 2-column grid with correct row heights (460px + 280px + 280px)
- [ ] S011 Mobile: horizontal scroll carousel, 72% wide cards, scroll-snap
- [ ] S012 All six FORME presets: white label text readable on dark gradient overlay
- [ ] S013 Block appears in theme editor; categories picker populates from store; view_all_url link picker works
- [ ] S014 2 and 3 category variants: grid modifier classes change layout correctly
