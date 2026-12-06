---
description: "Implementation plan for the FORME Benefits & Perks home block"
---

# Plan: FORME Benefits & Perks Block

**Feature**: `006-perks-block`  
**Spec**: `specs/006-perks-block/spec.md`  
**Branch**: `001-storefront-foundation`

---

## Extension point

**Home block registration** via `registerHomeComponents()` in `app/router.tsx`.

Docs confirmation: `AGENTS.md` §"Components and registry" — home blocks registered with
`registerHomeComponents({ ...DefaultHomeComponents, key: MyComponent })`. The block key is
`forme-perks`. The twilight.json `path` is `home.forme-perks`.

No engine fork required. No route file required. All content via twilight.json `collection`,
`text`, `url`, and `icon` field types.

---

## Project structure impact

### New files

| File | Purpose |
|---|---|
| `app/components/home/PerksBlock.tsx` | The Perks block component |
| `app/styles/04-components/_perks.scss` | Perks-specific CSS (strip, grid, perk item) |
| `specs/006-perks-block/spec.md` | Feature specification |
| `specs/006-perks-block/plan.md` | This document |
| `specs/006-perks-block/tasks.md` | Task list |
| `tests/components/home/PerksBlock.test.tsx` | Unit tests |

### Modified files

| File | Change |
|---|---|
| `twilight.json` | Add `forme-perks` component to `components` array |
| `app/router.tsx` | Register `'forme-perks': PerksBlock` + config |
| `app/styles/app.scss` | Add `@import './04-components/perks'` |
| `app/components/home/index.ts` | Export `PerksBlock` |
| `locales/ar.json` | Add `blocks.perks.aria` |
| `locales/en.json` | Add `blocks.perks.aria` |

---

## Component design: `PerksBlock.tsx`

```
PerksBlock(data)
├── data guard:  if (!data.items?.length) return null
├── colClass:    `perks--${Math.min(data.items.length, 4)}`
├── <section className="s-block--forme-perks" aria-label={t('blocks.perks.aria')}>
│     <div className="container">
│       <div className="perks-wrap">
│         <ul className={`perks ${colClass}`} role="list">
│           {items.map((item, i) => <PerkItem key={i} item={item} />)}
│         </ul>
│       </div>
│     </div>
│   </section>
```

### `PerkItem` (inline or extracted)

```
PerkItem({ item })
├── isLinked = Boolean(item.url)
├── inner =
│   <>
│     <span className="perk__i" aria-hidden="true">
│       <i className={item.icon || 'sicon-star'} />
│     </span>
│     <div className="perk__body">
│       <strong className="perk__title">{item.title}</strong>
│       {item.description && <span className="perk__desc">{item.description}</span>}
│     </div>
│   </>
├── <li className="perk">
│     {isLinked ? <a className="perk__inner" href={item.url}>{inner}</a>
│               :  <div className="perk__inner">{inner}</div>}
│   </li>
```

---

## CSS design: `_perks.scss`

```scss
// --- Section -----------------------------------------------------------------

.s-block--forme-perks {
  background: var(--forme-bg);
}

// --- Strip wrapper (bordered band) -------------------------------------------

.perks-wrap {
  border-top: 1px solid var(--forme-border);
  border-bottom: 1px solid var(--forme-border);
  padding-block: 44px;
}

// --- Grid (driven by .perks--{n} modifier) ------------------------------------

.perks {
  display: grid;
  gap: 20px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.perks--1 { grid-template-columns: 1fr; }
.perks--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.perks--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.perks--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

// --- Perk item ---------------------------------------------------------------

.perk__inner {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 16px;
  align-items: start;
  color: inherit;
  text-decoration: none;    // when it's an <a>
}

a.perk__inner:hover .perk__title {
  color: var(--forme-accent-text);
}

a.perk__inner:focus-visible {
  @include forme-focus-ring;
  border-radius: var(--forme-radius);
}

// --- Icon circle -------------------------------------------------------------

.perk__i {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--forme-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--forme-accent-text);
  font-size: 20px;
  flex: none;
}

// --- Text --------------------------------------------------------------------

.perk__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.perk__title {
  display: block;
  font-weight: 600;
  font-size: 15px;
}

.perk__desc {
  color: var(--forme-muted);
  font-size: 14px;
  line-height: 1.5;
}

// --- Tablet (≤ 1024px): 2-column cap -----------------------------------------

@media (max-width: 1024px) {
  .perks--3,
  .perks--4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 20px;
  }
}

// --- Mobile (≤ 640px): 1-column, icon stacks above text ---------------------

@media (max-width: 640px) {
  .perks-wrap {
    padding-block: 36px;
  }

  .perks--2,
  .perks--3,
  .perks--4 {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .perk__inner {
    grid-template-columns: 1fr;  // icon fills its row, text below
    gap: 10px;
  }

  .perk__i {
    width: 40px;
    height: 40px;
    font-size: 18px;
  }

  .perk__title {
    font-size: 14px;
  }

  .perk__desc {
    font-size: 13px;
  }
}
```

**Note on 5–8 items:** `.perks--4` handles 4-column layout. Items 5–8 use the same class
(the modifier is `Math.min(count, 4)`), so they simply wrap to a second row automatically.

---

## twilight.json component schema

```json
{
  "key": "<uuid>",
  "title": { "en": "Benefits & Perks", "ar": "مزايا وفوائد" },
  "icon": "sicon-award",
  "path": "home.forme-perks",
  "is_default": false,
  "fields": [
    {
      "type": "static",
      "format": "description",
      "id": "perks-desc",
      "value": "<div>شريط مزايا ثقة أفقي — أيقونة + عنوان + وصف اختياري لكل ميزة.</div>"
    },
    {
      "id": "items",
      "type": "collection",
      "format": "collection",
      "required": true,
      "minLength": 1,
      "maxLength": 8,
      "label": null,
      "item_label": "ميزة",
      "value": [
        { "items.icon": "sicon-truck", "items.title": "شحن مجاني", "items.description": "توصيل عادي مجاني للطلبات فوق 400 ر.س." },
        { "items.icon": "sicon-refresh-cw-01", "items.title": "استرجاع سهل", "items.description": "14 يومًا لاستبدال المنتجات المؤهلة أو استرجاعها." },
        { "items.icon": "sicon-shield-01", "items.title": "دفع آمن", "items.description": "مدفوعات مشفّرة بجميع الطرق الرئيسية." },
        { "items.icon": "sicon-headphone", "items.title": "دعم مخصص", "items.description": "فريق حقيقي طوال أيام الأسبوع عبر المحادثة أو البريد." }
      ],
      "fields": [
        {
          "type": "string",
          "icon": "sicon-star",
          "id": "items.icon",
          "label": "الأيقونة",
          "format": "icon",
          "required": true,
          "value": "sicon-star"
        },
        {
          "type": "string",
          "icon": "sicon-typography",
          "id": "items.title",
          "label": "العنوان",
          "format": "text",
          "required": true,
          "placeholder": "أدخل العنوان هنا...",
          "minLength": 1,
          "maxLength": 60
        },
        {
          "type": "string",
          "icon": "sicon-typography",
          "id": "items.description",
          "label": "الوصف (اختياري)",
          "format": "text",
          "required": false,
          "placeholder": "جملة وصفية قصيرة...",
          "minLength": 0,
          "maxLength": 120
        },
        {
          "type": "string",
          "icon": "sicon-link",
          "id": "items.url",
          "label": "الرابط (اختياري)",
          "format": "url",
          "required": false,
          "description": "الميزة كاملة تصبح رابطاً عند الملء. اتركه فارغاً لإبقائها غير قابلة للنقر."
        }
      ]
    }
  ]
}
```

> **UUID note:** Replace `<uuid>` with a real UUID when committing.

---

## Dependencies

| Dependency | Status | Notes |
|---|---|---|
| `@salla.sa/twilight-theme-engine` | Existing | No new engine API used |
| `useTranslation` hook | Existing | Used for `blocks.perks.aria` |
| `sicon-` icon font | Existing | Already loaded globally by the engine |
| `--forme-bg`, `--forme-alt`, `--forme-border`, `--forme-muted`, `--forme-accent-text` | Existing palette tokens | No new CSS variables needed |
| `--forme-radius`, `--forme-ease`, `forme-focus-ring` mixin | Existing | Used for linked perk focus ring |

---

## Edge cases

| Case | Handling |
|---|---|
| `items` empty or undefined | `return null` — block invisible |
| `items.icon` empty | Falls back to `sicon-star` |
| `items.title` empty | Renders empty `<strong>` — engine enforces `required: true`, minLength 1 |
| `items.description` empty | No `<span>` rendered |
| `items.url` empty | No `<a>` wrapper; perk is non-interactive |
| 5–8 items | `.perks--4` class applied; grid wraps to 2 rows on desktop |
| 1 item | `.perks--1`, single full-width perk |
| Long title (60 chars) | `text-wrap: pretty` via browser default; layout may push to 2 lines |
| Long description (120 chars) | Multi-line text; item height grows; grid row heights equalize via `align-items: start` |
| Multiple instances | Each manages its own item set independently |

---

## Testing strategy

### Unit tests (automated — `tests/components/home/PerksBlock.test.tsx`)

| Test ID | Description |
|---|---|
| PK-T01 | Renders null when `items` is undefined |
| PK-T02 | Renders null when `items` is empty |
| PK-T03 | Renders section when at least one item is present |
| PK-T04 | Section has `aria-label` attribute |
| PK-T05 | Renders correct number of `.perk` list items |
| PK-T06 | `.perks--1` class applied for 1 item |
| PK-T07 | `.perks--4` class applied for 4 items |
| PK-T08 | `.perks--4` class applied for 8 items (caps at 4) |
| PK-T09 | Icon renders with correct class when `items.icon` is set |
| PK-T10 | Fallback `sicon-star` renders when `items.icon` is empty |
| PK-T11 | Title renders inside `<strong>` |
| PK-T12 | Description renders when set |
| PK-T13 | Description not rendered when empty |
| PK-T14 | `<a>` wrapper present when `items.url` is set |
| PK-T15 | No `<a>` wrapper when `items.url` is absent |
| PK-T16 | Link `href` matches `items.url` |
| PK-T17 | `<ul role="list">` and `<li>` structure |
| PK-T18 | Perk icon has `aria-hidden="true"` |

### Browser / manual QA (developer must run `pnpm dev`)

| Task ID | Scenario | Viewport |
|---|---|---|
| PK-QA01 | 4 items: 4-column row, bordered strip, AR + EN | 1440px |
| PK-QA02 | 2 items: 2-column row | 1440px |
| PK-QA03 | 8 items: 2 rows × 4 cols | 1440px |
| PK-QA04 | Tablet: 2-column cap (3 and 4 items) | 768px |
| PK-QA05 | Mobile: 1-column, icon above text | 390px |
| PK-QA06 | Linked perk: `<a>` with correct href, hover color change | 1440px |
| PK-QA07 | Unlinked perk: no interactive element | 1440px |
| PK-QA08 | Icon circle: correct size, bg `--forme-alt`, icon color | 1440px |
| PK-QA09 | Empty items: block invisible | 1440px |
| PK-QA10 | Palette switch: border and icon colors update | 1440px |
| PK-QA11 | RTL: grid mirrors, icon on inline-start | 390px AR |
| PK-QA12 | Keyboard: Tab to linked perk, focus ring visible | 1440px |

---

## Git checkpoint strategy

| Checkpoint | Commit message |
|---|---|
| After spec + plan + tasks | `docs: 006 Benefits & Perks spec, plan, tasks` |
| After tests + component + SCSS | `feat: 006 PerksBlock component, SCSS, tests` |
| After twilight.json + router + locales | `feat: 006 register forme-perks, twilight.json, locales` |
| After verification | `chore: 006 Perks all tests pass, manifest clean` |

---

## Subagent delegation

| Work unit | Ownership | Constraint |
|---|---|---|
| `PerksBlock.tsx` + `_perks.scss` + tests | Dedicated subagent | Does not touch shared files |
| `twilight.json` component addition | Parent (Technical Lead) | Shared file — sequential edit only |
| `app/router.tsx` registration | Parent (Technical Lead) | Shared file |
| `locales/ar.json` + `locales/en.json` | Parent (Technical Lead) | Both files updated in same commit |
| `app/styles/app.scss` import | Parent (Technical Lead) | Shared file |
| `app/components/home/index.ts` export | Subagent (same as component) | — |
