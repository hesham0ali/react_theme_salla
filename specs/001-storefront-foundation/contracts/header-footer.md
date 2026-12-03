# Contract: Header, announcements, navigation, mobile menu, footer

## Header (`app/components/layout/Header.tsx`)

Order (inline-start → inline-end on desktop): menu control (below `lg`), logo, main navigation,
utility entry points. Settings and slots below are unchanged from the starter.

| Entry point | Implementation | Hidden when |
|---|---|---|
| Logo / store name | store logo via engine `Image`, else `store.name`; link to home | never |
| Search | button → `search::open` → `SallaSearch` | never |
| Language / currency | `openStoreSwitcher` → `SallaLocalizationModal` (or app sheets) | store not multilingual and currencies disabled |
| Branch | `openStoreSwitcher('branch')` → `SallaScopes` | store has no scope |
| Account | `SallaUserMenu` (guest → login modal) | never |
| Wishlist (new) | engine `Link` to the account wishlist route; badge `useWishlist().count` | never (badge hidden at 0 and until the page has loaded in the browser; width reserved so nothing shifts — C4) |
| Cart | `SallaCartSummary` (live count, links to cart) | never |

Slots: `header:start` (first), `header:end` (last). Settings: `header_layout`,
`header_is_sticky`, `header_show_store_info`, `header_store_info_home_only`, `topnav_is_dark`,
`important_links`, `enable_more_menu`.

## Announcement bar (`PageAdvertisements.tsx`, fork)

- Data, page matching, dismissal (`statusAd-<id>`; a closed ad stays closed — C3), editor
  preview and in-app rules unchanged.
- One ad: single bar. Several: one visible; previous/next buttons (direction-aware icons,
  labels from locale keys); position text "n of m"; region `aria-label`; change announced with
  `aria-live="polite"`; no automatic rotation.
- Each ad: icon, `description`, link if `url` (`rel="noopener"` for `_blank`), close button.
- Colours: merchant `colors` if set (text contrast-corrected), else FORME scheme by
  `announcement_is_dark`.
- No ads: renders nothing (no reserved gap).

## Main navigation and mega menu (`HeaderMainMenu.tsx`)

- Data `menu.queries.header()`; overflow "More" when `enable_more_menu !== false`.
- Top-level item with children: link plus disclosure (`aria-expanded`, `aria-controls`). Opens on
  hover (pointer) and on keyboard activation of the disclosure.
- Closing: pointer leaves item and panel; focus moves outside item and panel (Tab continues in
  normal order); Escape → close and focus the top-level item. No focus trap.
- Panel: grouped child columns, merchant item images, featured products (one list request per
  panel, existing behaviour), all links real.

## Mobile menu (`HeaderNav.tsx`) and sheets

- Opened by the header menu control and the bottom bar's Categories tab (shared state in
  `ThemeLayout`).
- Modal: `useDialogFocus` trap, Escape closes the deepest level then the menu, backdrop and
  close button close it, route change closes it, background scroll locked.
- Edge: inline-start panel at every width (C5). Only the phone presentation of
  `.site-nav-drawer` changes (it was a bottom sheet below 768 px); it must clear the bottom bar.
- Contains the full menu with drill-in levels, language/currency and account access.
- `MobileBottomBar`, `MobileAccountSheet`, `ImportantLinksSheet`, `MobilePageTitleBar`: restyle
  only.

## Footer (`Footer.tsx`, fork)

| Area | Source | Omitted when |
|---|---|---|
| Store description, logo | store profile | no description |
| Links | `SallaMenu` (footer menu) | menu empty (existing rule) |
| Contact | `SallaContacts` | no contacts |
| Social | `SallaSocial` | no profiles |
| Payment marks | `SallaPayments` | none |
| Trust badges, apps | `SallaTrustBadges`, `SallaAppsIcons` | none |
| Tax / certificate | `store.settings.tax` | no tax number |
| Copyright | `copyright` hook slot (default line) | never |

Scheme: `footer_is_dark`. Slots `footer:start`, `copyright`, `footer:end` kept. `inSheet`
rendering (mobile account sheet) kept.
