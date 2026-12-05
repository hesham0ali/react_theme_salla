# Research: FORME Storefront Foundation

**Feature**: `specs/001-storefront-foundation/spec.md` | **Date**: 2026-12-03

Sources checked (2026-12-03). The `salla_themes_docs` MCP tool returned 404 for the whole React
docs set, so public Markdown pages under `https://docs.salla.dev/twilight/react/` were used:
`components/home-blocks`, `recipes/replace-the-product-card`, `guide/settings`, `guide/styling`,
`data/theme`, `data/product`, `hooks/use-wishlist`, `components/modal`,
`api/modules/advertisement`, `sdk/cart`, `slots/page-frame`,
`web-components/salla-add-product-button`, `web-components/salla-cart-summary`,
`local-development/design-requirements`, `local-development/review-requirements`,
`web-components/salla-products-list`, `web-components/salla-products-slider`.
Starter code: `app/` at commit `ca53a05`. Installed engine: `@salla.sa/twilight-theme-engine`
1.0.228 (its `tailwind/**/*.tsx.txt` source copies and `dist/types`), Salla SDK
`@salla.sa/twilight` 3.0.85, `@salla.sa/twilight-components` 3.0.85.

Each finding is labelled **[docs]**, **[starter]** or **[engine source]** by where it was
confirmed. Nothing here relies on an API that was not seen in one of those places.

---

## R1. Six palette presets plus custom colours, with guaranteed contrast

**Decision**

1. Merchant settings (all verified formats, see R8):
   - `forme_palette` — `items` / `dropdown-list`, options `monochrome`, `forest`, `luxury`,
     `ocean`, `bloom`, `olive` (default), `custom`.
   - `forme_color_background`, `forme_color_surface`, `forme_color_text`, `forme_color_muted`,
     `forme_color_accent` — `string` / `color`, read only when `forme_palette` is `custom`.
     An empty or invalid value falls back to the `olive` preset's value for that role.
   - `forme_accent_source` — `items` / `dropdown-list`, `palette` (default) or `store`.
     `palette`: the accent is the preset's accent, or `forme_color_accent` when `custom`.
     `store`: the accent is the merchant's dashboard primary colour (`theme.color.primary`).
   - `announcement_is_dark` — `boolean` / `switch`, default on; the scheme for announcement bars
     that have no merchant colours.
   - The existing `footer_is_dark` and `topnav_is_dark` keep selecting the footer and top bar
     schemes.
2. A pure function, `app/lib/formePalette.ts`, ported from the reference's `theme.js`
   (`buildTheme`, `ensure`, `contrast`, `mix`), turns the five base colours plus the accent into
   two contrast-checked scheme token sets: light (`--forme-l-*`) and dark (`--forme-d-*`).
   Targets: text and muted ≥ 4.5:1 on background and surface, on-accent ≥ 4.5:1 on accent,
   accent-as-text ≥ 4.5:1, focus ring and accent-as-UI ≥ 3:1, sale and error ≥ 4.5:1. A colour
   that misses its target is moved toward black or white until it passes (the reference's
   `ensure`); the merchant's background and surface are kept as chosen.
3. `app/components/layout/FormeTokens.tsx` renders one `<style>` element in `ThemeLayout`
   containing `:root{…}` with the resolved tokens. Every value written there is a normalised
   `#RRGGBB` produced by `formePalette` — merchant strings never reach the stylesheet
   unvalidated. Using `:root` (not a wrapper `style` attribute) means portalled UI (drawers,
   sheets, the option sheet, engine modals) inherits the tokens.
4. When `forme_accent_source` is `palette` (default), `FormeTokens` also sets
   `--color-primary`, `--color-primary-dark`, `--color-primary-light` and
   `--color-primary-reverse` on `:root` to the resolved accent family, so `<salla-*>` web
   components and Tailwind `primary` utilities match FORME. With `store` those engine tokens
   are left untouched and the FORME accent follows them.
5. Semantic layer: `app/styles/01-settings/forme-tokens.scss` maps scheme tokens to semantic
   tokens (`--forme-bg`, `--forme-text`, `--forme-accent`, …) on `:root, .forme-scheme-light`
   and `.forme-scheme-dark`, as in the reference's `styles.css`. Components use only semantic
   tokens.
6. Merchant announcement colours (`ad.colors.bg` / `ad.colors.text`, R5) are honoured; the text
   colour is passed through the same `ensure` against the merchant background so it stays
   ≥ 4.5:1.

**Rationale**: the theme's colours come from merchant settings ([docs] `guide/styling`: tokens
can be added under `:root`; [docs] `data/theme`: `color.primary`, `reverse_text`, and the
`--color-primary*` family). Presets can be proved compliant by unit tests; custom colours are
made compliant by construction rather than by trusting the merchant's input. A `<style>` from
React renders on the server, so there is no flash and no DOM patching. Defaulting to the
palette accent gives every store the FORME look out of the box (decision Q1); merchants who
want their dashboard brand colour select `store`, which leaves the engine's brand tokens
authoritative.

**Alternatives considered**
- Presets only: rejected by the owner (FR-030 requires custom colours).
- Custom colours used verbatim with a warning: rejected — FR-030 requires readable output.
- Store primary colour as the default accent: rejected by the owner (Q1); kept as the explicit
  `store` option.
- Never overriding `--color-primary`: rejected — with the palette accent as default, web
  components would show the dashboard colour while FORME elements show the palette accent.
- Writing variables with `useDocumentClass`: its docs cover classes and attributes on
  `<html>`/`<body>`, not CSS custom properties; not used.
- Conditional visibility of the custom colour fields in the theme editor: not found in the
  docs or in the manifest checker; not relied on. Each custom field's description says it
  applies only when `forme_palette` is `custom`.

**Preset check (2026-12-03)**: the six reference presets already meet the light-scheme targets
without correction. Lowest ratios: muted on surface 4.9:1 (bloom), on-accent 6.1:1 (ocean),
accent as text on surface 5.3:1 (luxury, ocean). Dark-scheme values are derived and corrected
by `ensure`, and are proved by the unit tests.

**Colour-role mapping (six reference tokens → five editable colours + derived values)**

| Reference token | Editable setting (custom palette) | Resolved value |
|---|---|---|
| `bg` | `forme_color_background` | as entered (validated hex), else the `olive` value |
| `surface` | `forme_color_surface` | as entered, else `olive` |
| `text` | `forme_color_text` | `ensure(text, [bg, surface], 4.5)` |
| `muted` | `forme_color_muted` | `ensure(muted, [bg, surface], 4.5)` |
| `accent` | `forme_color_accent` (used only when `forme_accent_source = palette`) | `palette` (default): preset accent or the entered colour; `store`: `theme.color.primary` |
| `onAccent` | **not editable — derived** | `ensure('#FFFFFF', [accent], 4.5)`, falling back toward black; i.e. white or a dark tone, whichever passes |

Further derived values (light scheme): `accentHover` (accent mixed 16 % toward black or white,
by the on-accent's lightness), `accentText` (`ensure(accent, [bg, surface], 4.5)`), `focus`
(`ensure(accent, [bg, surface], 3)`), `sale` (`ensure(#9C3F2A, …, 4.5)`), `onSale`, `error`
(`ensure(#A3321F, …, 4.5)`). Dark scheme: `bg` is the darker of text/bg pushed to luminance
≤ 0.045, then `text`, `alt`, `muted`, `accent`, `onAccent`, `accentText`, `focus`, `sale`,
`onSale`, `error` derived with the reference's targets (text ≥ 7:1 on dark bg). All formulas
come from the reference's `buildTheme`; the full token list is in
[contracts/design-tokens.md](contracts/design-tokens.md).

**Decision (Q1, agreed)**: `forme_accent_source` defaults to `palette`; `store` is an explicit
merchant option.

---

## R2. Option selection from a card without per-product list requests

**Findings**
- **By default**, list items carry one `image` (URL only), `has_options` (list-side flag) and no
  `options`, `images` or `skus` [docs] `data/product`, [engine source] `dist/types/index.d.ts`.
- **Capability to validate**: the `<salla-products-list>` and `<salla-products-slider>` web
  components document an `includes` property ("Supported values are `options` … and `images`")
  that requests extra data with each product [docs] their web-component pages. The installed
  engine's React data path does **not** expose it: `product.list(params)` /
  `ProductsListParams` (engine 1.0.228) has no `includes` field, and the starter's home and
  category lists use the React `SallaProductsList` from `@salla.sa/twilight-components-react`
  with that loader, not the web component [engine source], [starter]. Whether the underlying
  list API accepts an equivalent parameter through a documented path, and at what payload cost,
  is decided by R12, not assumed.
- `has_options` does not say whether any option is required; `ProductOption.required` exists
  only on detail data [engine source].
- The engine card adds through `<salla-add-product-button>` [engine source]
  `tailwind/components/product/ProductCard.tsx.txt`. That button calls
  `salla.cart.addItem({ id, quantity, endpoint: 'quickAdd' })` and validates a
  `<salla-product-options>` with the same `product-id` if one is in the document
  [components source] `salla-add-product-button2.js`, [docs] its web-component page. What the
  quick-add endpoint does for a product whose options are required is decided server-side and
  is **not documented** [docs] `sdk/cart`; the SDK has no client-side redirect for it
  [SDK source].
- The engine's `AddToCartForm` (exported from `@salla.sa/twilight-theme-engine/product`) renders
  `SallaProductOptions` + `SallaAddProductButton` in a `<form>` that submits through
  `salla.form.onSubmit('cart.addItem', …)` and refreshes the price with
  `salla.product.getPrice` on change [engine source]. The starter has a fork of it at
  `app/components/product/AddToCartForm.tsx` (props `product`, `stickyAddToCart`,
  `giftingIntro`, `formStartSlot`, `formEndSlot`) [starter].
- Product detail is fetched with `product.queries.detail(id)` from
  `@salla.sa/twilight-theme-engine/api/product` [engine source `dist/api/product.d.ts`],
  already used by the starter with TanStack Query.

**Decision**
- Card with `has_options !== true` and status `sale`: add with `SallaAddProductButton`
  (unchanged engine behaviour: booking, donation, pre-order, notify and quick-buy rules stay in
  the web component).
- Card with `has_options === true` and not sold out: the add control is a FORME button
  "Choose options". Subject to the gate below, it opens the single `OptionSelectionSheet`
  instance; if the gate fails, it navigates to the product page instead. Only when opened does the sheet fetch that
  product's detail (one request per shopper action, cached by TanStack Query), then render the
  theme's `AddToCartForm` in a compact mode (no sticky bar). The form validates every required
  option, shows the selected combination's price and availability, and adds through the same
  SDK submit path as the product page. On `cart::item.added` the sheet closes; on
  `cart::item.added.failed` it stays open with the error.
- Inline option chips on cards: **not offered by default** (C6). They are reconsidered only if
  R12 approves bulk options for the list paths that render cards.
- Cards make no product requests while rendering (FR-028).

**Rationale**: reuses the product page's documented, engine-supported option form instead of
inventing an option API; the detail request is user-initiated, not per list item.

**Alternatives considered**
- Quick-add through the button for every product and rely on the server: rejected — behaviour
  for required options is undocumented and FR-024 requires a working selection flow.
- Link to the product page for products with options: rejected as primary (spec requires a
  selection flow); kept as the error fallback inside the sheet if the detail request fails.
- Prefetch details for visible cards: rejected — per-product requests (FR-028, review rule).

**Risk and gate (first technical task)**: `<salla-add-product-button>` finds its options with
`document.querySelector('salla-product-options[product-id="…"]')` [components source], so two
options forms for the same product in one document could validate or read the wrong one. The
first task reproduces this on a product page: open the sheet from a card for the page's own
product (and for a different product) while the page form is present, choose different options
in each, add from each, and inspect the cart lines.

- **Pass** (each add contains exactly its own form's options, every time): keep the in-place
  sheet, with exactly **one** sheet instance mounted in `ThemeLayout` (one options form at most
  besides the page's), and on the product page the card for the page's own product goes to the
  page form instead of opening the sheet.
- **Fail** (any wrong, missing or cross-form options): use the single safe fallback — the card's
  "Choose options" action navigates to the product page (engine `Link`) where the page's own
  form is the only options form. No in-place sheet ships.

FR-024 allows either outcome; it forbids adding a wrong combination. Quickstart V3.

**G1 RESULT (2026-12-03): FAILED — product-page navigation chosen (T005).**
Run by the developer with the temporary `.env` override, after restarting `pnpm dev`; both
languages loaded SDK 3.0.85 and the harness reported two forms on each page.
- AR product 73203761 with `?forme-g1=73203761`: **both forms rendered the same radio id**
  `color-73203761-1594877173-1537299955` for green (أخضر). Clicking the green label inside the
  harness form selected value 1537299955 in the **page** form (form 0); the harness form (form 1)
  stayed unselected. Option selection is not independent when one product's options are
  rendered twice, so an in-place options flow for a product already on the page cannot be made
  safe: the label's `for` resolves to the first element with that id in the document.
- The developer stopped there: the five-run comparison, the control product and the buy-now
  check were **not run**.
- Control without the harness: green selected on the product page and one item added; the
  local dev cart showed one item with green selected — the ordinary single-form product page
  adds the chosen option correctly.
- Decision (T005): **product-page navigation**. For products with options, the card's
  "Choose options" action is an engine `Link` to the product page, where the page's own form is
  the only options form. No `OptionSelectionSheet` ships. FR-024 allows this outcome.
- Kept as regression assets (owner instruction): `app/lib/optionForms.ts`, the dev-only
  `app/components/product/G1OptionsHarness.tsx` and their tests.
- Temporary `VITE_TWILIGHT_URL` override removed from the local `.env` after recording this.

**Tracked separately (cause not established):** hydration errors on the product pages and a
`getServerSnapshot` warning on AR, seen in every browser round since the SDK was fixed. Not
attributed to the harness, the SDK version or the settings cache. To be investigated before
the product card and product page work; no task started.

**SDK version trace (2026-12-03, sixth round) — cause identified: Cloudflare-cached settings.**
- Developer's harness readout: AR and EN both use theme 227379448, live profile 1658607655,
  mode live, **no** requested version or draft, no `salla_vid` / `salla_did` cookies. AR settings
  pin 3.0.84 and load `/3.0.84/`; EN settings pin 3.0.85 and load `/3.0.85/`. The theme version
  hypothesis is therefore ruled out.
- Replaying the engine's exact server request (`store/settings?include[]=store&…&include[]=user`
  with the engine's `sharedHeaders` — `s-source: twilight`, `s-theme-type: react`,
  `x-requested-with`, `s-cf-proxy-whitelist-id`, `s-app-*`, `s-ray`, `accept-language` — and
  `store-identifier`): **`cf-cache-status: HIT`**, one cached answer per language with its own
  `s-request-id` and `age` ≈ 166,000 s (AR, ~46 h) and ≈ 137,000 s (EN, ~38 h); from the agent's
  network both pin **3.0.82**, five identical replays each.
- The same request with `_fresh=<random>` (the engine's own cache-busting parameter) is a
  `MISS` and pins **3.0.85** for both languages; a request without the engine headers is also a
  `MISS` with 3.0.85.
- Conclusion: the settings the server render uses come from Cloudflare's cache in front of
  `api.salla.dev/store/v1/store/settings`, keyed per language (and request headers), holding
  snapshots up to ~2 days old. Different edges hold different stale copies (agent: 3.0.82 / 3.0.82;
  developer: AR 3.0.84 / EN 3.0.85), so AR and EN can disagree. The theme editor's "Fetch fresh
  store data" only makes the dev server ask the API again; that request goes through the same
  Cloudflare cache, which is why it did not change the AR pin. The engine documents this lag
  ("keeps its old plan in the cached settings until they are purged or expire", RI-27073).
- Not yet confirmed from the developer's side: the harness now shows the settings answer's
  `cf-cache-status`, `age`, `s-request-id` and the dev fetch time
  (`useTwilight().settings.answer` / `devFetchedAt`), so the AR page can confirm HIT + age.
- Wider consequence for later tasks: in local dev, **all** cached settings — including theme
  settings from `twilight.json` that FR-030 / US6 tests will change — can lag by days. Settings
  tests must check `cf-cache-status` / `age` or use a fresh fetch path.
- Option (c) tried and withdrawn (2026-12-03): with `VITE_TWILIGHT_VERSION=3.0.85` the engine
  builds `https://cdn.assets.salla.network/dev/@salla.sa/twilight/3.0.85/twilight.esm.js`
  (`TWILIGHT_DEV_CDN`), which answers 301 → `/fallback/@salla.sa/twilight/3.0.85/…` → 301 →
  `/prod/@salla.sa/3.0.85/twilight.esm.js` → **404 NoSuchKey**. The line was added to the local
  `.env` as instructed, then commented out with this reason so the next dev run does not load
  without an SDK. The release build the store pins,
  `https://cdn.salla.network/js/twilight/3.0.85/twilight.esm.js`, answers 200 and stamps
  `3.0.85`; reaching it from local dev would need `VITE_TWILIGHT_URL` (owner keeps it disabled).
- **Temporary G1 test override (owner choice A, 2026-12-03) — removed after the G1 result:** the local, gitignored
  `.env` sets `VITE_TWILIGHT_URL=https://cdn.salla.network/js/twilight/3.0.85/twilight.esm.js`
  (release build, HTTP 200, stamps `3.0.85`) so AR and EN load the same SDK; the old dev-CDN
  beta URL and `VITE_TWILIGHT_VERSION` stay commented out. Only the SDK URL changes; the
  Cloudflare-cached settings are untouched. **Remove this line after the G1 cart test** (tracked
  on T004). No production file depends on it.
- Options that were considered to align the two languages for G1: (a) wait for the
  cached entries to expire; (b) ask Salla to purge the store's settings cache; (c) local dev
  only — set `VITE_TWILIGHT_VERSION=3.0.85` in `.env`, which the engine honours ahead of the
  settings pin (it changes only the SDK URL, not the stale settings).

**SDK version trace (2026-12-03, fifth round) — AR still loads 3.0.84 after "Fetch fresh store
data".**
- What decides the SDK URL (engine 1.0.228 source): with no `VITE_TWILIGHT_URL`, the URL is
  `https://cdn.salla.network/js/twilight/<theme.twilight.version>/twilight.esm.js` from the
  store settings the server render used.
- What decides those settings: `store/settings?include[]=…` sent with `store-identifier`,
  `accept-language`, and — when the request names them — `s-version-id` and `s-theme-name:
  draft-<id>`. The requested version/draft comes only from `?versionId=` / `?draftId=` on the
  page URL or the `salla_vid` / `salla_did` cookies (localhost is an allowed host); the engine
  reads those cookies but never writes them (something else — the editor, CLI or a preview
  link — does). The dev server caches settings per request including those headers.
- Direct API, today: with no version header, with `s-version-id: 1658607655` (the live
  profile the API reports), and with unknown version/draft ids, settings answer `3.0.85` and
  profile 1658607655 for AR and EN. Unknown ids fall back to the live profile, so only a real
  other theme version or draft could pin 3.0.84.
- A fresh fetch that still yields 3.0.84 makes a stale cache the weaker explanation and a
  different requested theme version/draft the leading one — **unconfirmed** until the AR tab's
  requested ids are read.
- Diagnostic added (dev-only, in the G1 harness, read-only): settings theme name / profile /
  mode / twilight pin, the requested version and draft (`__SALLA_RUNTIME_ENV__`), the
  `salla_vid` / `salla_did` cookies when readable, the SDK script URL and
  `salla.versions.twilight`. Test added. Absent from the production build.

**G1 status (2026-12-03, fourth round): prerequisites met, cart test not yet run — still BLOCKED.**
Developer's read-only browser check after restarting `pnpm dev`: AR 73203761 and EN 1303461379
both report SDK ready: yes, `salla-product-options` defined, options loaded (1 and 3), **2
product forms** after settling, each with `salla-product-options` and an add button for the
right product, and **0 forms found by the add button's attribute selector**. Hydration errors
remain; AR also reported `getServerSnapshot`. AR loaded a twilight script from `/3.0.84/`, EN
from `/3.0.85/`.

How an add actually finds its options (twilight-components 3.0.85 source, theme fork):
- The theme form renders `<SallaAddProductButton type="submit">`. The button's own click
  handler returns early for `type === 'submit'` (`addProductToCart`), so its global
  `document.querySelector('salla-product-options[product-id="…"]')` validation never runs.
  The browser submits the **button's own form** (native validation of that form's required
  inputs applies); `handleSubmit` passes that submit event to
  `salla.form.onSubmit('cart.addItem', e)`, and the SDK builds the payload from
  `e.target.getElementSallaData()` — **that form only**.
- `salla.cart.addItem` then calls `reportPageOptionsValidity(id)`, which uses the same
  attribute selector; with the attribute absent it finds nothing and returns `true`.
- Therefore, for **add to cart**, two forms for one product should not leak options into each
  other: each add carries its own form's data. This is a code reading; the cart test must
  confirm it.
- **Buy now is different (confirmed risk by code):** the fast-checkout path uses
  `document.querySelector('form.product-form')` — the **first** product form in the page — for
  quantity (`getSelectedQuantity`), the tap price (`lookUpTapPrice`) and the buy-now payload
  (`new FormData(form)`). With two `form.product-form` forms, buy-now from the second form
  reads the first form's quantity and options.
- **Pre-existing, independent of duplication:** because React sets `productId` only as a
  property, every attribute lookup finds nothing even with a single form — the button's
  `notify-options-availability` listener (`productOptionsChangeListener`) reads
  `getSelectedOptions()` / `hasOutOfStockOption()` through that selector, so switching to the
  notify control for an out-of-stock option cannot work on the React product page today. Not
  fixed here (outside T001–T009); recorded for the product-page spec.

SDK URL discrepancy (3.0.84 vs 3.0.85): with `VITE_TWILIGHT_URL` commented out, the engine
builds the SDK URL from the store settings' `theme.twilight.version`
(`https://cdn.salla.network/js/twilight/<version>/twilight.esm.js`). The CDN 3.0.85 bundle
stamps itself `3.0.85` and does not reference `/3.0.84/`, and the engine builds no URL from the
SDK's own version stamp. Settings requested now (exact engine query, both languages, with and
without `Origin`) all return `3.0.85` (Cloudflare `MISS`; earlier plain requests were `HIT` with
`age` ≈ 25 s). So the AR render most likely used an older settings answer from before the
store's pin moved to 3.0.85 — a cached settings response (Cloudflare, or the dev server's
settings cache, which reuses settings for up to an hour per request); the engine documents that
cached settings can lag (RI-27073). Not confirmed: the developer reloads AR and checks the
script URL and `salla.versions.twilight`; the theme editor's "Fetch fresh store data" forces a
fresh settings fetch.

**Third attempt notes:**
Developer's run: on AR 73203761 and EN 1303461379 the harness showed the options loaded (1 and
3) and `salla-product-options` defined, but **SDK ready: no**, forms 0, selector matches 0;
without the harness the required colour control was still missing. Console:
`Cannot read properties of undefined (reading 'blocks')` from
`app/lib/componentTranslations.ts`, called from `ThemeLayout`, plus hydration errors.

Root cause (traced in code, not yet confirmed in the browser):
1. `.env` set `VITE_TWILIGHT_URL` to
   `cdn.assets.salla.network/dev/@salla.sa/twilight/9b1ad66…/twilight.esm.js`. The engine's
   `resolveTwilightSdkUrl` uses that override **ahead of** the store's pinned
   `theme.twilight.version` (3.0.85) — the `.env` comment calling it a fallback was wrong. The
   bundle it served reports `versions.twilight="3.0.0-beta.1"`.
2. In that beta, `salla.lang.add(key, {ar, en})` writes into
   `this.messages[locale + ".trans"]` without creating it; on an AR page only `ar.trans` is
   loaded, so the `en` write reads `.blocks` of `undefined`. The 3.0.85 release creates the
   bucket (`getLocaleMessages`) and does not throw (both bundles downloaded and compared).
3. `ThemeLayout` subscribes `fillComponentTranslations` to `salla.lang.subscribe`, which the SDK
   calls synchronously from `_notifySubscribers()` while loading translations during start-up
   (`twilight::before.ready`). The exception escaped into start-up, `twilight::initiated` never
   fired, the engine's `onReady` never resolved — hence "SDK ready: no" — and the options,
   which now correctly wait for readiness, never mounted.

Fixes:
- `.env`: `VITE_TWILIGHT_URL` commented out with the reason, so the engine loads the store's
  pinned release (`https://cdn.salla.network/js/twilight/3.0.85/twilight.esm.js`, HTTP 200).
  `.env` is local and gitignored; restoring the line restores the old behaviour.
- `app/lib/componentTranslations.ts`: adds each locale separately and logs a failing
  `get`/`add` with `console.warn` instead of throwing into the SDK's start-up; tests model the
  beta's throwing `add` (`tests/lib/componentTranslations.test.ts`), and the `ThemeLayout`
  test now expects one locale per call.
- Hydration errors: not yet explained; the browser pre-check below shows whether they persist
  with the pinned SDK.

Browser pre-check required before any cart test (the agent does not start `pnpm dev`):
the ordinary product page must show its required options, and the harness must report
"SDK ready: yes" with the expected form counts.

**Second attempt notes:**
The developer's browser run on the local Arabic product pages for 73203761 and 1303461379
with `?forme-g1=<same id>` showed 0 options forms on both pages and no required-option
controls; 73203761 showed "نفدت الكمية"; the console showed Twilight hydration/context errors
and a `getServerSnapshot` warning (link to the missing forms unconfirmed). Findings:
- **Fixtures valid** (dev store 1510890315, read-only public API with the engine's own
  `DETAILS_WITH` parameters): both products are `status: sale`, available, and return required
  options — 73203761: one required colour option (4 values), SKUs with stock only for green
  (أخضر, 5 left; the other three colours 0, so "نفدت الكمية" is expected until green is
  chosen); 1303461379: three required options (colour 4, thumbnail 4, single-option 2), 34 SKUs,
  all unlimited. The product-page loader's detail request therefore supplies the options.
- **Cause 1 (fixed, regression-tested)**: the theme `AddToCartForm` mounted the options only if
  `window.salla` existed when its effect first ran, and never retried. When the SDK script
  arrived later, the options (page form and harness form alike) never mounted. It now waits
  with the engine's `whenSallaLoaded` / `whenSallaReady`. New test "mounts the options once the
  SDK is created after the form" fails on the old code and passes on the new.
- **Cause 2 (fixed)**: the harness counted forms by the `product-id` attribute, but the React
  wrapper sets `productId` as a property and the component does not reflect it
  (`"productId": [8, "product-id"]`), so even mounted forms counted 0. The harness now counts
  by property or attribute and separately reports what the add button's attribute selector
  finds. Consequence for the risk itself: if React-rendered forms never carry the attribute,
  the button's `document.querySelector` finds no form at all, so its own option validation
  is skipped and the add relies on the submitting form's data; the rerun must show which.
- **Open**: the hydration/context errors and `getServerSnapshot` warning are not explained.
  The rerun compares the page with and without `?forme-g1`.
- No flow is chosen; T004 stays blocked until the rerun.

**First attempt notes:**
- Built and kept as a regression asset (T003): `app/lib/optionForms.ts` (the exact
  `salla-product-options[product-id="…"]` lookup the button uses), a dev-only harness
  `app/components/product/G1OptionsHarness.tsx` opened with `?forme-g1=<productId>` and wired
  from `ThemeLayout` behind `import.meta.env.DEV` (absent from the production `dist` — checked
  by grep after `pnpm build`), and tests `tests/lib/optionForms.test.ts` (6) and
  `tests/components/product/G1OptionsHarness.test.tsx` (5), all passing.
- The harness counts options forms for the product in the page, flags duplicates, and logs every
  `cart::item.added` / `.failed` with the resulting cart lines (`product_id`, `options`).
- What the agent could not do: a live add-to-cart on the dev store needs a browser session and
  the dev server, which the agent does not start (AGENTS.md). Until the developer runs T004,
  neither flow is chosen and no option-flow task may start.
- Fixture products for the run: 73203761 (required colour) or 1303461379 (three required
  options) as the page product; the other as the control (checklists/demo-store.md).

---

## R3. Live wishlist and cart counts

- Wishlist: `useWishlist()` returns `ids`, `count`, `has`, `add`, `remove`, `toggle`,
  `loading`, `error`; one shared store, updated when the SDK changes items elsewhere. During SSR
  and hydration `ids` is empty; a guest gets Salla's sign-in notice and `toggle` resolves
  `false` [docs] `hooks/use-wishlist`.
  **Decision**: the header gains a wishlist entry point (the starter's desktop header has none)
  linking with the engine `Link` to the account wishlist route, showing `count` once hydrated.
  The badge reserves its width so it causes no shift. Cards keep `WishlistHeartButton` with
  `aria-pressed`.
- Cart: the header's `SallaCartSummary` "updates itself whenever the cart changes" and links to
  the cart [docs] `web-components/salla-cart-summary`; the SDK fires `cart::updated` with a
  summary including `count` [docs] `sdk/cart`; `MobileBottomBar` already subscribes to it with
  the same function reference and cleanup [starter].
  **Decision**: keep both; restyle only.

**Supported**: yes. No spec change needed, but the spec should note counts appear after the
page loads (decision C4, applied to FR-015).

---

## R4. Announcement bar with several announcements and previous/next controls

- Data: `advertisement.queries.list()` returns every active ad in one request; ads have
  `description`, optional `title`, `url`, `target`, `icon`, `colors: { bg, text }`, and
  `pages`; `advertisementsFor(ads, slug)` filters for a page. No rotation is provided by the
  engine. Closing an ad is recorded under `statusAd-<id>` [docs] `api/modules/advertisement`.
- The starter's `PageAdvertisements` fork renders every matching ad stacked, keeps the close
  behaviour, skips ads inside the Salla app, and keeps page matching in the editor preview
  [starter], recorded in `FORKS.md`.

**Decision**: keep the fork's data, matching, dismissal, in-app and preview rules; change only
its presentation: with one ad it is a single bar; with several it shows one at a time with
previous/next buttons (labelled, direction-aware), a position indicator, `aria-live="polite"`
for the change, and no automatic rotation (so nothing moves without user action; satisfies
reduced motion). Each ad keeps its close button. Update the `FORKS.md` row.

**Supported**: yes, as theme presentation over documented data. Spec correction C3 adds the
existing dismiss and merchant-colour behaviour to FR-006.

---

## R5. Navigation and mega menu

- Data: `menu.queries.header()` [starter `HeaderMainMenu.tsx`], `MenuItem` has `title`, `url`,
  `image` (per item, any level), `children`, `target` [engine source types]. Overflow into a
  "More" item is controlled by `enable_more_menu` [starter `lib/menuOverflow.ts`]. Panels can
  show featured products through one list request per panel [starter].
- Accessibility gap in the starter: panels open on `mouseenter`/`focus` but there is no
  `aria-expanded`, no Escape handling and no explicit close when focus leaves.

**Decision**: keep data, overflow and featured products; add a disclosure pattern — the
top-level item gets `aria-expanded` and `aria-controls`; Escape closes and returns focus to the
top-level item; focus leaving the item and panel closes it; no focus trap (FR-031). FORME
styling for columns and menu images.

---

## R6. Header, mobile menu, entry points, footer

[starter] and [docs] `slots/page-frame`:
- `Header.tsx` (theme-owned) renders `header:start` / `header:end` hook slots, `SallaSearch`
  (opened via `search::open`), `SallaUserMenu`, `SallaCartSummary`, the store-info intro,
  `HeaderTopnav`, `HeaderMainMenu`, `HeaderNav` (mobile drawer) and honours `header_layout`,
  `header_is_sticky`, `header_show_store_info`, `header_store_info_home_only`,
  `topnav_is_dark`, `important_links`, `enable_more_menu`.
- Language and currency: `openStoreSwitcher` dispatches `localization::open`
  (`SallaLocalizationModal`) or opens the Salla app's sheets; mounted only when the store is
  multilingual or has currencies enabled [starter `lib/storeSwitchers.ts`, `ThemeLayout.tsx`].
- Mobile drawer `HeaderNav` uses `useDialogFocus` (Tab trap, focus return) and Escape
  [starter]. `MobileBottomBar`, `MobileAccountSheet`, `ImportantLinksSheet`,
  `MobilePageTitleBar` exist [starter].
- Footer fork renders `footer:start`, `copyright`, `footer:end` slots, `SallaContacts`,
  `SallaSocial`, `SallaPayments`, `SallaTrustBadges`, `SallaAppsIcons`, `SallaMenu`, the tax
  number and certificate, and honours `footer_is_dark` [starter].

**Decision**: restyle all of these to FORME; behaviour, settings and slots unchanged. Add the
wishlist entry (R3). C5 (agreed): the drawer already opens from the inline-start edge from
768 px up (`header.scss`, `inset-inline-start: 0`); below 768 px it is a bottom sheet. Change
only the phone presentation of `.site-nav-drawer` to the same inline-start panel (full width
or near full width, clearing the bottom bar); its focus trap, Escape walk-back and drill-in
columns are unchanged.

---

## R7. The product card everywhere

- `registry.register('product:card', X)` then `registry.override('product:card', X)`; the card
  must keep wishlist, add-to-cart via `salla-add-product-button`, out-of-stock state and badges;
  it must not render the engine `ProductCard` (infinite loop) [docs] recipe.
- Engine card props: `product`, `layout` (`vertical` | `horizontal` | `fullImage` | `minimal` |
  `special`), `className`, `withShadow`, `withQuantity`, `withoutAddButton`, `index`,
  `imagePriority`, `sizes`; it shows `preorder.label`, `promotion_title`, remaining quantity,
  sale / starting / regular price, `rating.stars`, `subtitle`, donation state, and maps
  sold-out to `out-and-notify` when `notify_when_available_in_card !== false` [engine source].
- The starter's `ProductCard.tsx` wraps the engine card and changes its DOM after render
  (`setAttribute`, inline `display: none`, `MutationObserver`) and is **not registered** — only
  theme-owned lists use it [starter].

**Decision**: replace the wrapper with a FORME card that renders its own markup with the
engine `Image` and `useMoney`, supports every layout and prop above, and is registered with
`register` + `override` in `app/router.tsx`. This removes the DOM patching (constitution
Principle II) and extends the card to engine-rendered lists.

**Web-component lists (capability to validate)**: lists drawn inside `<salla-*>` web
components do not use the React registry. `<salla-products-list>` and
`<salla-products-slider>` document `product-card-component` — the tag of a custom element that
"receives the product through its `product` property", falling back to `salla-product-card`
when no such element is registered [docs]. The docs do not say how the element must be
registered, the documented default (`custom-salla-product-card`) and the fallback text are
inconsistent, and a React card would need a custom-element wrapper. Tasks therefore:
1. Inventory every card-rendering list path on home, category, search, brand, tag, wishlist and
   product pages (and the search modal), recording for each: React registry path, React
   `SallaProductsList`/`SallaProductsSlider` with a theme render prop, or a `<salla-*>` web
   component.
2. For web-component paths only, prototype a custom-element card on a demo store and confirm
   the property contract. Adopt it only if it works in both directions and keeps add-to-cart,
   wishlist and sold-out behaviour; otherwise style Salla's card to match FORME (C2, FR-021).

**G2 inventory (2026-12-03, from code; T006)**

| Surface | Component | Card path |
|---|---|---|
| Home: fixed products | `app/components/home/FixedProducts.tsx` | theme `ProductCard` directly |
| Home: latest products (no-blocks fallback) | `app/components/home/LatestProducts.tsx` | React `SallaProductsList` (loader `product.list`) + theme `ProductCard` |
| Home: featured products (all styles and the two variants) | `app/components/home/FeaturedProducts.tsx` | React `SallaProductsList` + theme `ProductCard` |
| Home: products slider; product page related products | `app/components/home/ProductsSlider.tsx` (also `best-offers-<n>-slider`) | theme `ProductCard` directly |
| Home: slider products with header | `app/components/home/SliderProductsWithHeader.tsx` | React `SallaProductsSlider` + theme `ProductCard` |
| Category, brand, tag, offers, products, **search results page** | engine product-listing route → `registry` `product:list-page` → `app/components/product/ProductListPage.tsx` | React `SallaProductsList` + theme `ProductCard` |
| Mega menu featured products | `app/components/layout/HeaderMainMenu.tsx` | theme `ProductCard` directly |
| Search modal (header) | `<SallaSearch>` web component | Salla's own `salla-search-product-card` (no `product-card-component` option) |
| Account wishlist page | engine `WishlistPage` | its own row markup, not a product card (account pages: later spec) |
| Engine `ProductCard` | `components/product/ProductCard` (engine) | no current theme path renders it; registering `product:card` still covers engine and app paths that do |

No `<salla-products-list>` or `<salla-products-slider>` **web component** renders cards
anywhere in the theme: every list uses the React components from
`@salla.sa/twilight-components-react` with a theme render prop.

**G3 result (T007): not applicable.** No web-component list path exists, so
`product-card-component` has nothing to customise. The search modal uses
`salla-search-product-card`, which has no custom-card option: it is styled to match FORME
(C2). No prototype was built.

**Second-image hover (C1)**: by default list items have only `image`. A second image is shown
only if R12 approves bulk `images` for the paths that render cards; otherwise the card uses a
hover treatment of the main image.

---

## R8. Setting formats and the manifest

[engine source] `dist/chunk-*.js` used by `twilight-check-manifest`: allowed types `string`,
`boolean`, `collection`, `number`, `items`, `static`; `string` formats include `color`,
`image`, `url`, `text`, `textarea`, `icon`; `items` formats `dropdown`, `dropdown-list`,
`variable-list`; `boolean` format `switch`. [docs] `guide/settings`: read through
`useTheme().settings`; booleans that default on test `!== false`; dropdowns arrive as a string
or `[{ value }]` and must be normalised. The starter's `twilight.json` already uses
`string`/`color` (component field) and Arabic-only setting labels.

**Decision (Q2, agreed)**: bilingual `{ ar, en }` setting labels are not documented, so new
settings follow the starter's Arabic-string labels and descriptions; revisit if Salla documents
the object form.

---

## R9. Typography

The reference uses Archivo (display), Instrument Sans (UI) and IBM Plex Sans Arabic. The engine
sets `--font-main` from the merchant's chosen font [docs] `guide/styling`; Tailwind
`fontFamily.primary` maps to it [starter].

**Decision (Q3, agreed)**: this feature uses `--font-main` for all text and expresses FORME
typography through the reference's scale, weights, letter-spacing, case and line-heights. A
bundled FORME display font is out of scope.

---

## R10. Motion, RTL, responsiveness, performance

- Motion: CSS transitions only (menu panels, sheet, announcement change, card hover), all
  inside `@media (prefers-reduced-motion: no-preference)`. No animation library (the reference's
  GSAP is not needed here). No new runtime dependencies.
- RTL/LTR: logical properties and Tailwind logical utilities; direction-aware icons flip via
  `[dir='rtl']`; tests render both directions.
- Responsive: starter breakpoints (`app/styles/01-settings/breakpoints.scss`) — compact header
  below `lg`; card grid untouched (list layouts belong to later specs).
- Performance: header, announcement, menu and card reserve their space; the card image keeps a
  fixed aspect frame from `product_card_img_ratio`; critical CSS (`critical.scss`,
  `critical-product.scss`) includes header and card styles so first paint is styled.

---

## R11. Licensed imagery and the default placeholder

- The starter's product placeholder is a Raed theme asset on Salla's CDN
  (`lib/productImage.ts`). FORME ships its own neutral, imagery-free SVG placeholder (no people)
  and records it in a new asset register.
- This feature ships no photographs. Preview-store and screenshot imagery is sourced later;
  every asset is recorded in `ASSETS.md` (source, licence, commercial-use confirmation,
  confirmation it shows no female models) per constitution Principle VIII. Reference images
  from `../react_theme_salla` are not copied.

---

## R12. Measured decision: bulk `images` / `options` with list data

**Question**: should card lists request product images and/or options in bulk (C1 second image,
C6 inline chips), instead of the default light list items?

**Preconditions (all must hold, else the answer is "no")**
1. A documented path exists for each list that renders cards: `includes` on the
   `<salla-products-list>` / `<salla-products-slider>` web components, or a documented
   equivalent on the engine's `product.list` data path. No undocumented query parameter is
   added to the engine client.
2. The request count does not change: still one request per list page, never per product.

**Measurement (demo store, before any implementation that depends on it)**
- Lists: home "latest" (15 products), a category page (first page), search results, a
  products slider block. Each with: no includes, `images`, `options`, both.
- Record per case, median of 5 cold runs on a throttled mobile profile:
  response bytes (compressed) per page, response time, and Lighthouse performance on that page.

**Decision rule (proposed thresholds, confirmed or adjusted when the numbers exist)**
- `images` is approved for a list path if compressed bytes grow ≤ 25 % and ≤ 30 KB per page,
  response time grows ≤ 150 ms median, and Lighthouse performance does not drop by more than
  2 points.
- `options` is approved only if the same limits hold **and** the resulting chips can add
  through the single safe flow of R2 without a second options form.
- Otherwise: not approved; cards keep the main-image hover and the "Choose options" action.

**Outcome recorded in**: this section (table of measurements and the decision), before the
card tasks that depend on it.

**G4 measurement (2026-12-03, T008)** — dev store 1510890315, `products?source=latest&per_page=15`,
5 runs each with `curl`, compressed bytes; no browser throttling; Lighthouse not run.

How `includes` works (from the installed source, not the docs): `<salla-products-list>` /
`<salla-products-slider>` do **not** add anything to the list request. After each page loads
they call `salla.product.api.fetchOptions(ids, { with })` → `GET products/options?selected[]=…
&with[]=images|options`, a **second request per list page** (`Helper.injectExtraFieldsToResponse`,
`@salla.sa/twilight-components` 3.0.85; SDK 3.0.85). Adding `with[]` or `includes[]` to the list
URL itself changes nothing (no `images` or `options` keys returned).

| Request | Compressed bytes | Median time (s) | Notes |
|---|---|---|---|
| list, no includes | 5,928 | 0.42 | baseline |
| list + `with[]=images&with[]=options` | 5,949 | — | no images/options returned |
| `products/options` with `images` | 10,050 | 0.33 | extra request; +170 % bytes vs the list |
| `products/options` with `options` | 6,251 | 0.24 | extra request; +105 % bytes |
| `products/options` with both | 10,050 | 0.97 | extra request; same bytes as images |

Options returned for the 15 products: 5 have options, all with at least one required option;
types include `color`, `thumbnail`, `single-option`, `multiple-options` and `date` (a required
date field has no list of values, so it could never be a chip).

**Decision: not approved for any list path.** Precondition 2 (request count unchanged) fails —
bulk data always costs one extra request per page — and the byte growth (+105 % to +170 %) is
far over the 25 % / 30 KB limit. Lighthouse was not needed to decide. Consequences: cards use
the main-image hover treatment (C1) and the "Choose options" action only (C6); no chips.

---

## R14. Implementation decisions in T010–T019 (2026-12-03)

- **Contrast results (gate G5, `tests/lib/formePalette.test.ts`, 39 tests):** all six presets
  meet every invariant in both schemes; 400 seeded random custom palettes (both accent sources,
  random store primary) meet every invariant. Lowest preset ratios: light muted text 4.9:1
  (bloom), dark accent-as-text 4.5:1 (bloom), dark sale 4.5:1 (ocean), dark focus 3.0:1
  (monochrome); every preset keeps its reference colours unchanged in the light scheme.
- **Surface correction (narrowing of "surface kept as chosen"):** when no text colour can reach
  AA on both the background and the surface (e.g. white background, black surface), the surface
  is moved toward the background just far enough (`readableSurface`). Without it FR-030's
  "always readable" could not hold for every custom pair.
- **Dark text (narrowing of the reference):** the reference checked dark-scheme text only
  against the dark background; text is also ensured at 4.5:1 against the dark alternate surface.
- **On-accent colour:** always derived (`ensure(#FFFFFF, [accent], 4.5)`), for presets too; the
  six presets still get white.
- **Engine primary tokens:** the engine writes `--color-primary*` as inline styles on `<html>`
  (`themeSyncScript`), so `FormeTokens` marks exactly those four `!important` when the palette
  accent is used; with the store accent it does not touch them.
- **Colour defaults:** the five custom colour settings default to the olive values (contract
  updated).
- **Scheme areas:** the dark scheme for the footer and top bar comes from the engine's body
  classes `footer-is-dark` / `topnav-is-dark` in `forme-tokens.scss`.
- **Shared elements (T016):** colours, radius, weight, Latin-only uppercase tracking and the
  focus ring only; sizes unchanged until the component restyles.
- **Placeholder:** `app/assets/forme-placeholder.svg`, inlined by Vite as a `data:` URL; the
  engine `Image` leaves non-CDN URLs untouched. Recorded in `ASSETS.md`.
- **Size:** client JS 439,319 bytes gzipped (baseline 438,083), client CSS 74,271 (baseline
  73,326).

**Browser review of T010–T019 (developer, 2026-12-03) — visual QA not complete.**
- Theme editor: six presets plus Custom; Olive and "FORME palette accent" selected by default.
- AR product page: computed `--forme-bg` #F7F6F2, `--forme-accent` and `--color-primary`
  #565A42; the add-to-cart button renders olive with white text. EN buttons and forms render.
- Still present in both languages: hydration/context errors and the `getServerSnapshot` warning
  (T071).
- New: the AR product gallery is blank on desktop and in the mobile editor preview; its images
  have loaded but sit outside the visible area to the left; EN renders. Observed before
  T010–T019, so not attributed to the palette without evidence. Added to T071's scope.

---

## R13. Hydration and getServerSnapshot investigation (T071, 2026-12-03)

**Method.** Read-only, against the developer's already running dev server (`localhost:5173`,
not started by the agent): server HTML fetched with `curl`; pages loaded in headless Chrome
driven over the DevTools protocol by a scratchpad script (console, exceptions, log entries, then
DOM and layout checks evaluated in the page). Runs: AR and EN × products 73203761 and
1303461379 × 1440 px and 390 px (8 runs); AR and EN home; AR and EN product pages with
`?forme-g1`. SDK 3.0.85 on every run (settings pin at the time). Engine 1.0.228, React 19.2.8.

| Message / symptom | Reproduction | Source | Classification | Resolution |
|---|---|---|---|---|
| `The result of getServerSnapshot should be cached to avoid an infinite loop` (console.error) | 8/8 product runs (AR and EN, both products, both widths) and both `?forme-g1` runs; 0/2 home runs. Confirmed in isolation: a temporary Vitest test hydrating `renderToString` output of a component that calls the engine's `useWishlist()` logs exactly this message; a control component logs nothing (test removed after the run). | Engine `useWishlist` store (`dist/chunk-OTNQ33HT.js`): `var getServerSnapshot = () => []` returns a new array on every call; React's development build compares two consecutive server snapshots during hydration. Theme code that hydrates it: `app/components/product/ProductGallery.tsx`, `ProductDetails.tsx`, `ProductCard.tsx` (all via the engine hook). The theme's own `useSyncExternalStore` calls (`useHydrated`, `useFirstInteraction`, `HeaderNav` portal target) return primitives or `null` and are not the source. | **Engine-side** (pre-existing; not caused by FORME). Dev-only log; no infinite loop (that risk applies to an uncached `getSnapshot`, which is cached). | No theme-side fix without patching engine internals or replacing the engine wishlist hook. **Owner decision needed:** accept as dev-only noise and report to Salla (suggested engine fix: a module-level `const EMPTY: number[] = []` returned by `getServerSnapshot`). |
| `[Twilight] Could not hydrate twilight context: no root match in router state` (console.warning) | 12/12 runs: every page, AR and EN, home and product, with or without `?forme-g1`. | Engine `setupTwilightSsrIntegration` (`dist/chunk-HXSXDPDG.js`) wraps TanStack's `router.options.hydrate`; when it runs before `router.state.matches` is filled it calls `warnHydrationBail("no root match in router state")`, which logs only when `import.meta.env.DEV`. The theme only calls the engine's `createRouter` (`app/router.tsx`) and does not customise `hydrate`. | **Engine-side**, dev-only; no functional impact observed (settings, locale and SDK are correct on every page). | No theme-side fix. **Owner decision needed:** accept and report to Salla. |
| React hydration-mismatch errors ("Hydration failed …", #418/#423) | **Not reproduced** in any of the 12 headless runs. | — | Unconfirmed | The developer's "hydration errors" may be the two messages above; to be confirmed in the browser (check 1 below). If a mismatch error remains, its exact text and component stack are needed. |
| AR product gallery blank (73203761) | Blank in **both** AR and EN for 73203761, at 1440 and 390 px; 1303461379 renders in both. The active slide of 73203761 is a 3D model (`<model-viewer src="…shishkebab.glb" poster="…">`, image type `3d-image`); `customElements.get('model-viewer')` is `false` on every run, the element is never upgraded (no shadow root) and so draws nothing — not even its poster. The image slides are laid out correctly: AR `swiper-rtl`, `dir="rtl"`, `rtlTranslate: true`, slides 2+ at negative x (−530, −1060 … at 500 px; the developer's −400, −800 … at 370 px + 30 px gap); EN at positive x. Removing the FORME token stylesheet at runtime changes nothing (same positions, same undefined element). | The `model-viewer` custom element is never loaded: neither the theme nor engine 1.0.228 (its own gallery renders the same `<model-viewer>` markup) includes Google's model-viewer script. Earlier comparison was AR 73203761 (3D first) vs EN 1303461379 (image first) — a product difference, not a language one. | **Independent of hydration, RTL and the palette.** Pre-existing in starter and engine. | Not fixed in T071. Tracked for the product-page specification: either load a model-viewer definition (new dependency/size and licence decision) or fall back to the poster image when `model-viewer` is not defined. |
| `403` on `api.salla.dev/recommendations/v1/products/xsell?product_id=…` | Every product run. | Salla recommendations endpoint for the dev store. | Store/API-side | Out of scope; noted. |
| `TypeError: Cannot read properties of undefined (reading 'replace') at k.pluralize` in `salla-comments` | 1 of 8 product runs (AR 73203761, 1440 px). | SDK 3.0.85 web component `salla-comments` (CDN `p-c4f7a7cd.entry.js`). | SDK-side, intermittent | Out of scope; noted for the product-page specification. |

**Owner decisions (2026-12-03):** the `getServerSnapshot` error and the `[Twilight] Could not
hydrate twilight context` warning are recorded as **development-only engine issues** (to report
to Salla; no theme change). The blank 3D gallery is planned for the product-page specification
as an explicit poster `<img>` fallback (see below).

### R13 round 2 — React "Hydration failed" (developer's browser)

**Developer's evidence:** a real `Hydration failed` error on AR p1303461379 (image product) and
EN p73203761 (3D product); diff path `ThemeHeadContent > Asset > script[type="module"]` with
unexpected inline "preload-polyfill" text; an attribute hydration mismatch on AR p73203761; two
`script#salla-sdk` elements in the inspected DOM.

**What the server sends (curl, both languages):** one `script#salla-sdk` (in `<body>`, from the
engine's `SallaSdkScripts`); one head module script
(`fast-checkout-widget/v0.0.47/widget.esm.js`) with **no inline text**; no script anywhere
containing "preload-polyfill".

**Clean profile (headless Chrome, fresh profile, no extensions), with a document-start
recorder of every `<script>` insertion and text change plus error events:** AR p1303461379,
EN p73203761, AR p73203761 — **no** hydration error, **no** error event, **one**
`script#salla-sdk`, no inline polyfill text, no attribute mismatch. Only the two engine
development messages above.

**Toolchain check:** no "preload-polyfill" script is emitted by this project's dev server: Vite
8.2.2 adds `vite/modulepreload-polyfill` only to bundled (production) builds
(`modulePreloadPolyfillPlugin` → `isBundled`); TanStack Router/Start, the engine and the built
theme bundle contain no such tag.

**Controlled reproduction (clean profile):** a document-start script that only appends the text
`/* preload-polyfill (simulated extension) */` to the head's fast-checkout module script before
hydration produces exactly the reported symptoms: `Hydration failed because the server rendered
HTML didn't match the client … this tree will be regenerated on the client`, diff path
`RootComponent > html > head > ThemeHeadContent > Asset`, and afterwards **two**
`script#salla-sdk` elements (React regenerates the tree and inserts the SDK tag again). The
control run of the same page has none of these.

**Classification:** external modification of the server HTML before hydration, in the
developer's browser session — most likely a browser extension's content script (or a proxy in
the loading path). The duplicate `#salla-sdk` is a **consequence** of the failed hydration, not
a second source. **No theme-side cause:** the theme renders nothing in that path
(`ThemeHeadContent` and `SallaSdkScripts` are engine components; `__root.tsx` only places them).
The AR p73203761 attribute mismatch did not reproduce in the clean profile; its exact text is
still needed to classify it.

**Resolution / pending:** no theme change. To close: the developer reloads the same pages in a
profile with all extensions disabled (or Chrome with `--disable-extensions`) and, if any mismatch
remains, sends its full diff text; if the error disappears, identify the extension by
re-enabling them one at a time.

### Product-page specification requirement (from R13): 3D poster fallback

When a product's media item is a 3D model and the `model-viewer` element is not defined, the
gallery must render an explicit poster `<img>` from the media's `url` (its poster) instead of an
empty `<model-viewer>`: accessible alt text from the media's `alt`, falling back to the product
name; stable dimensions using the gallery's square frame (no layout shift when it appears or
when a viewer upgrades later); keyboard and lightbox behaviour like an image slide. Whether to
load a 3D viewer at all is a separate decision (dependency, size, licence).

**Status (2026-12-03): T071 CLOSED by owner decision.** The developer's connected browser,
after a restart, still showed "Hydration failed" and two `#salla-sdk` on AR p1303461379, AR
p73203761 and EN p73203761. The owner accepted the clean-profile test as the gate evidence:
cause = **external pre-hydration DOM modification**; the specific extension or proxy is
**unconfirmed** and is tracked as a separate local-browser issue. The AR p73203761 attribute
mismatch **did not reproduce** in the clean profile. No theme code is changed to mask the
browser modification. The 3D poster fallback stays a product-page specification requirement.

