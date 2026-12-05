# Codex handoff — FORME storefront foundation (2026-12-03)

Prepared by Claude at the owner's request. Implementation stopped mid-way through **T034**.
Nothing was committed or discarded. No credentials, tokens or `.env` contents are included.

## 1. Repository state

- Branch: `001-storefront-foundation` (HEAD `6ded982 docs: plan FORME storefront foundation`).
- **Everything below is uncommitted** (work since `6ded982`):

Modified (`M`):
```
.gitignore  FORKS.md  twilight.json  locales/ar.json  locales/en.json
app/router.tsx
app/components/home/FixedProducts.tsx  app/components/home/LatestProducts.tsx
app/components/layout/ThemeLayout.tsx
app/components/product/AddToCartForm.tsx  app/components/product/ProductCard.tsx
app/lib/componentTranslations.ts  app/lib/productImage.ts
app/styles/app.scss  app/styles/critical.scss  app/styles/critical-product.scss  app/styles/critical.tailwind.cjs
app/styles/03-elements/buttons.scss  app/styles/03-elements/form.scss
app/styles/04-components/add-product-toast.scss  app/styles/04-components/home-blocks.scss  app/styles/04-components/product.scss
specs/001-storefront-foundation/{plan.md,research.md,tasks.md}
specs/001-storefront-foundation/contracts/{option-selection-flow.md,product-card.md,theme-settings.md}
tests/components/home/FeaturedProducts.test.tsx  tests/components/layout/ThemeLayout.test.tsx
tests/components/product/{AddToCartForm,ProductCard}.test.tsx  tests/lib/componentTranslations.test.ts
```
Untracked (`??`):
```
ASSETS.md  app/assets/  (forme-placeholder.svg)
app/components/layout/FormeTokens.tsx  app/components/product/G1OptionsHarness.tsx
app/lib/formePalette.ts  app/lib/optionForms.ts
app/styles/01-settings/forme-tokens.scss  app/styles/04-components/forme-card.scss
specs/001-storefront-foundation/checklists/{baseline,demo-store,design,validation}.md
tests/components/product/G1OptionsHarness.test.tsx  tests/lib/{formePalette,optionForms}.test.ts
tests/styles/forme-card-badges.test.ts
.mcp.json            (owner's MCP config — not theme work)
twilight.preview.json (not created by Claude's edits; likely written by the local theme editor — review before committing)
```
- The local, gitignored `.env` was edited during G1 (both `VITE_TWILIGHT_URL` and
  `VITE_TWILIGHT_VERSION` are now commented out with reasons; the temporary G1 override was
  removed). Read it locally if needed; its values are not reproduced here.

## 2. Spec Kit progress (`specs/001-storefront-foundation/tasks.md`)

- **Done (34 checked):** T001–T033 and T071.
  - Gates: T001 baseline, T002 fixtures list, T003 G1 harness (kept as regression asset),
    T004 G1 **FAILED**, T005 navigation chosen, T006 G2 inventory, T007 G3 not applicable,
    T008 G4 not approved, T009 design checklist.
  - Foundation T010–T019: palette, tokens, settings, buttons/forms, placeholder, ASSETS.md.
  - US2 T020–T033: FORME product card (T025, T026 closed as not applicable).
  - T071: hydration/getServerSnapshot investigation, closed by owner decision.
- **T034 — OPEN.** Exact status line in tasks.md: round 1 passed quick-add, notify, and the
  Choose-options flow; badge overlap fixed with a regression test and verified on static pages
  only; live badge check, forced failure, non-discounted product, hover zoom, toast colours and
  the cart-count check still to do (details: `checklists/validation.md`).
- **Remaining:** T034, then US1 header/announcements/mega menu T035–T044, US3 phone menu
  T045–T050, US4 entry points T051–T055, US5 footer T056–T060, US6 merchant matrix T061–T064,
  polish T065–T070. Plan rule: validate each story on the demo store before the next.

## 3. Key decisions and gates (details in `research.md`)

- **G1 → product-page navigation (R2).** Two option forms for one product render identical
  radio ids (`color-<product>-<option>-<value>`); choosing in the second changed the first. Cards
  for products with `has_options` show a **"Choose options" engine `Link` to `product.url`**; no
  in-place options sheet exists. Also: React sets `productId` on `salla-product-options` only as
  a property, so the add button's attribute lookups match nothing (notify-for-option and
  buy-now first-form lookups are pre-existing product-page issues).
- **G2/G3/G4 (R7, R12):** every list renders the theme card; no `<salla-products-*>` web
  component path; search modal uses Salla's own card (styled only). Bulk images/options cost an
  extra request per page → not approved: no second-image hover, no inline option chips.
- **Palette (R1, R14):** six presets + custom; default accent = FORME palette (Q1);
  `app/lib/formePalette.ts` guarantees AA (gate G5 tests); `FormeTokens` sets `--forme-l/d-*`
  and, with the palette accent, overrides the engine's `--color-primary*` with `!important`
  (the engine writes them inline on `<html>`). Settings labels Arabic-only (Q2); merchant font
  with FORME type scale (Q3).
- **T071 classification (R13):** React "Hydration failed" + duplicate `#salla-sdk` = **external
  pre-hydration DOM modification** in the owner's browser (extension/proxy unconfirmed; tracked
  separately). Clean Chrome profile: no mismatch, one SDK script; a simulated pre-hydration edit
  reproduced it exactly. AR attribute mismatch did not reproduce in the clean profile.
  `getServerSnapshot` (engine `useWishlist` returns a new `[]`) and `[Twilight] Could not hydrate
  twilight context` are **development-only engine issues** to report to Salla. Do not change
  theme code to mask these.
- **3D gallery (R13):** blank because `<model-viewer>` is never defined (no viewer script in
  theme or engine); independent of RTL/hydration/palette. **Product-page spec requirement:**
  explicit poster `<img>` fallback when `model-viewer` is undefined — alt from media (else
  product name), stable square dimensions, image-slide keyboard/lightbox behaviour.
- **Product card (FORKS.md row):** own markup with engine `s-product-card-*` classes, never
  renders the engine card, no DOM mutation, registered via `register` + `override`
  (`app/router.tsx`); name link stretched over the card (one link); badge row fix in
  `forme-card.scss`.
- **SDK/settings (R2):** the engine uses `VITE_TWILIGHT_URL` ahead of the store pin; the old
  dev-CDN URL served 3.0.0-beta.1 (broke SDK start-up). `VITE_TWILIGHT_VERSION` builds a dev-CDN
  URL that 404s. Store settings come from Cloudflare-cached copies per language and can be ~2
  days stale; settings tests must check `cf-cache-status` / `age`.

## 4. Verified in the browser vs untested

Verified by the owner (T034 round 1): quick-add AR and EN with live header count; out-of-stock
card shows no add control and "Notify me" opens its dialog; "Choose options" → p1303461379,
adding Green + مخطط ثالث + القيمة #٢ gave a cart line with exactly those options. Earlier: palette
tokens render (olive, `--color-primary` #565A42), editor shows six presets + Custom.

Verified by Claude (no live store): badge overlap fix — regression test
`tests/styles/forme-card-badges.test.ts` and static pages using the compiled `app-*.css` in
headless Chrome (AR/EN, 700 px and 390 px): overlap reproduced without the rule, fixed with it.

**Untested (not passed):** badge fix on the live dev store (cards 2106933489, 627583647 on
`/products?source=latest`, AR/EN, desktop/phone); forced add failure; non-discounted simple
product; hover zoom; add-to-cart toast colours. No visual QA of header/footer yet (US1/US5 not
started).

## 5. Blocker: settings API 429

The dev store's `store/settings` answered **429 Too Many Requests** and the local dev server
returned 500 (server render past its 10 s deadline). Likely caused by Claude's repeated
automated page loads and cache-busting settings requests. Before resuming, make **one** request
and read the `Retry-After` header; do not loop or use `_fresh=` cache-busting. Do not predict a
recovery time.

## 6. Cart baseline

One "Light" item was in the cart before the three T034 adds, so a final count of four is
expected. When the store recovers, confirm whether the repeated product **2106933489** merged
into a single line with quantity 2.

## 7. Read first

1. `AGENTS.md`, `.specify/memory/constitution.md`
2. `specs/001-storefront-foundation/tasks.md` (T034 line, Tracked issues, Phase 4+)
3. `specs/001-storefront-foundation/checklists/validation.md`
4. `specs/001-storefront-foundation/research.md` — R2 (G1, SDK/settings), R7, R12, R13, R14
5. `specs/001-storefront-foundation/contracts/product-card.md`, `option-selection-flow.md`
6. `app/components/product/ProductCard.tsx`, `app/styles/04-components/forme-card.scss`,
   `app/lib/formePalette.ts`, `app/components/layout/FormeTokens.tsx`, `FORKS.md`

## 8. Resume safely

```bash
git status --short                       # confirm the tree matches section 1
pnpm test && pnpm typecheck              # last run: 72 files / 720 tests, typecheck clean
pnpm build && pnpm check:manifest        # build had the same 11 pre-existing warnings
# One request only, to check the rate limit (no retries, no _fresh):
curl -sI -H 'store-identifier: <dev store id>' 'https://api.salla.dev/store/v1/store/settings' | grep -iE '^(HTTP|retry-after)'
```
Do not start `pnpm dev` yourself (AGENTS.md); ask the owner. Avoid automated page-load loops
against the dev store.

## 9. Single next action

When the settings API no longer answers 429, ask the owner to run the remaining T034 checks in
the browser (section 4 untested list + the cart line for 2106933489) and record each result in
`checklists/validation.md`; mark T034 done only if every item passes.

## 10. Risks and known issues

- Settings API rate limit (section 5); Cloudflare-cached settings can be days stale.
- Owner's connected browser modifies the DOM before hydration (T071) — use a clean profile for
  hydration checks.
- Product-page backlog: 3D poster fallback; notify-for-option and buy-now first-form lookups;
  intermittent `salla-comments` `pluralize` error; recommendations 403 on the dev store.
- Demo-store fixtures missing (menu images, announcements, tax number, pre-order, booking,
  no-image products) — `checklists/demo-store.md`.
- `twilight.preview.json` and `.mcp.json` are untracked and not part of the theme changes.
- Build warnings (11) are pre-existing starter code, unchanged.
