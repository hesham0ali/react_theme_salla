# FORME — Decision Register

**Last updated:** 2026-12-08
**Branch:** `001-storefront-foundation`

This register is authoritative for product and technical decisions. Grouped into M-series (owner decisions) and D-series (customization decisions). Specifications reference these IDs.

---

## M-series — Owner Decisions

| ID | Decision | Status | Resolution |
|---|---|---|---|
| **M1** | twilight.json correct metadata | **NOT resolved** | Current state: `name = "Salla React Draft"`, `repository = "https://github.com/SallaApp/theme-raed-react"`, `author_email = "support@salla.sa"`. All three are wrong and must be corrected before Marketplace submission. `author_email` and `support_url` **require owner confirmation**. Do not invent values. |
| **M2** | Hero preview image + general imagery | **Decided** | Licensed fashion or product imagery without female figures. Constitution Principle VIII. Abstract, texture, or lifestyle-without-figures acceptable. |
| **M3** | Marketplace screenshots | **Deferred to Phase 8** | Count, aspect ratio, and brand style confirmed at Phase 8 against official Salla submission requirements. |
| **M4** | NewArrivals backward compatibility | **Decided** | Keep existing `products` entity picker and add new conditional source dropdown alongside it. Backward-compatible. |
| **M5** | `footer_layout` dead code in Footer.tsx | **Decision required** | (a) Add `footer_layout` to twilight.json and implement footer layout variants if at least two distinct layouts are achievable. (b) If not feasible or low-value, remove dead code from `Footer.tsx`. **Owner must decide.** |
| **M6** | `product:list-page` registry key verification | **Decided** | Verified in practice: CategoryHeader is integrated into ProductListPage and renders correctly. Registry key `product:list-page` confirmed functional. |
| **M7** | Social Gallery block | **Decided** | Merchant-managed static images with optional links. No Instagram API integration. Social Gallery is built as a static configurable image gallery (Phase 8, lowest priority). |
| **M8** | Account pages styling | **Decided** | CSS and token-based styling only. No full route fork for account sub-pages. |
| **M9** | Phase ordering: core commerce vs. homepage blocks | **Decided** | Core commerce pages (PLP/Category, Cart) before remaining homepage blocks. PLP is in-progress (spec 012). |
| **M10** | GitHub Actions CI | **Decided** | Add minimal `.github/workflows/ci.yml` running `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm check:manifest` before first merge to `main`. |

---

## D-series — Customization Decisions

| ID | Decision | Status | Notes |
|---|---|---|---|
| **D1** | FORME palette: 6 presets + custom | **Implemented** | `formePalette.ts`, `FormeTokens.tsx`. Custom color fields for all 5 tokens. |
| **D2** | Default colour scheme | **Implemented** | `forme_default_scheme` setting (G1). SSR-rendered body class. |
| **D3** | Border radius token | **Implemented** | `forme_border_radius` setting (G2). Emits `--forme-radius` CSS var. |
| **D4** | Section spacing token | **Implemented** | `forme_section_spacing` setting (G3). Emits `--forme-section` CSS var. |
| **D5** | Animation kill-switch | **Implemented** | `forme_animations` boolean (G4). `no-animate` body class. All animated components respect this. |
| **D6** | Hero settings | **Implemented** | 4 global + 2 per-slide settings in spec 011. |
| **D7** | ShopByCategory settings | **Implemented** | 11 settings in spec 011. |
| **D8** | NewArrivals settings | **Implemented** | 12 settings including product source, layout, columns, autoplay, colors. |
| **D9** | PLP Category Header | **Implemented** | 10 settings in spec 012 Phase 2. 3 layout modes: banner/compact/text. |
| **D10** | PLP Grid & Density | **Planned** | 5 settings in spec 012 Phase 3. CSS var approach; density controls; list view toggle. |
| **D11** | PLP SubcatNav | **Planned** | 7 settings in spec 012 Phase 4. 4 layout modes: pills/circles/squares/text. |
| **D12** | PLP FilterChips | **Planned** | 3 settings in spec 012 Phase 5. Active filter badges on toolbar. |

---

## Architecture Decisions (Technical)

| ID | Decision | Status | Notes |
|---|---|---|---|
| **A1** | Settings pattern | **Established** | `const { settings } = useTheme(); settings?.id ?? default`. No `.get()` method. |
| **A2** | Component customization pattern | **Established** | CSS vars injected as inline styles; modifier classes for discrete variants; no `!important`. |
| **A3** | Font selection | **Delegated to engine** | `fonts` feature declared in `twilight.json`; engine provides native font picker. No settings code needed. |
| **A4** | SPACING_MAP and RADIUS_MAP | **Exported** | `app/lib/formePalette.ts` exports both maps for reuse across components. |
| **A5** | DVH support | **Established** | `@supports not (height: 1dvh)` fallback to `vh` in CSS. Used in CategoryHeader and HeroBlock. |
| **A6** | Component registry | **Established** | `register()` + `override()` both required for product card. `registerHomeComponents()` with spread of `DefaultHomeComponents`. |

---

## Pending Decisions

| ID | Decision required | Urgency | Owner |
|---|---|---|---|
| M1 (partial) | Confirm `author_email` and `support_url` for twilight.json | **Before any Marketplace submission** | Project owner |
| M5 | `footer_layout` dead code: add setting or remove code | Before Phase 7 (integration) | Project owner |
