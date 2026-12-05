---
description: "Implementation plan for the FORME Hero home block"
---

# Plan: FORME Hero Block

## Architecture decisions

### A — Data source: `collection` in twilight.json (not static settings)

The `collection` format supports repeated items (1–3 slides), each with its own fields.  
The alternative (N × flat per-slide settings groups) is harder for merchants to manage and
doesn't scale if we later raise the limit.  
**Decision: `collection` with max 3, min 1.**

### B — Carousel engine: custom React state (no Swiper)

The reference hero uses a pure CSS crossfade with a React-managed `current` index. Using Swiper
(`EnhancedSlider`) would bring a 40 kB library for a component that doesn't need drag/looping
Swiper semantics, and would prevent the Ken Burns CSS animation (which requires knowing the active
slide at render time, not via Swiper callbacks).  
**Decision: own carousel with `useState` + `useEffect`.**

### C — Header transparency: CSS `:has()` selector

The block cannot directly mutate the Header component, and adding a React context would require
changing ThemeLayout. CSS `:has(.forme-hero-block)` applied to `.site-header--home .site-header__bar:not(.is-scrolled)` activates the transparent state automatically whenever the
hero block is present — no JS bridge, no `useEffect`, no DOM mutation.  
`:has()` is baseline in every currently-supported browser (Chrome 105, Firefox 121, Safari 15.4).  
**Decision: CSS `:has(.forme-hero-block)`.**

### D — Progress-bar animation reset: React `key` on the active bar

CSS `animation: heroProg` only restarts on the active element when that element is remounted.
A counter state (`gen`) increments on every slide change; the active bar gets `key={gen}`,
forcing React to remount it and restart the animation.  
**Decision: `gen` counter key.**

### E — LCP image: `fetchPriority="high"` on slide 1

Slide 1's image is always above the fold and is the page's LCP. The other slides are hidden
(`opacity:0; visibility:hidden`) but still in the DOM, so they should be `loading="lazy"` to
avoid pre-loading images the user may never see.

### F — RTL arrows: CSS `scaleX(-1)` flip

Existing arrow components (`ArrowLeftIcon`, `ArrowRightIcon`) point left/right in LTR. In RTL,
"previous" should point right. A CSS rule `[dir='rtl'] .hero__circbtn svg { transform: scaleX(-1) }` flips both, making `ArrowLeftIcon` act as "previous in RTL" (→).
No separate RTL component needed.

---

## Component map

```
app/components/home/HeroBlock.tsx       — the block component
app/styles/04-components/hero.scss      — all hero styles
app/styles/app.scss                     — @import ./04-components/hero
app/styles/critical.scss                — @import ./04-components/hero (above fold)
app/router.tsx                          — registerHomeComponents { 'forme-hero': HeroBlock }
twilight.json                           — components[] entry path: "home.forme-hero"
app/styles/04-components/header.scss   — :has(.forme-hero-block) transparent rule
locales/{ar,en}.json                    — hero locale keys
tests/components/home/HeroBlock.test.tsx
```

---

## Component design: `HeroBlock`

```
HeroBlock({ data })
  ├── filter slides (must have .image)
  ├── useState(current: 0)
  ├── useState(gen: 0)         — increments on every nav to restart progress animation
  ├── useState(paused: false)  — hover / focus
  ├── useMotionAllowed()       — false with prefers-reduced-motion: reduce
  ├── useEffect: auto-advance  — setInterval 7000ms, skipped when paused or !motionAllowed
  │
  └── <section.forme-hero-block.forme-hero
        aria-roledescription="carousel"
        style={{ '--hero-dur': '7s' }}
        onMouseEnter → paused=true
        onMouseLeave → paused=false
        onFocus → paused=true
        onBlur (outside) → paused=false
      >
        {slides.map → <HeroSlide key={i} active={i===current} slide={slide} tabIndex />}
        {count > 1 &&
          <HeroUI current gen count prev next />
        }
      </section>

HeroSlide({ slide, active })
  ├── <div.hero__slide [.is-active] aria-roledescription="slide" aria-hidden={!active}>
  │     <img.hero__img fetchPriority="high"? loading="eager/lazy" />
  │     {mobile_image && <img.hero__img.hero__img--m />}
  │     <div.hero__shade.hero__shade--{align} />
  │     <div.hero__content>
  │       <div.hero__wrap>
  │         <div.hero__copy>
  │           {eyebrow} {title} {subtitle} {CTAs}

HeroUI({ current, gen, count, slides, prev, next })
  ├── <div.hero__ui>
  │     <div.hero__wrap>
  │       <p.hero__count aria-live="polite"> current+1 / count </p>
  │       <div.hero__bars role="tablist">
  │         {slides.map i → <button role="tab" key={i===current ? gen : i}
  │                                 aria-selected cls: is-active/is-done />}
  │       </div>
  │       <nav.hero__nav>
  │         <button.circbtn ArrowLeftIcon />  ← prev
  │         <button.circbtn ArrowRightIcon /> ← next
  │       </nav>
```

---

## CSS design: `hero.scss`

Layer structure (all inside `.forme-hero`):

```
.forme-hero               full-width, negative margin-top, viewport height, overflow hidden
.hero__slide              absolute, opacity 0 / vis hidden; .is-active → opacity 1 / vis visible
.hero__img                abs fill, object-fit cover, scale(1.07) base, .is-active → scale(1)
.hero__img--m             display:none desktop; display:block ≤640px (phone crop)
.hero__shade--start       gradient: 55% from inline-start + 35% from bottom
.hero__shade--end         gradient: 55% from inline-end  + 35% from bottom
.hero__content            abs, flex, align-end, padding-bottom 132px
.hero__wrap               max-width container (1440px max, gutter padding)
.hero__copy               flex-col, gap 22px, max-width 660px
.hero__copy > *           opacity 0, translateY 18px; .is-active → staggered entry
.hero__title              clamp(48px, 5.6vw, 84px); pre-line
.hero__sub                18px, 1.55 leading
.hero__ctas               flex, gap 12px
.btn--hero-light          bg: --forme-bg; color: --forme-text; hover → bg: --forme-accent
.btn--hero-ghost          border rgba(255,255,255,.7), color: white
.hero__ui                 abs, bottom 40px, full-width, z:2
.hero__bars               flex, gap 8px, flex:1
.hero__bar                flex:1, height 44px (hit area), 2px track
.hero__bar.is-active      animation heroProg var(--hero-dur) linear forwards (via key reset)
.hero__bar.is-done        scaleX(1) instant
.hero__circbtn            48px circle, border rgba(255,255,255,.5), white color
```

Responsive breakpoints (using `@media`, not container queries):
- `≤640px`: title 44px, height formula, bars fill row (no max-width), arrows hidden
- `≤1024px`: copy max-width 580px, padding-bottom 100px

Reduced motion:
```scss
@media (prefers-reduced-motion: reduce) {
  .hero__img, .hero__slide, .hero__copy > * { transition: none; animation: none; }
  .hero__bar.is-active i::after { animation: none; transform: scaleX(1); }
}
```

---

## twilight.json entry

```json
{
  "key": "d4e7f2a1-8b3c-4f56-9d0e-1a2b3c4d5e6f",
  "title": { "en": "FORME Hero", "ar": "بطل (FORME)" },
  "icon": "sicon-image",
  "path": "home.forme-hero",
  "is_default": false,
  "fields": [
    { collection fields for slides (1–3) }
  ]
}
```
