---
description: "Feature specification for the FORME Benefits & Perks home block"
---

# Spec: FORME Benefits & Perks Block

**Feature**: `006-perks-block`  
**Block key**: `forme-perks`  
**Reference**: `hesham0ali/shopify-salla-theme` — `src/dc/Main/Main.view.tsx` `.perks-sec` section,
`public/assets/css/forme-theme.css` `.perks*` and `.perk*` rules.

---

## User Story

**US9 — Shoppers see the store's key trust signals at a glance**

As a shopper scrolling the homepage, I see a horizontal strip of icon-text pairs that communicate
the merchant's key benefits (shipping, returns, security, support). Each item shows a circle icon
and a short title with optional description. Items with a configured URL are clickable. The strip
is clean, borderlined, and inherits the active FORME palette without any per-block color settings.

**Acceptance criteria**

| ID | Criterion |
|---|---|
| AC-01 | On desktop (> 1024px) with N items (1–4), the strip displays N columns in a single row. For 5–8 items the grid wraps at 4 columns per row. |
| AC-02 | On tablet (≤ 1024px), the grid is capped at 2 columns regardless of item count. |
| AC-03 | On mobile (≤ 640px), the grid is 1 column; the icon stacks above the text for each item. |
| AC-04 | The strip has `border-top: 1px solid var(--forme-border)` and `border-bottom: 1px solid var(--forme-border)`, with `padding-block: 44px` desktop and `36px` mobile. |
| AC-05 | Each perk item shows a 48px circle (desktop) / 40px circle (mobile) icon container with background `--forme-alt` and icon color `--forme-accent-text`. |
| AC-06 | The icon inside the circle is rendered as `<i className={item.icon} aria-hidden="true" />` using the Salla `sicon-` icon font. The fallback icon when none is set is `sicon-star`. |
| AC-07 | The perk title is rendered as `<strong>` (15px, weight 600). |
| AC-08 | The perk description (optional) is rendered below the title as `<span>` (14px, `--forme-muted` color, line-height 1.5). If empty, no element is rendered. |
| AC-09 | When `items.url` is set for a perk, the entire perk inner content (icon + text) is wrapped in an `<a>` tag with the given href. When not set, there is no interactive wrapper. |
| AC-10 | The section element carries `aria-label={t('blocks.perks.aria')}`. |
| AC-11 | Each perk is an `<li>` inside a `<ul role="list">`. |
| AC-12 | If the merchant adds no items to the collection, the block renders nothing (returns `null`). |
| AC-13 | Multiple Perks block instances on the same homepage render independently with their own item sets. |
| AC-14 | The block inherits section background (`--forme-bg`) and all color tokens from the active palette. No per-block color fields are exposed. |
| AC-15 | In RTL (Arabic), the perk layout mirrors correctly: icon is on the inline-start side, text follows on inline-end. The 2-column grid in tablet is symmetric. |
| AC-16 | The block is verified in both `/ar` and `/en` routes, on 390px, 768px, and 1440px viewports. |

---

## Data model

### Source

A `collection` field in `twilight.json` named `items`, minLength 1, maxLength 8. Each item:

| Field id | format | Required | Description |
|---|---|---|---|
| `items.icon` | `icon` | Yes | Salla sicon- class name (e.g. `sicon-truck`). Fallback: `sicon-star` |
| `items.title` | `text` | Yes | Perk title (plain text, max 60 chars) |
| `items.description` | `text` | No | Supporting sentence (plain text, max 120 chars) |
| `items.url` | `url` | No | Optional link URL. When set the entire perk card becomes a link. |

### In component

The engine provides `data.items` as an array of objects with the `items.` prefix stripped.
The component renders `null` when `data.items` is empty or undefined.

---

## Layout

```
Desktop (> 1024px, 4 items):
┌──────────────────────────────────────────────────────────────────────┐
│ border-top                                                           │
│  [◎ icon]  Title       [◎ icon]  Title       [◎ icon]  ...          │
│  Desc text             Desc text             ...                     │
│ border-bottom                                                        │
└──────────────────────────────────────────────────────────────────────┘

Tablet (≤ 1024px):
┌──────────────────────────────────┐
│ [◎]  Title      [◎]  Title      │
│      Desc            Desc        │
│ [◎]  Title      [◎]  Title      │
│      Desc            Desc        │
└──────────────────────────────────┘

Mobile (≤ 640px):
┌─────────────────┐
│ [◎]              │
│ Title            │
│ Desc             │
│ ─────────────── │
│ [◎]              │
│ Title            │
└─────────────────┘
```

---

## Grid auto-column logic

| Item count | Desktop cols | Tablet cols | Mobile cols |
|---|---|---|---|
| 1 | 1 | 1 | 1 |
| 2 | 2 | 2 | 1 |
| 3 | 3 | 2 | 1 |
| 4 | 4 | 2 | 1 |
| 5–8 | 4 (wraps) | 2 | 1 |

The column count on desktop is `Math.min(items.length, 4)`. The CSS modifier class
`.perks--{n}` (where n = 1..4+) drives the `grid-template-columns` value.

---

## Locale keys (new)

| Key | Arabic | English |
|---|---|---|
| `blocks.perks.aria` | مزايا المتجر | Store benefits |

---

## twilight.json changes

Add one new entry to the `components` array:

```json
{
  "key": "<uuid>",
  "title": { "en": "Benefits & Perks", "ar": "مزايا وفوائد" },
  "icon": "sicon-award",
  "path": "home.forme-perks",
  "is_default": false,
  "fields": [ ... ]
}
```

No global settings changes. All fields are block-level only.

---

## Constitution check

| Principle | Assessment |
|---|---|
| I — Preserve engine behavior | ✅ Uses home block registration only. No engine forks. |
| II — Supported extension points only | ✅ `registerHomeComponents()` with key `forme-perks`. twilight.json `collection`, `text`, `url`, `icon` field types — documented. |
| III — Consistent FORME design | ✅ CSS inherits palette tokens. Layout and typography reproduce the reference design exactly. |
| IV — Real commerce, merchant content | ✅ All content via twilight.json collection fields. No hardcoded text except locale defaults. |
| V — Accessible and responsive | ✅ `<ul role="list">/<li>` list structure. `aria-label` on section. Optional `<a>` for linked perks. Responsive at 390/768/1024/1440px. |
| VI — Performance | ✅ No external dependencies. Pure CSS grid. No JS layout. `sicon-` font already loaded globally. |
| VII — Arabic RTL | ✅ Logical CSS properties throughout. Grid layout is symmetric in RTL. Both locale files updated together. |
| VIII — Licensed imagery | ✅ No imagery. `sicon-` font icons are part of the Salla platform. |
| IX — Marketplace requirements | ✅ No review-relevant features affected. |

---

## Acceptance testing matrix

| Scenario | Viewport | LTR/RTL | Expected |
|---|---|---|---|
| 4 items, default | 1440px | Both | 4-column row, bordered strip |
| 2 items | 1440px | Both | 2-column row |
| 8 items | 1440px | Both | 2 rows × 4 columns |
| Tablet, 4 items | 768px | Both | 2×2 grid |
| Mobile, 4 items | 390px | Both | 1-column stack, icon above text |
| Item with URL | 1440px | Both | Entire perk is `<a>`, keyboard-focusable |
| Item without URL | 1440px | Both | No interactive wrapper |
| `sicon-truck` icon | 1440px | Both | Icon visible inside circle |
| Fallback icon (none set) | 1440px | Both | `sicon-star` renders |
| Empty items | any | Both | Block not visible |
| Multiple instances | any | Both | Each has its own items |
| Palette switch | 1440px | Both | Border, icon bg, icon color update |
| Linked perk keyboard | 1440px | Both | Tab to link, Enter navigates |
