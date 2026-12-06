---
description: "Implementation plan for the FORME Story Section home block"
---

# Plan: FORME Story Section Block

**Feature**: `007-story-section`
**Spec**: `specs/007-story-section/spec.md`
**Branch**: `001-storefront-foundation`

---

## Extension point

**Home block registration** via `registerHomeComponents()` in `app/router.tsx`.

Docs confirmation: `AGENTS.md` §"Components and registry". Block key `forme-story`,
path `home.forme-story`. No engine fork. No route file.

---

## Project structure impact

### New files

| File | Purpose |
|---|---|
| `app/components/home/StoryBlock.tsx` | Story block component |
| `app/styles/04-components/_story.scss` | Story-specific CSS |
| `specs/007-story-section/spec.md` | Feature specification |
| `specs/007-story-section/plan.md` | This document |
| `specs/007-story-section/tasks.md` | Task list |
| `tests/components/home/StoryBlock.test.tsx` | Unit tests |

### Modified files

| File | Change |
|---|---|
| `twilight.json` | Add `forme-story` component |
| `app/router.tsx` | Register `'forme-story': StoryBlock` + config |
| `app/styles/app.scss` | Add `@import './04-components/story'` |
| `app/components/home/index.ts` | Export `StoryBlock` |
| `locales/ar.json` | Add `blocks.story.aria` |
| `locales/en.json` | Add `blocks.story.aria` |

---

## Component design: `StoryBlock.tsx`

```
StoryBlock(data)
├── data guard:  if (!data.image) return null
├── focalPos:    { top: '50% 20%', center: '50% 50%', bottom: '50% 80%' }[data.image_focal ?? 'center']
├── motionAllowed: useMotionAllowed()
├── copyRef:     useRef<HTMLDivElement>(null)
├── useEffect → IntersectionObserver (only when motionAllowed)
│     threshold: 0.1
│     on enter: copyRef.current.classList.add('is-revealed')
│     disconnect after first fire
│     cleanup: observer.disconnect()
├── <section className="s-block--forme-story" aria-label={t('blocks.story.aria')}>
│     <div className="container">
│       <div className="story">
│         <StoryMedia ... />
│         <div className="story__copy" ref={copyRef}>
│           {eyebrow && <p className="eyebrow">{eyebrow}</p>}
│           <h2 className="display story__title">{title}</h2>
│           {lede && <p className="lede">{lede}</p>}
│           {items.length > 0 && <StoryList items={items} />}
│           {cta_text && cta_url && (
│             <div><a className="btn btn--primary" href={cta_url}>{cta_text}</a></div>
│           )}
│         </div>
│       </div>
│     </div>
│   </section>
```

### `StoryMedia` (inline or extracted)

```
StoryMedia({ image, focalPos, videoUrl, tag, altText })
├── <div className="story__media">
│     {/* Video: direct MP4/WebM only. Poster = image. Hidden via CSS on reduced-motion. */}
│     {videoUrl && (
│       <video
│         className="story__video"
│         src={videoUrl}
│         autoPlay muted loop playsInline
│         poster={image}
│         aria-hidden="true"
│       />
│     )}
│     <img
│       src={image}
│       alt={altText || ''}
│       loading="lazy"
│       decoding="async"
│       className={videoUrl ? 'story__img story__img--has-video' : 'story__img'}
│       style={{ objectPosition: focalPos }}
│     />
│     {tag && <span className="story__tag">{tag}</span>}
│   </div>
```

> **Note on video alt:** The video is `aria-hidden="true"` (purely decorative background).
> The image provides the visual content and has its alt text.

> **Note on SSR:** `useEffect` runs only on the client. The SSR HTML renders `.story__copy`
> without `.will-animate`, so it is always visible before hydration.

### `StoryList` (inline or extracted)

```
StoryList({ items })
├── <ul className="story__list">
│     {items.map((item, i) => (
│       <li key={i}>
│         <b>{String(i + 1).padStart(2, '0')}</b>
│         <div>
│           <strong>{item.heading}</strong>
│           {item.description && <span>{item.description}</span>}
│         </div>
│       </li>
│     ))}
│   </ul>
```

---

## Scroll-reveal implementation

```typescript
// In StoryBlock useEffect:
useEffect(() => {
  const el = copyRef.current;
  if (!el || !motionAllowed) return;

  el.classList.add('will-animate');

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('is-revealed');
        observer.disconnect();
      }
    },
    { threshold: 0.1 }
  );
  observer.observe(el);
  return () => observer.disconnect();
}, [motionAllowed]);
```

The CSS drives the visual state; the component only toggles class names.

---

## CSS design: `_story.scss`

```scss
// --- Section -----------------------------------------------------------------

.s-block--forme-story {
  background: var(--forme-bg);
}

// --- 12-column story grid ----------------------------------------------------

.story {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 20px;
  align-items: center;
}

// --- Media column (cols 1–7) -------------------------------------------------

.story__media {
  grid-column: 1 / 8;
  position: relative;
  aspect-ratio: 6 / 7;
  overflow: hidden;
  background: var(--forme-alt);
}

.story__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

// When video is present, fade image to 0 (video plays over it)
.story__img--has-video {
  opacity: 0;
  transition: opacity 0.4s;
}

// Video: covers the media container
.story__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

// Hide video for reduced-motion users
@media (prefers-reduced-motion: reduce) {
  .story__video { display: none; }
  .story__img--has-video { opacity: 1; }
}

// Also hide video when G4 no-animate is active
body.no-animate {
  .story__video { display: none; }
  .story__img--has-video { opacity: 1; }
}

// --- Image tag chip ----------------------------------------------------------

.story__tag {
  position: absolute;
  inset-inline-start: 24px;
  bottom: 24px;
  background: var(--forme-bg);
  padding: 12px 16px;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--forme-text);
}

// --- Copy column (cols 9–12) -------------------------------------------------

.story__copy {
  grid-column: 9 / 13;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.story__copy .eyebrow {
  color: var(--forme-accent-text);
}

// --- Display heading ---------------------------------------------------------

.story__title {
  // Uses FORME's display type scale (defined in forme-tokens.scss)
  font-size: clamp(44px, 4.6cqw, 72px);
  font-family: var(--salla-font-heading, inherit);
  font-weight: var(--forme-display-weight, 600);
  letter-spacing: var(--forme-display-tracking, -0.03em);
  line-height: var(--forme-display-leading, 0.98);
  text-wrap: balance;
}

// --- Numbered list -----------------------------------------------------------

.story__list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--forme-border);
  list-style: none;
  margin: 0;
  padding: 0;
}

.story__list li {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 8px;
  padding: 18px 0;
  border-bottom: 1px solid var(--forme-border);
}

.story__list b {
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--forme-accent-text);
  padding-top: 2px;
}

.story__list strong {
  display: block;
  font-weight: 600;
  margin-bottom: 2px;
}

.story__list span {
  color: var(--forme-muted);
  font-size: 14px;
}

// --- Scroll-reveal (progressive enhancement — SSR renders at full opacity) ---

.story__copy.will-animate {
  opacity: 0;
  transform: translateY(20px);

  @media (prefers-reduced-motion: no-preference) {
    transition:
      opacity 0.7s var(--forme-ease),
      transform 0.7s var(--forme-ease);
  }
}

.story__copy.is-revealed {
  opacity: 1;
  transform: none;
}

// G4 override (Phase 2 — inert until body.no-animate is added)
body.no-animate .story__copy.will-animate {
  opacity: 1;
  transform: none;
  transition: none;
}

// --- Tablet (≤ 1024px): 50/50 split, numbered list hidden -------------------

@media (max-width: 1024px) {
  .story__media { grid-column: 1 / 7; }
  .story__copy  { grid-column: 7 / 13; }
  .story__list  { display: none; }
}

// --- Mobile (≤ 640px): stacked, 4:5 aspect, list visible --------------------

@media (max-width: 640px) {
  .story {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  .story__media { aspect-ratio: 4 / 5; }

  .story__title { font-size: 40px; }

  .story__copy { gap: 20px; }

  .story__list { display: flex; }  // restore list hidden by tablet rule
}
```

---

## twilight.json component schema

```json
{
  "key": "<uuid>",
  "title": { "en": "Story Section", "ar": "قسم القصة" },
  "icon": "sicon-book-open-01",
  "path": "home.forme-story",
  "is_default": false,
  "fields": [
    {
      "type": "static",
      "format": "description",
      "id": "story-desc",
      "value": "<div>قسم تحريري: صورة كبيرة + عنوان display + قائمة مرقّمة وقصة المتجر.</div>"
    },
    {
      "type": "string",
      "icon": "sicon-image",
      "id": "image",
      "label": "صورة القصة",
      "format": "image",
      "required": true,
      "description": "صورة بورتريه — المقاس المثالي 800×933 بكسل (نسبة 6:7)."
    },
    {
      "id": "image_focal",
      "type": "items",
      "format": "dropdown-list",
      "icon": "sicon-image",
      "label": "تركيز الصورة",
      "source": "Manual",
      "required": false,
      "selected": [{ "label": "المركز (افتراضي)", "value": "center", "key": "story-focal-center" }],
      "options": [
        { "label": "أعلى الصورة", "value": "top",    "key": "story-focal-top"    },
        { "label": "المركز (افتراضي)", "value": "center", "key": "story-focal-center" },
        { "label": "أسفل الصورة", "value": "bottom", "key": "story-focal-bottom" }
      ]
    },
    {
      "type": "string",
      "icon": "sicon-video",
      "id": "video_url",
      "label": "رابط الفيديو (اختياري)",
      "format": "url",
      "required": false,
      "description": "ملف MP4 أو WebM مباشر. يُشغَّل تلقائياً بدون صوت فوق الصورة. يُخفى عند تفضيل المستخدم لتقليل الحركة."
    },
    {
      "type": "string",
      "icon": "sicon-tag-01",
      "id": "tag",
      "label": "نص التاج على الصورة (اختياري)",
      "format": "text",
      "required": false,
      "placeholder": "معيار FORME",
      "minLength": 0,
      "maxLength": 60,
      "description": "يظهر كبطاقة صغيرة أسفل الصورة. اتركه فارغاً لإخفاؤه."
    },
    {
      "type": "string",
      "icon": "sicon-format-text-alt",
      "id": "eyebrow",
      "label": "نص صغير (Eyebrow)",
      "format": "text",
      "required": false,
      "placeholder": "قصتنا",
      "minLength": 0,
      "maxLength": 60
    },
    {
      "type": "string",
      "icon": "sicon-typography",
      "id": "title",
      "label": "العنوان الرئيسي",
      "format": "text",
      "required": true,
      "placeholder": "كل تفصيلة مهمة.",
      "minLength": 1,
      "maxLength": 100
    },
    {
      "type": "string",
      "icon": "sicon-typography",
      "id": "lede",
      "label": "وصف القسم (اختياري)",
      "format": "textarea",
      "required": false,
      "placeholder": "جملة تعريفية بقيم المتجر...",
      "minLength": 0,
      "maxLength": 300
    },
    {
      "type": "string",
      "icon": "sicon-type-square",
      "id": "cta_text",
      "label": "نص الزر (اختياري)",
      "format": "text",
      "required": false,
      "placeholder": "اكتشف قصتنا",
      "minLength": 0,
      "maxLength": 60
    },
    {
      "type": "string",
      "icon": "sicon-link",
      "id": "cta_url",
      "label": "رابط الزر (اختياري)",
      "format": "url",
      "required": false,
      "description": "يظهر الزر فقط عند ملء كلا الحقلين."
    },
    {
      "id": "items",
      "type": "collection",
      "format": "collection",
      "required": true,
      "minLength": 1,
      "maxLength": 5,
      "label": null,
      "item_label": "ميزة",
      "value": [
        { "items.heading": "الألياف الطبيعية أولًا",    "items.description": "قطن عضوي وكتان وميرينو وصوف معاد تدويره." },
        { "items.heading": "إنتاج بكميات محدودة",        "items.description": "قطع أقل، ننتجها مع شركاء نزورهم بأنفسنا."  },
        { "items.heading": "مصممة لتدوم",               "items.description": "خياطة مدعّمة وخامات صادقة وإصلاح مجاني."   }
      ],
      "fields": [
        {
          "type": "string",
          "icon": "sicon-typography",
          "id": "items.heading",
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
          "placeholder": "وصف قصير...",
          "minLength": 0,
          "maxLength": 120
        }
      ]
    }
  ]
}
```

---

## Dependencies

| Dependency | Status | Notes |
|---|---|---|
| `useMotionAllowed` hook | Existing (`app/hooks/useMotionAllowed.ts`) | Checks `prefers-reduced-motion` + G4 |
| `IntersectionObserver` | Native browser API | No polyfill needed; not available in jsdom tests |
| `useRef`, `useEffect` | React built-ins | — |
| `--forme-bg`, `--forme-alt`, `--forme-border`, `--forme-text`, `--forme-muted`, `--forme-accent-text` | Existing | No new CSS variables |
| `--forme-display-weight/tracking/leading` | Existing in `forme-tokens.scss` | Display font variables |
| `--forme-ease`, `--forme-gutter`, `--forme-section` | Existing | — |
| `getCdnImageUrl` | Existing engine util | Used for image optimization |

---

## Edge cases

| Case | Handling |
|---|---|
| `image` empty/undefined | `return null` — block invisible |
| `title` empty | Engine enforces `required: true`; still renders with empty string |
| `video_url` invalid | Browser silently fails; image remains visible |
| `tag` empty | No `.story__tag` element rendered |
| `cta_text` set, `cta_url` empty | No button rendered |
| `cta_url` set, `cta_text` empty | No button rendered |
| 5 items (max) | List renders all 5; CSS handles height automatically |
| Very long heading (100 chars) | `text-wrap: balance` and `clamp` font-size prevent overflow |
| Observer not supported | `window.IntersectionObserver` check → skip animation; content always visible |
| Multiple instances | Each has its own `useRef` and `useEffect` → independent reveal |

---

## Testing strategy

### Unit tests (automated — `tests/components/home/StoryBlock.test.tsx`)

| Test ID | Description |
|---|---|
| ST-T01 | Returns null when `image` is undefined |
| ST-T02 | Returns null when `image` is empty string |
| ST-T03 | Renders section when image is provided |
| ST-T04 | Section has aria-label |
| ST-T05 | Story title renders in `<h2>` with class `story__title` |
| ST-T06 | Eyebrow renders when set |
| ST-T07 | Eyebrow absent when not set |
| ST-T08 | Lede renders when set |
| ST-T09 | Tag chip renders when `tag` is set |
| ST-T10 | Tag chip absent when `tag` is empty |
| ST-T11 | CTA renders when both `cta_text` and `cta_url` are set |
| ST-T12 | CTA absent when only `cta_text` is set |
| ST-T13 | CTA absent when only `cta_url` is set |
| ST-T14 | CTA link href matches `cta_url` |
| ST-T15 | Numbered list renders correct number of items |
| ST-T16 | Auto-numbers: first item shows `01`, third shows `03` |
| ST-T17 | Item heading renders in `<strong>` |
| ST-T18 | Item description renders when set |
| ST-T19 | Item description absent when empty |
| ST-T20 | `<video>` element rendered when `video_url` is set |
| ST-T21 | No `<video>` element when `video_url` is empty |
| ST-T22 | Image has `loading="lazy"` attribute |
| ST-T23 | Focal point `top` → `objectPosition: '50% 20%'` |
| ST-T24 | Focal point `bottom` → `objectPosition: '50% 80%'` |
| ST-T25 | Focal point default (undefined) → `objectPosition: '50% 50%'` |

### Browser / manual QA (developer must run `pnpm dev`)

| Task ID | Scenario | Viewport |
|---|---|---|
| ST-QA01 | 3 items, default layout, AR + EN | 1440px |
| ST-QA02 | Tablet: 50/50, list hidden | 768px |
| ST-QA03 | Mobile: stacked, 4:5, list visible | 390px |
| ST-QA04 | Scroll reveal: copy fades in when scrolled to view | 1440px |
| ST-QA05 | Reveal disabled with G4 / reduced-motion | 1440px |
| ST-QA06 | Video loop playing over image | 1440px |
| ST-QA07 | Video hidden on reduced-motion | 1440px |
| ST-QA08 | Focal point top/center/bottom | 1440px |
| ST-QA09 | Tag chip at bottom-left of image | 1440px |
| ST-QA10 | CTA button links correctly | 1440px |
| ST-QA11 | No image → block invisible | any |
| ST-QA12 | RTL: image right, copy left, tag chip position | 1440px AR |
| ST-QA13 | Multiple instances: independent reveal | 1440px |
| ST-QA14 | Palette switch: heading color, border colors | 1440px |

---

## Git checkpoint strategy

| Checkpoint | Commit message |
|---|---|
| After spec + plan + tasks | `docs: 007 Story Section spec, plan, tasks` |
| After tests + component + SCSS | `feat: 007 StoryBlock component, SCSS, tests` |
| After twilight.json + router + locales | `feat: 007 register forme-story, twilight.json, locales` |
| After verification | `chore: 007 Story all tests pass, manifest clean` |

---

## Subagent delegation

| Work unit | Ownership | Constraint |
|---|---|---|
| `StoryBlock.tsx` + `_story.scss` + tests | Dedicated subagent | Does not touch shared files |
| `twilight.json` component addition | Parent (Technical Lead) | Shared file |
| `app/router.tsx` registration | Parent (Technical Lead) | Shared file |
| `locales/ar.json` + `locales/en.json` | Parent (Technical Lead) | Both files updated in same commit |
| `app/styles/app.scss` import | Parent (Technical Lead) | Shared file |
| `app/components/home/index.ts` export | Subagent (same as component) | — |
