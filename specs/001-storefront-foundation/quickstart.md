# Quickstart: validating the FORME storefront foundation

Validation guide for this feature. It references the contracts instead of repeating them.

## Prerequisites

- Node and pnpm per `README.md`; `pnpm install`.
- A Salla demo store linked to the theme (see Salla docs `local-development/link-a-store`) with:
  - A header menu with ≥ 7 top-level items (to trigger "More"), nested sub-items 3 levels deep,
    and at least one item with an image.
  - A footer menu, contact details, social profiles, payment methods, a tax number.
  - Two or more active announcements, one with merchant colours, one without a link.
  - Arabic and English enabled, two currencies.
  - Products: simple; with required options (size + colour) with one unavailable combination;
    discounted; sold out with notify enabled; pre-order; booking; no image; long names in
    both languages.
- Preview imagery only from sources recorded in `ASSETS.md` (licensed, no female models).

## Automated checks (every change)

```bash
pnpm build            # also generates app/routeTree.gen.ts
pnpm typecheck
pnpm test             # includes tests/lib/formePalette.test.ts and updated component tests
pnpm check:manifest   # after twilight.json changes
```

Expected: all pass. `formePalette.test.ts` proves the contrast invariants for 6 presets × light
and dark, and for custom inputs including failing ones.

## Manual and scripted validation (developer runs `pnpm dev`; agents do not)

Run each at `/ar` and `/en`, at 1440 px and 390 px unless stated.

| ID | Validates | Steps | Expected |
|---|---|---|---|
| V1 | SC-001, FR-009–FR-011, FR-031 | Reach every header menu link from the home page and a product page, by pointer/touch, then keyboard only. On desktop: Tab into a panel and out of it; press Escape inside a panel. | 100% of links reachable and correct; Tab leaves the panel normally; Escape closes it and focuses its top-level item. |
| V2 | SC-002, SC-003, FR-022–FR-026 | Script the card add action for each product type in the prerequisites; force a failure (e.g. reduce stock to 0 after page load). | Simple adds and count increases without reload; options product opens the sheet; sold out cannot be added; notify shown; failure shows error and count unchanged. |
| V3 | FR-024, gate G1 (first technical task) | [option-selection-flow.md](contracts/option-selection-flow.md) "Must be proved first" 1–4, starting with the product-page duplicate-form reproduction. | Pass: each add holds exactly its own form's options → single in-place sheet. Any failure → product-page navigation; record in research R2. |
| V3b | Gates G2–G4 | List-path inventory; web-component `product-card-component` prototype; R12 payload measurement (median of 5 runs per case). | Results recorded in research R7 and R12 with a decision per list path. |
| V4 | FR-006 | Visit pages with 0, 1 and 2+ announcements; use previous/next and close; reload. | Nothing rendered for 0; one at a time with labelled controls; closed ad stays closed; merchant colours kept with readable text. |
| V5 | FR-012–FR-015 | Use search, language and currency switch, account (guest and signed in), wishlist and cart from the header; change wishlist and cart from a card. | Each reaches the real feature; counts update without reload; switches hidden on a single-language, single-currency store. |
| V6 | FR-016–FR-018, US3 | At 390 px open the mobile menu, drill 3 levels, switch language, open cart; repeat with keyboard. Use the bottom bar and account sheet. | Opens from the start edge (C5); focus trapped; Escape walks back; scroll locked; starter mobile features work. |
| V7 | FR-019, FR-020, FR-034 | Footer with all data, then remove each kind of data; toggle `footer_is_dark`; install or simulate an app using `footer:end`. | Each area appears or disappears cleanly; both schemes readable; app content shows. |
| V8 | FR-030, US6 | In the theme editor preview, select each preset, then `custom` with low-contrast colours (e.g. text #999999 on #FFFFFF), switch accent source, toggle dark sections. | All elements update together; text and controls stay ≥ 4.5:1 (check with a contrast tool); engine primary tokens change only with accent source `palette`. |
| V9 | SC-004, SC-006, SC-007, SC-008, FR-029, FR-032, FR-033 | Run an automated accessibility checker on home and a product-list page; check for horizontal scroll at 320, 768, 1024, 1440, 1920 px; enable reduced motion; zoom text 200%; inspect network while a list renders; record layout shift. | No accessibility violations in these elements; no horizontal scroll; no motion with reduced motion; no per-product requests; no layout shift from these elements; no untranslated text. |
| V10 | SC-005, SC-009, SC-010, FR-035 | Change every merchant item (menus, ads, contacts, logo) and see it update; toggle every starter header/footer/mobile/card setting; apply the FORME design checklist with screenshots versus the starter; review `ASSETS.md`. | Every change visible; every starter setting has an effect; checklist passes with screenshots; every asset licensed, none showing female models. |

## Release gate (whole theme, not this feature alone)

Before Marketplace submission, after the home, category and product page specs are delivered:
Salla's current performance and accessibility thresholds on the default preview store, desktop
and mobile, re-read from the current review requirements at that time.
