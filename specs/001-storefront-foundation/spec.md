# Feature Specification: FORME Storefront Foundation

**Feature Branch**: `001-storefront-foundation`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Build the FORME storefront foundation for a public Salla Marketplace
fashion theme. Use ../react_theme_salla as the visual reference and the current Twilight React
starter as the functional base. Define the required outcomes and acceptance scenarios for: the
responsive header and announcement bar; merchant-managed navigation and mega menu; search,
language, currency, account, wishlist and cart entry points; the mobile menu; the footer with
merchant-managed links, contact, social and payment information; and a product card that shows
real product data, price, sale and sold-out states, wishlist and working add-to-cart or option
selection. Cover Arabic RTL and English LTR, desktop and mobile, accessibility, and consistency
with the FORME design. Do not use mock product data, hard-coded category counts or unlicensed
preview images. Keep uncertain palette and quick-add behavior as explicit questions. This is the
first feature specification; later specifications will cover home blocks, product page and the
remaining storefront pages."

## Scope

**In scope**: the site-wide header (including the announcement bar), merchant-managed navigation
with mega menu panels, the search / language / currency / account / wishlist / cart entry points,
the mobile menu, the site-wide footer, the product card wherever product lists appear, and the
shared FORME visual foundation these elements establish (colour, typography, spacing, buttons,
icons, focus and motion treatment).

**Out of scope** (later specifications): home page blocks, the product page, category and listing
pages, cart page, search results page, not-found, blog, brands and account pages. These pages
inherit the header, footer and product card from this feature but are not restyled here.

## Clarifications

### Session 2026-12-03

- Q: Can cards swap to a second product image on hover? → A: Cards show a FORME hover
  treatment of the main image. A second image is shown only if list data can carry product
  images without a request per product, which is validated before use (C1).
- Q: Must lists drawn inside Salla web components use the FORME card? → A: Every list rendered
  by the theme or the engine's React components uses the FORME card. Lists drawn inside Salla
  web components use it through their documented custom-card option once validated, and are
  otherwise styled to match FORME (C2).
- Q: What else must the announcement bar keep? → A: The shopper's ability to close an
  announcement, and the merchant's own announcement colours with text kept readable (C3).
- Q: When do header counts appear? → A: Once the page has loaded in the browser, without
  shifting the header (C4).
- Q: How does the mobile menu open on phones? → A: From the start edge at every width, as
  specified; this replaces the starter's phone bottom-sheet presentation of the menu only (C5).
- Q: Do cards show inline option chips? → A: Not by default. They may be added later only if a
  measured decision approves loading options with list data (C6).
- Q: Which accent colour is the default? → A: The FORME palette's accent (the selected preset's
  accent, or the custom accent). Merchants can explicitly choose the store's dashboard primary
  colour instead (Q1).
- Q: Which font does this feature use? → A: The merchant's chosen store font, with FORME's type
  scale, weights and spacing; a bundled FORME display font is out of scope (Q3).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find products through the header and navigation (Priority: P1)

A shopper on desktop lands on any page of a FORME store, reads the current announcement, and uses
the merchant's main menu — including mega menu panels for categories with sub-links — to reach a
category or collection.

**Why this priority**: navigation is how shoppers reach products on every page; without it the
theme cannot be used or reviewed.

**Independent Test**: on a demo store with a merchant-built main menu (top items, nested
sub-items and at least one item with an image) and an active announcement, open any page at
`/ar` and `/en` on desktop and reach a sub-category using only the header.

**Acceptance Scenarios**:

1. **Given** the merchant has built a main menu in the dashboard, **When** a shopper opens any
   page, **Then** the header shows exactly the merchant's top-level items in the merchant's order,
   in the active language, styled in the FORME design.
2. **Given** a top-level item has sub-items, **When** the shopper hovers over it or focuses it
   and opens it with the keyboard, **Then** a mega menu panel shows its sub-items grouped as the
   merchant arranged them, plus any images the merchant attached, and every link leads to its
   real destination.
3. **Given** a mega menu panel is open, **When** the shopper moves the pointer away or tabs past
   its last link, **Then** the panel closes and focus continues to the next element in normal
   order; **When** the shopper presses Escape, **Then** the panel closes and focus returns to its
   top-level menu item.
4. **Given** the merchant has one or more active announcements for the current page, **When** the
   page loads, **Then** the announcement bar shows them with their merchant-set text and link, and
   lets the shopper move between them if there are several.
5. **Given** no announcement is active, **When** the page loads, **Then** no empty bar or gap is
   shown.
6. **Given** the shopper scrolls down a long page, **When** the merchant has enabled a sticky
   header, **Then** the header stays reachable at the top and remains legible over any content.
7. **Given** the active language is Arabic, **When** the header renders, **Then** it is laid out
   right-to-left with direction-aware arrows; in English it is laid out left-to-right.

---

### User Story 2 - Evaluate and add products from a product card (Priority: P1)

A shopper browsing any product list sees each product as a FORME product card with its real
image, name, price and state, saves it to the wishlist, and adds it to the cart — choosing
options first when the product requires them.

**Why this priority**: the product card is on nearly every page and is the main route into the
cart; Salla review requires a custom card with its full set of states.

**Independent Test**: on a demo store with a simple product, a product with required options, a
discounted product, a sold-out product and a product with several images, view a product list
and complete add-to-cart and wishlist actions from the cards alone.

**Acceptance Scenarios**:

1. **Given** a product list, **When** it renders, **Then** each card shows the product's real
   image, full name linked to the product page, current price in the store's currency format, and
   any merchant-defined badge or promotion label.
2. **Given** a device with a pointer, **When** the shopper hovers over a card, **Then** the card
   shows a FORME hover treatment of its main image, and reveals a second product image only when
   the list data already includes one; on touch devices nothing depends on hover.
3. **Given** a product is on sale, **When** its card renders, **Then** it shows the sale price,
   the original price struck through, and a sale indicator.
4. **Given** a product is sold out, **When** its card renders, **Then** it shows a clear sold-out
   state, the add action is unavailable or replaced by the store's "notify me when available"
   action where the merchant enabled it, and the shopper cannot add it to the cart.
5. **Given** a product with no required options, **When** the shopper uses the card's add action,
   **Then** the product is added to the real cart, the cart count in the header updates, and the
   shopper receives a confirmation that names the product.
6. **Given** a product with required options, **When** the shopper uses the card's add action,
   **Then** a single option-selection flow opens (in place, or on the product page if the in-place
   flow is not proven safe), nothing is added until every required option is chosen, and
   confirming adds exactly the chosen combination to the cart (FR-024).
7. **Given** the option-selection flow is open, **When** the shopper picks a combination that is
   unavailable, **Then** the flow shows it as unavailable and does not allow adding it.
8. **Given** a guest or signed-in shopper, **When** they toggle the card's wishlist control,
   **Then** the product is saved to or removed from their real wishlist (prompting sign-in if the
   store requires it) and the control's state and the header wishlist indicator update.
9. **Given** adding to the cart fails (for example the stock changed), **When** the shopper uses
   the add action, **Then** they see an understandable error message and the cart count is
   unchanged.

---

### User Story 3 - Use the store on a phone (Priority: P2)

A shopper on a phone opens the mobile menu to browse the merchant's navigation, and reaches
search, language, currency, account, wishlist and cart without the desktop header.

**Why this priority**: most storefront traffic is mobile; the desktop header alone does not make
the store usable on phones.

**Independent Test**: on a phone-width viewport at `/ar` and `/en`, open the mobile menu, reach a
nested category, switch language, and open the cart, using touch and then keyboard only.

**Acceptance Scenarios**:

1. **Given** a phone-width screen, **When** the page loads, **Then** the header shows a compact
   layout with the logo, a menu control and the most important entry points, without horizontal
   scrolling.
2. **Given** the shopper opens the mobile menu, **When** it appears, **Then** it slides in from
   the start edge for the active direction, lists the merchant's menu with expandable nested
   levels, and locks the page behind it from scrolling.
3. **Given** the mobile menu is open, **When** the shopper taps the close control, taps outside,
   presses Escape or follows a link, **Then** the menu closes and the page is usable again.
4. **Given** the merchant's starter mobile options (such as the bottom navigation bar and account
   sheet), **When** the store is viewed on a phone, **Then** those options keep working and match
   the FORME design.

---

### User Story 4 - Reach search, language, currency, account, wishlist and cart (Priority: P2)

A shopper uses the header's utility entry points to search the catalogue, change language or
currency, sign in or reach their account, and open their wishlist or cart, each showing live
state.

**Why this priority**: these entry points connect every page to the store's commerce features;
they matter after navigation and product cards exist.

**Independent Test**: from any page, as a guest and then signed in, use each entry point and
confirm it reaches the real store feature and shows current counts.

**Acceptance Scenarios**:

1. **Given** any page, **When** the shopper activates search and submits a term, **Then** they
   reach the store's search results for that term.
2. **Given** the store offers more than one language or currency, **When** the shopper opens the
   language or currency control and picks another option, **Then** the store switches to it on
   the same page where possible, and the layout direction follows the chosen language.
3. **Given** the store offers only one language and one currency, **When** the header renders,
   **Then** the switch control is hidden or shows no choices that do nothing.
4. **Given** a guest, **When** they activate the account entry point, **Then** the store's sign-in
   flow opens; **given** a signed-in shopper, **Then** they reach their account menu or pages.
5. **Given** the shopper's cart or wishlist changes anywhere on the page, **When** the change
   completes, **Then** the header counts update without reloading the page; on first load the
   counts appear once the page has loaded in the browser, without shifting the header.

---

### User Story 5 - Find store information in the footer (Priority: P3)

A shopper scrolls to the footer to find the merchant's links, contact details, social profiles,
accepted payment methods and legal information.

**Why this priority**: required for trust and review, but used after the shopper has engaged with
the store.

**Independent Test**: on a demo store with a footer menu, contact details, social links and
payment methods configured, confirm every footer item comes from the merchant's settings and
works; then remove each kind of information and confirm its area disappears cleanly.

**Acceptance Scenarios**:

1. **Given** the merchant has configured footer links, **When** the footer renders, **Then** it
   shows those links in the merchant's order and grouping, in the active language.
2. **Given** the merchant has contact details (phone, WhatsApp, email and similar), **When** the
   footer renders, **Then** each is shown and opens the matching action.
3. **Given** the merchant has social profiles and accepted payment methods, **When** the footer
   renders, **Then** it shows each social profile as a labelled link opening the merchant's
   profile and shows the store's payment method marks.
4. **Given** the store has a tax number, commercial registration or trust certificates, **When**
   the footer renders, **Then** they appear as the store provides them.
5. **Given** the merchant chose a dark or light footer, **When** the footer renders, **Then** it
   uses the matching FORME scheme with readable contrast.
6. **Given** any kind of footer information is missing, **When** the footer renders, **Then** its
   area is omitted with no empty heading or placeholder.

---

### User Story 6 - Merchant applies FORME to their brand (Priority: P3)

A merchant installs FORME and sets their logo, colours and existing header, footer and product
card options in the theme editor, and sees the header, footer and product cards reflect them
consistently.

**Why this priority**: necessary for a public theme serving many fashion brands, but shoppers can
use the store with defaults.

**Independent Test**: in the theme editor preview, change each appearance option offered by this
feature and confirm every affected element updates and stays readable.

**Acceptance Scenarios**:

1. **Given** a merchant's logo and store name, **When** the header renders, **Then** the logo is
   shown at a consistent size, linking to the home page; without a logo, the store name is shown
   instead.
2. **Given** the merchant changes the theme's colours, **When** the preview refreshes, **Then**
   header, announcement bar, footer and product cards update together, and all text and controls
   stay readable.
3. **Given** the merchant selects any of the six FORME presets or enters custom colours, **When**
   the preview shows both light and dark section treatments, **Then** text and controls in both
   meet WCAG 2.1 AA contrast (FR-030).
4. **Given** an existing starter option for the header, footer or product card (for example
   sticky header, dark top bar, dark footer, card layout, card image ratio, notify-when-available
   on cards), **When** the merchant changes it, **Then** the effect is preserved under the FORME
   design.

---

### Edge Cases

- The main menu is empty or has a single item; the header still looks finished and balanced.
- The main menu has more top-level items than fit on one line; overflow is handled without
  wrapping into an unreadable layout (for example a "more" item, as the starter supports).
- A menu item has very deep nesting or very long Arabic or English labels.
- A mega menu panel has sub-items but no images, or images but few sub-items.
- An announcement has no link, very long text, or text only in one language.
- The store has no logo, a very wide logo or a very tall logo.
- A product has no image, an image of unusual proportions, or a very long name in either language.
- A product's price is zero, hidden, a starting-from price, or a range because of options.
- A product type that cannot be added directly (for example a bookable service, a donation or a
  digital product with settings) is shown on a card.
- A product is sold out but the merchant enabled back-in-stock notifications.
- The shopper uses the wishlist as a guest on a store that requires sign-in for wishlists.
- The cart cannot be reached (network or store error) when adding from a card.
- The store has one language, one currency, no social profiles, no contact details or no payment
  methods configured.
- The shopper has reduced motion enabled, uses only the keyboard, uses a screen reader, or zooms
  text to 200%.
- The page is viewed in the merchant theme editor preview, where settings change live.
- Installed apps add content to header or footer slots; that content still appears.

## Requirements *(mandatory)*

### Functional Requirements

**FORME foundation**

- **FR-001**: The header, announcement bar, mobile menu, footer and product card MUST follow the
  FORME visual reference for typography, spacing, colour schemes, iconography, buttons and
  interaction states, and MUST look like one design system.
- **FR-002**: Elements that the FORME reference does not show (such as the currency control, the
  sold-out state or app-added content) MUST be designed by extending FORME's existing styles.
- **FR-003**: No storefront element in this feature may use mock or hard-coded products,
  categories, category counts, prices, menus, links, contact details or copy; all of it MUST come
  from the merchant's store, dashboard menus, announcements and theme settings.
- **FR-004**: No control in this feature may be decorative only; every link and button MUST lead
  to or perform a real store action, or be hidden when that action is unavailable.

**Header and announcement bar**

- **FR-005**: The header MUST appear on every storefront page and show the merchant's logo (or
  store name), the main navigation, and the search, language/currency, account, wishlist and cart
  entry points.
- **FR-006**: The announcement bar MUST show the merchant's active announcements for the current
  page, support several announcements with accessible previous/next controls, keep the shopper's
  ability to close an announcement (a closed announcement stays closed), honour the merchant's
  own announcement colours with text kept at WCAG 2.1 AA contrast, and render nothing when none
  are active.
- **FR-007**: The header MUST support the merchant's existing header options from the starter
  (including layout, sticky behavior, dark top bar, store information and important links) without
  removing any of them.
- **FR-008**: The header MUST remain legible over all page content in every state (default,
  sticky, over imagery if the design places it there).

**Navigation and mega menu**

- **FR-009**: The main navigation MUST show the merchant's main menu items, order, labels and
  links in the active language.
- **FR-010**: Items with sub-items MUST open a mega menu panel on desktop that shows the
  sub-items and any merchant-attached menu images, openable by pointer and keyboard and closable
  by pointer, Escape and focus leaving the panel, following the non-modal focus rules in FR-031.
- **FR-011**: The navigation MUST handle more items than fit in the available width without
  hiding items from shoppers.

**Utility entry points**

- **FR-012**: Search MUST let the shopper enter a term from any page and reach the store's search
  results.
- **FR-013**: The language and currency controls MUST list only the options the store offers,
  apply the shopper's choice, and hide themselves when there is nothing to choose.
- **FR-014**: The account entry point MUST open sign-in for guests and lead signed-in shoppers to
  their account.
- **FR-015**: The wishlist and cart entry points MUST show live counts that update after changes
  made anywhere on the page, without a page reload. Counts appear once the page has loaded in the
  browser and MUST NOT shift the header when they appear.

**Mobile menu**

- **FR-016**: On phone and small tablet widths the header MUST switch to a compact layout with a
  menu control, and the page MUST NOT scroll horizontally.
- **FR-017**: The mobile menu MUST open from the start edge for the active direction, show the
  full merchant menu with expandable levels, provide language/currency and account access, lock
  background scrolling while open, and close via its close control, outside tap, Escape or
  navigation.
- **FR-018**: Existing starter mobile features (bottom navigation bar, account sheet, page title
  bar) MUST keep working under the FORME design.

**Footer**

- **FR-019**: The footer MUST show the merchant's footer menu links, contact details, social
  profiles, accepted payment methods, store description and legal or tax information as the store
  provides them, omitting any area that has no data.
- **FR-020**: The footer MUST honour the merchant's dark/light footer choice with readable
  contrast in both schemes.

**Product card**

- **FR-021**: The product card MUST be used for every product list rendered by the theme or by
  the engine's React components. Lists drawn inside Salla web components MUST use the FORME card
  through their documented custom-card option where that option is validated to work, and MUST
  otherwise be styled to match FORME. The planning inventory records which path each list uses.
- **FR-022**: Each card MUST show the product's real image (with a consistent image frame that
  avoids layout breaks from mixed image sizes), full name linked to the product page, price in the
  store's money format, and any merchant badge or promotion label.
- **FR-023**: Each card MUST show sale (current and original price, sale indicator) and sold-out
  states; a sold-out product MUST NOT be addable to the cart, and the store's notify-when-available
  action MUST be offered where the merchant enabled it.
- **FR-024**: For products that require option selection, the card's add action MUST open a
  single, working option-selection flow in which the shopper chooses every required option, sees
  the price and availability of the chosen combination, and then adds exactly that combination
  to the real cart. A product MUST never be added without its required options or with options
  from another form. The flow is in place (a dialog) only if it is proven that it cannot be
  confused with another option form on the same page; otherwise the add action takes the shopper
  to the product page's option selection. Cards do not show inline option chips by default; they
  may be added later only if a measured decision approves loading options with list data
  without per-product requests.
- **FR-025**: For products without required options, the card's add action MUST add the product
  to the real cart, confirm the addition to the shopper, and update the header cart count.
- **FR-026**: Each card MUST provide a wishlist control that reflects and changes the shopper's
  real wishlist state.
- **FR-027**: The merchant's existing product card options from the starter (including layout,
  image ratio and notify-when-available on cards) MUST keep working.
- **FR-028**: Showing product cards MUST NOT require a separate store request per product.

**Bilingual, accessible, responsive**

- **FR-029**: Every element in this feature MUST be complete in Arabic (right-to-left) and English
  (left-to-right), with all theme text translated in both languages and direction-dependent icons
  and panels mirrored.
- **FR-030**: Merchants MUST be able to choose one of six FORME palette presets and MUST also be
  able to set their own custom colours (background, surface, text, secondary text and accent;
  the colour of text on the accent is derived). By default the accent is the FORME palette's
  accent; merchants can explicitly choose the store's dashboard primary colour instead. Every
  element in this feature MUST use the selected palette in both its light and its dark section
  treatments (for example a dark announcement bar or footer), and every combination the theme allows — preset or custom, light or dark — MUST
  keep text and controls at WCAG 2.1 AA contrast. When a merchant's custom colours would fall
  below that contrast, the storefront MUST still render readable text and controls. The exact
  setting model is defined during planning.
- **FR-031**: All elements in this feature MUST be operable by keyboard with visible focus and
  expose correct names, roles and states to assistive technology. Focus MUST be trapped only in
  genuinely modal UI (the mobile menu, the option-selection flow when shown as a dialog, and other
  dialogs), which MUST return focus to the control that opened them when closed. Non-modal UI,
  including the desktop navigation disclosure and mega menu panels, MUST NOT trap focus: Tab and
  Shift+Tab move through and out of an open panel in normal order, and Escape closes the panel
  and returns focus to its top-level menu item.
- **FR-032**: All motion in this feature (announcement transitions, menu panels, image swaps) MUST
  be reduced or removed when the shopper prefers reduced motion.
- **FR-033**: All elements MUST work at phone, tablet and desktop widths and in the browsers
  listed in Salla's current Marketplace requirements.
- **FR-034**: Content that installed apps place in header or footer areas MUST still appear.
- **FR-035**: Every image supplied for this feature MUST be licensed. No imagery of female models
  may be included in theme-supplied defaults, placeholders, preview-store content, Marketplace
  screenshots or theme marketing materials. Merchants remain free to upload their own catalogue
  imagery, which the theme displays without restriction, so the theme stays suitable for fashion
  stores generally.

### Key Entities

- **Main menu / Footer menu**: merchant-built navigation trees; each item has a label per
  language, a destination, optional children and an optional image.
- **Announcement**: merchant-set message with text, optional link and the pages it applies to.
- **Store profile**: logo, name, description, contact channels, social profiles, accepted payment
  methods, tax and registration details, available languages and currencies.
- **Product (card view)**: name, link, images, price, original price, currency, badge or promotion
  label, availability, whether options are required, product type, rating where shown.
- **Cart summary**: item count and the result of an add-to-cart attempt.
- **Wishlist**: the shopper's saved products and count.
- **Shopper session**: guest or signed in, active language, active currency.
- **Theme appearance settings**: merchant choices for colours, logo, header, footer and product
  card options.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On the demo store, at `/ar` and `/en`, at desktop (1440 px) and phone (390 px)
  widths, every link in the merchant's main menu — at every nesting level — can be reached from
  the header of the home page and of at least one other page type and leads to its configured
  destination, using pointer or touch and again using keyboard only. Pass: 100% of menu links.
- **SC-002**: For each demo-store product type shown on cards (simple, with required options,
  discounted, sold out), a scripted run of the card's add action produces the expected outcome:
  products without required options are added and the header cart count increases by the added
  quantity without a page reload; products with required options open the selection flow and add
  only after every required option is chosen; sold-out products cannot be added; a forced failed
  add shows an error and leaves the count unchanged. Pass: every case in both languages.
- **SC-003**: 100% of sold-out products on the demo store cannot be added to the cart from a card,
  and 100% of discounted products show both prices.
- **SC-004**: 0 visible text strings in this feature are untranslated or appear in the wrong
  language when viewed at `/ar` and `/en`.
- **SC-005**: 0 hard-coded menu items, links, products, counts or contact details remain; every
  such item can be changed by the merchant and the change appears in the storefront.
- **SC-006**: Every interactive element in this feature can be reached and used by keyboard alone,
  and automated accessibility checks report no critical issues on pages showing the header,
  footer and product cards.
- **SC-007**: For this feature, on the home page and on a page containing a product list, with
  the header, footer and product cards applied: no layout shift is caused by the header,
  announcement bar, menus or cards loading; showing a list of cards makes no store request per
  product; and automated accessibility checks report no violations in these elements. (The
  whole-theme Salla Marketplace performance and accessibility thresholds for the home, category
  and product pages are a final release gate checked before submission, because the category and
  product pages are delivered by later specifications; this feature must not be the cause of
  failing them.)
- **SC-008**: No page scrolls horizontally at any width from 320 px to 1920 px.
- **SC-009**: Every starter header, footer, mobile and product card option that existed before
  this feature still has a visible effect afterwards.
- **SC-010**: A FORME design checklist, derived from the reference before implementation and
  covering typography, spacing, colour schemes (light and dark), buttons, icons, badges, focus
  states and motion, is applied to the header, announcement bar, mega menu, mobile menu, footer
  and product card at `/ar` and `/en` on desktop and phone. Pass: every checklist item is met for
  every element, recorded with screenshots, and the same screenshots show visible differences
  from the starter's default rendering for each element.

## Assumptions

- The Twilight React starter's header, footer, mobile features and product card are the
  functional base; this feature restyles and extends them rather than replacing their behavior.
- Navigation, announcements, contact details, social profiles, payment methods, languages and
  currencies are managed by the merchant in the Salla dashboard; the theme only presents them.
- Category or product counts shown in the FORME reference are not shown unless the store provides
  them; the theme never invents them.
- The FORME reference's "help", "find a store" and "region" links are not reproduced as fixed
  links; equivalent needs are served by merchant menus, important links and the
  language/currency control.
- A second image on card hover depends on list data that includes product images without
  per-product requests; until that is validated and approved, cards use a hover treatment of
  the main image.
- This feature uses the merchant's chosen store font with FORME's type scale, weights and
  spacing; a bundled FORME display font is out of scope.
- On phones the mobile menu opens from the start edge, replacing the starter's bottom-sheet
  presentation of the menu; the bottom bar, account sheet and other starter mobile features are
  unchanged.
- The newsletter section of the reference belongs to the home blocks specification, not the
  footer.
- Preview images will come from a licensed source confirmed before submission; the reference
  project's images are not assumed to be licensed.
- The theme remains suitable for any fashion store; menu labels such as "Women" or "Men" are
  merchant content, not theme content.
- Salla's current Marketplace requirements are re-read during planning, as the constitution
  requires.
- The palette setting model (how the six presets and the custom colours are exposed to merchants,
  how they relate to the store's own primary colour, and how low-contrast custom colours are kept
  readable) is defined in planning against the documented Salla settings formats.
- Whether product list data contains enough option information for inline chips is confirmed in
  planning; if it does not, cards offer only the option-selection flow.
- The whole-theme Marketplace performance and accessibility thresholds are checked as a release
  gate once the home, category and product page specifications are delivered.
