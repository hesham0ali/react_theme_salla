---
description: "Implementation plan for the FORME Lookbook home block"
---

# Plan: FORME Lookbook Block

**Feature**: `009-lookbook`
**Spec**: `specs/009-lookbook/spec.md`
**Branch**: `001-storefront-foundation`

---

## Extension point

**Home block registration** via `registerHomeComponents()` in `app/router.tsx`.
Key `forme-lookbook`, path `home.forme-lookbook`.

Product data loaded via `product.queries.list()` from `@salla.sa/twilight-theme-engine/api/product`
— the same pattern used by `NewArrivals.tsx`. Data is client-side only (after hydration).

---

## Project structure impact

### New files

| File | Purpose |
|---|---|
| `app/components/home/LookbookBlock.tsx` | Lookbook block component |
| `app/styles/04-components/_lookbook.scss` | Lookbook CSS |
| `specs/009-lookbook/spec.md` | Feature specification |
| `specs/009-lookbook/plan.md` | This document |
| `specs/009-lookbook/tasks.md` | Task list |
| `tests/components/home/LookbookBlock.test.tsx` | Unit tests |

### Modified files

| File | Change |
|---|---|
| `twilight.json` | Add `forme-lookbook` component |
| `app/router.tsx` | Register `'forme-lookbook': LookbookBlock` + config |
| `app/styles/app.scss` | Add `@import './04-components/lookbook'` |
| `app/components/home/index.ts` | Export `LookbookBlock` |
| `locales/ar.json` | Add `blocks.lookbook.*` keys (8 keys) |
| `locales/en.json` | Add `blocks.lookbook.*` keys |

---

## Component design: `LookbookBlock.tsx`

### State and refs

```typescript
const [activeIndex, setActiveIndex] = useState<number | null>(null);
const mediaRef   = useRef<HTMLDivElement>(null);
const hotRefs    = useRef<(HTMLButtonElement | null)[]>([]);
const popRefs    = useRef<(HTMLDivElement | null)[]>([]);
```

### Product data fetching

```typescript
// Collect product IDs from items; skip empty strings
const productIds = items
  .map(item => item.product)
  .filter(Boolean) as string[];

// Engine product query (same as NewArrivals pattern)
const { data: productList } = product.queries.list(
  productIds.length
    ? { source: 'selected', source_value: productIds }
    : null
);

// Map id → product for O(1) lookup
const productMap = useMemo(() =>
  new Map(productList?.products?.map(p => [String(p.id), p]) ?? []),
  [productList]
);
```

> **SSR note:** `product.queries.list()` returns `null` on the server and resolves client-side.
> The component renders with `productMap` empty until hydration completes.

### Close interactions (useEffect)

```typescript
// Escape key
useEffect(() => {
  if (activeIndex === null) return;
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setActiveIndex(null);
      hotRefs.current[activeIndex]?.focus();
    }
  };
  document.addEventListener('keydown', handler);
  return () => document.removeEventListener('keydown', handler);
}, [activeIndex]);

// Click outside
useEffect(() => {
  if (activeIndex === null) return;
  const handler = (e: MouseEvent) => {
    if (mediaRef.current && !mediaRef.current.contains(e.target as Node)) {
      setActiveIndex(null);
    }
  };
  document.addEventListener('mousedown', handler);
  return () => document.removeEventListener('mousedown', handler);
}, [activeIndex]);
```

### JSX structure

```
<section className="s-block--forme-lookbook" aria-label={t('blocks.lookbook.aria')}>
  <div className="container">
    <div className="look__grid">
      {/* Left copy column */}
      <div className="look__copy">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="display look__title">{heading || t('blocks.lookbook.heading')}</h2>
        {lede && <p className="lede">{lede}</p>}
        <div className="look__items">
          {items.map((item, i) => {
            const prod = productMap.get(item.product);
            return (
              <button key={i} className={`look__item${activeIndex===i?' is-on':''}`}
                type="button" onClick={() => setActiveIndex(i===activeIndex?null:i)}
                aria-pressed={activeIndex === i}>
                <b>{'0'}{i + 1}</b>
                <span>{prod?.name ?? t('blocks.lookbook.loading')}</span>
                <em>{prod ? useMoney().format(prod.price.amount) : ''}</em>
              </button>
            );
          })}
        </div>
        {showCta && (
          <div>
            <a className="btn btn--primary" href={cta_url}>
              {ctaLabel}  {/* total_label + formatted sum, or just cta_text */}
            </a>
          </div>
        )}
      </div>

      {/* Media column */}
      <div className="look__media" ref={mediaRef}
           onClick={(e) => {
             // Close if click on the image itself (not on a hotspot/popover)
             if (e.target === e.currentTarget || e.target === mediaRef.current?.querySelector('img'))
               setActiveIndex(null);
           }}>
        <img src={image} alt={t('blocks.lookbook.aria')} loading="lazy" decoding="async" />

        {items.map((item, i) => {
          const isActive = activeIndex === i;
          const prod = productMap.get(item.product);
          const panelId = `lookbook-pop-${uid}-${i}`;
          const btnId   = `lookbook-btn-${uid}-${i}`;
          const x = clamp(parseFloat(String(item.x)), 0, 100);
          const y = clamp(parseFloat(String(item.y)), 0, 100);

          return (
            <Fragment key={i}>
              {/* Hotspot button */}
              <button
                id={btnId}
                ref={el => { hotRefs.current[i] = el; }}
                className={`hot${isActive ? ' is-on' : ''}`}
                type="button"
                style={{ left: `${x}%`, top: `${y}%` }}
                aria-expanded={isActive}
                aria-controls={panelId}
                aria-label={prod?.name ?? t('blocks.lookbook.open_product', {name: i+1})}
                onClick={(e) => { e.stopPropagation(); setActiveIndex(isActive ? null : i); }}
              >
                <i>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </i>
              </button>

              {/* Product popover */}
              {isActive && (
                <div
                  id={panelId}
                  ref={el => { popRefs.current[i] = el; }}
                  className="pop"
                  role="dialog"
                  aria-modal="false"
                  aria-label={prod?.name ?? t('blocks.lookbook.loading')}
                  style={calcPopStyle(x, y)}
                  onClick={(e) => e.stopPropagation()}
                >
                  {prod ? (
                    <>
                      <img src={prod.thumbnail} alt="" />
                      <div className="pop__b">
                        <strong>{prod.name}</strong>
                        <em>{useMoney().format(prod.price.amount)}</em>
                        <a className="link-u" href={prod.url}>
                          {t('blocks.lookbook.shop_now')}
                        </a>
                      </div>
                    </>
                  ) : (
                    <div className="pop__b pop__b--loading">
                      <strong>{t('blocks.lookbook.loading')}</strong>
                    </div>
                  )}
                  <button
                    className="pop__close"
                    type="button"
                    aria-label={t('blocks.lookbook.close')}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(null);
                      hotRefs.current[i]?.focus();
                    }}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  </div>
</section>
```

### `calcPopStyle(x, y)` helper

```typescript
function calcPopStyle(x: number, y: number): React.CSSProperties {
  const style: React.CSSProperties = { position: 'absolute' };
  if (y >= 50) {
    style.bottom = `calc(${100 - y}% + 24px)`;
  } else {
    style.top = `calc(${y}% + 24px)`;
  }
  if (x > 60) {
    style.right = `calc(${100 - x}% - 10px)`;
  } else {
    style.left = `${x}%`;
  }
  return style;
}
```

### `clamp(value, min, max)` helper

```typescript
const clamp = (v: number, min: number, max: number) =>
  Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : min;
```

### `useMoney()` for price formatting

Import from `@salla.sa/twilight-theme-engine/product` — same as ProductCard.

---

## CSS design: `_lookbook.scss`

```scss
// --- Section -----------------------------------------------------------------

.s-block--forme-lookbook {
  background: var(--forme-alt);
  padding-top: 0;
}

// --- 12-column lookbook grid -------------------------------------------------

.look__grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 20px;
  align-items: center;
}

// --- Copy column (cols 1–4) --------------------------------------------------

.look__copy {
  grid-column: 1 / 5;
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.look__copy .eyebrow { color: var(--forme-accent-text); }

.look__title {
  font-family: var(--salla-font-heading, inherit);
  font-size: clamp(44px, 4.6cqw, 72px);
  font-weight: var(--forme-display-weight, 600);
  letter-spacing: var(--forme-display-tracking, -0.03em);
  line-height: var(--forme-display-leading, 0.98);
  text-wrap: balance;
  margin: 0;
}

.look__copy .lede {
  font-size: var(--forme-lede-size, 17px);
  line-height: var(--forme-lede-leading, 1.6);
  color: var(--forme-muted);
  margin: 0;
}

// --- Product list ------------------------------------------------------------

.look__items {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--forme-border-strong);
}

.look__item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  gap: 12px;
  align-items: center;
  min-height: 56px;
  border-bottom: 1px solid var(--forme-border-strong);
  text-align: start;
  width: 100%;
  background: none;
  border-inline: none;
  border-top: none;
  padding: 0;
  cursor: pointer;
  color: inherit;

  @media (prefers-reduced-motion: no-preference) {
    transition: color 0.2s;
  }

  &:hover,
  &.is-on {
    color: var(--forme-accent-text);
  }

  &:focus-visible {
    @include forme-focus-ring;
  }
}

.look__item b {
  font-size: 12px;
  font-weight: 600;
  color: var(--forme-muted);
}

.look__item span { font-weight: 500; }

.look__item em {
  font-style: normal;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

// --- Media column (cols 6–13) ------------------------------------------------

.look__media {
  grid-column: 6 / 13;
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  cursor: pointer;

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    pointer-events: none; // let media div handle clicks
  }
}

// --- Hotspot button ----------------------------------------------------------

.hot {
  position: absolute;
  z-index: 2;
  width: 44px;
  height: 44px;
  margin: -22px 0 0 -22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;

  &:focus-visible {
    @include forme-focus-ring;
    border-radius: 50%;
  }
}

.hot i {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--forme-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 14px rgba(0, 0, 0, 0.18);
  position: relative;

  @media (prefers-reduced-motion: no-preference) {
    transition:
      transform 0.3s var(--forme-ease),
      background 0.3s;
  }
}

// Pulse ring (only when motion allowed)
@media (prefers-reduced-motion: no-preference) {
  .hot:not(.is-on) i::before {
    content: '';
    position: absolute;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.9);
    animation: lookbook-pulse 2.6s var(--forme-ease) infinite;
  }
}

body.no-animate .hot i::before { display: none; }

@keyframes lookbook-pulse {
  0%           { transform: scale(1); opacity: 0.9; }
  80%, 100%    { transform: scale(1.9); opacity: 0; }
}

.hot svg {
  width: 12px;
  height: 12px;
  stroke: var(--forme-text);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 0.3s var(--forme-ease);
  }
}

.hot:hover i {
  transform: scale(1.1);
}

.hot.is-on i {
  background: var(--forme-accent);
}

.hot.is-on svg {
  stroke: var(--forme-on-accent);
  transform: rotate(45deg);
}

// --- Popover card ------------------------------------------------------------

.pop {
  position: absolute;
  z-index: 3;
  width: 300px;
  background: var(--forme-bg);
  color: var(--forme-text);
  display: grid;
  grid-template-columns: 92px 1fr;
  gap: 14px;
  padding: 12px;
  box-shadow: 0 18px 40px -18px rgba(0, 0, 0, 0.35);

  @media (prefers-reduced-motion: no-preference) {
    animation: lookbook-pop-in 0.35s var(--forme-ease) both;
  }
}

body.no-animate .pop { animation: none; }

@keyframes lookbook-pop-in {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: none; }
}

.pop > img {
  width: 92px;
  height: 115px;
  object-fit: cover;
  display: block;
}

.pop__b {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.pop__b strong {
  font-weight: 500;
  line-height: 1.3;
}

.pop__b em {
  font-style: normal;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.pop__b .link-u {
  margin-top: auto;
  align-self: flex-start;
  font-size: 11.5px;
}

// --- Popover close button ----------------------------------------------------

.pop__close {
  position: absolute;
  top: 8px;
  inset-inline-end: 8px;
  width: 24px;
  height: 24px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--forme-muted);

  svg {
    width: 14px;
    height: 14px;
    stroke: currentColor;
    fill: none;
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  &:hover { color: var(--forme-text); }

  &:focus-visible {
    @include forme-focus-ring;
    border-radius: 2px;
  }
}

// --- Tablet (≤ 1024px): stacked, media first ---------------------------------

@media (max-width: 1024px) {
  .look__copy {
    grid-column: 1 / 13;
    order: 2;
  }

  .look__media {
    grid-column: 1 / 13;
    order: 1;
  }
}

// --- Mobile (≤ 640px): edge-to-edge image, pop pinned to bottom --------------

@media (max-width: 640px) {
  .look__media {
    margin-inline: -10px; // break out of container gutter
  }

  .look__title { font-size: 36px; }

  // All popovers pin to bottom regardless of hotspot position
  .pop {
    left: 12px !important;
    right: 12px !important;
    inset-inline: 12px !important;
    width: auto !important;
    top: auto !important;
    bottom: 12px !important;
  }
}
```

---

## twilight.json component schema

```json
{
  "key": "<uuid>",
  "title": { "en": "Lookbook", "ar": "لوك بوك" },
  "icon": "sicon-image",
  "path": "home.forme-lookbook",
  "is_default": false,
  "fields": [
    {
      "type": "static", "format": "description", "id": "lookbook-desc",
      "value": "<div>صورة قابلة للتسوّق: نقاط تفاعلية على الصورة تعرض بيانات المنتج من متجرك.</div>"
    },
    { "type": "string", "icon": "sicon-image", "id": "image",
      "label": "الصورة الرئيسية", "format": "image", "required": true,
      "description": "صورة بنسبة 4:5 — المقاس المثالي 800×1000 بكسل." },
    { "type": "string", "icon": "sicon-format-text-alt", "id": "eyebrow",
      "label": "نص صغير (Eyebrow)", "format": "text", "required": false,
      "placeholder": "لوك بوك", "minLength": 0, "maxLength": 60 },
    { "type": "string", "icon": "sicon-typography", "id": "heading",
      "label": "عنوان القسم", "format": "text", "required": false,
      "placeholder": "ارتدِها على طريقتك", "minLength": 0, "maxLength": 100 },
    { "type": "string", "icon": "sicon-typography", "id": "lede",
      "label": "وصف القسم (اختياري)", "format": "textarea", "required": false,
      "placeholder": "جملة وصفية...", "minLength": 0, "maxLength": 200 },
    { "type": "string", "icon": "sicon-type-square", "id": "cta_text",
      "label": "نص زر الكل (اختياري)", "format": "text", "required": false,
      "placeholder": "تسوّق الإطلالة كاملة", "minLength": 0, "maxLength": 60 },
    { "type": "string", "icon": "sicon-link", "id": "cta_url",
      "label": "رابط الزر (اختياري)", "format": "url", "required": false },
    { "type": "string", "icon": "sicon-typography", "id": "total_label",
      "label": "بادئة مجموع السعر (اختياري)", "format": "text", "required": false,
      "placeholder": "تسوّق الإطلالة —", "minLength": 0, "maxLength": 60,
      "description": "إذا مُلئ تظهر قيمة المجموع بعده تلقائياً." },
    {
      "id": "items",
      "type": "collection",
      "format": "collection",
      "required": true,
      "minLength": 1,
      "maxLength": 5,
      "item_label": "نقطة",
      "value": [
        { "items.product": null, "items.x": 44, "items.y": 24 },
        { "items.product": null, "items.x": 66, "items.y": 48 },
        { "items.product": null, "items.x": 47, "items.y": 84 }
      ],
      "fields": [
        { "id": "items.product", "type": "items", "format": "dropdown-list",
          "icon": "sicon-t-shirt", "label": "المنتج", "source": "products",
          "searchable": true, "required": true, "selected": [], "options": [] },
        { "type": "number", "icon": "sicon-move-horizontal", "id": "items.x",
          "label": "الموضع الأفقي (0=يسار، 100=يمين)", "format": "number",
          "required": true, "value": 50, "minLength": 0, "maxLength": 100,
          "description": "نسبة مئوية من الحافة اليسرى للصورة." },
        { "type": "number", "icon": "sicon-move", "id": "items.y",
          "label": "الموضع العمودي (0=أعلى، 100=أسفل)", "format": "number",
          "required": true, "value": 50, "minLength": 0, "maxLength": 100,
          "description": "نسبة مئوية من أعلى الصورة." }
      ]
    }
  ]
}
```

---

## Dependencies

| Dependency | Status | Notes |
|---|---|---|
| `product.queries.list` | Existing (`@salla.sa/twilight-theme-engine/api/product`) | Same as `NewArrivals.tsx` |
| `useMoney` | Existing (`@salla.sa/twilight-theme-engine/hooks`) | Price formatting |
| `useId` | React 18 built-in | Stable IDs for aria-controls |
| `useRef`, `useState`, `useEffect`, `useMemo`, `Fragment` | React built-ins | — |
| `--forme-alt`, `--forme-bg`, `--forme-text`, `--forme-muted`, `--forme-accent`, `--forme-on-accent`, `--forme-accent-text`, `--forme-border-strong`, `--forme-ease` | Existing palette tokens | No new CSS variables |
| `forme-focus-ring` mixin | Existing | From `forme-tokens.scss` |

---

## Edge cases

| Case | Handling |
|---|---|
| `image` empty | `return null` |
| Product not found in API | Popover shows `t('blocks.lookbook.unavailable')`, list item is hidden |
| `items.x` or `items.y` invalid | `clamp(parseFloat(value), 0, 100)` with NaN fallback to 50 |
| Hotspot near edge (x > 90) | Pop `right` override prevents overflow |
| All products loading | Hotspot buttons render; list items show loading text; CTA without price |
| 1 hotspot | No list needed below the copy; consider conditional rendering of `.look__items` |
| 5 hotspots | Grid fills; pop positions auto-calculated; Escape/focus cycling works |
| Multiple instances | Each has own `useState`, `useRef`, `uid` — fully independent |
| SSR | `activeIndex` starts `null`, no pops rendered; event listeners in `useEffect` |

---

## Testing strategy

### Unit tests (automated)

| Test ID | Description |
|---|---|
| LK-T01 | Returns null when image undefined |
| LK-T02 | Returns null when items empty |
| LK-T03 | Renders section when image + items present |
| LK-T04 | Section has aria-label |
| LK-T05 | Correct number of .hot buttons |
| LK-T06 | Hotspot has correct left/top inline style |
| LK-T07 | Hotspot has aria-expanded="false" initially |
| LK-T08 | Clicking hotspot sets aria-expanded="true" |
| LK-T09 | Clicking active hotspot closes it (aria-expanded="false") |
| LK-T10 | Clicking different hotspot switches active (closes first, opens second) |
| LK-T11 | Escape closes active popover |
| LK-T12 | Popover not rendered when no hotspot is active |
| LK-T13 | Popover renders when hotspot is active |
| LK-T14 | Popover has role="dialog" |
| LK-T15 | Close button in popover closes it |
| LK-T16 | Clicking media container (not hotspot/popover) closes popover |
| LK-T17 | Correct number of .look__item buttons in list |
| LK-T18 | Clicking .look__item[i] activates hotspot i |
| LK-T19 | CTA renders when both cta_text and cta_url set |
| LK-T20 | No CTA when only cta_text set |
| LK-T21 | Eyebrow renders when set |
| LK-T22 | Heading renders in h2.look__title |
| LK-T23 | Lede renders when set |
| LK-T24 | X=120 clamped to 100 in hotspot left style |
| LK-T25 | Multiple instances have independent state |

### Browser / manual QA

| Task ID | Scenario | Viewport |
|---|---|---|
| LK-QA01 | 3 hotspots, tap each popover, AR + EN | 1440px |
| LK-QA02 | Tablet: media on top, copy below | 768px |
| LK-QA03 | Mobile: edge-to-edge, pops at bottom | 390px |
| LK-QA04 | Escape closes and returns focus | 1440px |
| LK-QA05 | Click outside media closes popover | 1440px |
| LK-QA06 | Close button inside popover works | 1440px |
| LK-QA07 | Pulse animation visible (motion allowed) | 1440px |
| LK-QA08 | Pulse absent with prefers-reduced-motion | 1440px |
| LK-QA09 | Pop-in animation on open | 1440px |
| LK-QA10 | Product data loads (name, price, image, link) | 1440px |
| LK-QA11 | Product not found: unavailable message | 1440px |
| LK-QA12 | List item activates hotspot | 1440px |
| LK-QA13 | CTA with total price | 1440px |
| LK-QA14 | Hotspot near edge: pop stays in bounds | 1440px |
| LK-QA15 | RTL: hotspot X from physical left | 1440px AR |
| LK-QA16 | Multiple instances independent | 1440px |

---

## Git checkpoint strategy

| Checkpoint | Commit |
|---|---|
| After spec + plan + tasks | `docs: 009 Lookbook spec, plan, tasks` |
| After tests + component + SCSS | `feat: 009 LookbookBlock component, SCSS, tests` |
| After twilight.json + router + locales | `feat: 009 register forme-lookbook, twilight.json, locales` |
| After verification | `chore: 009 Lookbook tests pass, manifest clean` |

---

## Subagent delegation

| Work unit | Ownership | Constraint |
|---|---|---|
| `LookbookBlock.tsx` + `_lookbook.scss` + tests | Dedicated subagent | Does not touch shared files |
| `twilight.json` | Parent | Shared file |
| `app/router.tsx` | Parent | Shared file |
| `locales/ar.json` + `locales/en.json` | Parent | Same commit |
| `app/styles/app.scss` | Parent | Shared file |
| `app/components/home/index.ts` | Subagent | — |
