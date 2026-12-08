# FORME — Technical Backlog

**Created:** 2026-12-08  
**Branch:** `001-storefront-foundation`  
**Baseline commit:** `482f89b` — 1344 tests (88 files)

> **Daily workflow rule:** Review this backlog at the start and end of every development session.
> Never remove an unresolved item without supporting evidence or an explicit owner decision.
> Record the resolution date and reason in the **Resolution** column, then move the item to
> the closed section at the bottom of the relevant group.

---

## Group A — Verification Deferrals

Items blocked on external tools or environment access. These are **deferred**, not waived.

| ID  | Item | Blocked on | Status |
|-----|------|-----------|--------|
| **VD-01** | Independent Codex review of spec 012 (Phases 1–6) | Codex usage limit reached 2026-12-08 | **DEFERRED** — Codex must be re-run when quota resets. This is a formal acceptance gate, not an optional check. |
| **VD-02** | FilterChips (`useAppliedFilters`) SDK event round-trip test | Requires live Salla SDK in browser (`pnpm dev`) | **DEFERRED** — `getSallaSDK()?.event.dispatch('salla-filters::changed')` path is not covered by unit tests. |
| **VD-03** | FilterChips chip removal → `useAppliedFilters` sync verification | Requires live Salla SDK | **DEFERRED** — Architecture was refactored in Phase 6 (commit `482f89b`) but only testable in a running store. |

---

## Group B — Browser QA Backlog

**All 144+ browser scenarios remain NOT RUN.** No scenario has been marked PASS based solely
on source review or automated tests. Requires the developer to start `pnpm dev` and open the
storefront at `http://localhost:5173/{storefront-id}`.

> See `docs/qa/browser-qa/QA-MASTER-REPORT.md` for the full scenario inventory and
> `docs/qa/browser-qa/QA-CHECKLIST.md` for the per-scenario checklists. Do not duplicate
> scenario text here.

### B1 — PLP / Category Pages (Spec 012 Phase 7)

| Task | Scenario | Priority |
|------|----------|----------|
| T053 | CategoryHeader: banner / compact / text mode renders in browser | P1 |
| T054 | ProductGrid: desktop/tablet/mobile column counts apply via CSS vars | P1 |
| T055 | Density controls: comfortable / compact toggle persists in localStorage | P1 |
| T056 | SubcatNav: pills / circles / squares / text mode and scroll | P1 |
| T057 | FilterChips: live SDK filter dispatch and chip removal | P1 |
| T058 | Carry-forward from 010/011: Hero settings in browser (font size, height, text colour) | P2 |
| T059 | Carry-forward from 010/011: ShopByCategory settings in browser | P2 |
| T060 | Carry-forward from 010/011: NewArrivals settings in browser | P2 |
| T061 | Carry-forward from 010/011: Merchant theme editor live preview | P2 |
| T062 | Carry-forward from 010/011: Quickstart flow in a fresh store | P2 |

### B2 — Foundation (Spec 001) — 6 items

T044, T050, T055, T060, T064, T069. See `docs/qa/browser-qa/QA-CHECKLIST.md`.

### B3 — Hero (Spec 002) — 45 items

HQ01–HQ45. See checklist.

### B4 — Shop by Category (Spec 003) — 7 items

S008–S014.

### B5 — New Arrivals (Spec 004) — 7 items

P010–P016.

### B6 — FAQ (Spec 005) — 15 items

FA-QA01–FA-QA15.

### B7 — Perks (Spec 006) — 12 items

PK-QA01–PK-QA12.

### B8 — Story (Spec 007) — 14 items

ST-QA01–ST-QA14.

### B9 — Reviews (Spec 008) — 12 items

RV-QA01–RV-QA12.

### B10 — Lookbook (Spec 009) — 16 items

LK-QA01–LK-QA16.

### B11 — Promotional Tiles (Spec 013) — 10 items

T031–T040. Requires `pnpm dev`.

**Browser QA total:** ≥ 164 scenarios NOT RUN.

### B11 technical risks — resolved in Phase 6

| Risk | Finding | Resolution |
|------|---------|-----------|
| LM-02: original aspect ratio | Was falling back silently to `3/4`. | Fixed: `--promo-ratio-desktop/mobile: auto` + `promo-section--ratio-original-d/m` class removes forced aspect-ratio. CLS on slow networks remains browser-dependent. |
| forme_animations kill-switch | `promo_carousel_autoplay` ignored global `forme_animations: false`. | Fixed: component now reads `useTwilight()` and gates autoplay the same way as NewArrivals. |
| Dual-render eager loading | Desktop-only grid clone had `loading="eager"` on hidden tile[0]. | Fixed: `forceLazy` prop passed to desktop clone — all images in that tree use `loading="lazy"`. |
| Dual-render autoplay timer | ScrollCarousel autoplay timer runs in `display:none` on desktop. | Harmless — `scrollBy` on hidden element is a no-op. Documented, not fixed. |
| Carousel controls independence | `.scroll-carousel__foot` (arrows) and `.carousel-dots` (pagination) are separate DOM nodes. Hiding one does not affect the other. | Confirmed correct — no defect. |
| Tablet responsiveness | Tablet inherits desktop grid per spec; no usability defect for 2–4 columns at 640–1023px. | Confirmed acceptable — approved behavior. |

---

## Group C — Demo Store Fixtures

These are prerequisites for any browser QA session. All must be set up in the merchant dashboard before QA begins.

| ID  | Fixture | Action required | Status |
|-----|---------|----------------|--------|
| **DS-01** | Active announcement bars (currently 0) | Add ≥ 2 announcements in merchant dashboard | **OPEN** |
| **DS-02** | Tax number | Add in store settings | **OPEN** |
| **DS-03** | Pre-order product | Create one product with pre-order enabled | **OPEN** |
| **DS-04** | Booking product | Create one bookable product | **OPEN** |
| **DS-05** | Product with no image | Create one product with no images | **OPEN** |
| **DS-06** | Menu item with image | Add a menu item that includes an image via dashboard | **OPEN** |
| **DS-07** | Logo image | Upload a FORME-compatible test logo (no female figures) | **OPEN** |
| **DS-08** | Category with subcategories | Ensure at least one category has visible subcategories for SubcatNav T056 | **OPEN** |
| **DS-09** | Category with filterable products | Ensure at least one category has filter-eligible products for FilterChips T057 | **OPEN** |

---

## Group D — Merchant Editor Verification

These items require the Salla theme editor (`http://localhost:5173/__twilight/editor`) to be running.

| ID  | Item | Spec | Status |
|-----|------|------|--------|
| **ME-01** | All 70 `twilight.json` settings render in editor without errors | All | **NOT RUN** |
| **ME-02** | Setting changes in editor produce visible live-preview updates | 010 | **NOT RUN** |
| **ME-03** | PLP Category Header: banner / compact / text mode preview | 012 | **NOT RUN** |
| **ME-04** | PLP Grid: column count changes reflect in preview | 012 | **NOT RUN** |
| **ME-05** | Hero per-slide settings render correctly in editor | 011 | **NOT RUN** |
| **ME-06** | Setting counts in editor match twilight.json count (70 real settings) | 010/011/012 | **NOT RUN** |

---

## Group E — Unresolved Owner / Customization Decisions

These are open items in `docs/FORME-DECISIONS.md`. Listed here for daily visibility.

| Decision ID | Topic | Urgency | Owner |
|------------|-------|---------|-------|
| **M1** | `twilight.json` correct metadata: `name`, `repository`, `author_email` | **Hard blocker for Marketplace submission** | Project owner |
| **M5** | `footer_layout` dead code in `Footer.tsx`: add variant or remove dead code | Before Phase 7 integration | Project owner |

> See `docs/FORME-DECISIONS.md` for the full decision register including resolved items.

---

## Group F — Remaining Homepage Blocks

| ID  | Block | Spec | Priority | Notes |
|-----|-------|------|----------|-------|
| **HB-01** | Promotional Tiles | 013 — Phases 1–6 ✅ COMPLETE (commit to follow) | P3 | Phases 7–9 pending (translations + browser QA) |
| **HB-02** | Newsletter Signup | 014 (new) | P3-P4 | Salla email integration; fashion-critical |
| **HB-03** | Social Gallery | 015 (new — M7 decision: static images, no Instagram API) | P5 | Merchant-managed static image gallery |

---

## Group G — Remaining Storefront Pages

| ID  | Page | Current State | Priority | Notes |
|-----|------|--------------|----------|-------|
| **SP-01** | Cart | Fork exists (`CartPage.tsx`, `CartItem.tsx`) | P4 | FORME fidelity verification against reference design |
| **SP-02** | Product Detail Page | Fork exists (`ProductPage.tsx`, `ProductDetails.tsx`, `ProductGallery.tsx`, `AddToCartForm.tsx`) | P4 | Reference comparison pending |
| **SP-03** | Search results | Engine-rendered, no FORME styling | P4 | CSS/token approach vs. fork TBD |
| **SP-04** | Brands listing | Engine-rendered, no FORME styling | P4 | CSS/token approach |
| **SP-05** | Account pages | Engine-rendered — M8 decision: CSS/token only | P4 | Tailwind token alignment |
| **SP-06** | Blog listing / detail | Engine-rendered, no FORME styling | P5 | Low priority |
| **SP-07** | Loyalty / Thank You | Engine-rendered | P5 | Lowest priority |

---

## Group H — Marketplace Submission Blockers

None of these items may be bypassed before first Marketplace submission.

| ID  | Blocker | Current State | Status |
|-----|---------|--------------|--------|
| **MP-01** | `twilight.json` → `name` | Still `"Salla React Draft"` | **OPEN (M1)** |
| **MP-02** | `twilight.json` → `author_email` | Still `"support@salla.sa"` | **OPEN (M1 — requires owner)** |
| **MP-03** | `twilight.json` → `repository` | Still `"https://github.com/SallaApp/theme-raed-react"` | **OPEN (M1)** |
| **MP-04** | Hero preview image contains female figure | Violates Constitution Principle VIII | **OPEN (M2)** |
| **MP-05** | Marketplace screenshots (minimum 4, licensed) | Not created | **OPEN (M3 — deferred to Phase 8)** |
| **MP-06** | GitHub Actions CI workflow | Not created — M10 decision | **OPEN** — Add `.github/workflows/ci.yml` before first merge to `main` |
| **MP-07** | Full browser QA completion | 0/154+ scenarios run | **OPEN** — Dependent on demo store fixtures and `pnpm dev` |

---

## Group I — Documentation and Count Discrepancies

| ID  | Discrepancy | File | Action |
|-----|------------|------|--------|
| **DC-01** | `FORME-PROJECT-STATUS.md` still shows commit `fe6140b` as latest; actual latest is `482f89b` | `docs/FORME-PROJECT-STATUS.md` | Update working-tree state and commit reference |
| **DC-02** | `FORME-PROJECT-STATUS.md` settings table still shows D10/D11/D12 as "Planned / Not yet" | `docs/FORME-PROJECT-STATUS.md` | Mark as Implemented (Phases 3–5 of 012 are done) |
| **DC-03** | `FORME-MASTER-PLAN.md` Revision 3 header still shows `1292 tests` and commit `8165388` as "latest commit" | `docs/FORME-MASTER-PLAN.md` | Update to `1344 tests`, commit `482f89b` |
| **DC-04** | `FORME-DAILY-PLAN.md` date and objectives still describe Phase 3 work | `docs/FORME-DAILY-PLAN.md` | Update to reflect session 20 (Spec 013 Discovery) |
| **DC-05** | Build warning: `client shared-home chunk > 500 kB` | `QA-MASTER-REPORT.md` | Investigate and resolve before Marketplace submission |
| **DC-06** | Build warning: 14 Twilight best-practice warnings | Build output | Review and resolve each warning |
| **DC-07** | `twilight.json` real setting count: docs say 67, Phase 6 memory says 70 | `twilight.json` / MEMORY | Recount and reconcile; commit `482f89b` total should be 70 (67 previous + 3 FilterChips) |

---

## Group J — Architecture and Technical Risks

| ID  | Risk | Severity | Mitigation |
|-----|------|---------|-----------|
| **AR-01** | FilterChips: `getSallaSDK()?.event.dispatch('salla-filters::changed')` — SDK event name may change | Medium | Verify against Salla SDK changelog on each engine upgrade |
| **AR-02** | 14 engine forks in `FORKS.md` — each engine upgrade may leave forks behind | Medium | Review FORKS.md after every `@salla.sa/twilight-theme-engine` upgrade |
| **AR-03** | `client shared-home chunk > 500 kB` build warning | Medium | Audit lazy-loading of heavy home blocks; each block is imported in `router.tsx` eagerly |
| **AR-04** | `useAppliedFilters` behaviour not covered by unit tests | Low-Medium | Native integration path covered only by browser QA (VD-02, VD-03) |

---

## Closed Items (Resolved)

| ID  | Item | Resolution | Date |
|-----|------|-----------|------|
| — | spec 012 Phases 1–6 automated tests | Complete — 1344/1344 (commit `482f89b`) | 2026-12-08 |
| — | FilterChips architecture defects (3 defects) | Fixed in Phase 6 audit | 2026-12-08 |
| — | Token migration (bg-white → FORME tokens) | Complete (T049, Phase 6) | 2026-12-08 |
