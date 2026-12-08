# FORME — Master Execution Plan

**Status:** Active development — Spec 012 automation-complete; Spec 013 discovery in progress.
**Prepared:** 2026-12-05
**Revised:** 2026-12-08 (Revision 4 — session 20: spec 012 complete, backlog registered, spec 013 discovery)
**Branch:** `001-storefront-foundation` (latest commit `482f89b`)

> **Technical Backlog:** `docs/FORME-TECHNICAL-BACKLOG.md` — review at every session start and end.

> See `docs/FORME-PROJECT-STATUS.md` for a concise current-state snapshot.
> See `docs/FORME-DECISIONS.md` for the authoritative decision register.
> See `docs/FORME-DAILY-PLAN.md` for today's development plan.

---

## Revision 3 — Full Reconciliation (2026-12-08)

This revision reconciles all work completed between sessions 4 and 15. The original Revision 2 roadmap described a Phase 6 (Homepage Blocks) covering 7 unbuilt reference blocks. Actual development diverged from that sequence, covering more ground in some areas and less in others.

### What actually happened (sessions 5–15)

| Session range | Work done | Specs completed |
|---|---|---|
| Sessions 5–6 | FAQ Accordion, Perks Block | 005, 006 |
| Sessions 7–8 | Story Section, Customer Reviews | 007, 008 |
| Session 9 | Lookbook Block | 009 |
| Sessions 10–12 | Theme Settings infrastructure (23 settings) | 010 |
| Sessions 13–14 | Component settings: Hero (6), SBC (11), NewArrivals (12) | 011 |
| Session 15 | PLP Category Pages: planning + CategoryHeader Phase 1–2 | 012 (partial) |

### Current automated baseline

| Metric | Value |
|---|---|
| Automated tests | **1344 / 1344** (88 files) |
| Latest commit | `482f89b` |
| twilight.json settings | ~70 real settings |
| twilight.json components | 19 blocks |
| Specs with all tasks closed | 005, 006, 007, 008 |
| Specs with browser QA open | 001, 002, 003, 004, 009, 010, 011 |
| Spec 012 | Phases 1–6 automation-complete; Phase 7 (Browser QA) open |
| Spec 013 | Discovery phase (session 20) |

### Roadmap corrections (Revision 3)

The Revision 2 roadmap phases (0–8) described below remain structurally valid but require re-classification:

| Phase | Original description | Actual status |
|---|---|---|
| Phase 0 | Project reconciliation (docs) | **Completed** (ongoing maintenance) |
| Phase 1 | Demo store preparation and baseline QA | **Partially complete** — metadata and imagery still needed (M1, M2) |
| Phase 2 | Global merchant customization infrastructure | **Completed** in spec 010 |
| Phase 3 | Existing component customization | **Completed** in spec 011 |
| Phase 4 | Foundation and existing block acceptance | **In progress** — browser QA for specs 001–009, 011 open |
| Phase 5 | Core commerce pages | **In progress** — spec 012 PLP Phases 1–6 automation-complete; Phase 7 (Browser QA) open |
| Phase 6 | Remaining homepage blocks | **Partially complete** — FAQ, Perks, Story, Reviews, Lookbook built; Promo Tiles, Newsletter, Social Gallery not started |
| Phase 7 | Supplementary pages | Not started |
| Phase 8 | Marketplace submission preparation | Not started |

### Actual remaining work (prioritized)

| Priority | Work | Spec | Estimated effort |
|---|---|---|---|
| **P1** | PLP Browser QA + carry-forward 010/011 QA | 012 Phase 7 (T053–T062) | Requires `pnpm dev` |
| **P2** | Foundation browser QA (T044, T050, T055, T060, T064, T069) | 001 | Requires `pnpm dev` |
| **P2** | Hero/SBC/NewArrivals browser QA | 002, 003, 004 | Requires `pnpm dev` |
| **P2** | Lookbook, Theme Settings browser QA | 009, 010 | Requires `pnpm dev` |
| **P3** | Promotional Tiles block | 013 (new) | ~1 session |
| **P3** | Newsletter Signup block | 014 (new) | ~1 session |
| **P4** | Cart FORME fidelity verification | — | ~0.5 session |
| **P4** | Product page reference comparison | — | ~0.5 session |
| **P4** | Supplementary pages (search, brands, account tokens) | — | ~1 session |
| **P5** | Social Gallery block (M7: static images) | 015 (new) | ~1 session |
| **P5** | Marketplace preparation (metadata, screenshots, CI) | — | ~1 session |

---

## Revision 2 — Session 4 Progress Update (2026-12-06)

| Item | Detail |
|---|---|
| Tests | **918/918** pass (78 files). +39 new tests this session. |
| Commits ahead of main | **21** (was 17 at Revision 1) |
| New specs | `005-faq-accordion` (FA001–FA017 all closed), `006-perks-block` (PK001–PK016 all closed) |
| New components | `FaqBlock.tsx`, `PerksBlock.tsx` registered as `home.forme-faq` and `home.forme-perks` |
| New SCSS | `_faq.scss`, `_perks.scss` |
| twilight.json components | 5 FORME-custom components now registered (was 3) |
| Locale keys | 7 new keys: `blocks.faq.*` (6) + `blocks.perks.aria` (1) |
| Phase 6 progress | 2 of 7 unbuilt blocks now built (FAQ, Perks). Next: Story Section. |
| Browser QA | FA-QA01–15 and PK-QA01–12 all open (require pnpm dev + demo store). |
| Master plan spec numbering | Revised: 005=FAQ, 006=Perks (sequential from actual repo; master plan §12 numbers were projections). |

---

## Change Summary (Revision 1)

The original six-agent audit produced an accurate evidence base. Revision 1 applies the following corrections without discarding that evidence:

| Change | Detail |
|---|---|
| Test count corrected | Fresh run: **879/879**. Original reported 852 from a stale `coverage/test-results.json` written before commits 4ea5c07 (ShopByCategory + NewArrivals tests) and subsequent changes. |
| Branch relationship verified | `001-storefront-foundation` is **17 commits ahead** of `origin/main` (`ca53a05`). The `origin` remote is confirmed as `https://github.com/hesham0ali/react_theme_salla.git` (the FORME repository). No `--allow-unrelated-histories` concern applies. |
| Blocker count reconciled | The "9 genuine submission blockers" (§6.6) refers to 5 hard metadata/asset blockers and 4 QA-completion blockers for existing work. The Section 14 checklist has 17+ items; the remaining items are feature-completeness and verification work, not independently counted blockers. |
| Spec task counts updated | 001: 65/71 complete. 002 tasks.md: 16/30; plus 45 open manual-QA items in manual-qa.md. 003: 7/14. 004: 9/16. Total in tasks.md: 97/131. |
| Homepage component counts reconciled | 14 component files in `app/components/home/`; 15 reference design sections (excl. header/footer); 3 fully FORME-custom; 3 partially implemented forks; 7 not started. See §2.3. |
| Phase sequence revised | Phases 0–8 replace the original 7-phase roadmap. Full acceptance QA is deferred until after global and component customization is in place (Phase 4), not before. |
| M1–M10 decision register added | §16 consolidates M1–M10 owner decisions with the existing D1–D9 customization decisions. Conflicts resolved explicitly. |
| Merchant customization scope finalized | §8 now classifies every proposed item as existing / recommended / optional / unsupported / excluded. No automatic P0/P1 promotion retained without justification. |
| Subagent strategy improved | §13 specifies per-phase agent assignments, file ownership, dependencies, inputs/outputs, and acceptance criteria. |
| `footer_layout` dead code acknowledged | Retained in §7.2; decision M5 integrated into D1–D9 reconciliation (§16). |
| Stale documentation items listed | Phantom locale keys and OptionSelectionSheet entries in §7.2 carry forward unchanged. |

---

## 1. Executive Summary

FORME is a Salla Twilight React theme targeting the Salla Marketplace. It is built on TanStack Start (SSR at the edge) using the `@salla.sa/twilight-theme-engine`. The project is **architecturally sound and well-tested** (879/879 automated tests), but is mid-way through its build — not yet close to Marketplace submission.

**Where we are:** The storefront foundation (header, footer, mobile nav, product card, design token system) is code-complete and partially browser-verified. Three custom homepage blocks (Hero, Shop by Category, New Arrivals) are code-complete with QA in progress. All other homepage blocks, collection page FORME styling, and most supplementary pages remain unbuilt or engine-rendered only.

**Critical blockers found by this audit:**
1. `twilight.json` still carries starter placeholder values (`name: "Salla React Draft"`, `author_email: "support@salla.sa"`, `repository: SallaApp/theme-raed-react`). These must be corrected before any partner preview or submission.
2. Six Foundation QA tasks (T044, T050, T055, T060, T064, T069) remain incomplete, as do all manual QA items for Hero (45), Shop by Category (7), and New Arrivals (7).
3. The hero block's preview image contains a female figure, which is prohibited by Constitution Principle VIII.
4. No licensed Marketplace screenshots exist.
5. The reference design has 15 homepage sections (excl. header/footer); only 3 are FORME-custom, 3 are partially-forked, and 7 have no spec, component, or plan.
6. Most storefront pages (collection, search, brands, all account sub-pages) are engine-rendered with no FORME styling override.

**Estimated remaining work before Marketplace submission:** ~8–12 weeks of focused development including global customization infrastructure, remaining homepage blocks (7 to build), collection page, QA completion, preview imagery, and submission preparation.

---

## 2. Verified Project Baseline

### 2.1 Project state metrics

| Metric | Value | Source | Note |
|---|---|---|---|
| Branch | `001-storefront-foundation` | git | — |
| Latest commit | `6bdf020` (2026-12-05) | git | — |
| Automated tests | **879 / 879 passing** | Fresh `pnpm test` run | Original audit reported 852 from stale coverage file |
| Test files | 76 | find tests/ | — |
| Commits ahead of `origin/main` | **17** | `git rev-list --count origin/main..HEAD` | main remains at ca53a05 |
| Origin remote | `https://github.com/hesham0ali/react_theme_salla.git` | `git remote -v` | Confirmed FORME repo; `twilight.json` repository field still wrong |
| Specs | 4 (001–004) | specs/ | — |
| Locale keys | 127 AR / 127 EN (in sync) | locales/ | — |
| Forked engine components | 13 (FORKS.md) | FORKS.md | — |
| twilight.json global settings | 33 functional + 9 static | twilight.json | — |
| `pnpm check:manifest` | 0 errors | CODEX_HANDOFF.md | — |
| `pnpm typecheck` | 0 errors | CODEX_HANDOFF.md | — |
| `pnpm build` | 14 pre-existing best-practice warnings | CODEX_HANDOFF.md | Warnings pre-classified; not new |

### 2.2 Specification task status

| Spec | Total (tasks.md) | Complete | Open | Manual-QA open | Source |
|---|---|---|---|---|---|
| 001-storefront-foundation | 71 | 65 | 6 | 0 (none defined in separate file) | tasks.md |
| 002-hero-block | 30 | 16 | 14 | 45 (HQ01–HQ45 in manual-qa.md) | tasks.md + manual-qa.md |
| 003-shop-by-category | 14 | 7 | 7 | 0 (inline notes only) | tasks.md |
| 004-product-carousel | 16 | 9 | 7 | 0 (inline notes only) | tasks.md |
| **Total** | **131** | **97** | **34** | **45** | — |

> **Note on T025/T026:** These are marked `[X]` as "Not applicable" in 001 tasks.md. They inflate the completed count by 2. The effective complete count for 001 is 63 substantive tasks + 2 N/A.

### 2.3 Homepage component counts reconciled

| Count | Value | Explanation |
|---|---|---|
| Component files in `app/components/home/` | 14 | Physical code files |
| Reference design sections (excl. header/footer) | 15 | From `hesham0ali/shopify-salla-theme` audit |
| Fully FORME-custom components | 3 | Hero, ShopByCategory, NewArrivals |
| Inherited/forked from engine | 11 | Announcement Bar, FeaturedProducts, CustomTestimonials, etc. |
| Reference sections "implemented" (have matching FORME component) | 5 | Announcement Bar, Header, Hero, SBC, NewArrivals |
| Reference sections "partially implemented" (component exists, limited FORME styling) | 3 | Loved Products/Best-Sellers, Tabbed Products, Customer Reviews |
| Reference sections "not started" (no component, no spec) | 7 | Promotional Tiles, Story, Newsletter, Benefits/Perks, FAQ, Lookbook, Social Gallery |

> **Source of discrepancy between §2 and §9.1 in original:** "14 components" is a code-file count; "15 reference sections" is a design count. Not all 14 components map one-to-one to reference sections (FeaturedProducts covers two reference sections via two registrations).

---

## 3. Complete Specification Inventory

| Spec | File count | Features covered | Has plan | Has manual-qa | Has evidence |
|---|---|---|---|---|---|
| `001-storefront-foundation` | 11 files + 5 contracts + checklists | Design system, header, nav, mobile nav, product card, footer, merchant settings | Yes | No (agent-verified) | Yes (evidence/ dir, t034, t044, t069 JSON) |
| `002-hero-block` | 4 files | Full-viewport hero carousel with per-slide settings | Yes | Yes (HQ01–HQ45) | Partial (H001–H010 auto; H011–H016 auto only; HQ all open) |
| `003-shop-by-category` | 2 files | Asymmetric category grid block | **No plan.md** | No | Partial (S001–S007 inline notes) |
| `004-product-carousel` | 2 files | Horizontal scroll product carousel | **No plan.md** | No | Partial (P001–P009 inline notes) |

**Missing spec artifacts identified:**
- `specs/003-shop-by-category/plan.md` — not created (skipped `/speckit-plan`)
- `specs/004-product-carousel/plan.md` — not created (skipped `/speckit-plan`)
- `specs/002-hero-block/spec.md` — does not cover H011–H016 phase-2 features (CTA destinations, per-slide colors, master animation toggle, header overlap); spec maintenance obligation
- `specs/001-storefront-foundation/data-model.md` — still contains phantom `blocks.options_sheet.*` locale keys from G1 (never built)
- `specs/001-storefront-foundation/plan.md` — still lists `OptionSelectionSheet.tsx` as `NEW` (never built after G1 failed)
- No spec exists for 7 unbuilt reference homepage blocks, collection page FORME styling, or any remaining storefront page work

---

## 4. Requirement Traceability Matrix

| Req ID | Description | Tasks | Status | Evidence type |
|---|---|---|---|---|
| US1 / FR-005–011 | Header, navigation, mega menu, announcements | T035–T044 | **Implemented, browser QA open** | Auto (12 tests), prose; T044 live check incomplete |
| US2 / FR-021–028 | Product card, add-to-cart, options, wishlist, sold-out | T020–T034, T071 | **Automated-tested + browser-verified** | 30 card tests, evidence screenshots, t034 JSON |
| US3 / FR-016–018 | Mobile menu (drawer), mobile sheets | T045–T050 | **Implemented, variant QA open** | Mobile AR/EN 320–390 px verified; T050 settings variant open |
| US4 / FR-012–015 | Search, language/currency, account, wishlist+cart | T051–T055 | **Implemented, signed-in QA open** | Guest path verified; T055 signed-in flow open |
| US5 / FR-019–020 | Footer | T056–T060 | **Implemented, light-mode QA open** | Dark mode AR/EN verified; T060 light mode + variants open |
| US6 / FR-030 | Merchant colour presets and custom colours | T010–T012, T061–T064 | **Automated-tested, live editor open** | 39 palette tests; T064 live editor matrix open |
| FR-001 | Consistent FORME design system | T009, T069 | **Open** | Design checklist written; screenshots vs. starter not taken |
| FR-029 | Arabic RTL + English LTR complete | T031, T042, etc. | **Automated-tested + browser-verified** | Logical CSS; both locale files 127 keys |
| FR-031 | Keyboard operability | T038, T045, T051 | **Implemented, mega-menu live open** | Disclosure tests; T044 mega-menu Escape/Tab open |
| FR-032 | Reduced motion | T015 (SCSS), T069 | **Automated-tested, full run open** | CDP emulation confirms header; T069 axe independent open |
| FR-033 | Cross-browser support (Firefox/Safari/Edge) | None documented | **Not started** | No browser matrix test exists |
| FR-034 | App slot content survives | T040, T057 | **Automated-tested** | Slot preservation confirmed in Header + Footer |
| FR-035 | Licensed imagery, no female models | T017–018, T070 | **Partial** | SVG placeholder cleared; hero preview image unresolved |
| H001–H010 | Hero block core (slides, animation, overlap) | H001–H010 | **Automated-tested** | Hero component tests pass |
| H011–H016 | Hero block phase-2 (CTA dest, per-slide colours, toggles) | H011–H016 | **Automated-tested, HQ open** | Unit tests; spec.md not updated for these features |
| S001–S007 | Shop by Category implementation | S001–S007 | **Automated-tested** | ShopByCategory tests pass |
| P001–P009 | Product Carousel implementation | P001–P009 | **Automated-tested** | NewArrivals + ScrollCarousel tests pass |

---

## 5. Feature Implementation Status Matrix

### Homepage Blocks

| Block | Spec | Component | twilight.json | Auto-tested | Browser-verified | Status |
|---|---|---|---|---|---|---|
| Announcement Bar | 001 | `PageAdvertisements.tsx` (fork) | Engine-managed | Yes | Partial (0 ads in demo store) | **Implemented, browser QA open** |
| Header / Mega Menu | 001 | `Header.tsx` + `HeaderMainMenu.tsx` | 10 header settings | Yes | Partial (T044 open) | **Implemented, browser QA open** |
| Hero Carousel | 002 | `HeroBlock.tsx` (FORME-custom) | 10 global + 23 per-slide fields | Yes | Phase-2 open (45 HQ) | **Implemented, browser QA open** |
| Shop by Category | 003 | `ShopByCategory.tsx` (FORME-custom) | 4 fields | Yes | 0 of 7 QA items | **Implemented, browser QA open** |
| New Arrivals Carousel | 004 | `NewArrivals.tsx` (FORME-custom) | 5 fields | Yes | 0 of 7 QA items | **Implemented, browser QA open** |
| Promotional Tiles | — | — | — | — | — | **Not started** |
| Loved Products / Best-Sellers | — | `FeaturedProducts.tsx` (fork) | 1 field (items collection with source tabs) | Partial | — | **Partially implemented** (engine fork; no FORME custom layout) |
| Story Section | — | — | — | — | — | **Not started** |
| Tabbed Products | — | `FeaturedProducts.tsx` (fork) | — | Partial | — | **Partially implemented** (tab structure via fork; layout fidelity unverified) |
| Lookbook / Hotspots | — | — | — | — | — | **Not started** |
| Customer Reviews | — | `CustomTestimonials.tsx` (fork) | 1 field (items) | Partial | — | **Partially implemented** (no FORME aggregate rating row) |
| Benefits / Perks | — | — | — | — | — | **Not started** |
| Social Gallery | — | — | — | — | — | **Not started** (M7 decision: static merchant-managed images, no Instagram API) |
| FAQ Accordion | — | — | — | — | — | **Not started** |
| Newsletter Signup | 001 (scope note only) | — | — | — | — | **Not started** |
| Footer | 001 | `Footer.tsx` (fork) | 1 setting | Yes | Partial (T060 open) | **Implemented, browser QA open** |

### Storefront Pages

| Page | Route file | FORME custom | Auto-tested | Browser-verified | Status |
|---|---|---|---|---|---|
| Homepage | `index.tsx` (auto) | Home blocks via registry | Via block tests | Partial | **Implemented, browser QA open** |
| Product page | `$slug.p$id.tsx` (fork) | Full FORME | Partial (card, gallery) | T034 verified | **Implemented, browser QA open** |
| Collection / Category | Engine-generated | ProductListPage registered | Partial | No | **Partially implemented** (no FORME filter/sort styling; registry key unverified per §10) |
| Cart | `cart.tsx` (fork) | Full FORME | CartPage, CartItem tests | No separate QA | **Automated-tested** |
| Brands listing | `brands.tsx` (auto) | None | — | — | **Engine-rendered** (no FORME override) |
| Brand (single) | Engine-generated | None | — | — | **Engine-rendered** |
| Search | Engine-generated | None | — | — | **Engine-rendered** |
| Blog listing | `blog.tsx` (auto) | None | — | — | **Engine-rendered** |
| Blog article / category / tag / author | Auto-generated | None | — | — | **Engine-rendered** |
| Account (all sub-pages) | Auto-generated | None | — | — | **Engine-rendered** (M8: CSS/token-only approach preferred) |
| Static page | `$slug.page-$id.tsx` (fork) | `PageSingle.tsx` | PageSingle test | — | **Automated-tested** |
| Loyalty | `loyalty.tsx` (auto) | None | — | — | **Engine-rendered** |
| Thank You | `thankyou.$orderId.tsx` (auto) | None | — | — | **Engine-rendered** |

### Design Token / Settings System

| Subsystem | Mechanism | Status |
|---|---|---|
| FORME colour palette (6 presets + custom) | `formePalette.ts` + `FormeTokens.tsx` | **Automated-tested + browser-verified** |
| CSS token injection (`:root` style tag) | `FormeTokens.tsx` SSR-safe | **Automated-tested** |
| Body class toggles (ThemeLayout) | `ThemeLayout.tsx` via `useEffect` | **Automated-tested** (client-only; see §10.2) |
| Layout tokens (radius, spacing) | Hardcoded in SCSS | **Not tokenized** (Phase 2 work) |
| `footer_layout` setting | Referenced in Footer.tsx code only | **Dead code path** (not in twilight.json; M5 decision pending — see §16) |

---

## 6. Consolidated Subagent Findings

### 6.1 Specification and Requirements (Subagent A)

- 97 of 131 spec tasks (tasks.md files) complete; 34 open; plus 45 manual-QA items in 002's manual-qa.md
- Hero spec.md does not reflect H011–H016 phase-2 features (CTA destinations, per-slide colours, animation toggles, header overlap) — constitution workflow violation
- Specs 003 and 004 were implemented without `/speckit-plan` — no plan.md, no Constitution Check table
- T025/T026 are marked `[X]` as "Not applicable" — inflate the completed count by 2
- FR-033 (cross-browser compatibility) has no tasks and no test evidence
- Hero preview image replacement has no task number in any tasks.md

### 6.2 Architecture and Integration (Subagent B)

- Overall architecture is sound; no critical defects found
- `registry.register('product:list-page', ...)` and `registry.register('product:list-skeleton', ...)` use registry keys not documented in AGENTS.md — per M6, verification is required before relying on these for collection-page implementation; do not defer to an unrelated engine upgrade
- Two root barrel imports (`registry`, `TwilightProvider`) violate the narrowest-subpath rule
- Body classes `no-mobile-bottom-bar` and `mobile-header-btn` are set only in `useEffect` (client-side) — not SSR-safe; possible CLS window
- `view_style` lookup for `featured-products:style1/style2/style3` is an assumed engine internal (undocumented)
- Oldest forks (CartItem, AddToCartForm) are at engine base 1.0.47; newest is 1.0.228 — significant version spread

### 6.3 Merchant Customization (Subagent C)

- 33 settings count is confirmed correct
- **Correction:** `footer_is_dark` does NOT set a body class — Footer.tsx applies `store-footer--dark` / `store-footer--light` as element classes on the `<footer>` itself (not `<body>`)
- **Correction:** FormeTokens does NOT currently emit `--forme-radius` or `--forme-section` — these CSS variables do not exist yet. G2 and G3 proposals require additional implementation work in `formeTokensCss()`
- **Correction (priority):** NewArrivals already defaults to `source = data.products?.source ?? 'latest'` — merchants who leave the picker empty already get latest products. NA1 is P1, not P0
- **Undocumented setting:** `footer_layout` checked in Footer.tsx for `'centered'` mode has no corresponding field in twilight.json — dead code or a planned setting never added (M5 decision required)
- `home.featured-products` already has a per-tab `type` dropdown (`latest_products`, `most_sales`, `chosen_products`, `top_rated_products`, `category`, `tag`) — reduces the urgency of NA1

### 6.4 Design Coverage (Subagent D)

- Reference repository: `https://github.com/hesham0ali/shopify-salla-theme`
- 15 reference homepage sections (excl. header/footer) identified; 3 are FORME-custom, 3 are partially forked, 7 are entirely unbuilt
- Top unbuilt blocks by impact: (1) Promotional Tiles, (2) Story Section, (3) Newsletter, (4) Benefits/Perks, (5) FAQ Accordion
- Collection/Category page has the most shopper impact among unstyled pages — every merchant's most-visited non-home page
- Social Gallery: external Instagram integration is a platform constraint; replaced by M7 decision (merchant-managed static images with optional links)

### 6.5 QA and Acceptance Criteria (Subagent E)

- All **879** automated tests pass; baseline is solid (852 in original report was stale)
- EN 390 px hamburger inconsistency: JSON evidence says `failed` (button not found), prose says passed — requires a re-run to resolve
- Desktop mega menu was invisible in extended headless run (`desktopNavItemCount: 0`) — may indicate `header_layout` default was not `default` during the test
- Logo has never been tested with a real uploaded image (demo store has no logo)
- 19 browser-only QA items require the developer running `pnpm dev` against a configured demo store
- Announcement bar has never rendered with real ads (0 configured in demo store)
- 6 concrete automation opportunities identified (see §11)

### 6.6 Marketplace and Release Readiness (Subagent F)

- **BLOCKER:** `twilight.json` name is `"Salla React Draft"` in both languages — not FORME
- **BLOCKER:** `author_email` is `"support@salla.sa"` — Salla's generic address, not the partner's
- **BLOCKER:** `repository` points to `https://github.com/SallaApp/theme-raed-react` — the upstream starter, not the FORME repo
- Locale keys: 127/127, perfectly mirrored — no action needed
- Git: `origin/main` is at `ca53a05`; branch is 17 commits ahead; standard merge/rebase will work
- 5 hard metadata/asset blockers + 4 QA-completion blockers identified; see §14 for full checklist with category distinctions

---

## 7. Contradictions and Specification Gaps

### 7.1 Contradictions between agents / documents

| Contradiction | Source A | Source B | Resolution |
|---|---|---|---|
| `footer_is_dark` sets a body class | Customization audit §3.1 | Footer.tsx code (Subagent C) | **B is correct.** The class `store-footer--dark` is set on `<footer>`, not `<body>`. Audit §3.1 mischaracterizes the mechanism. |
| FormeTokens emits `--forme-radius` and `--forme-section` | Customization audit §11.1 | formePalette.ts code (Subagent C) | **B is correct.** These CSS variables do not currently exist in the token output. G2 and G3 require new token output code. |
| NA1 is P0 (no way to show latest products) | Customization audit §8 | NewArrivals.tsx code (Subagent C) | **Partially B.** The default to `latest` exists in code but is not labeled/discoverable. NA1 is reclassified to **P1**. |
| Hero spec covers phase-2 features | 002 tasks.md (H011–H016) | 002 spec.md (Subagent A) | **spec.md is incomplete.** spec.md must be updated to cover H011–H016 scope (spec maintenance obligation, not a code change). |
| EN 390 px hamburger QA passed | 001 validation.md prose | t044-extended-qa.json | **JSON is authoritative.** Requires re-run to resolve. |
| `product:list-page` / `product:list-skeleton` are valid registry keys | router.tsx usage | AGENTS.md documented keys (Subagent B) | **Cannot resolve without engine source.** Verification required at Phase 1 — not deferred to an engine upgrade. See M6. |
| Automated tests: 852 | original audit §2 (from stale coverage file) | Fresh `pnpm test` run | **Fresh run is authoritative: 879/879.** |

### 7.2 Specification gaps requiring action

| Gap | Type | Priority |
|---|---|---|
| Hero spec.md not updated for H011–H016 | Spec maintenance obligation | Phase 0 |
| Specs 003 + 004 have no plan.md | Constitution workflow gap | Phase 0 |
| FR-033 (cross-browser) has no tasks or evidence | Missing requirement | Phase 8 |
| Hero preview image replacement has no task number | Missing task | Phase 0 |
| `footer_layout` setting in Footer.tsx has no twilight.json field | Dead code or missing field | M5 decision (§16) |
| Phantom locale keys in data-model.md (`blocks.options_sheet.*`) | Stale documentation | Phase 0 |
| plan.md still lists `OptionSelectionSheet.tsx` as NEW | Stale documentation | Phase 0 |

---

## 8. Merchant Customization Scope

This section finalizes the customization scope by classifying every proposed item and the broader topic areas the owner requested evaluation on. The original `docs/merchant-customization-audit.md` proposals are retained as a detailed reference; this section is the authoritative classification.

**Classification key:**
- **Existing** — already implemented in code and twilight.json; no new work needed
- **Recommended** — high value, feasible with verified engine support; include in Phase 2 or 3
- **Optional** — genuine value but lower priority; include in Phase 2/3 only after Recommended items are stable
- **Deferred** — valid but belongs after Marketplace submission (Phase 8 or later)
- **Unsupported** — engine does not support the required field type or behavior
- **Excluded** — intentionally out of scope; do not implement

The original design is the default for all existing settings.

### 8.1 Global and typography

| Item | Classification | Justification |
|---|---|---|
| Arabic and English font selection | **Existing** | `fonts` feature is declared in `twilight.json`; the engine provides a native font picker automatically. No settings code needed. |
| Global container width | **Optional** | CSS variable approach is feasible; requires a new `--forme-container-max` token. Low merchant demand for fashion themes; defer to after Recommended items. |
| Global button style (shape/radius) | **Optional** | Subsumed by G2 (border radius token). A separate button-shape setting adds complexity without clear benefit for FORME's minimal aesthetic. Evaluate after G2 lands. |
| Default colour mode (light/dark scheme) | **Recommended (G1)** | Required to prevent FOUC; must be SSR-rendered. Highest implementation complexity of all P0/P1 settings. |
| Border radius tokens | **Recommended (G2)** | Extends `formeTokensCss()` to emit `--forme-radius`. Simple code change with high visual impact. |
| Section spacing tokens | **Recommended (G3)** | Same mechanism as G2. Grouped with G2 as one code change. |
| Global animation kill-switch | **Recommended (G4)** | Body class toggle `no-animate`. Very simple; enables motion-sensitive merchants to disable animations. |

### 8.2 Header and announcement bar

| Item | Classification | Justification |
|---|---|---|
| Header layout (Lite vs. Default/mega-menu) | **Existing** — `header_layout` | Already implemented |
| Sticky header toggle | **Existing** — `header_is_sticky` | Already implemented |
| Enable/disable "More" overflow menu | **Existing** — `enable_more_menu` | Already implemented |
| Show store info row | **Existing** — `header_show_store_info` | Already implemented |
| Dark topnav | **Existing** — `topnav_is_dark` | Already implemented |
| Important links in topnav | **Existing** — `important_links` | Already implemented |
| Announcement bar dark mode | **Existing** — `announcement_is_dark` | Already implemented |
| Logo max-width | **Recommended (H1)** | CSS variable `--forme-logo-max-width`; prevents logo overflow in Lite layout. Very simple. |
| Announcement bar background color | **Deferred** | Announcement bar uses the engine's own ad color settings; a redundant FORME override adds confusion. Evaluate only if merchants request it. |

### 8.3 Mobile navigation

| Item | Classification | Justification |
|---|---|---|
| Mobile bottom nav toggle | **Existing** — `mobile_bottom_nav` | Already implemented |
| Mobile bottom nav categories tab | **Existing** — `mobile_bottom_nav_categories` | Already implemented |
| Mobile header hamburger button | **Existing** — `mobile_header_menu_btn` | Already implemented (auto-forced as safety fallback) |
| Mobile nav accent color | **Deferred** | FORME palette tokens already apply. A separate mobile nav accent introduces inconsistency. |
| Mobile drawer background | **Excluded** | Engine handles the drawer container. Overriding it requires forking the drawer component, which adds fork maintenance overhead without meaningful merchant value. |

### 8.4 Footer

| Item | Classification | Justification |
|---|---|---|
| Footer dark/light mode | **Existing** — `footer_is_dark` | Sets `store-footer--dark/light` on `<footer>` element (not body class) |
| Footer watermark visibility | **Recommended (F1)** | 1-line conditional; directly relevant for Marketplace-ready theme deployment |
| Footer layout variants | **Optional (M5)** | `footer_layout` exists as dead code in Footer.tsx but has no twilight.json field. If verified feasible and meaningful (at least two distinct layouts), add to twilight.json. If not, remove dead code. Owner decision required (§16 M5). Preserve existing default. |
| Footer social links visibility | **Excluded** | Salla provides native social link management; a separate toggle adds no value. |

### 8.5 Product card

| Item | Classification | Justification |
|---|---|---|
| Product card layout (vertical/horizontal) | **Existing** — `product_card_layout` | Already implemented |
| Product card image ratio | **Existing** — `product_card_img_ratio` | Already implemented; ratios: auto/square/landscape/portrait |
| Square photo background size | **Existing** — `squar_photo_bg_image_size` | Already implemented |
| "Notify me" on sold-out | **Existing** — `notify_when_available_in_card` | Already implemented |
| Wishlist button visibility | **Excluded** | Wishlist button follows Salla's native store-level setting. A theme toggle would override a merchant's intentional store configuration. |
| Quick-add presentation | **Excluded** | The FORME add-to-cart flow is a core design decision (Constitution §III). Making it merchant-configurable risks inconsistency and increased QA burden. |
| Card badges (sale, new, etc.) | **Excluded** | Badge display is controlled by Salla product data, not theme settings. No actionable setting exists. |

### 8.6 Hero carousel

| Item | Classification | Justification |
|---|---|---|
| Responsive hero height | **Recommended (HE2)** | Named dropdown (small/medium/large/full-viewport) → CSS variable. Named values prevent invalid vh inputs. |
| Slide image focal point | **Recommended (HE1)** | Per-slide `object-position`; CSS property only; very simple. |
| Hero navigation arrows visibility | **Recommended** | Per-block boolean already in pattern; low effort. |
| Hero progress indicator style | **Optional** | Dots vs. line indicator; adds visual variety. Implement after HE1/HE2 are stable. |
| Per-slide overlay color | **Recommended (H011–H016 scope)** | Already implemented in code (H011–H016); spec.md update needed. |
| CTA button destinations | **Recommended (H011–H016 scope)** | Already implemented in code; spec.md update needed. |
| Master animation toggle | **Recommended (H011–H016 scope)** | Already implemented in code; spec.md update needed. |
| Per-slide custom colors | **Recommended (H011–H016 scope)** | Already implemented in code; spec.md update needed. |
| Header overlap mode | **Recommended (H011–H016 scope)** | Already implemented in code; spec.md update needed. |

### 8.7 Shop by Category

| Item | Classification | Justification |
|---|---|---|
| Custom images per category card | **Existing** — per-collection image fields in block config | Already in twilight.json component fields |
| Custom card titles | **Existing** — per-collection title fields | Already in twilight.json component fields |
| Card ordering | **Existing** — collection reordering via block editor | Engine handles via collection items field |
| Max visible cards | **Recommended (SBC1)** | 1-line `slice()` change; prevents layout overflow on small screens |
| Section background | **Recommended (SBC2)** | CSS class toggle (light/dark/transparent); very simple |
| Hover effects toggle | **Optional (SBC3)** | CSS class toggle; lower priority than SBC1/SBC2 |
| Layout variants (grid vs. row) | **Optional (SBC4)** | Deferred — additional layout variants require responsive testing |

### 8.8 Product carousels (New Arrivals, ProductsSlider)

| Item | Classification | Justification |
|---|---|---|
| Product source selector (New Arrivals) | **Recommended (NA1)** | Named dropdown mapping to `ProductsListSource`; keeps entity picker as fallback (M4/D2). Default to `'latest'` preserves current behaviour. |
| Product category filter | **Recommended (NA2)** | Conditional entity picker shown when source = categories |
| Section background | **Recommended (NA3)** | CSS class toggle |
| Desktop column count | **Recommended (NA4)** | CSS modifier class (2/3/4 columns) |
| ProductsSlider default source (null guard) | **Recommended (PS1)** | Removes the `!source → null` guard; prevents blank block when source is unset |
| Product carousel navigation arrows | **Recommended** | Per-block boolean; reuses hero arrow pattern |
| Progress indicator (dots/line) | **Optional** | Same as hero; deferred after navigation arrows are stable |
| Auto-play speed | **Deferred** | Low merchant value; adds timer management complexity |

### 8.9 Settings NOT to implement

| Item | Reason |
|---|---|
| Rich text / HTML editor fields | Unsupported by engine field types |
| CSS injection | Unsupported and creates security/maintenance risk |
| Gradient color pickers | Unsupported (single hex only) |
| Per-breakpoint layout controls | Unsupported |
| Animation keyframe editors | Unsupported |
| Instagram / Social Gallery API integration | External API dependency outside theme scope; replaced by M7 (static images) |
| Account page full fork | M8 decision: CSS/token-based styling preferred over full fork |

### 8.10 Corrections to `docs/merchant-customization-audit.md`

| Audit claim | Corrected finding |
|---|---|
| `footer_is_dark` sets body class | Sets `store-footer--dark/light` on `<footer>` element |
| FormeTokens already outputs `--forme-radius` | Does NOT. G2 requires extending `formeTokensCss()` |
| FormeTokens already outputs `--forme-section` | Does NOT. G3 requires extending `formeTokensCss()` |
| NA1 is P0 (no latest-products path) | NewArrivals defaults to `'latest'`. NA1 is P1 |
| Blog `background_color` default is empty | Default is `"#f9fafb"` (pre-set gray) |

---

## 9. Design Coverage and Remaining Features

### 9.1 Reference coverage summary

| Category | Reference count | Implemented | Partial | Missing |
|---|---|---|---|---|
| Homepage sections (excl. header/footer) | 15 | 5 | 3 | 7 |
| Storefront pages | ~12 unique surfaces | 3 (FORME-custom) | 1 (collection) | 8 (engine-rendered) |
| Header features | Mega menu, search, language, wishlist, cart | Complete | — | — |
| Footer features | Columns, social, payment marks, watermark | Complete | — | — |
| Product card | FORME full custom | Complete | — | — |
| Product page | Gallery, details, sticky CTA, options | Complete | — | — |

### 9.2 Unbuilt homepage sections (ordered by priority per M9)

> Core commerce pages (Phase 5) take priority over all remaining homepage blocks. Within the homepage block sequence (Phase 6), order is maintained as follows:

| Priority | Block | Reference class | Approx complexity | Notes |
|---|---|---|---|---|
| 1 | Promotional Tiles | `.promo` | Medium (2 large image+copy tiles) | Highest visual impact; brand storytelling |
| 2 | Story Section | `.story` | Medium (2-col editorial) | FORME brand differentiator |
| 3 | Newsletter Signup | `.news` | Low (email form + Salla integration) | Scoped in spec 001; critical for fashion |
| 4 | Benefits / Perks | `.perks` | Low (4 icon-text items) | Quick win; universal trust element |
| 5 | FAQ Accordion | `.faq` | Low (expandable Q&A) | Common theme feature |
| 6 | Lookbook / Hotspots | `.look` | High (shoppable image + popovers) | Unique FORME feature; complex |
| 7 | Social Gallery | `.social` | Medium (M7: static images + optional links) | No Instagram API; merchant-managed images |

### 9.3 Pages requiring FORME styling (post-foundation)

| Page | Shopper impact | Priority | Approach |
|---|---|---|---|
| Collection / Category | Very high (most-visited) | High — Phase 5 | FORME filter/sort styling; verify registry keys first (M6) |
| Cart | Medium | Phase 5 (audit existing) | Has fork and tests; verify FORME fidelity vs. reference |
| Search results | High | Phase 7 | CSS/token override preferred |
| Account pages (orders, profile, settings) | Medium | Phase 7 | M8: CSS/token only; no full fork |
| Brands listing + single brand | Low-medium | Phase 7 | CSS/token override |
| Blog listing + article | Low | Phase 7 | CSS/token override |

---

## 10. Technical Risks and Dependencies

### 10.1 Architecture risks

| Risk | Severity | Mitigation |
|---|---|---|
| `product:list-page` / `product:list-skeleton` registry keys undocumented | Medium | **Verify at Phase 1** (before collection page work, not at engine upgrade) — M6 decision |
| Two root barrel imports from engine (`registry`, `TwilightProvider`) | Low | Update to narrowest subpath when engine next changes |
| `view_style` featured-products key lookup is an assumed engine internal | Medium | Document in FORKS.md; test on engine upgrade |
| Body classes `no-mobile-bottom-bar` / `mobile-header-btn` are client-only | Medium | Monitor for CLS in Lighthouse; consider SSR write for critical ones |
| 11 forked components spanning engine versions 1.0.47–1.0.228 | High (long-term) | Assign fork-review to each engine upgrade cycle; oldest forks (CartItem, AddToCartForm) are highest risk |
| `footer_layout` dead code in Footer.tsx | Low | Either add to twilight.json (M5a) or remove from code (M5b) — decision in §16 |
| `window.salla` reads in `useState` initializers | Low | Soft failure (fallback count = 6) if SDK loads after hydration |

### 10.2 SSR / hydration risks

| Risk | Severity | Notes |
|---|---|---|
| Body classes set via `useEffect` (mobile nav, bottom bar) | Medium | CLS window on first load if critical above-the-fold layout depends on these classes |
| Proposed G1 (`forme_default_scheme`) body class | Medium | **Must** be SSR-rendered to prevent FOUC; hardest P1 implementation |
| `DevSettingsWidget` / `G1OptionsHarness` dev-only imports | Low | Assumed correctly tree-shaken; verify with bundle analysis |

### 10.3 Shared files — concurrent edit restriction

The following files must not be edited concurrently by independent subagents:

| File | Reason |
|---|---|
| `twilight.json` | All settings and block config declarations |
| `app/components/layout/ThemeLayout.tsx` | Body class logic + layout composition |
| `app/components/layout/FormeTokens.tsx` | CSS token output — G2/G3 require changes here |
| `app/lib/formePalette.ts` | Color system — any change affects all 6 presets |
| `app/router.tsx` | Component registry + home block registration |
| `locales/ar.json` + `locales/en.json` | Translations — must be edited together |
| `app/styles/` (global SCSS) | CSS variable and design token definitions |
| `app/routes/__root.tsx` | SSR shell, critical CSS inlining |

---

## 11. Consolidated QA Backlog

### 11.1 Open tasks requiring demo-store developer action

| Task | Spec | Requirement | Demo store prerequisite |
|---|---|---|---|
| T044 | 001 | Multi-announcement prev/next; mega menu Tab/Escape; sticky scroll; signed-in wishlist | 2+ active announcements; `header_layout: default`; `header_is_sticky: true`; authenticated session |
| T050 | 001 | `mobile_bottom_nav: false` variant | Theme editor toggle |
| T055 | 001 | Signed-in wishlist badge count; language/currency switchers | Authenticated session; multi-language store |
| T060 | 001 | `footer_is_dark: false`; footer 390 px + no bottom bar; inSheet widgets | Theme editor toggles |
| T064 | 001 | Full 6-preset + custom colour matrix in live editor | Theme editor with all presets |
| T069 | 001 | 200% zoom; independent axe run; CLS measurement; design checklist screenshots | Dev browser + Lighthouse |
| H001–HQ45 | 002 | All 45 manual hero QA items (overlap, animations, per-slide colors, CTA nav) | Hero block on demo store homepage; various theme editor states |
| S008–S014 | 003 | ShopByCategory at all breakpoints; hover; preset matrix; editor | SBC block on demo store homepage |
| P010–P016 | 004 | NewArrivals at all breakpoints; progress bar; ProductCard states; editor | NewArrivals block on demo store homepage |

**Demo store fixture gaps** (must be resolved before QA):

| Fixture | Current state | Action needed |
|---|---|---|
| Active announcements | 0 found | Add 2+ in merchant dashboard |
| Tax number | Missing | Add in store settings |
| Pre-order product | Missing | Create one |
| Booking product | Missing | Create one |
| Product with no image | Missing | Create one |
| Menu item with image | Missing | Add via dashboard |
| Logo image | Not uploaded | Upload a test logo |

### 11.2 Items that can be automated (recommended)

| QA item | Automation approach | Eliminates demo-store dependency? |
|---|---|---|
| Announcement bar prev/next | Intercept API in headless script; inject 2-ad fixture | Yes |
| Logo with real image | Serve local test image; verify CSS constraints | Yes |
| Sticky header scroll trigger | Real scroll in Playwright without class injection | No (needs `header_is_sticky: true` in settings) |
| Desktop mega menu keyboard | Playwright hover + Tab + Escape at 1440 px | No (needs `header_layout: default`) |
| Footer dark/light toggle | Add/remove body class; verify token values | Yes |
| CLS measurement | Playwright `page.metrics()` | Yes (approximation) |
| SBC/NewArrivals responsive overflow | Extend existing headless matrix runner | No (needs blocks on homepage) |

### 11.3 Known evidence inconsistencies

| Item | Inconsistency | Action |
|---|---|---|
| EN 390 px hamburger | JSON says `failed`; prose says passed | Re-run to produce authoritative JSON |
| `extendedViewportsPassed: false` in t044 JSON | False positive from carousel off-screen slides | Add explanatory comment to JSON; not a real bug |
| `store-footer__mark` appears in overflow scans | Intentional large `cqw` text; not a real overflow | Add to scan exclusion list |

---

## 12. Implementation Roadmap

> Each phase is a coherent unit of work. QA for existing features is deferred to Phase 4, after global and component customization is in place. This avoids verifying features against a configuration that is about to change.

---

### Phase 0 — Project Reconciliation (1 day)

**Objective:** Bring documentation and specifications in sync with the actual implementation. Establish a clean baseline before any new work starts.

| Item | Action | Files affected |
|---|---|---|
| Update `specs/002-hero-block/spec.md` | Add H011–H016 scope (CTA destinations, per-slide colors, animation toggles, overlap) | spec.md only |
| Update `specs/001-storefront-foundation/data-model.md` | Remove phantom `blocks.options_sheet.*` locale keys | data-model.md only |
| Update `specs/001-storefront-foundation/plan.md` | Remove `OptionSelectionSheet.tsx` from project structure | plan.md only |
| Create `specs/003-shop-by-category/plan.md` | Retroactive plan covering the actual implementation | New file |
| Create `specs/004-product-carousel/plan.md` | Retroactive plan covering the actual implementation | New file |
| Add hero preview image task | Add to `specs/002-hero-block/tasks.md` | tasks.md |
| Record M6 verification | Check engine source or docs for `product:list-page` and `product:list-skeleton` registry key validity; update AGENTS.md | AGENTS.md if confirmed |

**Files affected:** Spec files only. No application code.
**Exit:** All spec files consistent with implementation. Registry key status documented. AGENTS.md updated.

---

### Phase 1 — Demo Store Preparation and Baseline QA

**Objective:** Correct theme metadata, prepare licensed imagery, configure demo-store fixtures, and verify critical existing functionality. Identify genuine blockers before proceeding to customization work.

**Sub-task A: Metadata correction (1 day, single dev)**

| Item | Action |
|---|---|
| `twilight.json` name | Update `name.en = "FORME"`, `name.ar = "فورم"` |
| `twilight.json` repository | Update to `https://github.com/hesham0ali/react_theme_salla.git` |
| `twilight.json` author_email | Update to owner-confirmed address (pending M1 input) |
| `twilight.json` support_url | Update to owner-confirmed URL (pending M1 input) |

> **Gate:** Author email and support URL must be confirmed by owner before this sub-task can close. See §16 M1.

**Sub-task B: Imagery and assets (1–2 days, human action)**

- Source licensed fashion/product imagery without female figures (M2 decision)
- Replace hero block preview image in `twilight.preview.json` or asset reference
- Record all sourced assets in `ASSETS.md` with license and source URL

**Sub-task C: Demo store fixtures (human action in merchant dashboard)**

Configure all 7 missing fixtures listed in §11.1 to unblock browser QA.

**Sub-task D: Critical functionality verification (1 day)**

- Verify existing automated tests all pass: `pnpm test` (expect 879)
- Verify `pnpm build` and `pnpm typecheck` pass
- Verify `pnpm check:manifest` 0 errors
- Run EN 390 px hamburger re-test to resolve the JSON/prose contradiction (§7.1)
- Verify mega menu renders with `header_layout: default` in demo store (Subagent E finding)
- Document any new blockers found

> **Do not perform exhaustive final acceptance testing** for features that will be modified in Phase 2 and 3. Only verify that the current implementation is not broken.

**Files affected:** `twilight.json` (metadata only); asset files; demo store dashboard (no code changes for fixtures).
**Exit:** `twilight.json` name/repo correct; imagery sourced; demo store ready; baseline verification complete.

---

### Phase 2 — Global Merchant Customization Infrastructure

**Objective:** Establish the global design token and settings architecture. This phase must complete before component-level customization (Phase 3) or final acceptance QA (Phase 4), because both depend on a stable `twilight.json` and `FormeTokens.tsx`.

**Scope (from §8.1):** G1, G2, G3, G4, H1, F1

| Setting | ID | Code change |
|---|---|---|
| Default colour mode | G1 | Add to `twilight.json`; extend `ThemeLayout.tsx` to write body class **SSR-side** (highest complexity; must prevent FOUC) |
| Border radius tokens | G2 | Add to `twilight.json`; extend `formeTokensCss()` to emit `--forme-radius` |
| Section spacing tokens | G3 | Add to `twilight.json`; extend `formeTokensCss()` to emit `--forme-section` |
| Global animation kill-switch | G4 | Add to `twilight.json`; add `no-animate` body class to `ThemeLayout.tsx` |
| Logo max-width | H1 | Add to `twilight.json`; add `--forme-logo-max-width` to `FormeTokens.tsx` |
| Footer watermark visibility | F1 | Add to `twilight.json`; add conditional in `Footer.tsx` |
| Footer layout variants | M5 | Conditional on M5 decision: (a) add `footer_layout` to `twilight.json` and implement variants; (b) remove dead code from Footer.tsx |

**Files affected (sequential, one at a time):** `twilight.json`, `formeTokensCss()` in `FormeTokens.tsx`, `ThemeLayout.tsx`, `Footer.tsx`.

**Tests required:**
- Extend `ThemeLayout.test.tsx` for G1 (SSR class write), G4 (no-animate class)
- Extend `formePalette.test.ts` for G2, G3 token outputs

**Exit conditions:**
- `pnpm check:manifest` 0 errors
- `pnpm typecheck` 0 errors
- `pnpm test` all pass (expect ≥ 879)
- All 6 settings visible and functional in theme editor
- Git checkpoint commit on `001-storefront-foundation`

---

### Phase 3 — Existing Component Customization

**Objective:** Apply approved component-level settings to Header, Announcement Bar, Footer, ProductCard, Hero, Shop by Category, and New Arrivals. These are customizations to already-built components — not new features.

Prerequisite: Phase 2 complete (`twilight.json` stable; shared token files stable).

**Sub-task A: Header and Announcement Bar customization**
- Settings: Header layout variants already exist. Add H1 (`header_logo_width`) — implemented in Phase 2.
- Verify announcement bar dark-mode switch renders correctly now that demo store has 2+ ads.
- Files: `Header.tsx`, `twilight.json` (already updated in Phase 2)

**Sub-task B: Footer customization**
- F1 (`footer_show_watermark`) — implemented in Phase 2
- M5 decision: footer layout variants if applicable
- Files: `Footer.tsx`, `twilight.json`

**Sub-task C: ProductCard customization**
- Existing settings are complete (§8.5). No new settings for ProductCard at this phase.
- Verify existing `product_card_img_ratio` and `product_card_layout` function correctly with the global token system.

**Sub-task D: Hero customization**
- Settings: HE1 (slide image focal point), HE2 (responsive hero height), navigation arrows
- These operate on the existing `HeroBlock.tsx`; per-slide collection fields in `twilight.json`
- Files: `HeroBlock.tsx`, `twilight.json`, `hero.scss`

**Sub-task E: Shop by Category customization**
- Settings: SBC1 (max cards), SBC2 (section background), SBC3 (hover effects toggle — optional, only if SBC1/SBC2 are stable)
- Files: `ShopByCategory.tsx`, `twilight.json`

**Sub-task F: New Arrivals and ProductsSlider customization**
- Settings: NA1 (product source selector), NA2 (category filter, conditional), NA3 (section background), NA4 (desktop columns), PS1 (ProductsSlider null guard)
- Files: `NewArrivals.tsx`, `ProductsSlider.tsx`, `twilight.json`

**twilight.json coordination:** All `twilight.json` changes across sub-tasks A–F must be batched through the parent technical lead. No two sub-task agents may hold `twilight.json` open simultaneously.

**Tests required:** Extend existing component tests for each new setting.

**Exit conditions:**
- `pnpm check:manifest` 0 errors; `pnpm typecheck` 0 errors; `pnpm test` all pass
- All new settings visible in theme editor on demo store
- Git checkpoint commit

---

### Phase 4 — Foundation and Existing Block Acceptance

**Objective:** Complete the remaining acceptance criteria for specs 001–004. Run final editor, browser, accessibility, responsive, and regression verification against the **completed** customization system. Close tasks only when sufficient evidence exists.

Prerequisite: Phases 2 and 3 complete (the features being QA'd are now in their final configured state).

**Scope:**
- T044, T050, T055, T060, T064, T069 (spec 001)
- HQ01–HQ45 (spec 002, manual-qa.md)
- S008–S014 (spec 003)
- P010–P016 (spec 004)

**Files affected:** Evidence JSON files; task records. Any code fixes from QA findings.

**Exit conditions:**
- All 6 Foundation tasks checked; evidence JSON files committed
- All 45 Hero manual-QA items checked
- All 7 SBC QA items checked; all 7 NewArrivals QA items checked
- Any regressions fixed, re-tested, and re-committed
- Specs 001–004 formally signed off

---

### Phase 5 — Core Commerce Pages

**Objective:** Audit and complete the FORME implementation of core commerce pages. Do not classify starter route forks as complete FORME implementations without reference comparison and functional verification.

**Sub-task A: Collection / Category page**
- Prerequisite: M6 registry key verification complete (from Phase 0)
- Audit existing `ProductListPage` registration against reference design
- Apply FORME filter/sort styling, density toggle, and product grid tokens
- Approach: fork engine collection route per FORKS.md procedure; apply FORME tokens
- Spec required: Create `specs/005-collection-page/` with full Spec Kit workflow before implementation

**Sub-task B: Cart page audit**
- Audit existing `cart.tsx` fork against reference design for FORME fidelity
- Verify add-to-cart flow, item removal, quantity controls, promo code entry
- Document gaps; create tasks for any identified shortfalls

**Sub-task C: Product page verification**
- `$slug.p$id.tsx` fork is marked "implemented"; perform structured reference comparison
- Verify gallery, sticky CTA, options, and sold-out flows against reference design
- Document any FORME shortfalls

**Files affected:** Route forks in `app/routes/`; components in `app/components/`; `twilight.json` (any new block fields); `app/router.tsx` (any new registry entries).

**Exit conditions:**
- Collection page FORME-styled and browser-verified
- Cart page fidelity verified; gaps documented and tasked
- Product page reference comparison complete
- Specs created for new work
- `pnpm test` all pass; Git checkpoint commit

---

### Phase 6 — Remaining Homepage Blocks

**Objective:** Build the 7 unbuilt reference homepage sections in priority order (§9.2). Each block follows the full Spec Kit workflow.

Each block: `/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`. Do not skip `/speckit-plan`.

Prerequisite: Phase 4 complete (all existing blocks browser-verified before adding new ones to the homepage).

| Order | Block | Spec ref | Complexity |
|---|---|---|---|
| 1 | Promotional Tiles | `specs/006-promotional-tiles/` | Medium |
| 2 | Story Section | `specs/007-story-section/` | Medium |
| 3 | Newsletter Signup | `specs/008-newsletter-signup/` | Low |
| 4 | Benefits / Perks | `specs/009-benefits-perks/` | Low |
| 5 | FAQ Accordion | `specs/010-faq-accordion/` | Low |
| 6 | Lookbook / Hotspots | `specs/011-lookbook/` | High |
| 7 | Social Gallery | `specs/012-social-gallery/` | Medium (M7: static images) |

**Files affected per block:** New spec directory, new component in `app/components/home/`, new entry in `twilight.json` components, new locale keys, `app/router.tsx` registration.

---

### Phase 7 — Secondary Storefront Pages

**Objective:** Style remaining engine-rendered pages to FORME standard (search, brands, account, blog). Prefer CSS/token-based styling over route forks where native functionality is sufficient (M8).

| Page | Approach |
|---|---|
| Search results | CSS/token override via global styles |
| Account pages (all sub-pages) | CSS/token only (M8); no fork |
| Brands listing + single brand | CSS/token override |
| Blog listing + article | CSS/token override |

**Exit conditions:** All customer-facing surfaces meet Constitution styling standard. No engine-rendered page appears completely unstyled.

---

### Phase 8 — Release and Marketplace Readiness

**Objective:** Complete all submission requirements that are not feature work.

| Item | Action |
|---|---|
| Marketplace screenshots | M3 decision: select aspect ratio, create/source branded screenshots, upload to Partners Portal (minimum 4 required) |
| Performance measurement | Run Lighthouse on demo store; record against Salla's thresholds |
| Independent axe accessibility run | Record results as evidence for T069 |
| CLS measurement | Record via DevTools or Playwright |
| FR-033 cross-browser matrix | Chrome, Firefox, Safari, Edge passes for key pages |
| Final `pnpm check:manifest` | 0 errors, 0 warnings |
| Partners Portal listing | Update name, description, screenshots via portal |
| GitHub Actions CI | M10: add minimal `.github/workflows/ci.yml` before merging to main |
| Fork version audit | Re-check all 13 forked components against latest engine version |
| ASSETS.md audit | Verify all assets have source + license entries |

---

## 13. Subagent Execution Strategy

### 13.1 Principles

The parent agent acts as the Technical Lead. Subagents implement discrete, file-bounded work units. The parent approves all changes to shared files and owns integration.

- Maximum 2–3 concurrent implementation workstreams initially
- Independent subagents for self-contained component work (Phase 3 sub-tasks D/E/F can run in parallel after Phase 2 completes)
- Parent agent owns: `twilight.json` batch changes, `router.tsx` changes, `ThemeLayout.tsx`, `FormeTokens.tsx`, `formePalette.ts`, locale file pairs, `FORKS.md`, `ASSETS.md`
- QA subagents may execute automated checks (Playwright, Lighthouse) where tools permit; human-in-browser steps are reserved for the owner
- After each approved phase: `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm check:manifest`, then documentation update and Git checkpoint

### 13.2 Per-phase subagent assignments

| Phase | Subagent assignment | File ownership | Dependencies | Acceptance criteria |
|---|---|---|---|---|
| **Phase 0** | 1 documentation agent | spec files only | None | All spec files consistent; registry status documented |
| **Phase 1A** | Parent agent (single twilight.json edit) | `twilight.json` only | M1 owner input required | name/repo/email/url correct; manifest passes |
| **Phase 1B** | Human (asset sourcing) | Asset files, ASSETS.md | M2 owner decision | Imagery sourced; ASSETS.md updated |
| **Phase 1C** | Human (dashboard config) | Merchant dashboard only | None | 7 fixtures configured |
| **Phase 1D** | 1 QA agent | Evidence files only | Phases 1A–1C | Contradictions resolved; blockers documented |
| **Phase 2** | Parent agent (sequential writes) | `twilight.json`, `FormeTokens.tsx`, `ThemeLayout.tsx`, `Footer.tsx` | Phase 1 complete | All settings visible; tests pass; manifest clean |
| **Phase 3A/B** | 1 agent (Header/Footer) | `Header.tsx`, `Footer.tsx` | Phase 2 | Footer watermark and logo width work in editor |
| **Phase 3C** | Parent agent (verification only) | None new | Phase 2 | Existing ProductCard settings stable |
| **Phase 3D** | 1 agent (Hero) | `HeroBlock.tsx`, `hero.scss` | Phase 2 | HE1/HE2 visible in editor; tests pass |
| **Phase 3E** | 1 agent (SBC) | `ShopByCategory.tsx` | Phase 2 | SBC1/SBC2 work in editor |
| **Phase 3F** | 1 agent (Carousels) | `NewArrivals.tsx`, `ProductsSlider.tsx` | Phase 2 | NA1–NA4, PS1 work in editor |
| **Phase 4** | Human + 1 QA agent | Evidence files; minor code fixes | Phases 2+3 complete | All QA tasks closed with evidence |
| **Phase 5A** | 1 agent (Collection page) | `app/routes/`, `app/components/` | Phase 0 M6 verification | FORME-styled; browser-verified |
| **Phase 5B/C** | 1 agent (Cart + Product audit) | Evidence files; task records | Demo store ready | Gaps documented; fidelity confirmed |
| **Phase 6** | 1 agent per block | New spec dir, new component, `twilight.json` via parent | Phase 4 | Each block: tests pass, browser-verified, spec signed off |
| **Phase 7** | 1 agent per page group | SCSS/CSS files; no route forks unless necessary | Phase 5 | All pages styled to Constitution standard |
| **Phase 8** | Human + parent agent | Portal listing, CI file, fork audit | All phases | Checklist in §14 all PASS |

### 13.3 Coordination rules

- `twilight.json` must never be edited by more than one agent at a time
- `locales/ar.json` and `locales/en.json` must always be updated together in the same commit
- A new home block component must be registered in `router.tsx` by the same agent that creates the component file
- Any new CSS variable must be added to both the `FormeTokens.tsx` output AND the relevant SCSS file in the same change
- Parent agent reviews all diffs touching shared files before commit
- Each phase ends with `pnpm test && pnpm typecheck && pnpm build && pnpm check:manifest` and a Git checkpoint

---

## 14. Marketplace Readiness Checklist

Blockers are categorized to avoid conflating metadata fixes with feature completeness work.

### Category A — Hard metadata/asset blockers (must fix immediately, no code work required)

| Item | Status |
|---|---|
| `twilight.json` name = "FORME" (not placeholder) | FAIL — currently "Salla React Draft" |
| `twilight.json` author_email = partner's address | FAIL — currently `support@salla.sa` |
| `twilight.json` repository = FORME repo URL | FAIL — currently SallaApp starter URL |
| Hero preview image: no female figures | FAIL — current preview contains a figure |
| `author_email` and `support_url` confirmed by owner | PENDING — M1 owner input required |

### Category B — QA completion for existing implemented work

| Item | Status |
|---|---|
| Foundation browser QA complete (T044/T050/T055/T060/T064/T069) | INCOMPLETE — 6 tasks open |
| Hero block manual QA complete (HQ01–HQ45) | INCOMPLETE — 0/45 checked |
| SBC browser QA complete (S008–S014) | INCOMPLETE — 0/7 checked |
| NewArrivals browser QA complete (P010–P016) | INCOMPLETE — 0/7 checked |

### Category C — Build quality gates (currently passing)

| Item | Status |
|---|---|
| `pnpm check:manifest` 0 errors | PASS |
| `pnpm typecheck` 0 errors | PASS |
| `pnpm build` clean (14 known warnings pre-classified) | PASS |
| All automated tests pass | PASS (879/879) |
| Locale keys in sync (AR = EN) | PASS (127/127) |

### Category D — Feature completeness (substantial work to build)

| Item | Status |
|---|---|
| All 7 unbuilt reference homepage blocks built | 0 of 7 built |
| Collection/Category page FORME styled | Engine-rendered only |
| Cart and product page FORME fidelity verified | Unverified |
| Remaining pages at minimum FORME standard | Most pages engine-rendered |

### Category E — Verification and submission preparation

| Item | Status |
|---|---|
| Marketplace screenshots: licensed and recorded (min. 4) | MISSING |
| Performance measured against Salla thresholds | Not measured |
| Independent axe accessibility run recorded | Not run |
| Cross-browser matrix (Chrome/Firefox/Safari/Edge) | Not documented |
| GitHub Actions CI added | Not added (M10) |
| Demo store: all fixture requirements met | Partial (5–6 items missing) |
| All assets in ASSETS.md with source + license | Partial (6 hashed images unrecorded) |
| Fork version audit against latest engine | Not done |
| `footer_layout` dead code resolved | Unresolved (M5) |

---

## 15. Git and Release Strategy

### 15.1 Branch relationship

`main` (`ca53a05`) is the initial scaffold commit. `001-storefront-foundation` is 17 commits ahead. `origin` is confirmed as `https://github.com/hesham0ali/react_theme_salla.git`. A standard `git merge` or rebase will work.

### 15.2 Recommended merge strategy

| Strategy | Recommendation |
|---|---|
| Feature branch to main | Squash-merge each spec phase after browser QA is signed off |
| Commit within a phase | Individual commits per task (current practice is correct) |
| Merge order | 001 first (foundation), then 002 (hero), then 003+004, then each Phase 6 block |
| CI gate | Add `.github/workflows/ci.yml` before first merge to main (M10) |

### 15.3 Risks

- `main` contains only the Spec Kit scaffold; until 001 is merged, `main` does not represent a working theme
- Each feature branch may drift from main during the QA phase; rebase before merge
- The 11 forked components need a re-check against the latest engine version before submission

---

## 16. Decision Register

This section is authoritative. M1–M10 (owner decisions) supersede any conflicting recommendations elsewhere. D1–D9 (customization decisions) are retained and reconciled with M-series decisions below.

### M-series — Owner decisions

| ID | Decision | Status | Value / Resolution |
|---|---|---|---|
| **M1** | twilight.json correct metadata | **Partially resolved** | `name.en = "FORME"`, `name.ar = "فورم"`, `repository = "https://github.com/hesham0ali/react_theme_salla.git"` (confirmed from git remote). `author_email` and `support_url` **pending owner confirmation**. Do not invent values. |
| **M2** | Hero preview image + general imagery | **Decided** | Licensed fashion or product imagery without female figures, consistent with Constitution Principle VIII and original FORME visual identity. No specific style mandated; abstract, texture, or lifestyle-without-figures all acceptable. |
| **M3** | Marketplace screenshots | **Deferred to Phase 8** | Exact count, aspect ratio, and brand style to be confirmed at Phase 8 against official Salla submission requirements. Do not spec screenshots now. |
| **M4** | NA1 backward compatibility | **Decided** | Keep existing `products` entity picker and add new conditional source dropdown alongside it (backward-compatible). Aligns with D2b. |
| **M5** | `footer_layout` dead code | **Decision required** | (a) Add `footer_layout` to twilight.json and implement footer layout variants if at least two distinct and verified layouts are achievable; preserve existing default. (b) If layout variants are not feasible or low-value, remove dead code from `Footer.tsx`. Owner must decide before Phase 2. |
| **M6** | `product:list-page` registry key verification | **Decided** | Verify against engine documentation or source before relying on this key for collection-page implementation. Do not defer to an unrelated engine upgrade. Verification occurs in Phase 0. |
| **M7** | Social Gallery block | **Decided** | Use merchant-managed images with optional links. No Instagram API integration. The Social Gallery block is built as a static configurable image gallery (Phase 6, lowest priority). |
| **M8** | Account pages styling | **Decided** | CSS and token-based styling only, preserving native Salla account functionality. No full route fork for account sub-pages. |
| **M9** | Phase ordering: core commerce vs. homepage blocks | **Decided** | Core commerce pages (Phase 5) before remaining homepage blocks (Phase 6). Exception: Phase 6 blocks proceed independently of Phase 5 audit sub-tasks; they do not share files. |
| **M10** | GitHub Actions CI | **Decided** | Add minimal `.github/workflows/ci.yml` running `pnpm test`, `pnpm typecheck`, `pnpm build`, and `pnpm check:manifest` before the first merge to `main`. No production deployment at this stage. |

### D-series — Customization decisions (reconciled)

| ID | Decision | Recommendation | M-series reconciliation |
|---|---|---|---|
| D1 | G1 dark mode — independent of or tied to topnav/footer? | **Independent (b)** — keep topnav/footer dark controls separate | No conflict |
| D2 | NA1 — keep entity picker alongside new source dropdown? | **Keep both (b)** — backward-compatible | Aligns with M4 |
| D3 | G2 border radius — named dropdown or number input? | **Named dropdown (a)** — prevents invalid values | No conflict |
| D4 | G3 section spacing — global or FORME blocks only? | **Global (a)** — simpler CSS approach | No conflict |
| D5 | P2 settings — before or after Marketplace submission? | **After submission (b)** — P2 is deferred to Phase 8+ | No conflict |
| D6 | SBC section_bg — two-option dropdown or color picker? | **Two-option dropdown (a)** — prevents palette inconsistency | No conflict |
| D7 | HE2 hero height — named dropdown or vh number input? | **Named dropdown (a)** — prevents invalid vh values | No conflict |
| D8 | PS1 ProductsSlider fix — Phase B or separate phase? | **Phase 3F with New Arrivals (a)** — identical code pattern | No conflict |
| D9 | Blog background — replace or add alongside existing field? | **Add alongside (b)** — backward-compatible | No conflict; Blog background is a low-priority item not in Phase 2/3 scope |
| *(new)* | M5 footer_layout | **Pending owner decision** | Replaces original audit's silence on this item |

---

## 17. First Execution Batch

**Before any implementation, resolve this prerequisite:**

Owner must confirm:
1. `author_email` for `twilight.json`
2. `support_url` for `twilight.json`
3. M5 decision: add `footer_layout` as a real setting, or remove dead code

**Once prerequisites are resolved, the first execution batch is:**

### Batch 1 (can start immediately, no owner confirmation needed):

1. **Phase 0 — Spec maintenance** (documentation subagent; no code)
   - Update `specs/002-hero-block/spec.md` for H011–H016
   - Remove phantom entries from `specs/001-storefront-foundation/data-model.md` and `plan.md`
   - Create `specs/003-shop-by-category/plan.md` and `specs/004-product-carousel/plan.md`
   - Add hero preview image task to `specs/002-hero-block/tasks.md`
   - Verify `product:list-page` registry key (Phase 0 M6 item)

2. **Phase 1D — Baseline QA contradiction resolution** (QA agent)
   - Re-run EN 390 px hamburger test to produce authoritative JSON
   - Verify mega menu renders in demo store with `header_layout: default`

### Batch 2 (requires M1 owner confirmation):

3. **Phase 1A — twilight.json metadata fix** (parent agent; single file)
   - Apply confirmed `name.en`, `name.ar`, `repository`, `author_email`, `support_url`
   - Verify `pnpm check:manifest` 0 errors after change

### Batch 3 (after Batch 1 and 2, plus demo store fixture setup and imagery sourcing):

4. **Phase 2 — Global customization infrastructure** (parent agent; sequential)

Do not start Batch 3 until Batches 1 and 2 are complete and the demo store fixtures are configured.

---

## Appendix A: Specification File References

| Document | Purpose |
|---|---|
| `specs/001-storefront-foundation/spec.md` | Full Foundation requirements (US1–US6, FR-001–FR-035) |
| `specs/001-storefront-foundation/tasks.md` | 71 Foundation tasks with status (65 complete, 6 open) |
| `specs/002-hero-block/spec.md` | Hero block AC-01–AC-16 (needs H011–H016 update per Phase 0) |
| `specs/002-hero-block/manual-qa.md` | HQ01–HQ45 manual QA checklist (all open) |
| `specs/003-shop-by-category/spec.md` | SBC acceptance criteria and task list |
| `specs/004-product-carousel/spec.md` | NewArrivals acceptance criteria and task list |
| `docs/merchant-customization-audit.md` | Full 24-setting customization proposal (planning only; §8 is authoritative) |
| `.specify/memory/constitution.md` | Project principles I–IX; Development Workflow |
| `FORKS.md` | 13 forked engine components with base versions and diff procedure |
| `ASSETS.md` | Asset inventory with licensing status |
| `CODEX_HANDOFF.md` | Session 3 handoff; open items; build baselines |

---

*This document is planning-only. No implementation is authorized until the owner reviews and approves the roadmap and resolves the decisions in §16.*

*Original six-agent audit produced 2026-12-05. Revised 2026-12-05 (Revision 1) with corrected baseline, Phase 0–8 roadmap, M1–M10 decision register, and explicit merchant customization scope classification.*
