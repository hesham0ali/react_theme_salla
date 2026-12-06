---
description: "Feature specification for the FORME FAQ Accordion home block"
---

# Spec: FORME FAQ Accordion Block

**Feature**: `005-faq-accordion`  
**Block key**: `forme-faq`  
**Reference**: `hesham0ali/shopify-salla-theme` — `src/dc/Main/Main.view.tsx` `.faq` section,
`public/assets/css/forme-theme.css` `.faq*` and `.acc*` rules.

---

## User Story

**US8 — Shoppers find answers to common questions without leaving the homepage**

As a shopper on the homepage, I see a clearly labeled FAQ section that presents the merchant's
most-asked questions as an accordion. I can expand any question to read the answer, and the
section optionally directs me to the merchant's support contact if I need more help. The layout
is clean, the content is readable, and the interaction respects my motion preferences.

**Acceptance criteria**

| ID | Criterion |
|---|---|
| AC-01 | On desktop (> 1024px) with **split layout**, the section head (eyebrow + title + lede + CTA) occupies the left columns (cols 1–4) and is `position: sticky`, while the accordion list occupies the right columns (cols 6–13). |
| AC-02 | On desktop with **stacked layout**, the head sits in a full-width row above the accordion list. |
| AC-03 | On tablet (≤ 1024px), both head and list occupy full width regardless of layout variant; the sticky behavior is removed. |
| AC-04 | On mobile (≤ 640px), the section displays as a flex column; accordion button font size is 16px. |
| AC-05 | Each accordion item shows a full-width button with the question text on the inline-start and a circle icon on the inline-end. The minimum button height is 76px desktop, 68px mobile. |
| AC-06 | The circle icon renders a `+` (two CSS pseudo-elements at 90°) when closed. When open, the vertical pseudo-element rotates to 0° forming `—`; the circle fills with `--color-accent` and the icon color becomes `--color-on-accent`. |
| AC-07 | Clicking an item toggles it open/closed. When an item is opened, any previously open item closes. Only one item can be open at a time. |
| AC-08 | The panel expands and collapses via a `grid-template-rows: 0fr → 1fr` CSS transition (0.4s, `var(--ease)`). The inner content div has `overflow: hidden` to prevent early content visibility. |
| AC-09 | On first render, the first accordion item is open. |
| AC-10 | The head contains: an optional eyebrow, a required H2 title, an optional lede paragraph, and an optional contact CTA link (text + URL). The CTA renders only when both `cta_text` and `cta_url` are set. |
| AC-11 | If `cta_url` is set but `cta_text` is empty (or vice versa), the CTA is not rendered. |
| AC-12 | If the merchant adds no items to the collection, the block renders nothing (returns `null`). |
| AC-13 | A `<script type="application/ld+json">` FAQPage JSON-LD block is rendered inside the component for each FAQ block instance, containing all visible questions and answers. |
| AC-14 | In RTL (Arabic), the accordion button text is `text-align: end`; the answer paragraph padding is applied on the inline-end (not left). |
| AC-15 | With `prefers-reduced-motion: reduce` or when the global `no-animate` body class is present (G4 toggle), all CSS transitions in the accordion are suppressed. The open/close state still changes immediately. |
| AC-16 | The block is fully keyboard-operable: `Tab` moves between accordion buttons; `Enter`/`Space` toggles open/close. |
| AC-17 | Each accordion button has `aria-expanded="true"/"false"`. The panel div has an `id` and the button has `aria-controls` referencing it. The question is wrapped in an `<h3>` for heading hierarchy. |
| AC-18 | The section background uses `--color-alt` (the alternate surface token). No custom color fields are exposed; color is always inherited from the active palette. |
| AC-19 | Multiple FAQ block instances on the same homepage each manage their own open state independently. Opening an item in block B does not affect the open state in block A. |
| AC-20 | The component is verified in both `/ar` and `/en` routes, on 390px, 768px, and 1440px viewports. |

---

## Data model

### Source

A `collection` field in `twilight.json` named `items`, minLength 1, maxLength 20. Each item:

| Field id | format | Required | Description |
|---|---|---|---|
| `items.question` | `text` | Yes | The question text (plain text, max 160 chars) |
| `items.answer` | `textarea` | Yes | The answer text (plain text, line breaks displayed as `white-space: pre-line`, max 600 chars) |

Block-level fields in the component:

| Field id | format | Required | Default | Description |
|---|---|---|---|---|
| `eyebrow` | `text` | No | — | Small uppercase label above the title |
| `title` | `text` | Yes | `t('blocks.faq.title')` | H2 heading for the section |
| `lede` | `textarea` | No | — | Supporting paragraph below the title |
| `cta_text` | `text` | No | — | Contact link label |
| `cta_url` | `url` | No | — | Contact link destination |
| `layout` | `dropdown-list` | No | `split` | Section layout: `split` (two-column desktop with sticky head) or `stacked` (head above accordion on all sizes) |

### In component

The engine provides the collection as `data.items` (array). Block-level fields are accessed as
`data.eyebrow`, `data.title`, etc. Layout is determined by `data.layout ?? 'split'`.

The component renders `null` when `data.items` is empty or undefined.

---

## Layout variants

### Split (default)

```
Desktop (> 1024px):
┌────────────────────┬──────────────────────────────────────────────────┐
│ eyebrow            │ ──────────────────────────────────────────── (+) │
│ H2 title           │ ──────────────────────────────────────────── (+) │
│ lede text          │ ──────────────────────────────────────────── (+) │
│                    ├──────────────────────────────────────────────────│
│ [contact link]     │ Question 1 expanded                              │
│ (sticky)           │   Answer paragraph text...                       │
│                    │ ──────────────────────────────────────────── (+) │
└────────────────────┴──────────────────────────────────────────────────┘

Tablet (≤ 1024px) — full width, no sticky:
eyebrow / H2 / lede / [contact link]
─────────────────────────────────────────────────────────────────── (+)
─────────────────────────────────────────────────────────────────── (+)

Mobile (≤ 640px) — flex column, same:
eyebrow / H2 / lede
──────────────────── (+)
```

### Stacked

```
All sizes:
eyebrow / H2 / lede / [contact link]
─────────────────────────────────────── (+)
─────────────────────────────────────── (+)
```

---

## Accordion interaction

```
State:  openIndex: number | null   (default: 0)
Toggle: openIndex === i → null; else → i
```

Each `.acc` item:
- Class list: `acc` + `is-open` when `openIndex === i`
- Button: `aria-expanded={openIndex === i}`
- Panel: `id="faq-panel-{blockId}-{i}"`, `aria-hidden={openIndex !== i}`

---

## SEO: FAQ structured data

A `<script type="application/ld+json">` is rendered inside the component:

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "<question text>",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "<answer text>"
      }
    }
  ]
}
```

This is rendered server-side (SSR-safe). It is generated from all items in the block,
regardless of which item is currently open.

---

## Locale keys (new)

All keys must be added to both `locales/ar.json` and `locales/en.json`.

| Key | Arabic | English |
|---|---|---|
| `blocks.faq.title` | معلومات تهمّك | Good to Know |
| `blocks.faq.eyebrow` | المساعدة | Help |
| `blocks.faq.lede` | لم تجد ما تبحث عنه؟ يرد فريقنا خلال ساعات قليلة. | Can't find what you're looking for? Our team replies within a few hours. |
| `blocks.faq.contact` | تواصل مع الدعم | Contact support |
| `blocks.faq.expand` | عرض إجابة: {question} | Expand answer: {question} |
| `blocks.faq.collapse` | إخفاء إجابة: {question} | Collapse answer: {question} |

---

## twilight.json changes

Add one new entry to the `components` array:

```json
{
  "key": "<uuid>",
  "title": { "en": "FAQ Accordion", "ar": "أسئلة شائعة" },
  "icon": "sicon-message-question",
  "path": "home.forme-faq",
  "is_default": false,
  "fields": [ ... ]
}
```

No global settings changes. All fields are block-level only.

---

## Constitution check

| Principle | Assessment |
|---|---|
| I — Preserve engine behavior | ✅ Uses home block registration only. No engine forks. No removal of engine features. |
| II — Supported extension points only | ✅ `registerHomeComponents()` with a new key `forme-faq`. twilight.json `collection`, `text`, `textarea`, `url`, `items` field types — all documented. |
| III — Consistent FORME design | ✅ CSS inherits palette tokens. Layout and typography exactly reproduce the reference design. |
| IV — Real commerce, merchant content | ✅ All content via twilight.json fields. No hardcoded text except locale-key defaults. CTA uses merchant-entered URL. |
| V — Accessible and responsive | ✅ `aria-expanded`, `aria-controls`, `<h3>` heading structure. Keyboard-operable. Responsive at 390/768/1024/1440px. |
| VI — Performance | ✅ No external dependencies. Accordion uses pure CSS transition (no JS layout). JSON-LD inlined, no network request. |
| VII — Arabic RTL | ✅ Logical CSS properties. `text-align: end` for RTL button. Padding-inline-end for answer. Both locale files updated together. |
| VIII — Licensed imagery | ✅ No imagery. Icon uses existing `sicon-` class system. |
| IX — Marketplace requirements | ✅ No review-relevant features affected. FAQ structured data follows Google guidelines. |

---

## Acceptance testing matrix

| Scenario | Viewport | LTR/RTL | Expected result |
|---|---|---|---|
| Split layout, 3 items, first open | 1440px | Both | Head sticky, accordion right, item 1 open |
| Split layout, tablet | 768px | Both | Head + list stacked, no sticky |
| Split layout, mobile | 390px | Both | Flex column, 16px questions |
| Stacked layout, any items | 1440px | Both | Head above list, full width |
| Toggle open item | any | Both | Closes that item (openIndex → null) |
| Toggle closed item | any | Both | Opens it, closes previous |
| No items | any | Both | Component returns null, nothing rendered |
| CTA text only (no URL) | any | Both | CTA not rendered |
| Both CTA fields set | any | Both | Link renders with correct href |
| Reduced motion | any | Both | No CSS transition; state still changes |
| G4 no-animate body class | any | Both | No CSS transition; state still changes |
| JSON-LD | any | Both | `<script type="application/ld+json">` present, all Q&A included |
| RTL button alignment | 1440px | AR | Button text aligns to end; icon on start |
| Multiple instances | any | Both | Each block has independent open state |
| Keyboard Tab + Enter | any | Both | Focus moves between buttons; Enter toggles |
