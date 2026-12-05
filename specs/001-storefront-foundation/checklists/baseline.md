# Baseline: unchanged starter (T001)

Run 2026-12-03 by the agent on the developer's machine, before any FORME code, at commit
`6ded982`. Node v22.21.0, pnpm 11.20.0, engine `@salla.sa/twilight-theme-engine` 1.0.228.

| Command | Exit | Result |
|---|---|---|
| `pnpm build` | 0 | Built in 3.8 s (11.5 s wall). Generates `app/routeTree.gen.ts`. |
| `pnpm typecheck` | 0 | `tsc --noEmit`, no errors. |
| `pnpm test` | 0 | 68 test files, 635 tests passed (12.1 s). |
| `pnpm check:manifest` | not run | `twilight.json` unchanged in T001–T009; first required at T012. |

## Build warnings (twilight:best-practices, 11, all pre-existing starter code)

| Rule | Location |
|---|---|
| no-deep-component-import | `app/components/cart/CartItem.tsx:8`, `app/components/product/AddToCartForm.tsx:22` |
| no-manual-dom | `app/components/product/ProductMetadata.tsx:51, 73` |
| no-manual-dom | `app/components/layout/MobileBottomBar.tsx:69, 72, 73, 132, 133` |
| no-manual-dom | `app/hooks/useStaggeredRows.ts:55, 59` |

The linter does **not** flag the DOM mutation in `app/components/product/ProductCard.tsx`
(`setAttribute`, inline `style.display`, `MutationObserver`) that research R7 identified; T022
removes it. `AddToCartForm.tsx` and `MobileBottomBar.tsx` are touched by later FORME tasks; the
warnings there are pre-existing and are not introduced by this feature.

## Size reference (for later comparison, not a Salla measurement)

- `dist/client`: 2.3 MB on disk; all client JS concatenated and gzipped: 438 KB; client CSS
  gzipped: 73 KB.
- Salla's review limit for public themes is stated as 1 MB without defining how it is measured
  (research, review requirements). How Salla measures it must be confirmed before the
  release gate; these numbers only track change.

## T068 comparison

Run 2026-12-05 by the agent at commit `52d1231`, after all FORME implementation
(T001–T067; T068 = this record).

| Command | Exit | Result |
|---|---|---|
| `pnpm build` | not run | Needs `pnpm dev` to generate `app/routeTree.gen.ts` first; ask the developer. |
| `pnpm typecheck` | not run | Requires `app/routeTree.gen.ts`; ask the developer. |
| `pnpm test` | 0 | **74 test files, 851 tests passed** (13.1 s). +6 files, +216 tests vs baseline. |
| `pnpm check:manifest` | 0 | 0 errors / 0 warnings. |

Net test growth: 6 new test files, 216 new tests. All 851 pass with no regressions.

`pnpm build` and `pnpm typecheck` require the developer to run `pnpm dev` once to generate
`app/routeTree.gen.ts`. Record their results here when available.
