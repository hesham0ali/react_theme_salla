# FORME Storefront Foundation + Homepage Blocks — current handoff

**Updated:** 2026-12-05 (session 3 — editor registration debug)
**Branch:** `001-storefront-foundation`
**Latest commit:** `5840bb1`
**Push status:** remote up to date
**Working tree:** clean (all changes committed and pushed)
**Do not merge or force-push `main`.**

---

## Automated check results (session 3 final, 2026-12-05)

| Check | Result |
|---|---|
| `pnpm typecheck` | ✓ 0 errors |
| `pnpm test` | ✓ 879/879 across 76 files |
| `pnpm build` | ✓ clean (14 pre-existing best-practice warnings; classified in baseline.md) |
| `pnpm check:manifest` | ✓ 0 errors, 0 warnings |

---

## Editor registration investigation (2026-12-05)

**Reported symptom:** `forme-shop-by-category` and `forme-new-arrivals` did not appear in the
local dev editor's "Add Component" panel; `forme-hero` appeared correctly.

**Root cause: browser-side stale schema cache — no code defect.**

Investigation confirmed:
1. The dev server correctly serves the updated schema with all 14 components. Fetching
   `http://localhost:5173/@id/__x00__virtual:twilight/schema` returns both new components.
2. The vite plugin (`twilight:schema`) watches `twilight.json`, invalidates
   `virtual:twilight/schema`, and sends `server.ws.send({ type: "full-reload" })` when the
   file changes.
3. `twilight.json` was last modified at **20:09** (when the components were added in session 3).
   `twilight.preview.json` was last saved at **13:48** — confirming the editor browser was not
   connected to the dev server WebSocket at the time of the change. The `full-reload` signal
   was sent to zero connected clients.
4. The editor browser retains the schema from before 20:09 (12 components, not 14).

**Fix: reload the editor browser.**

Navigate to `http://localhost:5173/__twilight/editor` (or reload the existing tab).
Vite serves virtual modules with `no-cache` headers; a reload re-fetches
`virtual:twilight/schema` and both new components appear in the "Add Component" panel
immediately.

**No code, manifest, or twilight.json change is required.** `pnpm check:manifest` confirms
0 errors; the schema structure of the new components matches the Hero (which works).

**To prevent this in future sessions:** whenever a session adds components to `twilight.json`
without the editor browser open, do a simple reload of the editor before testing. The vite
watcher handles all subsequent in-session changes automatically.

---

## Implemented blocks

### Block 003 — Shop by Category (`home.forme-shop-by-category`)

**Files:**
- `app/components/home/ShopByCategory.tsx`
- `app/styles/04-components/home-blocks.scss` (`.forme-sbc` block, appended)
- `specs/003-shop-by-category/spec.md` and `tasks.md`
- Tests: `tests/components/home/ShopByCategory.test.tsx` (14 tests, all pass)

**Merchant settings:**

| Field id | type / format | multilanguage | required | default | purpose |
|---|---|---|---|---|---|
| `eyebrow` | string / text | ✓ | no | — | Optional small label above the heading |
| `title` | string / text | ✓ | no | — | Section h2 |
| `view_all_url` | items / variable-list | — | no | `[]` | Optional "View all" link in heading |
| `categories` | items / dropdown-list | — | **yes** | — | 2–5 Salla categories (source: `categories`) |

**Data source:** Salla native category picker (`source: "categories"`, `multichoice: true`,
`searchable: true`). The engine delivers each selected category as `{ id, name, url, image,
products_count, icon }`. Category images and names come directly from the merchant's
Salla dashboard — no per-card overrides.

**Limitations:**
- Maximum 5 categories displayed; the component ignores any beyond index 4.
- The `categories` field has `required: true` but twilight.json does not enforce a maximum count
  via `dropdown-list`; the display limit is enforced by `categories.slice(0, 5)` only.
- No per-card image, title, or URL override — all content is from the Salla category entity.
- The view_all_url must be set manually; there is no auto-population from the first category's URL.

**Responsive layout:**

| Viewport | Behaviour |
|---|---|
| > 992px desktop | Asymmetric grid: `1.25fr 1fr 1fr × 2 rows (360px each)`; card A spans both rows |
| 480–992px tablet | 2-col grid: row 1 = 440px (A, B), rows 2–3 = 280px (C, D), row 3 = E full width |
| < 480px mobile | Horizontal scroll carousel, 72% wide cards, `aspect-ratio: 3/4`, scroll-snap |

**CSS modifier for count variants:** `.forme-sbc__grid--2`, `--3`, `--4`, `--5` (automatically applied).

---

### Block 004 — New Arrivals Carousel (`home.forme-new-arrivals`)

**Files:**
- `app/components/home/NewArrivals.tsx`
- `app/styles/04-components/home-blocks.scss` (`.forme-na` block + `.scroll-carousel__progress-*`)
- `app/components/common/ScrollCarousel.tsx` (added `showProgressBar?: boolean` prop)
- `specs/004-product-carousel/spec.md` and `tasks.md`
- Tests: `tests/components/home/NewArrivals.test.tsx` (8 tests) + 4 new `ScrollCarousel` tests

**Merchant settings:**

| Field id | type / format | multilanguage | required | default | purpose |
|---|---|---|---|---|---|
| `eyebrow` | string / text | ✓ | no | — | Optional small label above the heading |
| `title` | string / text | ✓ | no | — | Section h2 |
| `products` | items / dropdown-list | — | no | `[]` | Specific products (source: `products`); empty → `latest` |
| `limit` | string / text | — | no | `"8"` | Number of products to display |
| `display_all_url` | items / variable-list | — | no | `[]` | Optional "View all" link in heading |

**Data source:** `product.queries.list()` from the engine API (`@salla.sa/twilight-theme-engine/api/product`).
When the merchant leaves `products` empty the component falls back to `source: 'latest'`. When specific
products are selected the engine delivers `{ source: 'selected', source_value: [...ids] }`.
Supported `ProductsListSource` values: `'brands' | 'categories' | 'json' | 'latest' | 'offers' |
'recently' | 'related' | 'selected' | 'tags' | 'top-rated' | 'sales' | 'best_selling'` and others.

**Limitations:**
- Only `latest` and merchant-selected products are exposed through the editor UI. Other sources
  (`categories`, `tags`, etc.) require manual twilight.json modification — they are not
  supported merchant-facing configuration in this release.
- The `limit` field is free-text and not range-validated in twilight.json; the API caps at its own
  page size regardless.
- The alt background (`var(--forme-alt)`) is fixed to the active FORME preset; it cannot be
  customized per-block independently.

**Slide widths:**

| Viewport | Visible cards |
|---|---|
| > 992px desktop | 4 |
| 768–992px tablet | 2.6 (peek of third) |
| 480–768px narrow tablet | 2.2 |
| < 480px mobile | 1.6 (peek of second) |

**Progress bar:** `.scroll-carousel__progress-bar` / `.scroll-carousel__progress-thumb` using CSS
variables `--sc-visible` (thumb width fraction) and `--sc-progress` (0–1 position). Hidden on
mobile (`< 480px`; `CarouselDots` already serves mobile). Transition: `0.4s var(--forme-ease)`.

---

## Storefront Foundation task status

### Completed (all sessions)

- T034 — retained-session quantity validation (session 1)
- T070 — repository-asset licence review (session 1)
- T035–T043, T045–T049, T051–T054, T056–T059, T061–T068 — header/footer/mobile implementation
  and unit tests (sessions 1–2)
- T044 partial — announcement 0-ad, sticky mechanism CSS, logo sizing, reduced-motion CSS,
  mobile keyboard AR/EN at 390px and 320px (session 2)
- T050 partial — mobile drawer at 320px AR and EN (session 2)
- T069 partial — 320px/1024px/1920px responsive; reduced-motion emulated (session 2)

### Still open — requires developer in theme editor / browser

**Foundation (T044/T050/T055/T060/T064/T069):**

| Task | What is still needed |
|---|---|
| T044 | ≥ 2 active announcements in demo store (prev/next, merchant colours); `header_layout: default` → mega-menu Tab/Escape; `header_is_sticky: true` → actual scroll-trigger; signed-in wishlist badge count |
| T050 | Settings variants: `mobile_bottom_nav: false`; Categories tab disabled |
| T055 | Signed-in flow: wishlist count, language/currency switchers |
| T060 | `footer_is_dark: false` (light mode); `mobile_bottom_nav: false` footer clearance; inSheet widgets |
| T064 | Full preset/custom-colour matrix in theme editor (all 6 presets, custom low-contrast, both accent sources) |
| T069 | Browser zoom 200%; independent axe run; layout-shift (CLS) DevTools recording; design checklist screenshots vs. starter |

**New blocks (S008–S014, P010–P016):**

| Task | What is needed |
|---|---|
| S008–S014 | Add `forme-shop-by-category` to demo store homepage; verify grid at all widths; hover, tablet, mobile, preset matrix, theme editor |
| P010–P016 | Add `forme-new-arrivals` to demo store homepage; verify carousel widths, progress bar, ProductCard, alt background, theme editor |

---

## Release blockers and known external issues

- **Hero preview image**: the current local preview contains a background female figure. It is
  merchant/editor preview data only, not a shipped asset. Must be replaced before partner
  preview or Marketplace submission. Record all Marketplace images in `ASSETS.md`.
- **Preview imagery**: not yet licensed for Marketplace use. Release gate documented in
  `specs/001-storefront-foundation/quickstart.md` (Release gate section).
- **Engine `useWishlist` `getServerSnapshot` warning**: development-mode engine warning, already
  classified in research R13. Not a theme regression; do not mask in theme code.
- **Product-page backlog** (out of Foundation scope): 3D poster fallback, notify/buy-now form
  lookups, intermittent comments error, recommendations 403.
- **Engine duplicate ids**: `salla-modal` / `contact-slot` reused by engine web components. Zero
  axe violations reported in prior runs; not a theme issue.

---

## Exact next action for the next session

1. Open the demo store theme editor and add `forme-shop-by-category` to the homepage. Select
   3–5 store categories. Verify the asymmetric grid at desktop and mobile. Record results in
   `specs/003-shop-by-category/tasks.md` items S008–S014.

2. Add `forme-new-arrivals` to the homepage. Verify carousel, progress bar, and product cards.
   Record results in `specs/004-product-carousel/tasks.md` items P010–P016.

3. While in the theme editor, also complete Foundation tasks T044 (announcements + mega menu),
   T050 (mobile_bottom_nav off), T055 (signed-in), T060 (light footer), T064 (preset matrix).

4. After browser QA is recorded, run `pnpm test` and `pnpm build` once more to confirm the
   clean baseline, then push a final checkpoint commit.

Do not start the next homepage block (Promo tiles or Story section) until S008–S014 and
P010–P016 are recorded as complete.
