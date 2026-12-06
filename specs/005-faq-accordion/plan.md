---
description: "Implementation plan for the FORME FAQ Accordion home block"
---

# Plan: FORME FAQ Accordion Block

**Feature**: `005-faq-accordion`  
**Spec**: `specs/005-faq-accordion/spec.md`  
**Branch**: `001-storefront-foundation`

---

## Extension point

**Home block registration** via `registerHomeComponents()` in `app/router.tsx`.

Docs confirmation: `AGENTS.md` §"Components and registry" — home blocks are registered with
`registerHomeComponents({ ...DefaultHomeComponents, key: MyComponent })`. The block key is
`forme-faq`. The twilight.json `path` is `home.forme-faq`.

No engine fork required. No route file required. All content via twilight.json `collection`,
`text`, `textarea`, `url`, and `dropdown-list` field types.

---

## Project structure impact

### New files

| File | Purpose |
|---|---|
| `app/components/home/FaqBlock.tsx` | The FAQ block component |
| `app/styles/04-components/_faq.scss` | FAQ-specific CSS (layout, accordion, icon) |
| `specs/005-faq-accordion/spec.md` | Feature specification |
| `specs/005-faq-accordion/plan.md` | This document |
| `specs/005-faq-accordion/tasks.md` | Task list |
| `tests/components/home/FaqBlock.test.tsx` | Unit and integration tests |

### Modified files

| File | Change |
|---|---|
| `twilight.json` | Add `forme-faq` component to `components` array |
| `app/router.tsx` | Register `'forme-faq': FaqBlock` in `registerHomeComponents` |
| `app/styles/app.scss` | Add `@import './04-components/faq'` |
| `app/components/home/index.ts` | Export `FaqBlock` |
| `locales/ar.json` | Add `blocks.faq.*` keys |
| `locales/en.json` | Add `blocks.faq.*` keys |

---

## Component design: `FaqBlock.tsx`

```
FaqBlock(data)
├── data guard:  if (!data.items?.length) return null
├── blockId:     useMemo → stable random id (or index-based)
├── openIndex:   useState<number | null>(0)   ← first item open
├── layout:      data.layout ?? 'split'       ← 'split' | 'stacked'
├── <section className="section section--alt" aria-label={...}>
│     <div className="wrap faq faq--{layout}">
│       <div className="faq__head">
│         {eyebrow && <p className="eyebrow">{eyebrow}</p>}
│         <h2 className="h2">{title || t('blocks.faq.title')}</h2>
│         {lede && <p className="lede">{lede}</p>}
│         {cta_text && cta_url && <a className="link-u" href={cta_url}>{cta_text}</a>}
│       </div>
│       <div className="faq__list">
│         {items.map((item, i) => <AccItem key={i} ... />)}
│       </div>
│     </div>
│     <FaqJsonLd items={items} />
│   </section>
```

### `AccItem` sub-component (inline or extracted)

```
AccItem({ question, answer, isOpen, panelId, btnId, onToggle })
├── <div className={`acc${isOpen ? ' is-open' : ''}`}>
│     <h3 style={{ margin: 0 }}>
│       <button
│         id={btnId}
│         className="acc__btn"
│         type="button"
│         aria-expanded={isOpen}
│         aria-controls={panelId}
│         onClick={onToggle}
│       >
│         {question}
│         <span className="acc__ic" aria-hidden="true" />
│       </button>
│     </h3>
│     <div
│       id={panelId}
│       className="acc__panel"
│       aria-hidden={!isOpen}
│     >
│       <div>
│         <p>{answer}</p>
│       </div>
│     </div>
│   </div>
```

### `FaqJsonLd` sub-component

```
FaqJsonLd({ items })
  Renders a <script type="application/ld+json"> with FAQPage schema.
  Uses dangerouslySetInnerHTML with JSON.stringify (no user HTML injected —
  strings are JSON-encoded by JSON.stringify so XSS is not possible here).
  Only rendered server-side (or on hydration); no client-only effect needed.
```

---

## CSS design: `_faq.scss`

Replicates the original reference CSS with Tailwind/FORME token alignment.
No new CSS variables introduced — reuses existing palette tokens.

```scss
/* -- Section -- */
.faq {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 20px;
}

/* -- Split layout (default): head in cols 1-4, list in cols 6-13 -- */
.faq__head {
  grid-column: 1 / 5;
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-self: start;
  position: sticky;
  top: 110px;
}
.faq__head .eyebrow { color: var(--accent-ink); }
.faq__list { grid-column: 6 / 13; border-top: 1px solid var(--line-strong); }

/* -- Stacked layout: both full-width, no sticky -- */
.faq--stacked .faq__head,
.faq--stacked .faq__list {
  grid-column: 1 / 13;
  position: static;
}

/* -- Accordion item -- */
.acc { border-bottom: 1px solid var(--line-strong); }
.acc__btn {
  width: 100%;
  min-height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  text-align: start;      /* logical property: left in LTR, right in RTL */
  font-size: 18px;
  font-weight: 500;
  padding: 12px 0;
}
.acc__btn:hover { color: var(--accent-ink); }

/* -- Icon circle -- */
.acc__ic {
  width: 36px; height: 36px;
  flex: none;
  border-radius: 50%;
  border: 1px solid var(--line-strong);
  display: flex; align-items: center; justify-content: center;
  position: relative;
  transition: background 0.3s, border-color 0.3s, color 0.3s;
}
.acc__ic::before,
.acc__ic::after {
  content: "";
  position: absolute;
  width: 12px; height: 1.5px;
  background: currentColor;
  transition: transform 0.35s var(--ease);
}
.acc__ic::after { transform: rotate(90deg); }

.acc.is-open .acc__ic {
  background: var(--color-accent);
  color: var(--color-on-accent);
  border-color: var(--color-accent);
}
.acc.is-open .acc__ic::after { transform: rotate(0); }

/* -- Panel expand/collapse -- */
.acc__panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.4s var(--ease);
}
.acc.is-open .acc__panel { grid-template-rows: 1fr; }
.acc__panel > div { overflow: hidden; }
.acc__panel p {
  padding: 0 0 28px 0;
  padding-inline-end: 64px;   /* logical: pushes away from icon in both directions */
  color: var(--muted);
  line-height: 1.65;
  max-width: 62ch;
}

/* -- Tablet (≤ 1024px) -- */
@container fm (max-width: 1024px) {
  .faq__head { grid-column: 1 / 13; position: static; }
  .faq__list { grid-column: 1 / 13; }
}

/* -- Mobile (≤ 640px) -- */
@container fm (max-width: 640px) {
  .faq { display: flex; flex-direction: column; align-items: stretch; gap: 28px; }
  .acc__btn { font-size: 16px; min-height: 68px; }
  .acc__panel p { padding-inline-end: 0; }
}

/* -- Reduced motion + G4 global toggle -- */
@media (prefers-reduced-motion: reduce),
       :root:has(body.no-animate) {
  .acc__ic,
  .acc__ic::before,
  .acc__ic::after,
  .acc__panel { transition: none; }
}
```

> **Note on `no-animate`:** The `.no-animate` body class is applied by the global G4 toggle
> (Phase 2). The `:root:has(body.no-animate)` selector targets it. If G4 is not yet implemented,
> this rule is harmlessly inert.

---

## twilight.json component schema

```json
{
  "key": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "title": { "en": "FAQ Accordion", "ar": "أسئلة شائعة" },
  "icon": "sicon-message-question",
  "path": "home.forme-faq",
  "is_default": false,
  "fields": [
    {
      "type": "static",
      "format": "description",
      "id": "faq-desc",
      "value": "<div>قسم أسئلة شائعة بأكورديون — يظهر في الصفحة الرئيسية مع رأس ثابت (split) أو فوق الأكورديون (stacked).</div>"
    },
    {
      "id": "layout",
      "type": "items",
      "format": "dropdown-list",
      "icon": "sicon-layout-01",
      "label": "تخطيط القسم",
      "description": "Split: رأس الصفحة في عمود ثابت + الأكورديون بجانبه (desktop). Stacked: الرأس فوق الأكورديون على جميع الشاشات.",
      "source": "Manual",
      "required": false,
      "selected": [{ "label": "Split (رأس ثابت)", "value": "split", "key": "faq-layout-split" }],
      "options": [
        { "label": "Split (رأس ثابت)", "value": "split", "key": "faq-layout-split" },
        { "label": "Stacked (رأس فوق)", "value": "stacked", "key": "faq-layout-stacked" }
      ]
    },
    {
      "type": "string",
      "icon": "sicon-format-text-alt",
      "id": "eyebrow",
      "label": "نص صغير (Eyebrow)",
      "format": "text",
      "required": false,
      "placeholder": "المساعدة",
      "minLength": 0,
      "maxLength": 60
    },
    {
      "type": "string",
      "icon": "sicon-typography",
      "id": "title",
      "label": "عنوان القسم",
      "format": "text",
      "required": false,
      "placeholder": "معلومات تهمّك",
      "minLength": 0,
      "maxLength": 100
    },
    {
      "type": "string",
      "icon": "sicon-typography",
      "id": "lede",
      "label": "وصف القسم (اختياري)",
      "format": "textarea",
      "required": false,
      "placeholder": "لم تجد ما تبحث عنه؟",
      "minLength": 0,
      "maxLength": 200
    },
    {
      "type": "string",
      "icon": "sicon-type-square",
      "id": "cta_text",
      "label": "نص رابط التواصل (اختياري)",
      "format": "text",
      "required": false,
      "placeholder": "تواصل مع الدعم",
      "minLength": 0,
      "maxLength": 60
    },
    {
      "type": "string",
      "icon": "sicon-link",
      "id": "cta_url",
      "label": "رابط التواصل (اختياري)",
      "format": "url",
      "required": false,
      "description": "رابط نسبي (/contact) أو خارجي. يظهر فقط عند ملء كلا الحقلين."
    },
    {
      "id": "items",
      "type": "collection",
      "format": "collection",
      "required": true,
      "minLength": 1,
      "maxLength": 20,
      "label": null,
      "item_label": "سؤال",
      "value": [
        {
          "items.question": "ما سياسة الإرجاع؟",
          "items.answer": "يمكنك إرجاع المنتجات خلال 14 يوماً من تاريخ الاستلام بشرط أن تكون بحالتها الأصلية مع وسوم السعر."
        },
        {
          "items.question": "متى يصل طلبي؟",
          "items.answer": "تُشحن الطلبات خلال 1–2 يوم عمل. يصلك بريد تأكيد مع رابط تتبع فور مغادرة الطلب للمستودع."
        },
        {
          "items.question": "كيف أتواصل مع خدمة العملاء؟",
          "items.answer": "يمكنك التواصل معنا عبر صفحة \"اتصل بنا\" أو عبر البريد الإلكتروني. يرد الفريق خلال ساعات قليلة."
        }
      ],
      "fields": [
        {
          "type": "string",
          "icon": "sicon-message-question",
          "id": "items.question",
          "label": "السؤال",
          "format": "text",
          "required": true,
          "placeholder": "أدخل السؤال هنا...",
          "minLength": 1,
          "maxLength": 160
        },
        {
          "type": "string",
          "icon": "sicon-typography",
          "id": "items.answer",
          "label": "الإجابة",
          "format": "textarea",
          "required": true,
          "placeholder": "أدخل الإجابة هنا...",
          "minLength": 1,
          "maxLength": 600
        }
      ]
    }
  ]
}
```

> **UUID note:** Replace `a1b2c3d4-e5f6-7890-abcd-ef1234567890` with a real UUID when committing.
> `pnpm check:manifest` validates uniqueness.

---

## Dependencies

| Dependency | Status | Notes |
|---|---|---|
| `@salla.sa/twilight-theme-engine` | Existing | No new engine API used |
| `useTranslation` hook | Existing | Used for `blocks.faq.*` defaults |
| G4 `no-animate` body class | Phase 2 (not yet built) | CSS selector is inert until G4 lands |
| `--color-alt`, `--line-strong`, `--muted`, `--accent-ink`, `--color-accent`, `--color-on-accent` | Existing palette tokens | No new CSS variables needed |
| `var(--ease)` | Existing | Used in accordion transition |

---

## Edge cases

| Case | Handling |
|---|---|
| `items` empty or undefined | `return null` — block invisible |
| `title` empty | Falls back to `t('blocks.faq.title')` locale default |
| `cta_text` set, `cta_url` empty | CTA not rendered |
| `cta_url` set, `cta_text` empty | CTA not rendered |
| Very long question (160 chars) | `text-wrap: balance` on button; button grows to fit |
| Very long answer (600 chars) | Panel expands correctly; `max-width: 62ch` applies |
| Single item | No "previous" state edge case; item 0 is open by default |
| 20 items (max) | Accordion renders all 20; JSON-LD includes all 20 |
| Multiple FAQ blocks on page | Each has its own `useState`; states are independent |
| JSON-LD with special characters | `JSON.stringify` encodes all special chars safely |

---

## Testing strategy

### Unit tests (automated — `tests/components/home/FaqBlock.test.tsx`)

| Test ID | Description |
|---|---|
| FA-T01 | Renders nothing when `items` is undefined |
| FA-T02 | Renders nothing when `items` is empty array |
| FA-T03 | Renders section when at least one item is present |
| FA-T04 | First item is open on initial render (`.is-open` on first `.acc`) |
| FA-T05 | Clicking the first item closes it (openIndex → null) |
| FA-T06 | Clicking a closed item opens it and closes the previously open item |
| FA-T07 | `aria-expanded="true"` on open button; `aria-expanded="false"` on others |
| FA-T08 | `aria-controls` on each button matches the `id` of its panel |
| FA-T09 | CTA link renders when both `cta_text` and `cta_url` are set |
| FA-T10 | CTA link does not render when only `cta_text` is set |
| FA-T11 | CTA link does not render when only `cta_url` is set |
| FA-T12 | Eyebrow renders when set |
| FA-T13 | Eyebrow does not render when empty |
| FA-T14 | Lede renders when set |
| FA-T15 | `faq--stacked` class applied when layout is "stacked" |
| FA-T16 | No `faq--stacked` class when layout is "split" or undefined |
| FA-T17 | JSON-LD script tag present with correct `@type: "FAQPage"` |
| FA-T18 | JSON-LD contains all items from the collection |
| FA-T19 | Two independent FAQ block instances have independent open states |
| FA-T20 | `h3` wraps each accordion button |

### Browser / manual QA (developer must run `pnpm dev`)

| Task ID | Scenario | Viewport |
|---|---|---|
| FA-QA01 | Split layout: sticky head, accordion right, AR + EN | 1440px |
| FA-QA02 | Split layout → tablet: both full-width, no sticky, AR + EN | 768px |
| FA-QA03 | Mobile: flex column, 16px question font, AR + EN | 390px |
| FA-QA04 | Stacked layout: head above accordion all sizes, AR + EN | 1440px, 390px |
| FA-QA05 | Toggle open item closes it; toggle closed item opens and closes previous | 1440px |
| FA-QA06 | Tab through accordion; Enter/Space toggles open/close | 1440px |
| FA-QA07 | Icon: `+` when closed, `—` with accent fill when open | 1440px |
| FA-QA08 | Contact CTA renders with correct href | 1440px |
| FA-QA09 | JSON-LD visible in page source (view-source or DevTools) | any |
| FA-QA10 | RTL: button text aligns to end; icon on start; answer padding on end | 390px AR |
| FA-QA11 | Reduced-motion: no transition, state changes immediately | 1440px |
| FA-QA12 | 20 items: all render, scroll intact, JSON-LD has all 20 | 1440px |
| FA-QA13 | Empty items collection: block not visible on page | 1440px |
| FA-QA14 | Two FAQ blocks on homepage: open state is independent | 1440px |
| FA-QA15 | Colour palette switch: section background and accent update correctly | 1440px |

---

## Git checkpoint strategy

One commit per logical step, following existing project practice:

| Checkpoint | Commit message |
|---|---|
| After spec + plan + tasks | `docs: 005 FAQ Accordion spec, plan, tasks` |
| After CSS + tests (failing) | `test: FA-T01–FA-T20 FAQ block tests (failing)` |
| After component implementation | `feat: 005 FaqBlock component and FAQ SCSS` |
| After twilight.json + router | `feat: 005 register forme-faq in router and twilight.json` |
| After locale keys | `feat: 005 add blocks.faq locale keys AR + EN` |
| After all tests pass | `chore: 005 FAQ all tests pass, manifest clean` |

---

## Subagent delegation

| Work unit | Ownership | Constraint |
|---|---|---|
| `FaqBlock.tsx` + `_faq.scss` + tests | Dedicated subagent | Does not touch shared files |
| `twilight.json` component addition | Parent (Technical Lead) | Shared file — sequential edit only |
| `app/router.tsx` registration | Parent (Technical Lead) | Shared file |
| `locales/ar.json` + `locales/en.json` | Parent (Technical Lead) | Both files updated in same commit |
| `app/styles/app.scss` import | Parent (Technical Lead) | Shared file |
| `app/components/home/index.ts` export | Subagent (same as component) | — |
