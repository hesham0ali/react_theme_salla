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

Initially run 2026-12-05 at commit `52d1231`, then repeated after the interrupted
Storefront Foundation QA recovery and footer contrast fix.

| Command | Exit | Result |
|---|---|---|
| `pnpm build` | 0 | Client and SSR production bundles built successfully. The build reports 14 documented `twilight:best-practices` warnings and no build error. |
| `pnpm typecheck` | 0 | `tsc --noEmit`, no errors. |
| `pnpm test` | 0 | **74 test files, 852 tests passed** (13.68 s). +6 files, +217 tests vs baseline. |
| `pnpm check:manifest` | 0 | 0 errors / 0 warnings. |

Net test growth: 6 new test files, 217 new tests. All 852 pass with no regressions. The final
test added during recovery compiles the footer SCSS and protects the full-opacity
`--forme-muted` caption treatment.

The 14 build warnings are the starter's 11 previously recorded warnings plus three
`no-manual-dom` warnings in `ThemeLayout.tsx:169,170,172`. They are not caused by the footer fix,
but the three ThemeLayout warnings remain Foundation technical debt for a future supported-engine
cleanup. The unrelated missing-source sourcemap messages come from installed Salla component
packages and do not fail the suite.
