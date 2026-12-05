# Contract: Theme settings (`twilight.json`)

Merchant-facing contract. Formats verified against the engine's manifest checker
(`twilight-check-manifest`, engine 1.0.228) and [docs] `guide/settings`. `pnpm check:manifest`
must pass after the change.

## New settings

Added to the top-level `settings` array, grouped under a new `static` / `title` heading
"FORME colours" with a `static` / `line` separator, following the starter's grouping pattern.
Labels follow the starter's convention (Arabic strings) — decision Q2; revisit only if Salla
documents bilingual setting labels.

| id | type | format | options / value | Merchant meaning |
|---|---|---|---|---|
| `forme_palette` | `items` | `dropdown-list` | `monochrome`, `forest`, `luxury`, `ocean`, `bloom`, `olive` (selected), `custom` | Palette for the whole store. |
| `forme_accent_source` | `items` | `dropdown-list` | `palette` (selected — decision Q1), `store` | Accent is the palette's own accent (default), or the store's dashboard primary colour when the merchant selects it. |
| `forme_color_background` | `string` | `color` | `#F7F6F2` (olive) | Custom palette only: page background. |
| `forme_color_surface` | `string` | `color` | `#EEEDE9` (olive) | Custom palette only: cards and alternate sections. |
| `forme_color_text` | `string` | `color` | `#171717` (olive) | Custom palette only: main text. |
| `forme_color_muted` | `string` | `color` | `#5B5B52` (olive) | Custom palette only: secondary text. |
| `forme_color_accent` | `string` | `color` | `#565A42` (olive) | Custom palette with accent source `palette`: accent. |

The colour defaults are the olive values (implemented in T012) instead of empty: a cleared or
invalid value still falls back to olive in code, and the editor's pickers start from a real colour.
| `announcement_is_dark` | `boolean` | `switch` | `true` | Announcement bars without their own colours use the dark scheme. |

There is no setting for the colour of text on the accent; it is derived for contrast
([design-tokens.md](design-tokens.md)).

Each custom colour's `description` states that it applies only when the palette is "Custom",
and that FORME adjusts text colours automatically to stay readable.

## Existing settings this feature must keep working

`header_layout`, `enable_more_menu`, `header_show_store_info`, `header_store_info_home_only`,
`header_is_sticky`, `topnav_is_dark`, `important_links`, `footer_is_dark`,
`product_card_layout`, `product_card_img_ratio`, `notify_when_available_in_card`,
`enable_add_product_toast`. No id, type, option value or default changes.

## Reading rules (code)

- Read through `useTwilight().theme.settings` / `useTheme().settings` as a plain object.
- Dropdowns: accept a string or `[{ value }]`; unknown values use the default.
- Booleans that default on: `!== false`.
- Colours: accept only `#RGB` / `#RRGGBB` (case-insensitive), normalised to `#RRGGBB`; anything
  else counts as empty. Merchant colour strings are never written to CSS unvalidated.
- Every new id is covered by a unit test for missing, malformed and valid values.
