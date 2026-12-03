# Contract: FORME design tokens

Ported from the reference (`../react_theme_salla/src/theme.js`, `src/styles.css`); computed by
`app/lib/formePalette.ts`, rendered by `FormeTokens` as one `<style>` with `:root{…}`.

## Presets (base colours from the reference)

| id | bg | surface | text | muted | accent | onAccent |
|---|---|---|---|---|---|---|
| monochrome | #FFFFFF | #F3F3F3 | #171717 | #666666 | #111111 | #FFFFFF |
| forest | #FFFFFF | #E8EDE7 | #17251C | #59675C | #24683E | #FFFFFF |
| luxury | #F8F5EF | #E9E2D8 | #2A231D | #665B50 | #755437 | #FFFFFF |
| ocean | #FFFFFF | #E7EFF6 | #172B40 | #506779 | #176799 | #FFFFFF |
| bloom | #FFF8FA | #F4E4ED | #351F32 | #775B70 | #A02C64 | #FFFFFF |
| olive (default) | #F7F6F2 | #EEEDE9 | #171717 | #5B5B52 | #565A42 | #FFFFFF |

## Six reference tokens → five editable colours + derived values

| Reference token | Merchant control (`forme_palette = custom`) | Resolved |
|---|---|---|
| `bg` | `forme_color_background` | as entered (validated `#RRGGBB`), else olive `#F7F6F2` |
| `surface` | `forme_color_surface` | as entered, else olive `#EEEDE9` |
| `text` | `forme_color_text` | `ensure(text, [bg, surface], 4.5)` |
| `muted` | `forme_color_muted` | `ensure(muted, [bg, surface], 4.5)` |
| `accent` | `forme_color_accent` (only with `forme_accent_source = palette`) | `palette` (default): preset accent or entered colour; `store`: `theme.color.primary` |
| `onAccent` | none — derived | `ensure('#FFFFFF', [accent], 4.5)` (moves toward black until it passes) |

With a preset, all six come from the preset table, except `accent` with source `store`.

Derived from the six (light scheme, reference `buildTheme`):

| Token | Formula |
|---|---|
| `alt` | `surface` |
| `accent-hover` | `mix(accent, onAccent is light ? black : white, 0.16)` |
| `accent-text` | `ensure(accent, [bg, surface], 4.5)` |
| `focus` | `ensure(accent, [bg, surface], 3)` |
| `sale` / `on-sale` | `ensure(#9C3F2A, [bg, surface], 4.5)` / `ensure(#FFFFFF, [sale], 4.5)` |
| `error` | `ensure(#A3321F, [bg, surface], 4.5)` |

Dark scheme: `bg` = the darker of `text`/`bg`, mixed toward black until luminance ≤ 0.045;
`text` = `ensure(the lighter of text/bg, [bg], 7)`; `alt` = `mix(bg, text, 0.07)`;
`muted` = `ensure(mix(text, bg, 0.3), [bg, alt], 4.5)`; `accent` = accent if ≥ 3:1 on dark
`bg`, else `ensure(accent, [bg, alt], 3)`; `on-accent`, `accent-hover`, `accent-text`
(`mix(accent, text, 0.35)` ensured 4.5), `focus`, `sale` (`mix(#9C3F2A, white, 0.45)`),
`on-sale`, `error` (`#F08A75`) with the same targets.

## Layer 1: scheme tokens (computed)

`--forme-l-{bg,alt,text,muted,accent,accent-hover,on-accent,accent-text,focus,sale,on-sale,error}`
and the same set as `--forme-d-*`, with the contrast invariants in
[data-model.md](../data-model.md). Values are always `#RRGGBB`.

When `forme_accent_source = palette` (default), also `--color-primary`, `--color-primary-dark`,
`--color-primary-light`, `--color-primary-reverse` (engine tokens) set to the accent family.

## Layer 2: semantic tokens (SCSS, static)

On `:root, .forme-scheme-light` → light values; on `.forme-scheme-dark` → dark values:
`--forme-bg`, `--forme-alt`, `--forme-text`, `--forme-muted`, `--forme-accent`,
`--forme-accent-hover`, `--forme-on-accent`, `--forme-accent-text`, `--forme-focus`,
`--forme-sale`, `--forme-on-sale`, `--forme-error`, `--forme-border` (mix of text and bg).

Scheme assignment:
- Announcement bar: `.forme-scheme-dark` when `announcement_is_dark !== false` and the ad has
  no merchant colours; merchant colours otherwise.
- Top bar: dark when `topnav_is_dark`.
- Footer: dark when `footer_is_dark`.
- Everything else: light.

## Layer 3: components

Components reference only layer 2 tokens plus the type and spacing scale:
- Type scale (reference): display, h2, eyebrow (uppercase Latin, tracked), body, small,
  using `--font-main`.
- Spacing: `--forme-gutter`, `--forme-section`, max width 1440 px.
- Radius: 2 px (reference `--r`). `--s-radius` for web components stays a separate
  starter token; aligning it is a task-level design decision recorded in the design checklist.
- Focus: 2 px outline in `--forme-focus` with offset, on every interactive element.
- Motion: durations and easing from the reference, only inside
  `@media (prefers-reduced-motion: no-preference)`.
