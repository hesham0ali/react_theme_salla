# FORME — Daily Development Plan

**Date:** 2026-12-08 (updated session 20 — Spec 013 Discovery + Technical Backlog registration)
**Starting checkpoint:** `482f89b` — 1344 tests (88 files)

> **Technical Backlog:** `docs/FORME-TECHNICAL-BACKLOG.md` — review at session start and end.

---

## Yesterday's Accomplishments (2026-12-07)

| Item | Result |
|---|---|
| 012 planning artifacts created | spec.md, plan.md, tasks.md, contracts, quickstart, analysis |
| 012 Phase 2: CategoryHeader | ✅ `CategoryHeader.tsx` — 3 layouts (banner/compact/text), dvh support, focal, overlay, scheme |
| twilight.json | +10 PLP Category Header settings |
| Tests | +18 new CategoryHeader tests → **1292 / 1292** |
| `pnpm typecheck` / `pnpm build` / `pnpm check:manifest` | All pass |
| Session 15 commit pushed | `8165388` |

---

## Unfinished Work Carried Forward

| Item | Source | Status |
|---|---|---|
| 012 tasks.md Phase 1–2 marks | spec tasks.md | All items still `[ ]` — documentation update needed |
| 012 Phase 3: Product Grid & Density | spec 012 | Not started |
| 012 Phase 4: SubcatNav | spec 012 | Not started |
| 012 Phase 5: FilterChips | spec 012 | ✅ COMPLETE (session 19) — architecture audit + 2 defects fixed |
| 012 Phase 6: Integration + Token Migration | spec 012 | ✅ COMPLETE (session 19) — T049–T052 |
| Browser QA (all specs) | Multiple | Requires `pnpm dev` — developer must start |

---

## Today's Primary Objective

**Complete spec 012 Phase 3: Product Grid & Density**

This phase adds merchant control over the PLP product grid (column counts on desktop/tablet/mobile, density toggle, optional list view) — the most visible PLP improvement after the CategoryHeader. It is self-contained and does not depend on Phase 4 or 5.

---

## Mandatory Tasks

### Batch 1 — Documentation fix (5 min)

**Task:** Update `specs/012-plp-category-pages/tasks.md` to mark Phase 1–2 tasks complete.
- Mark T001–T025 as `[x]` based on verified CODEX_HANDOFF.md evidence and direct file inspection.
- No application code change.

**Acceptance criteria:** `tasks.md` reflects the actual state of the codebase.

---

### Batch 2 — 012 Phase 3: Product Grid & Density (T026–T034)

**Scope (from spec 012 tasks.md):**

**Step 1 — twilight.json** (T026–T028):
- Add `plp_desktop_columns` dropdown: 2/3/4(default)/5
- Add `plp_tablet_columns` dropdown: 1/2(default)/3
- Add `plp_mobile_columns` dropdown: 1/2(default)
- Add `plp_show_density_controls` boolean (default: false)
- Add `plp_enable_list_view` boolean (default: false)
- Run `pnpm check:manifest` → 0 errors

**Step 2 — product-list.scss** (T029):
- Replace fixed `grid-template-columns` with CSS var approach:
  - `repeat(var(--plp-cols-desktop, 4), minmax(0, 1fr))`
  - `@media (max-width: 1023px): repeat(var(--plp-cols-tablet, 2), ...)`
  - `@media (max-width: 767px): repeat(var(--plp-cols-mobile, 2), ...)`
- Preserve `s-products-list-cols-5` override rule

**Step 3 — ProductListPage.tsx** (T030–T033):
- Derive `plpColsDesktop`, `plpColsTablet`, `plpColsMobile` from `themeSettings`
- Apply inline style `{ '--plp-cols-desktop': X, '--plp-cols-tablet': Y, '--plp-cols-mobile': Z }` on grid wrapper
- Add density controls to CatalogToolbar (comfortable/compact buttons + localStorage persistence)
- Add list view button conditionally when `plp_enable_list_view: true`

**Step 4 — Tests** (T034):
- Create/update `tests/components/product/ProductListPage.test.tsx`
- +10 tests: columns applied as CSS vars, unset = backward-compat defaults, density controls visible/hidden, list view button conditional

**Acceptance criteria:**
- `pnpm test` ≥ 1302 passing
- `pnpm typecheck` 0 errors
- `pnpm check:manifest` 0 errors
- Phase 3 checkpoint commit on `001-storefront-foundation`

---

### Batch 3 — 012 Phase 4: SubcatNav (T035–T042) — if Batch 2 completes before end of session

**Scope:** Create `SubcatNav.tsx`, add 7 settings to twilight.json, add subcats CSS rules to product-list.scss, integrate into ProductListPage.tsx, +12 tests.

**Acceptance criteria:**
- `pnpm test` ≥ 1314 passing
- `pnpm typecheck` 0 errors
- `pnpm check:manifest` 0 errors
- Phase 4 checkpoint commit

---

## Optional Stretch Tasks

| Task | Effort | Value |
|---|---|---|
| 012 Phase 5: FilterChips | ~1.5h | High — completes the main PLP feature set |
| Mark 012 tasks.md Phase 1–2 as complete | 5 min | Documentation hygiene |
| Update CODEX_HANDOFF.md after each phase | 10 min | Session continuity |

---

## Recommended Execution Order

1. Update `specs/012-plp-category-pages/tasks.md` to mark Phase 1–2 complete (5 min)
2. Implement 012 Phase 3 steps 1–4 (twilight.json → SCSS → component → tests)
3. Checkpoint commit after Phase 3
4. If time allows: start 012 Phase 4 (SubcatNav)
5. Update CODEX_HANDOFF.md at end of session

---

## Stop Conditions

- After completing Phase 3 and committing: **stop if time is limited**.
- After completing Phase 4 and committing: **stop if Phase 5 would not complete in the same session**.
- Never leave `twilight.json` in an inconsistent state between sessions.
- Never leave failing tests at session end.

---

## Expected End-of-Day Checkpoint

**Minimum (Phase 3 only):** `1302+` tests, 5 new PLP Grid settings in twilight.json, CSS var approach for PLP grid, density controls in CatalogToolbar.

**Target (Phase 3 + Phase 4):** `1314+` tests, `SubcatNav.tsx` created, 12 new settings total (Phases 3+4), subcats integrated into ProductListPage.

**Stretch (Phases 3–5):** `1324+` tests, `FilterChips.tsx` created, 15 new settings, full PLP feature set automated-tested.

---

## Notes for Next Session

- After spec 012 Phases 3–6 are complete, the project moves to:
  1. Remaining homepage blocks: Promotional Tiles (spec 013), Newsletter (spec 014), Social Gallery (spec 015)
  2. Browser QA for all 92 outstanding items (requires developer to run `pnpm dev`)
  3. Marketplace preparation: metadata fix (M1), imagery (M2), screenshots (M3)
