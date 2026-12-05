# tasks: Product Carousel (New Arrivals)

## Implementation

- [X] P001 Add `showProgressBar` prop to `app/components/common/ScrollCarousel.tsx`
- [X] P002 Add `NewArrivals` component in `app/components/home/NewArrivals.tsx`
- [X] P003 Add SCSS for new-arrivals in `app/styles/04-components/home-blocks.scss`
- [X] P004 Add `forme-new-arrivals` component entry to `twilight.json`
- [X] P005 Add locale keys to `locales/ar.json` and `locales/en.json`
- [X] P006 Export from `app/components/home/index.ts`
- [X] P007 Register in `app/router.tsx`

## Tests

- [X] P008 Add `tests/components/home/NewArrivals.test.tsx`
- [X] P009 Extend `tests/components/common/ScrollCarousel.test.tsx` for `showProgressBar`

## QA (requires developer — add block to demo store homepage in theme editor)

**Before running QA:** reload `http://localhost:5173/__twilight/editor` once. (Same reason as
S008 note above — browser stale schema, not a code issue.)

- [ ] P010 Carousel at 1920/1440/1024/768/390/320 px: 4-up/2.6-up/1.6-up widths, no overflow, AR + EN
- [ ] P011 Progress bar moves as track scrolls; correct width (thumb = visible fraction)
- [ ] P012 ProductCard renders with correct badges, pricing, quick-add — same as product list pages
- [ ] P013 Prev/next buttons in heading navigate one page; disabled at ends
- [ ] P014 Alt background spans full section width; correct color in all six presets
- [ ] P015 Block appears in theme editor; products picker populates from store; limit and view_all_url work
- [ ] P016 Skeleton shows during load; block disappears when store has no products for the source
