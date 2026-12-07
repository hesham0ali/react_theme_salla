import { useCallback, useEffect, useRef, useState } from 'react';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { ArrowLeftIcon, ArrowRightIcon } from '../icons';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { readChoice } from '../../lib/formePalette';

/** CDN widths for a full-viewport hero image. */
const HERO_WIDTHS = [640, 828, 1080, 1280, 1920, 2560] as const;

function heroImageProps(src: string | undefined) {
  return {
    src: getCdnImageUrl(src, { width: 1280 }) ?? src,
    srcSet: getCdnImageSrcSet(src, HERO_WIDTHS),
    sizes: '100vw',
  };
}

/** Maps a quick-select destination value to its internal URL path. */
export const HERO_DEST_PATHS: Record<string, string> = {
  products: '/products',
  categories: '/categories',
  brands: '/brands',
  contact: '/contact',
  blog: '/blog',
  account: '/account',
};

/**
 * Resolve a CTA's href from a quick-select destination and an optional custom URL.
 * Quick-select wins unless it is "custom" or absent; then the custom URL is used.
 * Falls back to '/' when neither is set.
 *
 * The engine delivers `items` field values as either a plain string or an array
 * `[{value: "..."}]` — both forms are handled.
 */
export function resolveCta(dest: string | Array<{value?: string}> | undefined, url: string | undefined): string {
  const destVal = Array.isArray(dest) ? (dest[0] as { value?: string } | undefined)?.value : dest;
  if (destVal && destVal !== 'custom' && HERO_DEST_PATHS[destVal]) return HERO_DEST_PATHS[destVal];
  return url || '/';
}

/** Maps a focal preset value to its physical [x, y] CSS object-position values. */
export const FOCAL_MAP: Record<string, [string, string]> = {
  'top-left':     ['left',   'top'],
  'top-center':   ['center', 'top'],
  'top-right':    ['right',  'top'],
  'center-left':  ['left',   'center'],
  'center':       ['center', 'center'],
  'center-right': ['right',  'center'],
  'bottom-left':  ['left',   'bottom'],
  'bottom-center':['center', 'bottom'],
  'bottom-right': ['right',  'bottom'],
};

export interface HeroSlide {
  image?: string;
  mobile_image?: string;
  /** Desktop image focal point preset (FR-H08). Physical position — identical in RTL/LTR. */
  desktop_focal?: string | Array<{value?: string}>;
  /** Mobile image focal point. 'inherit-desktop' (default) → no mobile vars set → CSS cascade. */
  mobile_focal?: string | Array<{value?: string}>;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  cta_text?: string;
  /** Quick-select destination (items dropdown value or [{value}] array from engine). */
  cta_dest?: string | Array<{value?: string}>;
  cta_url?: string;
  cta2_text?: string;
  cta2_dest?: string | Array<{value?: string}>;
  cta2_url?: string;
  /** 'start' (default, copy on the inline-start side) or 'end' (copy on the inline-end side). */
  align?: string;
  /** Per-slide color overrides — empty string or null means use CSS default. */
  eyebrow_color?: string;
  heading_color?: string;
  sub_color?: string;
  cta_bg?: string;
  cta_color?: string;
  cta2_bg?: string;
  cta2_color?: string;
  cta2_border_color?: string;
  overlay_color?: string;
  overlay_opacity?: number | string;
}

export interface HeroBlockProps {
  data: {
    slides?: HeroSlide[];
    /** Master switch — disable all animations at once regardless of individual settings. */
    hero_animate?: boolean;
    /** Autoplay between slides (default true). */
    hero_autoplay?: boolean;
    /** Seconds per slide when autoplay is on (default 7). */
    hero_slide_duration?: number | string;
    /** Crossfade transition duration in seconds (default 1.1). */
    hero_transition_duration?: number | string;
    /** Ken Burns zoom on slide images (default true). */
    hero_ken_burns?: boolean;
    /** Crossfade transition between slides (default true). */
    hero_crossfade?: boolean;
    /** Staggered text entry animation (default true). */
    hero_animate_text?: boolean;
    /** Transparent header overlaps the hero (default true). */
    hero_header_overlap?: boolean;
    /** Progress bar and nav arrow color (default white). */
    hero_control_color?: string;
    /** Hero height on desktop (original | compact | medium | full). Default: original. */
    hero_height_desktop?: unknown;
    /** Hero height on mobile (original | compact | medium | full). Default: original. */
    hero_height_mobile?: unknown;
    /** Horizontal content alignment on mobile (start | center | end). Default: start. */
    hero_mobile_align?: unknown;
    /** Secondary CTA button style (outline | solid | text-link). Default: outline. */
    hero_cta2_style?: unknown;
    [key: string]: unknown;
  };
}

/** Clamp a value and return it as a CSS-safe string, or undefined if invalid. */
function toOpacity(raw: number | string | undefined): string | undefined {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return String(Math.min(100, Math.max(0, n)) / 100);
}

/**
 * FORME Hero — full-viewport crossfade carousel with Ken Burns photography,
 * animated copy entry, progress-bar navigation and optional transparent-header
 * integration.
 *
 * Data: `twilight.json` `collection` field `slides` (1–3 items) plus global
 * animation and layout flags. Slides without an image are filtered out; the
 * block renders nothing if none have an image.
 *
 * Header overlap: when `hero_header_overlap` is true (default) the CSS class
 * `forme-hero-block` on this element triggers the transparent header via
 * `hero.scss`'s `:has(.forme-hero-block)` selector. When false the class is
 * omitted and the header stays opaque above the hero.
 *
 * Styling: `app/styles/04-components/hero.scss`. Spec: `specs/002-hero-block/`.
 */
export function HeroBlock({ data }: HeroBlockProps) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const motionAllowed = useMotionAllowed();

  const slides = (data.slides ?? []).filter((s) => !!s.image);
  const count = slides.length;

  // G4 animation precedence (highest → lowest):
  //   1. prefers-reduced-motion — handled by useMotionAllowed() and CSS @media rules.
  //   2. forme_animations (global) — false disables all decorative theme animations.
  //   3. hero_animate (block) — may further disable; never overrides a global disable.
  //   4. individual flags (kenBurns, crossfade, animateText) — sub-switches only.
  const themeSettings = theme?.settings as Record<string, unknown> | undefined;
  const globalAnimationsOn = themeSettings?.forme_animations !== false;
  const animateEnabled = globalAnimationsOn && data.hero_animate !== false;
  const autoplay = animateEnabled && data.hero_autoplay !== false;
  const slideDurMs = Math.max(2000, Math.min(30000, Number(data.hero_slide_duration ?? 7) * 1000));
  const transitionDurMs = Math.max(300, Math.min(5000, Number(data.hero_transition_duration ?? 1.1) * 1000));
  const kenBurns = animateEnabled && data.hero_ken_burns !== false;
  const crossfade = animateEnabled && data.hero_crossfade !== false;
  const animateText = animateEnabled && data.hero_animate_text !== false;
  const headerOverlap = data.hero_header_overlap !== false;

  const [current, setCurrent] = useState(0);
  const [gen, setGen] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (i: number) => {
      setCurrent(((i % count) + count) % count);
      setGen((g) => g + 1);
    },
    [count]
  );
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);
  const next = useCallback(() => goTo(current + 1), [current, goTo]);

  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    if (!autoplay || !motionAllowed || paused || count <= 1) return;
    const id = window.setInterval(() => nextRef.current(), slideDurMs);
    return () => clearInterval(id);
  }, [autoplay, motionAllowed, paused, count, gen, slideDurMs]);

  if (!slides.length) return null;

  const handleBlur = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
  };

  // Height modifier classes (FR-H01, FR-H02).
  const heightDesktop = readChoice(data.hero_height_desktop) ?? 'original';
  const heightMobile  = readChoice(data.hero_height_mobile)  ?? 'original';
  const heightDesktopClass = heightDesktop !== 'original' ? `forme-hero--h-desktop-${heightDesktop}` : '';
  const heightMobileClass  = heightMobile  !== 'original' ? `forme-hero--h-mobile-${heightMobile}`  : '';

  // Mobile content alignment modifier (FR-H04).
  const mobileAlign = readChoice(data.hero_mobile_align) ?? 'start';
  const alignMod = mobileAlign !== 'start' ? `forme-hero--mobile-align-${mobileAlign}` : '';

  // CTA2 style modifier (FR-H06).
  const cta2Style = readChoice(data.hero_cta2_style) ?? 'outline';
  const cta2Mod = cta2Style !== 'outline' ? `forme-hero--cta2-${cta2Style}` : '';

  // CSS modifier classes for animation settings.
  const heroMods = [
    !animateEnabled && 'forme-hero--no-animate',
    animateEnabled && !kenBurns && 'forme-hero--no-ken-burns',
    animateEnabled && !crossfade && 'forme-hero--no-crossfade',
    animateEnabled && !animateText && 'forme-hero--no-text-anim',
    heightDesktopClass,
    heightMobileClass,
    alignMod,
    cta2Mod,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={`forme-hero${headerOverlap ? ' forme-hero-block' : ''} ${heroMods}`.trim()}
      aria-roledescription="carousel"
      aria-label={t('blocks.hero.aria', 'Featured campaigns')}
      style={{
        '--hero-dur': `${slideDurMs}ms`,
        '--hero-transition-dur': `${transitionDurMs}ms`,
        ...(data.hero_control_color ? { '--hero-control-color': data.hero_control_color } : {}),
      } as React.CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={handleBlur}
    >
      {slides.map((slide, i) => {
        const isActive = i === current;
        const align = slide.align === 'end' ? 'end' : 'start';
        const hasMobile = !!slide.mobile_image;

        // Per-slide focal point (FR-H08, FR-H09).
        const dFocal = readChoice(slide.desktop_focal) ?? 'center';
        const mFocal = readChoice(slide.mobile_focal) ?? 'inherit-desktop';
        const [dfx, dfy] = FOCAL_MAP[dFocal] ?? ['center', 'center'];
        const focalDesktopVars =
          dFocal !== 'center'
            ? { '--focal-x': dfx, '--focal-y': dfy }
            : {};
        const focalMobileVars =
          mFocal !== 'inherit-desktop' && mFocal !== 'center'
            ? { '--focal-m-x': (FOCAL_MAP[mFocal] ?? ['center', 'center'])[0], '--focal-m-y': (FOCAL_MAP[mFocal] ?? ['center', 'center'])[1] }
            : mFocal === 'center' && dFocal !== 'center'
            ? { '--focal-m-x': 'center', '--focal-m-y': 'center' }
            : {};

        // Per-slide CSS custom properties for color overrides.
        const overlayOpacity = toOpacity(slide.overlay_opacity);
        const slideStyle = {
          ...focalDesktopVars,
          ...focalMobileVars,
          ...(slide.eyebrow_color ? { '--hero-eyebrow-color': slide.eyebrow_color } : {}),
          ...(slide.heading_color ? { '--hero-heading-color': slide.heading_color } : {}),
          ...(slide.sub_color ? { '--hero-sub-color': slide.sub_color } : {}),
          ...(slide.cta_bg ? { '--hero-cta-bg': slide.cta_bg } : {}),
          ...(slide.cta_color ? { '--hero-cta-color': slide.cta_color } : {}),
          ...(slide.cta2_bg ? { '--hero-cta2-bg': slide.cta2_bg } : {}),
          ...(slide.cta2_color ? { '--hero-cta2-color': slide.cta2_color } : {}),
          ...(slide.cta2_border_color ? { '--hero-cta2-border': slide.cta2_border_color } : {}),
          ...(slide.overlay_color && overlayOpacity
            ? {
                '--hero-overlay-color': slide.overlay_color,
                '--hero-overlay-opacity': overlayOpacity,
              }
            : {}),
        } as React.CSSProperties;

        return (
          <div
            key={i}
            className={`hero__slide hero__slide--${align}${isActive ? ' is-active' : ''}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={!isActive || undefined}
            style={slideStyle}
          >
            {/* Desktop (and phone fallback) image — LCP on slide 0. */}
            <img
              className={`hero__img${hasMobile ? ' hero__img--desktop' : ''}`}
              {...heroImageProps(slide.image)}
              alt=""
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding={i === 0 ? 'sync' : 'async'}
              fetchPriority={i === 0 ? 'high' : undefined}
            />
            {/* Optional phone crop: shown only at ≤ 640px via CSS. */}
            {hasMobile && (
              <img
                className="hero__img hero__img--m"
                {...heroImageProps(slide.mobile_image)}
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
            {/* Directional gradient scrim — keeps copy legible over photography. */}
            <div className={`hero__shade hero__shade--${align}`} aria-hidden="true" />
            {/* Merchant overlay tint — only when both color and opacity are set. */}
            {slide.overlay_color && overlayOpacity && (
              <div className="hero__overlay" aria-hidden="true" />
            )}
            {/* Copy */}
            <div className="hero__content">
              <div className="hero__wrap">
                <div className="hero__copy">
                  {slide.eyebrow && (
                    <p className="hero__eyebrow">{slide.eyebrow}</p>
                  )}
                  {slide.title && (
                    <h2 className="hero__title">{slide.title}</h2>
                  )}
                  {slide.subtitle && (
                    <p className="hero__sub">{slide.subtitle}</p>
                  )}
                  {(slide.cta_text || slide.cta2_text) && (
                    <div className="hero__ctas">
                      {slide.cta_text && (
                        <Link
                          to={resolveCta(slide.cta_dest, slide.cta_url)}
                          className="btn btn--hero-light"
                        >
                          {slide.cta_text}
                        </Link>
                      )}
                      {slide.cta2_text && (
                        <Link
                          to={resolveCta(slide.cta2_dest, slide.cta2_url)}
                          className="btn btn--hero-ghost"
                        >
                          {slide.cta2_text}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Controls: counter, progress bars, prev/next — hidden for single slides. */}
      {count > 1 && (
        <div className="hero__ui">
          <div className="hero__wrap hero__ui-inner">
            <p
              className="hero__count"
              aria-live="polite"
              aria-atomic="true"
              aria-label={t('blocks.hero.position', `Slide ${current + 1} of ${count}`)
                .replace('{current}', String(current + 1))
                .replace('{total}', String(count))}
            >
              {current + 1} <span>/ {count}</span>
            </p>

            <div
              className="hero__bars"
              role="tablist"
              aria-label={t('blocks.hero.slides', 'Slides')}
            >
              {slides.map((_, i) => {
                const isBarActive = i === current;
                const isBarDone = i < current;
                const cls = [
                  'hero__bar',
                  isBarActive && 'is-active',
                  isBarDone && 'is-done',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={isBarActive ? gen : i}
                    type="button"
                    role="tab"
                    aria-selected={isBarActive}
                    aria-label={t('blocks.hero.go_slide', `Go to slide ${i + 1}`).replace(
                      '{n}',
                      String(i + 1)
                    )}
                    className={cls}
                    onClick={() => goTo(i)}
                  >
                    <i aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <nav
              className="hero__nav"
              aria-label={t('blocks.hero.nav', 'Slide navigation')}
            >
              <button
                type="button"
                className="circbtn hero__circbtn"
                aria-label={t('blocks.hero.prev', 'Previous slide')}
                onClick={prev}
              >
                <ArrowLeftIcon className="icon hero__nav-icon" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="circbtn hero__circbtn"
                aria-label={t('blocks.hero.next', 'Next slide')}
                onClick={next}
              >
                <ArrowRightIcon className="icon hero__nav-icon" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      )}
    </section>
  );
}
