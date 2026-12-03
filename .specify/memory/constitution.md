# FORME Salla Theme Constitution

FORME is a public Salla Marketplace theme for fashion stores, built on the official Twilight React
starter (`@salla.sa/twilight-theme-engine`, TanStack Start). The project at `../react_theme_salla`
is the visual and content reference only. It is not a Salla storefront, and its code, mock data
and assets are not shipped as-is.

## Core Principles

### I. Preserve Engine and Starter Behavior

- The theme MUST customize the engine, never fork or patch the engine package. Engine imports MUST
  use public subpaths; imports from the engine's `dist/` or `src/` are forbidden.
- Restyling MUST NOT remove behavior the engine or starter provides (cart, wishlist, options,
  offers, loyalty, login, analytics hooks, SEO, app slots, account fields, empty and error states).
  A feature that loses such behavior is incomplete.
- Starter features, routes, home blocks and settings are kept unless an approved feature spec
  explicitly decides otherwise, with its impact on merchants and tests recorded. This constitution
  does not remove any of them.
- Generated files (such as `app/routeTree.gen.ts`) MUST NOT be edited by hand.

Rationale: merchants and installed apps depend on engine behavior, and Marketplace review rejects
themes whose features stop working.

### II. Supported Salla Extension Points Only

- Changes MUST use documented extension points, in order of preference: theme settings and styles
  → hook slots → supported registry keys and home-block keys → layout components → forked routes
  or components. A plan MUST say why a lighter option does not suffice before choosing a heavier
  one.
- Every engine API, registry key, hook slot, `twilight.json` field and `<salla-*>` component MUST
  be confirmed in the current Salla React docs before use. APIs written from memory are forbidden.
- Every fork MUST be recorded in `FORKS.md` with its engine source, base version and changes, and
  MUST be re-checked on each engine upgrade.
- Undocumented engine internals, DOM patching of engine output, and page reloads to force state
  are forbidden.

Rationale: supported extension points survive engine releases; undocumented ones break stores
silently.

### III. Consistent FORME Design Across the Storefront

- The FORME reference defines the art direction: typography, spacing, colour system, imagery
  treatment, components and interaction patterns.
- That design language MUST apply to every customer-facing surface: header, footer, product card,
  home blocks, product page, category and listing pages, brands, cart, search, not-found, blog,
  account pages and modals. A surface left in starter styling is incomplete.
- Where the reference does not cover a surface, it MUST be designed by extending FORME's existing
  tokens and components, not by importing a different style.
- Where a reference behavior cannot be built with real Salla data, the spec MUST record the
  adaptation and its reason.
- FORME MUST be meaningfully distinct from the starter and other Marketplace themes, achieved by
  its design and features, not by removing starter capabilities.

Rationale: Marketplace review requires one consistent identity across pages and rejects themes
that look like the starter.

### IV. Real Commerce, Merchant-Managed Content

- All store content MUST come from Salla: store data, dashboard menus, advertisements, reviews,
  and `twilight.json` settings and home-block fields. Mock catalogues, hard-coded products,
  prices, menus, copy or links MUST NOT ship.
- Every interactive element MUST perform real Salla behavior (navigation, cart, wishlist,
  options, search, reviews, account, language and currency) or be omitted. Placeholder links
  (`href="#"`) and decorative-only controls are forbidden.
- Every merchant option MUST be declared in `twilight.json`, given bilingual labels, and handle
  the case where the merchant never saved a value.
- Merchant-entered text MUST be rendered as text; no setting or block may accept or render raw
  HTML.
- Copy, navigation and defaults MUST remain suitable for fashion stores in general and MUST NOT
  assume a single gender, category set or product type.

Rationale: a public theme serves many stores; anything hard-coded is wrong for all of them.

### V. Accessible and Responsive UI

- Every surface MUST work on phone, tablet and desktop widths and in the browsers Salla's current
  requirements list.
- Text and controls MUST meet WCAG 2.1 AA contrast, including every colour option and section
  scheme the theme offers.
- All interactive elements MUST be keyboard operable with visible focus; dialogs, drawers, tabs,
  accordions and carousels MUST use correct roles, state and focus management.
- Meaningful images MUST have alt text; decorative images MUST have empty alt.
- Motion MUST respect `prefers-reduced-motion`.

Rationale: accessibility is scored in Marketplace review, and most storefront traffic is mobile.

### VI. Performance

- The theme MUST meet Salla's current performance thresholds and theme size limits on the default
  preview store for home, category and product pages, desktop and mobile.
- Data MUST be fetched through the engine's supported loaders and API client. Requests per product
  or per list item are forbidden.
- Every new runtime dependency MUST be justified in its plan with its size cost and the lighter
  alternatives considered.
- Content that loads after first render MUST reserve its space to avoid layout shift.

Rationale: speed is a review gate and directly affects merchant sales.

### VII. Arabic RTL and English LTR Translation

- Every customer-facing string MUST come from the theme's locale files or the engine's
  translations; any key added for one language MUST be added for the other in the same change.
- Arabic RTL is the primary layout and English LTR MUST be equally complete. Layout MUST use
  logical (start/end) properties; direction-dependent icons and carousels MUST follow the active
  direction.
- Prices MUST use the engine's money formatting; numbers and dates MUST follow the active locale.
  Hard-coded currencies are forbidden.
- Every change MUST be verified in both `/ar` and `/en`.

Rationale: Salla's market is Arabic-first, and review rejects text that is not in locale files.

### VIII. Licensed and Appropriate Imagery

- Every image, icon, font and video used in the theme, its screenshots, its documentation and its
  preview stores MUST have documented rights for commercial Marketplace use, recorded with its
  source and licence.
- No imagery of female models may be included in theme-supplied defaults, placeholders,
  preview-store content, Marketplace screenshots or theme marketing materials.
- This restriction covers only what the theme and its partner supply. Merchants remain free to
  upload their own catalogue and content imagery, and the theme MUST NOT restrict, filter or
  alter it. The theme MUST remain suitable for fashion stores generally.
- Imagery the theme ships MUST NOT contain baked-in text, logos or buttons unless Salla's current
  requirements allow that image type.
- Reference assets from `../react_theme_salla` MAY be reused only after their rights are confirmed.

Rationale: unlicensed media blocks publication and exposes the partner and merchants to legal
risk.

### IX. Validated Against Current Marketplace Requirements

- Salla's current Marketplace review requirements and design requirements are binding. They MUST
  be re-read from the official docs when each feature is specified and again before every
  submission, because Salla may change them.
- Each feature spec MUST list the requirements it affects; each plan MUST show how they are met.
- Before submission, the theme MUST be checked against the full current lists (required blocks,
  product card states, page behaviors, account fields, listing assets, preview-store content,
  performance and accessibility thresholds), with results recorded.
- Where this constitution and Salla's current requirements disagree, Salla's requirements win and
  this constitution MUST be amended.

Rationale: requirements change over time; validating against a stale copy causes rejections.

## Platform Context and Stack

- Runtime: TanStack Start rendered at the edge on `@salla.sa/twilight-theme-engine`, React,
  TypeScript, Vite and pnpm, as provided by the starter.
- Styling: the starter's Tailwind and SCSS setup, building on the engine's merchant colour and
  font tokens rather than bypassing them.
- UI widgets: native engine components first, then `@salla.sa/twilight-components-react`, then
  `<salla-*>` web components, each checked in the docs.
- Runtime development guidance lives in `AGENTS.md` and MUST stay consistent with this document.
- Marketplace listing data (name, price, support, screenshots, preview stores, publishing) is
  managed through the Partners Portal, the Salla CLI or `salla_themes`, and every write there
  needs the partner's explicit confirmation. Publishing submits to review; it is not a go-live.

## Development Workflow and Quality Gates

- Work follows Spec Kit: constitution → `/speckit-specify` → `/speckit-clarify` → `/speckit-plan`
  → `/speckit-tasks` → `/speckit-implement`. Each plan MUST include a Constitution Check against
  Principles I–IX and justify any deviation in its complexity tracking.
- Specs describe shopper- and merchant-visible behavior and name the FORME reference section they
  adapt. Plans name the extension point used and the docs page that confirms it.
- Each feature MUST list its new locale keys, `twilight.json` changes and `FORKS.md` changes.
- A change is done only when `pnpm build`, `pnpm typecheck` and `pnpm test` pass, plus
  `pnpm check:manifest` when `twilight.json` changed, and the result is checked in the running
  theme at `/ar` and `/en` on mobile and desktop widths. The developer starts `pnpm dev`.
- New or changed components MUST have tests covering both directions and their main states.
- Commits MUST NOT include secrets or files the build regenerates.

## Governance

- This constitution supersedes conflicting practices in this repository, except Salla's current
  official requirements, which take precedence under Principle IX.
- Amendments are made through `/speckit-constitution` with a Sync Impact Report, a version bump
  and an updated Last Amended date. A change in Salla's published requirements MUST trigger a
  review of Principles V, VI, VIII and IX.
- Versioning follows semantic versioning: MAJOR for removing or redefining a principle, MINOR for
  adding a principle or section or materially expanding guidance, PATCH for clarifications.
- Every plan, task list and code review MUST verify compliance. Unjustified violations block
  merge; justified exceptions are recorded in the plan with the simpler alternative rejected.

**Version**: 2.1.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
