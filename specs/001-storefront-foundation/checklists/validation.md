# Validation record

Results of the developer-run demo-store checks (quickstart.md). The agent records them; it does
not run `pnpm dev`.

## US2 — product card (T034, quickstart V2 and V3)

Agent smoke check before handing over (2026-12-03, read-only headless Chrome against the
developer's running dev server): `/en/products?source=latest` rendered 16 FORME cards (3 with
"Choose options", 3 sold out, 5 on sale), 0 `products/{id}/details` requests while the list
rendered, no errors other than the engine's development `getServerSnapshot` message and a failed
analytics `track` call. On `/ar` home, the 12 `.s-product-card-entry` elements without
`.forme-card` were lazy-block loading skeletons (`.s-skeleton-products-slider`), not product
cards.

### Developer's browser round 1 (2026-12-03)

**Passed (observed by the developer):**
- Quick-add from a card succeeded in AR and EN; the header cart count updated without a reload.
- An out-of-stock card had no add control; its "Notify me" opened the notification dialog.
- "Choose options" navigated to p1303461379; adding Green + مخطط ثالث + القيمة #٢ succeeded and
  the cart line showed exactly those three options (V3 navigation flow).

**Defect found:** on discounted cards the merchant promotion badge and the FORME Sale badge
overlapped at the image corner, AR and EN.
- Cause: the engine's Tailwind theme (`utilities.json`) makes `.s-product-card-promotion-title`,
  `.s-product-card-quantity` and `.s-product-card-out-badge` `position: absolute` with their own
  offsets and transforms (and product.scss adds pill styling), so inside `.forme-card__badges`
  the promotion badge left the flex row.
- Fix: `app/styles/04-components/forme-card.scss` resets those three classes inside
  `.forme-card__badges` (static, no transform or inset) and lets the row wrap with
  `max-width: calc(100% - 64px)` to stay clear of the wishlist chip.
- Regression test: `tests/styles/forme-card-badges.test.ts` (4 tests; failed before, pass after).
- Agent visual check: static pages with the real compiled `app-*.css` and the card markup
  (two discounted cards with promotion titles "خصم 11 SAR" / "11 SAR off" and "خصم 6%" /
  "6% off"), screenshots in headless Chrome at 700 px and 390 px, AR and EN. Before the fix
  (rule removed from the compiled CSS) the badges overlap exactly as reported; after it they sit
  side by side at the inline-start corner and clear of the heart. **Not yet verified on the live
  store** — see below.

### Isolated headless live round 2 (2026-12-03)

The agent used the existing local Chrome/CDP harness against the developer's running server on
port 5173, with a fresh temporary Chrome profile and no browser package installation. All live
requests were for dev store **1510890315**; live store 1436297934 was not used. Before loading
pages, the agent made one availability request to the dev settings endpoint: HTTP 200, no
`Retry-After`, Cloudflare cache `HIT` (`age: 23915`). It made no further availability probes.

Evidence root: `specs/001-storefront-foundation/checklists/evidence/t034/`. Machine-readable
measurements and outcomes are in `t034-live-results.json`.

**Passed:**

- [x] Live badge fix in AR and EN at desktop (1440 × 1000) and phone (390 × 844) widths.
      Products 2106933489 and 627583647 each showed the merchant badge plus the FORME Sale
      badge in a wrapping flex row with zero pixel overlap. Evidence:
      `badges-{ar,en}-{desktop,phone}-{2106933489,627583647}.png` (eight screenshots).
- [x] Non-discounted simple product 95914169: not `.is-sale`, no options, in stock, type
      `product`; its quick-add emitted `cart::item.added` and the isolated cart count became 1.
      Evidence: `simple-product-en-desktop-before-add.png` and `t034-live-results.json`.
- [x] Pointer hover with motion allowed: product 2106933489 image transform changed from `none`
      to `matrix(1.04, 0, 0, 1.04, 0, 0)`. Evidence:
      `hover-en-desktop-2106933489.png`.
- [x] Add-to-cart confirmation colours: background `rgb(247, 246, 242)` (`#F7F6F2`), text
      `rgb(23, 23, 23)` (`#171717`), progress/accent `rgb(86, 90, 66)` (`#565A42`), and
      primary button text `rgb(255, 255, 255)` (`#FFFFFF`). Evidence:
      `toast-en-desktop.png`.
- [x] Forced add failure for product 95914169. The harness intercepted every matching POST to
      that product's `/quick-add` endpoint during this test only (two requests were generated
      with transient cart ids), failed both with `ConnectionRefused`, and left the cart at 0.
      The card showed the accessible English error “Could not add this product to the cart.
      Please try again.” and restored a usable Add to cart button. Evidence:
      `forced-add-failure-en-desktop.png`; final JSON result `passed: true`.

**Theme defect fixed during round 2:** a transport abort emitted the component's `failed` event,
but the SDK notifier did not render visible UI and the add control could remain collapsed in its
loading state. `ProductCard.tsx` now renders a translated `role="alert"` fallback, resets the web
component with React state so retry remains available, avoids duplicating API response messages,
and covers silent transport failures with an 8 s fallback. The AR/EN locale keys, focused card
styles, and three regression cases are included; `ProductCard.test.tsx` passes 30/30.

### Retained-session round 3 (2026-12-05) — T034 passed

- [x] In the developer's retained Chrome session, the header cart badge showed **4** and the cart
      contained three lines. Product **2106933489** appeared once with its quantity field set to
      **2**, confirming repeated quick-adds merged into one cart line. The other two lines were
      product 73203761 (quantity 1) and the configured-options product 1303461379 (quantity 1).
      This was a read-only inspection; no additional item was added.

The engine's already tracked development `getServerSnapshot` warning appeared in isolated QA;
no new theme console error was attributed to these checks. All T034 acceptance items now pass.

---

## US1 — header, announcements, mega menu (T044, quickstart V1 and V4)

**Agent implementation checkpoint (2026-12-05) — T035–T043 complete; T044 (dev-store browser
check) requires the developer.**

### What was implemented

- **T038**: `HeaderMainMenu` now exposes `aria-expanded`/`aria-controls` on a toggle `<button>`
  beside each root-level link with children; the panel receives a matching `id`. Opens on hover
  (`onMouseEnter`) or toggle click; Escape closes and returns focus to the toggle button;
  `onBlur` with `relatedTarget` check closes on Tab-away; mouse-leave closes. `is-open` class
  drives CSS visibility alongside existing `:hover`/`:focus-within`. Not-applicable: nested
  items keep CSS hover/focus-within only (contract: top-level items only).
- **T039**: `PageAdvertisements` now shows one ad at a time. Multiple ads get labelled
  Previous/Next buttons, an `aria-live="polite"` region, and a visually-hidden position string
  ("n of m"). Auto-rotation: none. `announcement_is_dark` applies `forme-scheme-dark/light` when
  no merchant colours are set. Merchant text colour is contrast-corrected via `formePalette`.
- **T040/T041**: Header bar background and action icon colours updated to FORME tokens
  (`--forme-bg`, `--forme-text`, `--forme-accent`). Mobile nav drawer changed from bottom-sheet
  to inline-start panel (T047). Announcement bar section and toggle button added to header.scss.
- **T042/T049**: New locale keys added to both locales: `blocks.header.announcements`,
  `previous_announcement`, `next_announcement`, `announcement_position`, `close_announcement`,
  `submenu_toggle`, `home`, `open_menu`, `close_menu`, `wishlist`, `wishlist_count`.
- **T043**: `header.scss` is already imported in `critical.scss` (line 23); no additional import
  needed.
- **T052/T053**: `WishlistButton` added to header actions: engine `Link` to `/account/wishlist`,
  badge from `useWishlist().count`, hidden at 0 and before hydration, width reserved via
  `visibility: hidden` (C4).

### Tests

- T035 (HeaderMainMenu): 10 new tests for disclosure pattern — toggle button with
  `aria-expanded`/`aria-controls`, hover opens, mouse-leave closes, toggle click toggles,
  Escape closes + focus, blur-away closes, leaf items have no toggle, More has
  `aria-expanded`, image-property items render. All pass.
- T036 (PageAdvertisements): 12 new tests (0 ads → nothing, 1 ad → no nav, many →
  prev/next, Next advances, Prev wraps, aria-live region, preview rules, closed ads,
  dark/light scheme, contrast correction, good contrast kept). All pass.
- T037/T051 (Header): wishlist link present, label at count 0 and >0, badge visibility, width
  reservation before hydration, RTL/LTR slot structure. All pass.

### Agent browser round 1 (2026-12-05) — partial pass; two bugs fixed

**Bugs found and fixed during this session:**

1. **Footer stacked-menu items concatenated** (`footer.scss` line 103 `--stacked .s-menu-footer-item`
   had `display: inline-flex` → changed to `display: flex`). Before fix: "المدونةفريق العمل عن
   المتجر" ran together on one line. After fix: each item stacks on its own row. Verified in
   AR and EN at 1440 px desktop. Evidence: browser screenshots 2026-12-05.

2. **Header bar z-index not effective over hero** (`.site-header__bar` had `position: static`,
   so `z-index: 40` via `@apply z-40` was silently ignored; `hero__content` with
   `position: absolute` painted on top, blocking clicks to the hamburger button). Fix: added
   `position: relative` to `.site-header__bar` in `header.scss`. After fix: hamburger click
   at (1328, 38) opens the drawer at page top. Verified in AR 1440 px.

**Configuration finding:** `header_is_sticky` defaults to `false` in `twilight.json`. The sticky
mechanism is correct (confirmed by forcing `.is-scrolled` via JS: bar becomes `position: fixed`
at top, solid background, shadow). The developer should enable sticky via the theme editor for the
V1 "sticky bar" test scenario.

**Passed (agent-verified, AR 1440 px desktop):**
- [x] Header bar visible at top of home page, transparent over hero (gradient scrim).
- [x] Hamburger button clickable at top of page (after z-index fix). `aria-expanded` toggles.
- [x] Nav drawer slides in from inline-start (right in RTL); all menu items listed with drill
      arrows; logo at drawer top; language/currency row at drawer bottom.
- [x] Escape closes drawer; focus returns to hamburger button (`aria-expanded → false`).
- [x] Header sticky state: `position: fixed`, correct background/shadow when `.is-scrolled`
      forced (mechanism confirmed correct; auto-trigger requires `header_is_sticky: true`).
- [x] EN home page (1440 px): LTR layout confirmed — hamburger left, logo center, actions right
      (account, wishlist, cart badge, search). Hero prev/next on right side.
- [x] Search button opens Salla search modal (RTL, correct layout).
- [x] Cart icon navigates to `/ar/cart`; header shows solid dark bar on non-hero pages.
- [x] Wishlist icon triggers auth flow for guest users (correct per V5).
- [x] Product list page: FORME cards render, badges separate correctly (no regression from US2).

### Agent browser round 2 (2026-12-05) — extended verification; partial closes

Evidence: `specs/001-storefront-foundation/checklists/evidence/t044/t044-extended-qa.json`.
Runner: `scripts/t044-extended-qa.mjs` against the developer's running server on port 5173,
using an isolated headless Chrome (port 9225, temporary profile).

**Announcement 0-ad (V4 step 1):**
- [x] `PageAdvertisements` does not exist in the DOM when the demo store has 0 active
      announcements. `pageAdvertisementsExists: false`, no `.announcement-bar` or descendant
      visible. Expected behaviour; passes the "Nothing rendered for 0" acceptance criterion.

**Sticky mechanism (V1 sticky scenario):**
- [x] `.site-header__bar` is `position: fixed; top: 0px; z-index: 40` when `.is-scrolled` class
      is applied. This is the third independent confirmation of the mechanism. Actual scroll-trigger
      activation still requires `header_is_sticky: true` in the theme editor.

**Logo sizing (V1 logo check):**
- [x] `.site-header__brand img` renders at desktop 1440 px: computed 114 × 48 px, `max-width:
      160px`, `object-fit: contain`. Wide and tall logos are constrained and not distorted.
- [x] Mobile 390 px: 114 × 48 px (identical, constraint respected at smaller viewport).
- [x] Accessible name: `img alt=""` (decorative) + `.sr-only` text "ثيم رائد" on the link — correct
      WCAG pattern; screen readers announce the store name from the sr-only span, not the empty alt.
- [ ] Logo sizing with wide, tall, and missing logo assets: T063 unit tests cover these (two
      regression tests added); live manual check still deferred to developer.

**Reduced motion (T069 partial — prefers-reduced-motion emulated via CDP):**
- [x] With `prefers-reduced-motion: reduce` emulated via `Emulation.setEmulatedMedia`, the
      `.site-header__bar` computed `transition: none`. The CSS `@media (prefers-reduced-motion)`
      rules work correctly for the header. No animations observed on page elements sampled.

**Mobile drawer at 390 px AR — confirmed from prior round:**
Already logged in round 1. AR 390 px: drawer opens from inline-start (right), Escape closes,
`aria-expanded` toggles. Reconfirmed structural pass.

**Mobile drawer at 390 px EN (new this round):**
- [x] LTR EN at 390 px: `button.header-action[aria-expanded]` present, `aria-label: "Main menu"`.
      Drawer opens from inline-start (left, `drawerLeft: 0`), `aria-expanded → "true"`.
      Escape closes; `aria-expanded → "false"`. `passed: true`.

**Mobile drawer at 320 px AR:**
- [x] AR 320 px: drawer opens from inline-start (`drawerLeft: 39`, drawer 288 px wide within 320 px
      viewport). `aria-expanded` toggles. Escape closes. `passed: true`. No horizontal overflow
      (`scrollWidth: 320 === pageWidth: 320`).

**Mobile drawer at 320 px EN:**
- [x] EN 320 px: drawer opens from inline-start (`drawerLeft: 0`). Escape closes.
      `aria-expanded → "false"`. `passed: true`.

**Responsive widths — extended (new this round, supplements existing 12/12 from prior QA):**
- [x] AR home 320 px: `scrollWidth: 320 === pageWidth: 320`. Hero slider off-screen slides
      (`.swiper-slide-next`) have negative `x` within the swiper's `overflow: hidden` container;
      these do not cause page-level horizontal scroll. Structural pass.
- [x] EN home 320 px: `scrollWidth: 320 === pageWidth: 320`. Same result.
- [x] AR home 1024 px: `scrollWidth: 1024 === pageWidth: 1024`. Pass.
- [x] EN home 1024 px: `scrollWidth: 1024 === pageWidth: 1024`. Pass.
- [x] AR home 1920 px: `scrollWidth: 1920 === pageWidth: 1920`. Pass.
- [x] EN home 1920 px: `scrollWidth: 1920 === pageWidth: 1920`. Pass.

Combined with the existing 12/12 (390 px, 768 px, 1440 px): full 320–1920 px width range now
covered by machine-readable evidence.

**Still requires developer:**
- [ ] Live announcement bar: configure ≥ 2 active announcements in the demo store theme editor;
      test prev/next controls, position text ("1 of 2"), `announcement_is_dark` toggle, and
      merchant-colour mode. This is the only remaining T044 acceptance item that is
      infrastructure-blocked (no ads in the demo store).
- [ ] Mega menu keyboard (default layout): switch `header_layout` to `default` in theme editor;
      Tab into a panel from a root-level item, Tab out, Escape from inside. The disclosure pattern
      is unit-tested (T035, 10 tests); the live editor check is the remaining gate.
- [ ] Signed-in wishlist badge count with a real wishlist item (requires auth session).

T044 remains OPEN. The announcement 0-ad behaviour, sticky mechanism, logo sizing,
reduced-motion CSS, and all mobile keyboard tests (AR/EN at 390 px and 320 px) now pass.

---

## US5 — footer (T060, quickstart V7)

**Agent implementation checkpoint (2026-12-05) — T056–T059 complete; T060 (dev-store browser
check) requires the developer.**

### What was implemented

- **T057**: `Footer.tsx` replaces hardcoded `bg-[#0E0F0F]`/`bg-[#F4F7F2]`/`bg-[#1D1F1F]` Tailwind
  colours with `store-footer--light/dark` modifier classes; `footer.scss` uses FORME tokens
  (`--forme-alt`, `--forme-bg`, `--forme-border`, `--forme-text`, `--forme-muted`). The
  `body.footer-is-dark .store-footer` rule in `forme-tokens.scss` already applies the dark
  scheme variables, so the footer picks up the right palette colours in both modes.
- **T058**: `footer.scss` updated with FORME token references for background, text, border,
  headings (`store-footer__heading`), copyright (`store-footer__copyright`), and social links.
  Dark-mode menu item colours kept as explicit `text-white` / `border-white/10` (the dark
  muted token is too dim for compact footer links — preserved by the regression test).
- **T059**: New locale keys added: `blocks.footer.contact`, `follow_us`, `payment_methods`,
  `social`, `download_apps`, `copyright`.

### Tests

- T056 (Footer): 9 new tests for `store-footer--light/dark` classes, slot structure,
  `inSheet` skips outer slots, `<footer>` landmark, payment bottom bar, RTL/LTR render.
  All pass.

### Agent browser round 1 (2026-12-05) — partial pass; one bug fixed

**Bug found and fixed:** `.s-menu-footer-item` in `--stacked` variant used `display: inline-flex`,
causing all footer menu links to run on a single line ("المدونةفريق العمل عن المتجر"). Fixed to
`display: flex`. Verified in AR and EN at 1440 px desktop.

**Passed (agent-verified, 1440 px desktop):**
- [x] Footer AR desktop (dark mode active — `footer-is-dark` body class): all columns present —
      app download badges, contacts (phone ×2, email, Telegram), important links (7 items now
      stacked correctly), Salla brand/description/social/trust badges. Payment row + copyright.
- [x] Footer EN desktop (LTR): columns in correct LTR order. English heading labels
      ("IMPORTANT LINKS", "CONTACT US", "Download the app"). Copyright in English.
- [x] Dark background (`--forme-alt` token) ✓; white text on dark links ✓.
- [x] Social links (YouTube, TikTok, Twitter/X, Instagram): 44×44 bordered circles ✓.
- [x] VAT badge + Business Platform trust badge ✓.
- [x] Payment methods row ✓.

### Agent round 2 (2026-12-05) — mobile footer bug fixed

**Root cause found**: `footer.scss` was hiding `.store-footer__inner` and `.store-footer__bottom`
at `max-width: 767px` with `display: none`, assuming all footer content would reach users via
the mobile account sheet. This left the page footer completely invisible on mobile for users who
did not know to open the Account tab.

**Fix**: Removed the `display: none` rules. The page footer is now **always visible** at mobile.
`padding-bottom: calc(76px + var(--safe-bottom, 0px))` clears the floating bottom bar. When the
bottom bar is disabled (`body.no-mobile-bottom-bar`), no extra clearance is applied. The account
sheet footer copy is preserved as an additional access point.

**Agent-verified** (AR desktop 1219px, 2026-12-05 session 2):
- [x] Footer visible on AR home page at desktop with all columns: app download, contacts,
      links, Salla brand/social/trust. Copyright + payments row. ✓
- [x] 791/791 automated tests pass. `pnpm build` clean. `pnpm check:manifest` 0 errors. ✓

**Still pending:**
- [ ] Footer at 390 px phone with bottom bar visible: verify clearance for bottom bar.
- [ ] Footer at 390 px with `mobile_bottom_nav: false`: verify no extra padding.
- [ ] Light mode: `footer_is_dark: false` — toggle in theme editor and verify.
- [ ] inSheet variant in the mobile account sheet: verify content renders correctly.

T060 remains OPEN but mobile footer content is now always visible (page-level).

---

## Codex recovery QA (2026-12-05)

Evidence root: `specs/001-storefront-foundation/checklists/evidence/t069/`.
Machine-readable results: `storefront-foundation-qa.json`.
Runner: `scripts/storefront-foundation-qa.mjs` against the developer's already-running local
storefront, using an isolated clean Chrome profile (no retained authentication or cart state).

### Responsive and direction matrix (partial T069)

- [x] AR RTL and EN LTR home pages at 1440 × 1000, 768 × 1024 and 390 × 844.
- [x] AR RTL and EN LTR latest-product pages at the same three viewports.
- [x] All 12 documents had `scrollWidth === clientWidth`; no page-level horizontal overflow.
- [x] Header and footer were present on every page; all document images had an `alt` attribute.
- [x] Ephemeral representative captures were visually inspected. Phone product grids use two
      columns and the phone hero/navigation remain within the viewport. The captures were not
      retained because the preview imagery is not yet licensed for repository documentation.
- [x] Footer caption labels compute at opacity 1 using `--forme-muted`; the regression is guarded
      by `tests/styles/dark-mode.test.ts`.
- [x] The active preview has `header_is_sticky: false`, so automatic sticky activation was not
      claimed. Applying the real `is-scrolled` state class produced `position: fixed`, `top: 0px`
      and `z-index: 40`, confirming the browser CSS mechanism.
- [x] At 390 px the page footer remained visible. At the final scroll position its copyright row
      ended 88.27 px above the bottom-nav top, with the intended 76 px footer padding.

Observed but not introduced by this feature: the development engine logs the already-classified
`getServerSnapshot` warning once per navigation. Engine web components also reuse `salla-modal`
and `contact-slot` ids; the earlier axe runs reported zero violations, but this custom structural
runner is not represented as an axe replacement.

### Extended responsive matrix — 320 px, 1024 px, 1920 px (2026-12-05 session 2)

Evidence: `specs/001-storefront-foundation/checklists/evidence/t044/t044-extended-qa.json`
(extendedViewports section). Combined with the existing 12/12 (390 px, 768 px, 1440 px ×
AR/EN × home/products), the full 320–1920 px range is now machine-verified.

- [x] AR home 320 px: `scrollWidth: 320 === pageWidth: 320`. `dir: rtl`. Pass.
- [x] EN home 320 px: `scrollWidth: 320 === pageWidth: 320`. `dir: ltr`. Pass.
- [x] AR home 1024 px: `scrollWidth: 1024 === pageWidth: 1024`. Pass.
- [x] EN home 1024 px: `scrollWidth: 1024 === pageWidth: 1024`. Pass.
- [x] AR home 1920 px: `scrollWidth: 1920 === pageWidth: 1920`. Pass.
- [x] EN home 1920 px: `scrollWidth: 1920 === pageWidth: 1920`. Pass.

Note: at 320 px, hero slider off-screen adjacent slides have negative BoundingRect x values
(clipped by `overflow: hidden`), not page-level overflow.

### Reduced motion — CDP media emulation (2026-12-05 session 2)

- [x] `Emulation.setEmulatedMedia` with `prefers-reduced-motion: reduce`: `.site-header__bar`
      computed `transition: none`. The CSS `@media (prefers-reduced-motion: reduce)` rules are
      active and suppress the header sticky transition.

**Still required for T069:** 200% text zoom (browser zoom level), layout-shift measurement,
per-product network check (confirmed zero in prior session but no new Codex recording),
the complete design-checklist comparison with screenshots, and an independently recorded axe
run. The 320–1920 px responsive and reduced-motion checks are now agent-verified.

### Mobile navigation (partial T050)

- [x] At 390 px, Categories opened the shared drawer from the RTL inline-start edge.
- [x] Escape closed the drawer and `aria-expanded` returned to `false`.
- [x] Account opened the account sheet; Search opened the Salla search modal.
- [x] Bottom navigation rendered on home and product-list pages without horizontal overflow.

### Mobile navigation — 320 px round (2026-12-05 session 2)

Evidence: `specs/001-storefront-foundation/checklists/evidence/t044/t044-extended-qa.json`
(mobileKeyboard320 and extendedViewports 320px entries).

- [x] AR 320 × 568 px: mobile drawer opens from inline-start (right, RTL). `drawerLeft: 39`,
      `drawerWidth: 288`, `pageWidth: 320`. `aria-expanded → "true"` on open.
- [x] Escape closed the drawer; `aria-expanded → "false"`. Scroll width matches client width.
- [x] EN 320 × 568 px (LTR): drawer opens from inline-start (left, `drawerLeft: 0`),
      `drawerWidth: 288`. Escape closes. `aria-expanded → "false"`. `passed: true`.
- [x] No horizontal page overflow at 320 px for AR and EN home (`scrollWidth: 320 === 320`).
      Off-screen hero slider slides (`.swiper-slide-next` with negative x) are clipped by the
      swiper container's `overflow: hidden` and do not contribute to scroll.

**Still required for T050:** verify the settings variants where the bottom bar or Categories tab
is disabled (`mobile_bottom_nav: false`). Developer must toggle these in the theme editor.
The 320 px and 390 px viewport checks now pass for both directions.

### Entry points (partial T055)

- [x] Guest search, account/auth and cart entry points render and open their expected surfaces.
- [x] The retained session's live cart badge and cart page agree at total quantity 4.
- [x] Wishlist guest behavior previously opened the auth flow; header entry remains an engine
      `Link` and unit coverage verifies the live-count/reserved-width states.

**Still required for T055:** a signed-in session with a real wishlist item, plus live language,
currency and scope switchers for a store configured with each feature.

### Footer (partial T060)

- [x] Dark desktop footer, columns, contacts, links, payments, copyright, tax and SBC rows remain
      present in AR/EN evidence.
- [x] Mobile page footer and account-sheet opening pass at 390 px; the bottom bar does not cover
      the copyright row.
- [x] The local footer contrast fix uses the contrast-corrected muted token at full opacity.

Claude's handoff reports a passing light-footer browser check. Codex did not independently change
the active preview setting, so **T060 stays open** for `footer_is_dark: false`,
`mobile_bottom_nav: false`, and direct inspection of all `inSheet` footer widgets.

### Merchant settings (partial T064)

The active preview rendered the olive preset and both scheme classes. Automated tests cover all
six presets, custom low-contrast correction and both accent sources. **T064 stays open** because
the complete live editor matrix (every preset, custom values, both accent sources, light/dark
footer/topnav, logo shapes) has not been exercised and recorded in the editor.

### Asset review (T070 passed for feature assets)

The repository asset added by this feature is only `app/assets/forme-placeholder.svg`, original
geometric artwork with no people; its commercial-use status is recorded in `ASSETS.md`. Current
preview-store imagery is not licensed by this result and must not be reused for Marketplace
screenshots. The current hero preview includes a background female figure and must be replaced
before partner-supplied preview or marketing use.
