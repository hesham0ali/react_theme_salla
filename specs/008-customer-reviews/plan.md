---
description: "Implementation plan for the FORME Customer Reviews home block"
---

# Plan: FORME Customer Reviews Block

**Feature**: `008-customer-reviews`
**Spec**: `specs/008-customer-reviews/spec.md`
**Branch**: `001-storefront-foundation`

---

## Extension point

**Home block registration** via `registerHomeComponents()` in `app/router.tsx`.
Block key `forme-customer-reviews`, path `home.forme-customer-reviews`.
The existing `custom-testimonials` engine block is not modified.

---

## Project structure impact

### New files

| File | Purpose |
|---|---|
| `app/components/home/ReviewsBlock.tsx` | Customer Reviews block component |
| `app/styles/04-components/_reviews-block.scss` | Reviews block CSS (`.revs-sec`, `.revs`, `.rev`) |
| `specs/008-customer-reviews/spec.md` | Feature specification |
| `specs/008-customer-reviews/plan.md` | This document |
| `specs/008-customer-reviews/tasks.md` | Task list |
| `tests/components/home/ReviewsBlock.test.tsx` | Unit tests |

> **Naming note:** The file is `_reviews-block.scss` (not `_reviews.scss`) to avoid colliding
> with the existing `04-components/reviews.scss` which styles the product-page review components.

### Modified files

| File | Change |
|---|---|
| `twilight.json` | Add `forme-customer-reviews` component |
| `app/router.tsx` | Register `'forme-customer-reviews': ReviewsBlock` + config |
| `app/styles/app.scss` | Add `@import './04-components/reviews-block'` |
| `app/components/home/index.ts` | Export `ReviewsBlock` |
| `locales/ar.json` | Add `blocks.reviews.*` keys |
| `locales/en.json` | Add `blocks.reviews.*` keys |

---

## Component design: `ReviewsBlock.tsx`

```
ReviewsBlock(data)
├── data guard:  if (!data.items?.length) return null
├── <section className="s-block--forme-reviews" aria-label={t('blocks.reviews.aria')}>
│     <div className="container">
│       <div className="shead">
│         <div className="shead__l">
│           {eyebrow && <p className="eyebrow">{eyebrow}</p>}
│           <h2 className="h2">{heading || t('blocks.reviews.heading')}</h2>
│         </div>
│         {avg_rating && (
│           <div className="shead__r rev-summary">
│             <strong>{avg_rating}</strong>
│             <div>
│               <AggregateStars stars={avg_stars} />
│               {avg_label && <span>{avg_label}</span>}
│             </div>
│           </div>
│         )}
│       </div>
│       <div className="revs">
│         {items.map((item, i) => <ReviewCard key={i} item={item} index={i} />)}
│       </div>
│       {footer_note && <p className="revs-note">{footer_note}</p>}
│     </div>
│   </section>
```

### `ReviewCard` (inline or extracted)

```
ReviewCard({ item, index })
├── <figure className="rev">
│     <ReviewStars stars={item.stars} />
│     <blockquote>
│       <q>{item.text}</q>
│     </blockquote>
│     <figcaption className="rev__who">
│       {item.avatar ? (
│         <img className="rev__thumb" src={item.avatar} alt="" loading="lazy" />
│       ) : (
│         item.name && (
│           <span className="rev__thumb rev__thumb--initial" aria-hidden="true">
│             {item.name.charAt(0)}
│           </span>
│         )
│       )}
│       <div>
│         <strong>{item.name}</strong>
│         {item.product && <span>{item.product}</span>}
│         {item.verified && <VerifiedBadge />}
│       </div>
│     </figcaption>
│   </figure>
```

### `ReviewStars({ stars, label? })` (shared by card and aggregate row)

```
ReviewStars({ stars, label })
├── Renders 5 SVG stars
├── Position (1–5): fill class applied when position <= Math.round(stars)
├── <span role="img" aria-label={t('blocks.reviews.stars_label', '{stars} من 5 نجوم', { stars })}>
│     {[1,2,3,4,5].map(pos => <StarSvg key={pos} filled={pos <= Math.round(stars)} />)}
│   </span>
```

### `VerifiedBadge`

```
<span className="ok">
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
  {t('blocks.reviews.verified', 'شراء موثّق')}
</span>
```

### `AggregateStars({ stars })`

```
AggregateStars({ stars })
├── Same as ReviewStars but without aria-label (the number speaks for itself)
├── stars: parseInt(avg_stars) or 5 by default
├── All 5 filled (aggregate always shows selected count)
```

---

## CSS design: `_reviews-block.scss`

```scss
// --- Section -----------------------------------------------------------------

.s-block--forme-reviews {
  background: var(--forme-bg);
}

// --- Section header ----------------------------------------------------------

.shead {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 44px;
  flex-wrap: wrap;
}

.shead__l {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 720px;
}

.shead__l .eyebrow { color: var(--forme-accent-text); }

.shead__r {
  display: flex;
  align-items: center;
  gap: 20px;
}

// --- Aggregate rating --------------------------------------------------------

.rev-summary {
  display: flex;
  align-items: center;
  gap: 14px;
}

.rev-summary strong {
  font-family: var(--salla-font-heading, inherit);
  font-size: 44px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
}

.rev-summary div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rev-summary span {
  font-size: 13px;
  color: var(--forme-muted);
}

// --- Star component ----------------------------------------------------------

.stars {
  display: flex;
  gap: 1px;
  color: var(--forme-text);
}

.stars svg {
  width: 12px;
  height: 12px;
  fill: currentColor;
  stroke: none;
}

.stars .star--empty {
  color: var(--forme-border-strong);
}

// Aggregate row: slightly larger stars
.rev-summary .stars svg {
  width: 14px;
  height: 14px;
}

// --- Reviews grid ------------------------------------------------------------

.revs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  border-top: 1px solid var(--forme-border);
  border-bottom: 1px solid var(--forme-border);
}

// --- Individual review card --------------------------------------------------

.rev {
  padding: 36px 32px 32px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  border-inline-start: 1px solid var(--forme-border);
}

.rev:first-child {
  border-inline-start: 0;
  padding-inline-start: 0;
}

.rev q {
  quotes: none;
  font-family: var(--salla-font-heading, inherit);
  font-size: 20px;
  line-height: 1.35;
  letter-spacing: -0.01em;
  font-weight: 500;
  text-wrap: pretty;
  display: block;
}

// --- Reviewer info -----------------------------------------------------------

.rev__who {
  margin-top: auto;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14px;
}

.rev__who > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rev__who strong {
  font-size: 13px;
  font-weight: 600;
}

.rev__who span {
  font-size: 13px;
  color: var(--forme-muted);
  display: flex;
  align-items: center;
  gap: 6px;
}

// --- Avatar ------------------------------------------------------------------

.rev__thumb {
  width: 44px;
  height: 55px;
  object-fit: cover;
  flex: none;
  background: var(--forme-alt);
}

.rev__thumb--initial {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  color: var(--forme-muted);
  border-radius: 2px;
}

// --- Verified badge ----------------------------------------------------------

.ok {
  color: var(--forme-accent-text);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
  font-size: 12px;
}

.ok svg {
  width: 14px;
  height: 14px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

// --- Footer note -------------------------------------------------------------

.revs-note {
  margin-top: 20px;
  font-size: 12px;
  color: var(--forme-muted);
}

// --- Tablet (≤ 1024px): 2 columns -------------------------------------------

@media (max-width: 1024px) {
  .revs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .shead { margin-bottom: 40px; }

  // 3rd card: remove inline-start border, add top border
  .rev:nth-child(3) {
    border-inline-start: 0;
    padding-inline-start: 0;
    border-top: 1px solid var(--forme-border);
    padding-top: 36px;
  }

  // 4th card: add top border
  .rev:nth-child(4) {
    border-top: 1px solid var(--forme-border);
    padding-top: 36px;
  }
}

// --- Mobile (≤ 640px): horizontal scroll carousel ---------------------------

@media (max-width: 640px) {
  .revs {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    margin-inline: -10px; // container gutter
    padding-inline: 10px;
    scroll-padding-inline: 10px;
    border: 0;
    gap: 12px;
    scrollbar-width: none;

    &::-webkit-scrollbar { display: none; }
  }

  .rev,
  .rev:first-child,
  .rev:nth-child(3),
  .rev:nth-child(4) {
    flex: 0 0 84%;
    scroll-snap-align: start;
    border: 1px solid var(--forme-border);
    border-top: 1px solid var(--forme-border) !important;
    padding: 28px 24px;
    padding-inline-start: 24px;
  }

  .rev q { font-size: 18px; }
  .rev__thumb { width: 40px; height: 50px; }
  .shead { margin-bottom: 24px; gap: 14px; }
  .shead__l { gap: 10px; }
}
```

---

## twilight.json component schema

```json
{
  "key": "<uuid>",
  "title": { "en": "Customer Reviews", "ar": "آراء العملاء" },
  "icon": "sicon-star-01",
  "path": "home.forme-customer-reviews",
  "is_default": false,
  "fields": [
    {
      "type": "static", "format": "description", "id": "reviews-desc",
      "value": "<div>شبكة آراء عملاء منظّمة — 4 بطاقات مع نجوم وتقييم تجميعي.</div>"
    },
    { "type": "string", "icon": "sicon-format-text-alt", "id": "eyebrow",
      "label": "نص صغير (Eyebrow)", "format": "text", "required": false,
      "placeholder": "آراء العملاء", "minLength": 0, "maxLength": 60 },
    { "type": "string", "icon": "sicon-typography", "id": "heading",
      "label": "عنوان القسم", "format": "text", "required": false,
      "placeholder": "محبوبة من أول ارتداء", "minLength": 0, "maxLength": 100 },
    { "type": "string", "icon": "sicon-star-01", "id": "avg_rating",
      "label": "متوسط التقييم (اختياري، مثل 4.8)", "format": "text", "required": false,
      "placeholder": "4.8", "minLength": 0, "maxLength": 10 },
    { "id": "avg_stars", "type": "items", "format": "dropdown-list",
      "icon": "sicon-star-01", "label": "نجوم المتوسط", "source": "Manual",
      "required": false,
      "selected": [{ "label": "5 نجوم", "value": "5", "key": "avg-stars-5" }],
      "options": [
        { "label": "5 نجوم", "value": "5", "key": "avg-stars-5" },
        { "label": "4 نجوم", "value": "4", "key": "avg-stars-4" },
        { "label": "3 نجوم", "value": "3", "key": "avg-stars-3" }
      ] },
    { "type": "string", "icon": "sicon-typography", "id": "avg_label",
      "label": "وصف التقييم (اختياري)", "format": "text", "required": false,
      "placeholder": "من تقييمات العملاء", "minLength": 0, "maxLength": 80 },
    { "type": "string", "icon": "sicon-typography", "id": "footer_note",
      "label": "ملاحظة أسفل الشبكة (اختياري)", "format": "text", "required": false,
      "placeholder": "تقييمات مختارة من العملاء الحقيقيين.", "minLength": 0, "maxLength": 120 },
    {
      "id": "items", "type": "collection", "format": "collection",
      "required": true, "minLength": 1, "maxLength": 4, "item_label": "تقييم",
      "value": [
        { "items.text": "القصة مثالية — منظمة بما يكفي للعمل، ومريحة بما يكفي لنهاية الأسبوع. أرتديه يومياً تقريباً.",
          "items.stars": "5", "items.name": "أميرة ك.", "items.verified": true },
        { "items.text": "أثقل ودافئ أكثر مما توقعت للسعر. الأكتاف مناسبة تماماً ويبدو رائعاً فوق هودي.",
          "items.stars": "5", "items.name": "دانيال ر.", "items.verified": true },
        { "items.text": "أخيراً تيشيرت أبيض ليس شفافاً ويحافظ على شكله بعد الغسيل. طلبت ثلاثة أخرى.",
          "items.stars": "5", "items.name": "صوفيا ل.", "items.verified": true }
      ],
      "fields": [
        { "type": "string", "icon": "sicon-typography", "id": "items.text",
          "label": "نص التقييم", "format": "textarea", "required": true,
          "placeholder": "أدخل نص التقييم...", "minLength": 1, "maxLength": 300 },
        { "id": "items.stars", "type": "items", "format": "dropdown-list",
          "icon": "sicon-star-01", "label": "التقييم بالنجوم", "source": "Manual",
          "required": true,
          "selected": [{ "label": "5 نجوم ★★★★★", "value": "5", "key": "rev-stars-5" }],
          "options": [
            { "label": "5 نجوم ★★★★★", "value": "5", "key": "rev-stars-5" },
            { "label": "4 نجوم ★★★★☆", "value": "4", "key": "rev-stars-4" },
            { "label": "3 نجوم ★★★☆☆", "value": "3", "key": "rev-stars-3" },
            { "label": "2 نجوم ★★☆☆☆", "value": "2", "key": "rev-stars-2" }
          ] },
        { "type": "string", "icon": "sicon-user-circle", "id": "items.name",
          "label": "اسم المراجع", "format": "text", "required": true,
          "placeholder": "أدخل الاسم...", "minLength": 1, "maxLength": 60 },
        { "type": "string", "icon": "sicon-image", "id": "items.avatar",
          "label": "صورة رمزية (اختياري)", "format": "image", "required": false,
          "description": "44×55 بكسل — طولية قليلاً." },
        { "type": "string", "icon": "sicon-tag-01", "id": "items.product",
          "label": "اسم المنتج (اختياري)", "format": "text", "required": false,
          "placeholder": "مثال: معطف صوف واسع", "minLength": 0, "maxLength": 80 },
        { "type": "boolean", "icon": "sicon-shield-01", "id": "items.verified",
          "label": "شراء موثّق", "format": "switch",
          "description": "يعرض شارة ✓ شراء موثّق أسفل الاسم.",
          "required": false, "value": false, "selected": false }
      ]
    }
  ]
}
```

---

## Dependencies

| Dependency | Status | Notes |
|---|---|---|
| `useTranslation` | Existing | `blocks.reviews.*` keys |
| `--forme-bg`, `--forme-border`, `--forme-border-strong`, `--forme-muted`, `--forme-alt`, `--forme-accent-text`, `--forme-text` | Existing | No new CSS variables |
| `var(--salla-font-heading)` | Existing | Used for `.rev q` display-style quote |
| Star SVG path | Inline | Same path as reference design |
| `reviews.scss` (existing) | Existing — not modified | Product-page reviews; separate file |

---

## Edge cases

| Case | Handling |
|---|---|
| `items` empty/undefined | `return null` |
| `avg_rating` empty | No `.rev-summary` rendered |
| `avg_label` empty | Only rating + stars in summary |
| `items.avatar` empty | Initial letter circle fallback |
| `items.product` empty | No `<span>` for product |
| `items.verified` false | No `.ok` badge |
| `items.stars` value comes as string from dropdown | `parseInt(item.stars) || 5` |
| 1 item (min) | Single card fills first column |
| 4 items (max) | Full 4-col row |
| Long review text (300 chars) | `text-wrap: pretty`, natural line wrapping |

---

## Testing strategy

### Unit tests (automated — `tests/components/home/ReviewsBlock.test.tsx`)

| Test ID | Description |
|---|---|
| RV-T01 | Returns null when items undefined |
| RV-T02 | Returns null when items empty |
| RV-T03 | Renders section when items present |
| RV-T04 | Section has aria-label |
| RV-T05 | H2 heading renders with correct text |
| RV-T06 | Eyebrow renders when set |
| RV-T07 | Eyebrow absent when not set |
| RV-T08 | `.rev-summary` renders when avg_rating is set |
| RV-T09 | `.rev-summary` absent when avg_rating is empty |
| RV-T10 | Correct number of .rev cards |
| RV-T11 | Review text renders inside `<q>` |
| RV-T12 | Reviewer name renders in `<strong>` |
| RV-T13 | Avatar `<img>` renders when avatar is set |
| RV-T14 | Initial letter span renders when avatar absent |
| RV-T15 | Product name span renders when set |
| RV-T16 | Product name absent when empty |
| RV-T17 | Verified `.ok` badge renders when items.verified true |
| RV-T18 | No `.ok` badge when items.verified false |
| RV-T19 | Footer note renders when footer_note set |
| RV-T20 | Footer note absent when empty |
| RV-T21 | 5 star SVGs per card |
| RV-T22 | Filled stars count matches items.stars (N filled) |
| RV-T23 | Stars span has role="img" |
| RV-T24 | Stars span has aria-label |
| RV-T25 | Avatar image has loading="lazy" |

### Browser / manual QA

| Task ID | Scenario | Viewport |
|---|---|---|
| RV-QA01 | 4 items, heading, avg_rating 4.8, AR + EN | 1440px |
| RV-QA02 | 3 items (empty 4th slot) | 1440px |
| RV-QA03 | Tablet: 2×2 grid, top borders | 768px |
| RV-QA04 | Mobile: horizontal scroll, 84% cards | 390px |
| RV-QA05 | Star rating 4 of 5 | 1440px |
| RV-QA06 | Avatar image | 1440px |
| RV-QA07 | No avatar: initial circle | 1440px |
| RV-QA08 | Product name + verified badge | 1440px |
| RV-QA09 | Footer note | 1440px |
| RV-QA10 | No avg_rating: no rev-summary | 1440px |
| RV-QA11 | Palette switch: borders, text colors | 1440px |
| RV-QA12 | RTL: first card no inline-start border | 1440px AR |

---

## Git checkpoint strategy

| Checkpoint | Commit message |
|---|---|
| After spec + plan + tasks | `docs: 008 Customer Reviews spec, plan, tasks` |
| After tests + component + SCSS | `feat: 008 ReviewsBlock component, SCSS, tests` |
| After twilight.json + router + locales | `feat: 008 register forme-customer-reviews, twilight.json, locales` |
| After verification | `chore: 008 Reviews all tests pass, manifest clean` |

---

## Subagent delegation

| Work unit | Ownership | Constraint |
|---|---|---|
| `ReviewsBlock.tsx` + `_reviews-block.scss` + tests | Dedicated subagent | Does not touch shared files |
| `twilight.json` | Parent (Technical Lead) | Shared file |
| `app/router.tsx` | Parent (Technical Lead) | Shared file |
| `locales/ar.json` + `locales/en.json` | Parent (Technical Lead) | Same commit |
| `app/styles/app.scss` | Parent (Technical Lead) | Shared file |
| `app/components/home/index.ts` | Subagent (same as component) | — |
