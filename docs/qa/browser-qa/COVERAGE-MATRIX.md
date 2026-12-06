# FORME Browser QA Coverage Matrix

**Commit:** `5eebca0`  
**Execution:** Chrome headless through CDP against the running local Twilight storefront and editor

## Component coverage

| Area | Actual coverage | Result |
|---|---|---|
| Header / desktop navigation | Lite and Default layouts, AR/EN, 1440, sticky setting, visible menu links | PARTIAL — signed-in and full mega-menu keyboard scenario blocked |
| Mobile drawer / bottom bar | 320/390/430 baseline, open, focus entry, Escape, bottom-bar off + menu fallback | FAIL — focus restoration defect |
| Footer | AR/EN, 390/1440, dark and light, bottom bar enabled/disabled | PASS for executed states |
| Product cards / commerce | Simple, required-option, sold-out, notify, listing Quick Add, cart count/toast | FAIL — New Arrivals simple-card Quick Add |
| Global palettes | Six presets plus valid and invalid custom palette through editor | PASS |
| Hero | 17/45 PASS; 28 variants not run | PARTIAL |
| Shop by Category | 4 PASS, 1 FAIL, 2 not run | FAIL — mobile snap target |
| New Arrivals | 4 PASS, 2 FAIL, 1 not run | FAIL — Quick Add/skeleton |
| FAQ | 10 PASS, 5 not run | PARTIAL PASS |
| Benefits & Perks | 7 PASS, 5 not run | PARTIAL PASS |
| Story | 8 PASS, 6 not run | PARTIAL PASS |
| Customer Reviews | 7 PASS, 5 not run | PARTIAL PASS |
| Lookbook | 7 PASS, 1 FAIL, 2 blocked, 6 not run | FAIL — missing-product state |

## Responsive matrix

| Width | AR RTL | EN LTR | Horizontal page overflow | Representative evidence |
|---:|---|---|---|---|
| 320 | PASS | PASS | None | `phase-b-results.json`, `phase-c-detailed-results.json` |
| 390 | PASS | PASS | None | Baseline, component and a11y screenshots |
| 430 | PASS | PASS | None | `phase-b-results.json` |
| 768 | PASS | PASS | None | Phase B and D/E JSON |
| 1024 | PASS | PASS | None | Phase B and C JSON |
| 1280 | PASS | PASS | None | `phase-b-results.json` |
| 1440 | PASS | PASS | None | All phase folders |
| 1920 | PASS | PASS | None | Phase B and C JSON |

Off-screen children inside intended horizontal rails were excluded from page-overflow findings. The page root remained equal to the viewport in all 16 baseline language/width combinations.

## Palette and mode coverage

| Configuration | Editor persistence | Storefront tokens/layout | Status |
|---|---|---|---|
| monochrome | Saved | Verified | PASS |
| forest | Saved | Verified | PASS |
| luxury | Saved | Verified | PASS |
| ocean | Saved | Verified | PASS |
| bloom | Saved | Verified | PASS |
| olive | Saved | Verified | PASS |
| custom valid | Five values saved | Verified; no overflow | PASS |
| custom invalid background | Accepted by text field | Safe fallback tokens rendered | PASS with validation observation |
| dark footer | Saved | Verified at 390/1440 | PASS |
| light footer | Saved | Verified at 390 | PASS |

Evidence: `evidence/phase-f-integration/phase-f-settings-results.json` and palette/footer screenshots.

## Merchant customization

| Capability | Actual evidence | Status |
|---|---|---|
| Settings visible with meaningful labels | Global and component editor captures; Arabic labels/descriptions inspected | PASS for Arabic editor UI |
| Add/remove components | Perks, Story, Reviews and Lookbook added and later removed through editor | PASS |
| Valid values and persistence | Story focal point/copy/image, Reviews summary/copy, Lookbook image/copy/CTA | PASS |
| Invalid palette value | Invalid background produced safe computed fallback | PASS |
| Layout variants | Header Default/Lite, sticky, mobile fallback, footer dark/light | PASS for executed variants |
| Collection add/remove/reorder | Controls inspected, but item-level mutation was not completed | NOT RUN |
| Multiple independent instances | Not completed | NOT RUN |
| Product/category picker mutation | Existing category/product data rendered; Lookbook product selection not completed | BLOCKED/PARTIAL |
| Empty/missing state | Lookbook null product executed | FAIL |
| Long content / min-max limits | Not completed | NOT RUN |
| Restore after QA | Added blocks removed; global values semantically restored and verified | PASS |

The editor reserialized `twilight.preview.json`, so its byte checksum differs from the pre-audit checksum; the original 11 blocks and all mutated setting values were verified after restoration.

## Accessibility and performance

| Check | Result |
|---|---|
| Keyboard traversal / visible focus | PASS for sampled header, Hero, category and carousel controls |
| AX interactive accessible names | PASS — 0 unnamed interactive AX nodes in 1,385-node tree |
| FAQ Enter/Space and ARIA state | PASS |
| Lookbook Escape/focus restoration | PASS |
| Mobile drawer Escape/focus restoration | FAIL |
| Reduced motion | PASS for Hero, Lookbook and FAQ sampled behavior |
| 200% zoom simulation | PASS — 720 CSS px layout, visual viewport scale 2, no horizontal overflow |
| Touch targets | 24 px carousel dots meet WCAG 2.2 minimum; several 40×36 bottom controls are below the preferred 44×44 size |
| Image failures | 0 broken images after full-page traversal; 40/45 images marked lazy |
| Duplicate resources | None found in 250 resource entries |
| Console/hydration | FAIL — repeated warnings/error |
| Network | Three failed local page API fetches in final cross-cutting run |
| CLS | Low in baseline runs; maximum observed approximately 0.0033 |
