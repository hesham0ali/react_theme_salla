
---

## Reference mapping (hesham0ali/shopify-salla-theme, 2026-12-05)

Compared against `public/assets/css/forme-theme.css` and `src/dc/Main/Main.view.tsx`.

### Token alignment

| Reference | Salla theme | Olive value | Status |
|---|---|---|---|
| `--color-bg` | `--forme-bg` | `#F7F6F2` | ✓ same |
| `--color-alt` | `--forme-alt` | `#EEEDE9` | ✓ same |
| `--color-text` | `--forme-text` | `#171717` | ✓ same |
| `--color-muted` | `--forme-muted` | `#5B5B52` | ✓ same |
| `--color-accent` | `--forme-accent` | `#565A42` | ✓ same |
| `--color-line` | `--forme-border` | `color-mix text 12%` | ✓ same formula |
| `--ease` | `--forme-ease` | `cubic-bezier(.2,.7,.1,1)` | ✓ same |
| `--r` | `--forme-radius` | `2px` | ✓ same |
| `--d-alt` | `--forme-alt` (dark) | `#262624` (ref) vs `#272726` (ours) | Minor delta |
| `--d-accent` | `--forme-accent` (dark) | `#8D9271` (ref) vs `#717460` (ours) | Different — formePalette gate G5 set ours |

### Header

| Feature | Reference | Salla theme | Status |
|---|---|---|---|
| Bar height | 76px desktop, 64px phone | Now 76px / 64px fixed | ✓ Implemented |
| Transparent state | Transparent + scrim over hero | `.site-header--over-hero` variant | ✓ CSS infrastructure |
| Nav link hover | Animated `::after` underline scaleX | Added | ✓ Implemented |
| Icon button size | 44×44px, 10% bg hover | Now 44×44px | ✓ Implemented |
| Icon stroke style | `stroke-width: 1.5; fill: none; round caps` | Now explicit | ✓ Implemented |
| Nav font | 14px / 500 / gap 6px / height 44px | Now matches | ✓ Implemented |
| Announcement height | 40px (38px phone) | Now enforced | ✓ Implemented |
| Announcement font | 12.5px, letter-spacing .04em | Now matches | ✓ Implemented |
| Drawer nav font | Display font 24px / 700 / border-b | Root links now 1.5rem / 700 | ✓ Implemented |
| Logo | Text wordmark or image | Merchant's image + name fallback | ✓ Correct for Salla |
| `is-solid` trigger | `scrollY > 60` | Same (our `scrollY > 4` for lite, sentinel for default) | Acceptable |
| Announcement side links | Help / stores / region | Not added — reference placeholder content | Intentional omission |
| Cart badge position | top: 5px; right: 3px | Bottom-center (not changed — needs live review) | Deferred |

### Footer

| Feature | Reference | Salla theme | Status |
|---|---|---|---|
| Watermark | Store name at 18.6cqw, 7% opacity | Added `store-footer__mark` | ✓ Implemented |
| Column headings | 12px uppercase .14em tracking 18px gap | Now matches | ✓ Implemented |
| Footer links | 15px, min-height 32px | Now matches | ✓ Implemented |
| Social circles | 44px border circles, hover bg | Now 44px + hover | ✓ Implemented |
| Colour scheme | `--color-bg/text` tokens | FORME tokens via `store-footer--light/dark` | ✓ Implemented |
| Region selector | `<select>` for language/region | Not added — `SallaLocalizationModal` handles it | Intentional omission |
| Payment pills | Dark pills (bg=text, color=bg) | `SallaPayments` ✓ | ✓ Engine handles |

### Mobile components (T048)

| Component | Change | Status |
|---|---|---|
| `mobile-bottom-bar.scss` | FORME tokens; active pill uses `--forme-accent` | ✓ |
| `mobile-account-sheet.scss` | FORME tokens; border, bg, text, accent | ✓ |
| `bottom-sheet.scss` | FORME tokens; handle, close, bg | ✓ |
| `mobile-page-title.scss` | FORME tokens; border, bg, text | ✓ |

### Not implemented from reference (intentional)

- Announcement side-links (help / stores / region) — reference placeholder content, no Salla equivalent
- Region `<select>` in footer — `SallaLocalizationModal` / `openStoreSwitcher` handles language/currency in Salla
- Featured category images in mobile drawer — requires a data source (not in Salla nav API)
- Theme customizer panel (`.tc`) — development tool only, not part of merchant-facing theme
- Cart badge repositioning — deferred; requires live browser check to verify `SallaCartSummary` inner markup

### Items without screenshots (browser not available)

No screenshots available. Developer browser evidence needed for:
- Header at desktop (1440px) and phone (390px), AR + EN, transparent state over hero
- Footer at desktop and phone, AR + EN, light + dark modes
- Drawer slide at 390px in both directions
