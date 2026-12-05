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

## QA

- [ ] P010 Browser check: carousel at 1920/1440/1024/768/390/320 px, AR + EN
- [ ] P011 Progress bar tracks scroll position
- [ ] P012 Verify ProductCard renders correctly inside the carousel
- [ ] P013 Empty-state check (no products)
- [ ] P014 Verify block appears in theme editor
