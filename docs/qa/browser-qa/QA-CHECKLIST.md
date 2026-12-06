# FORME Browser QA Checklist

**Commit:** `5eebca0`  
**Status vocabulary:** `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`  
**Discovered scenarios:** 134

No item may be marked PASS from source review or automated tests alone.

## 001 — Storefront Foundation (6)

- [x] **T044** — Announcements, desktop mega-menu Tab/Escape, sticky header, signed-in wishlist — `BLOCKED`
- [x] **T050** — Mobile navigation variants at 390 px and 320 px — `FAIL`
- [x] **T055** — Guest and signed-in entry points, wishlist, language and currency — `BLOCKED`
- [x] **T060** — Footer light mode, mobile clearance without bottom bar, in-sheet widgets — `BLOCKED`
- [x] **T064** — Six presets and custom colours in the live theme editor — `PASS`
- [x] **T069** — 200% zoom, accessibility scan, responsive matrix, reduced motion, network, CLS and visual evidence — `FAIL`

## 002 — Hero Carousel (45)

- [x] **HQ01** — AR home, hero at position 0: transparent header activates — `PASS`
- [ ] **HQ02** — Hero moved after position 0: transparent header does not activate — `NOT RUN`
- [ ] **HQ03** — Hero disabled/removed: transparent header does not activate — `NOT RUN`
- [ ] **HQ04** — `hero_header_overlap: false`: normal header and no negative margin — `NOT RUN`
- [ ] **HQ05** — Multiple hero blocks: only position-0 hero affects header — `NOT RUN`
- [ ] **HQ06** — Active announcement with position-0 hero overlap — `NOT RUN`
- [x] **HQ07** — Mobile 390 px overlap and header offset — `PASS`
- [ ] **HQ08** — Mobile 390 px with overlap disabled — `NOT RUN`
- [ ] **HQ09** — `hero_animate: false` disables all motion and autoplay — `NOT RUN`
- [ ] **HQ10** — Animation on, autoplay off; manual navigation remains — `NOT RUN`
- [x] **HQ11** — Three-second autoplay duration — `PASS`
- [x] **HQ12** — Three-second transition duration — `PASS`
- [x] **HQ13** — Ken Burns disabled independently — `PASS`
- [ ] **HQ14** — Crossfade disabled independently — `NOT RUN`
- [ ] **HQ15** — Text animation disabled independently — `NOT RUN`
- [x] **HQ16** — Reduced motion suppresses motion and autoplay — `PASS`
- [ ] **HQ17** — Per-slide eyebrow colour — `NOT RUN`
- [ ] **HQ18** — Per-slide heading colour — `NOT RUN`
- [ ] **HQ19** — Per-slide subtitle colour — `NOT RUN`
- [ ] **HQ20** — Primary CTA background and text colours — `NOT RUN`
- [ ] **HQ21** — Secondary CTA background, text and border colours — `NOT RUN`
- [ ] **HQ22** — Overlay colour and 40% opacity — `NOT RUN`
- [ ] **HQ23** — Zero/missing overlay opacity suppresses overlay — `NOT RUN`
- [ ] **HQ24** — Global control colour — `NOT RUN`
- [ ] **HQ25** — Empty colour fields use safe defaults — `NOT RUN`
- [ ] **HQ26** — Per-slide colours are direction-independent in AR/EN — `NOT RUN`
- [ ] **HQ27** — Products quick destination in AR and EN — `NOT RUN`
- [ ] **HQ28** — Categories quick destination — `NOT RUN`
- [ ] **HQ29** — Brands quick destination — `NOT RUN`
- [x] **HQ30** — Custom CTA URL — `PASS`
- [ ] **HQ31** — Empty custom CTA has safe fallback — `NOT RUN`
- [x] **HQ32** — Secondary CTA destination and URL — `PASS`
- [x] **HQ33** — Default mobile bottom-nav configuration — `PASS`
- [x] **HQ34** — Bottom nav disabled; safe hamburger fallback — `PASS`
- [ ] **HQ35** — Categories tab disabled; safe hamburger fallback — `NOT RUN`
- [ ] **HQ36** — Explicit mobile header menu plus categories tab — `NOT RUN`
- [ ] **HQ37** — Account sheet contains in-sheet footer — `NOT RUN`
- [x] **HQ38** — Page footer visible with active bottom nav — `PASS`
- [x] **HQ39** — 390 px footer clearance with active bottom bar — `PASS`
- [x] **HQ40** — 390 px footer spacing with bottom bar disabled — `PASS`
- [x] **HQ41** — `footer_is_dark: false` light footer — `PASS`
- [x] **HQ42** — Dark footer link readability at 390 px — `PASS`
- [x] **HQ43** — Four-column footer at 1440 px — `PASS`
- [x] **HQ44** — Sticky header at 1440 px — `PASS`
- [ ] **HQ45** — Overlapped header transitions solid on scroll and back — `NOT RUN`

## 003 — Shop by Category (7)

- [x] **S008** — 1920/1440/1024/768/390/320, AR/EN, layout and overflow — `PASS`
- [ ] **S009** — Desktop hover scale/arrow and reduced-motion suppression — `NOT RUN`
- [x] **S010** — Tablet two-column grid and row heights — `PASS`
- [x] **S011** — Mobile 72% scroll-snap carousel — `FAIL`
- [x] **S012** — Label readability across six palettes — `PASS`
- [x] **S013** — Editor presence, category picker and view-all link picker — `PASS`
- [ ] **S014** — Two- and three-category layout variants — `NOT RUN`

## 004 — New Arrivals (7)

- [x] **P010** — 1920/1440/1024/768/390/320, AR/EN, carousel widths and overflow — `PASS`
- [x] **P011** — Progress bar position and visible-fraction width — `PASS`
- [x] **P012** — ProductCard badges, pricing and Quick Add parity — `FAIL`
- [x] **P013** — Previous/next page navigation and end states — `PASS`
- [x] **P014** — Full-width alternate background across six presets — `PASS`
- [ ] **P015** — Editor product picker, limit and view-all link — `NOT RUN`
- [x] **P016** — Loading skeleton and empty-source disappearance — `FAIL`

## 005 — FAQ Accordion (15)

- [x] **FA-QA01** — Split layout at 1440 px, AR/EN — `PASS`
- [x] **FA-QA02** — Split layout at 768 px without sticky head — `PASS`
- [x] **FA-QA03** — Mobile layout and 16 px questions at 390 px — `PASS`
- [ ] **FA-QA04** — Stacked layout on desktop and mobile — `NOT RUN`
- [x] **FA-QA05** — Single-open toggle behavior — `PASS`
- [x] **FA-QA06** — Tab, Enter and Space interaction — `PASS`
- [x] **FA-QA07** — Closed/open icon and accent state — `PASS`
- [ ] **FA-QA08** — Contact CTA and href — `NOT RUN`
- [x] **FA-QA09** — FAQ JSON-LD in page source — `PASS`
- [x] **FA-QA10** — RTL alignment and logical padding — `PASS`
- [x] **FA-QA11** — Reduced-motion behavior — `PASS`
- [ ] **FA-QA12** — Twenty items and complete JSON-LD — `NOT RUN`
- [ ] **FA-QA13** — Empty collection hides block — `NOT RUN`
- [ ] **FA-QA14** — Two block instances maintain independent state — `NOT RUN`
- [x] **FA-QA15** — Palette switch updates section and accent — `PASS`

## 006 — Benefits & Perks (12)

- [x] **PK-QA01** — Four-item row at 1440 px, AR/EN — `PASS`
- [ ] **PK-QA02** — Two-item two-column row — `NOT RUN`
- [ ] **PK-QA03** — Eight items in two rows — `NOT RUN`
- [x] **PK-QA04** — Tablet two-column cap — `PASS`
- [x] **PK-QA05** — Mobile single column with stacked icon — `PASS`
- [ ] **PK-QA06** — Linked perk href and hover — `NOT RUN`
- [x] **PK-QA07** — Unlinked perk is non-interactive — `PASS`
- [x] **PK-QA08** — Icon circle dimensions and colours — `PASS`
- [ ] **PK-QA09** — Empty items hide block — `NOT RUN`
- [x] **PK-QA10** — Palette switch updates borders/icons — `PASS`
- [x] **PK-QA11** — RTL grid and inline-start icon — `PASS`
- [ ] **PK-QA12** — Keyboard focus ring on linked perk — `NOT RUN`

## 007 — Story Section (14)

- [x] **ST-QA01** — Three items at 1440 px, AR/EN — `PASS`
- [x] **ST-QA02** — Tablet 50/50 layout with list hidden — `PASS`
- [x] **ST-QA03** — Mobile stacked 4:5 layout with list visible — `PASS`
- [x] **ST-QA04** — Scroll reveal — `PASS`
- [ ] **ST-QA05** — Reveal suppressed by reduced motion/G4 — `NOT RUN`
- [ ] **ST-QA06** — Looping video over image — `NOT RUN`
- [ ] **ST-QA07** — Video hidden under reduced motion — `NOT RUN`
- [ ] **ST-QA08** — Top/center/bottom focal points — `NOT RUN`
- [x] **ST-QA09** — Tag chip position — `PASS`
- [x] **ST-QA10** — CTA destination — `PASS`
- [ ] **ST-QA11** — Missing image hides block — `NOT RUN`
- [x] **ST-QA12** — RTL image/copy composition — `PASS`
- [ ] **ST-QA13** — Multiple independent reveal instances — `NOT RUN`
- [x] **ST-QA14** — Palette updates heading and borders — `PASS`

## 008 — Customer Reviews (12)

- [ ] **RV-QA01** — Four reviews and 4.8 aggregate at 1440 px, AR/EN — `NOT RUN`
- [x] **RV-QA02** — Three reviews with empty fourth slot — `PASS`
- [x] **RV-QA03** — Tablet 2×2 grid and borders — `PASS`
- [x] **RV-QA04** — Mobile horizontal scroll with 84% cards — `PASS`
- [ ] **RV-QA05** — Four-of-five star rendering — `NOT RUN`
- [ ] **RV-QA06** — Avatar image — `NOT RUN`
- [x] **RV-QA07** — Initial fallback without avatar — `PASS`
- [ ] **RV-QA08** — Product name and verified badge — `NOT RUN`
- [x] **RV-QA09** — Footer note — `PASS`
- [ ] **RV-QA10** — No aggregate summary without rating — `NOT RUN`
- [x] **RV-QA11** — Palette updates borders and text — `PASS`
- [x] **RV-QA12** — RTL first-card logical border — `PASS`

## 009 — Lookbook (16)

- [x] **LK-QA01** — Three hotspots in AR/EN at 1440 px — `PASS`
- [x] **LK-QA02** — Tablet media above copy — `PASS`
- [x] **LK-QA03** — Mobile edge-to-edge media and bottom popovers — `PASS`
- [x] **LK-QA04** — Escape closes and restores focus — `PASS`
- [ ] **LK-QA05** — Outside click closes — `NOT RUN`
- [ ] **LK-QA06** — Popover close button — `NOT RUN`
- [ ] **LK-QA07** — Pulse animation when motion is allowed — `NOT RUN`
- [x] **LK-QA08** — Pulse suppressed by reduced motion — `PASS`
- [ ] **LK-QA09** — Pop-in animation — `NOT RUN`
- [x] **LK-QA10** — Product name, price, image and link load — `BLOCKED`
- [x] **LK-QA11** — Missing product unavailable state — `FAIL`
- [x] **LK-QA12** — Numbered list activates hotspot — `PASS`
- [x] **LK-QA13** — CTA includes total price — `BLOCKED`
- [ ] **LK-QA14** — Edge hotspot popover collision handling — `NOT RUN`
- [x] **LK-QA15** — RTL preserves physical X coordinate — `PASS`
- [ ] **LK-QA16** — Multiple Lookbook instances remain independent — `NOT RUN`

