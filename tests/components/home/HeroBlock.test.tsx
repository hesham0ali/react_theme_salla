import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import { HeroBlock, resolveCta, HERO_DEST_PATHS } from '../../../app/components/home/HeroBlock';

// ---- mocks ----------------------------------------------------------------

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (src: string | undefined) => src,
  getCdnImageSrcSet: (src: string | undefined) => src ?? '',
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className, tabIndex }: Record<string, unknown>) => (
    <a href={String(to)} className={String(className ?? '')} tabIndex={tabIndex as number | undefined}>
      {children as React.ReactNode}
    </a>
  ),
}));

let motionAllowed = true;
vi.mock('../../../app/hooks/useMotionAllowed', () => ({
  useMotionAllowed: () => motionAllowed,
}));

// useTwilight — mutable so individual tests can override forme_animations.
let themeSettings: Record<string, unknown> = {};
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: themeSettings }, store: {} }),
}));

// ---- helpers ---------------------------------------------------------------

const makeSlide = (overrides: Record<string, string> = {}) => ({
  image: 'https://cdn.test/slide.jpg',
  title: 'Hero title',
  ...overrides,
});

function renderHero(slides: Record<string, string>[], extraData: Record<string, unknown> = {}) {
  return render(<HeroBlock data={{ slides: slides.map((s) => makeSlide(s)), ...extraData }} />);
}

// ---- tests -----------------------------------------------------------------

describe('HeroBlock', () => {
  beforeEach(() => {
    motionAllowed = true;
    themeSettings = {};
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // --- empty / no images ---------------------------------------------------

  it('renders nothing when data.slides is empty', () => {
    const { container } = render(<HeroBlock data={{ slides: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders nothing when no slide has an image', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ title: 'No image' }] }} />
    );
    expect(container.firstChild).toBeNull();
  });

  // --- single slide --------------------------------------------------------

  it('renders the section with correct ARIA roles for a single slide', () => {
    const { container } = renderHero([{}]);
    const section = container.querySelector('section.forme-hero');
    expect(section).not.toBeNull();
    expect(section!.getAttribute('aria-roledescription')).toBe('carousel');
    expect(section!.getAttribute('aria-label')).toBe('Featured campaigns');
  });

  it('renders no nav controls for a single slide', () => {
    const { container } = renderHero([{}]);
    expect(container.querySelector('.hero__ui')).toBeNull();
    expect(container.querySelector('.hero__bars')).toBeNull();
  });

  it('marks the only slide as active', () => {
    const { container } = renderHero([{}]);
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides).toHaveLength(1);
    expect(slides[0].classList.contains('is-active')).toBe(true);
    expect(slides[0].getAttribute('aria-hidden')).toBeNull(); // active → not hidden
  });

  it('assigns slide 1 high fetch priority and eager loading', () => {
    const { container } = renderHero([{}, {}]);
    const firstSlide = container.querySelector('.hero__slide:first-child')!;
    const img = firstSlide.querySelector<HTMLImageElement>('.hero__img')!;
    // Check HTML attributes (jsdom does not reflect loading/fetchpriority as properties)
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });

  it('assigns lazy loading to subsequent slide images', () => {
    const { container } = renderHero([{}, {}]);
    const secondSlide = container.querySelector<HTMLElement>('.hero__slide:nth-child(2)');
    const img = secondSlide!.querySelector<HTMLImageElement>('.hero__img')!;
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('fetchpriority')).toBeNull();
  });

  // --- multi-slide structure -----------------------------------------------

  it('renders nav controls for multiple slides', () => {
    const { container } = renderHero([{}, {}, {}]);
    expect(container.querySelector('.hero__ui')).not.toBeNull();
    expect(container.querySelector('.hero__bars')).not.toBeNull();
    expect(container.querySelector('.hero__nav')).not.toBeNull();
  });

  it('shows the correct slide counter', () => {
    const { container } = renderHero([{}, {}, {}]);
    const counter = container.querySelector('.hero__count');
    expect(counter?.textContent?.trim().replace(/\s+/g, ' ')).toContain('1');
    expect(counter?.textContent).toContain('3');
  });

  it('renders one progress bar per slide', () => {
    const { container } = renderHero([{}, {}, {}]);
    expect(container.querySelectorAll('.hero__bar')).toHaveLength(3);
  });

  it('marks the first bar as active initially', () => {
    const { container } = renderHero([{}, {}]);
    expect(container.querySelector('.hero__bar.is-active')).not.toBeNull();
    expect(container.querySelectorAll('.hero__bar.is-active')).toHaveLength(1);
    expect(container.querySelector('.hero__bar')!.classList.contains('is-active')).toBe(true);
  });

  // --- ARIA on slides -------------------------------------------------------

  it('marks inactive slides as aria-hidden', () => {
    const { container } = renderHero([{}, {}]);
    const inactive = container.querySelector('.hero__slide:nth-child(2)');
    expect(inactive?.getAttribute('aria-hidden')).toBe('true');
  });

  it('assigns role=group and aria-roledescription=slide to each slide', () => {
    const { container } = renderHero([{}, {}]);
    const slides = container.querySelectorAll('.hero__slide');
    slides.forEach((s) => {
      expect(s.getAttribute('role')).toBe('group');
      expect(s.getAttribute('aria-roledescription')).toBe('slide');
    });
  });

  it('assigns aria-label n / total to each slide', () => {
    const { container } = renderHero([{}, {}, {}]);
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides[0].getAttribute('aria-label')).toBe('1 / 3');
    expect(slides[1].getAttribute('aria-label')).toBe('2 / 3');
    expect(slides[2].getAttribute('aria-label')).toBe('3 / 3');
  });

  // --- navigation ----------------------------------------------------------

  it('clicking Next advances the active slide', () => {
    const { container } = renderHero([{}, {}, {}]);
    fireEvent.click(container.querySelector('[aria-label="Next slide"]')!);
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides[1].classList.contains('is-active')).toBe(true);
    expect(slides[0].classList.contains('is-active')).toBe(false);
  });

  it('clicking Prev wraps from slide 1 to the last slide', () => {
    const { container } = renderHero([{}, {}, {}]);
    fireEvent.click(container.querySelector('[aria-label="Previous slide"]')!);
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides[2].classList.contains('is-active')).toBe(true);
  });

  it('clicking a progress bar jumps to that slide', () => {
    const { container } = renderHero([{}, {}, {}]);
    const bars = container.querySelectorAll<HTMLButtonElement>('.hero__bar');
    fireEvent.click(bars[2]);
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides[2].classList.contains('is-active')).toBe(true);
  });

  it('marks previous bars as is-done after navigating forward', () => {
    const { container } = renderHero([{}, {}, {}]);
    fireEvent.click(container.querySelector('[aria-label="Next slide"]')!);
    const bars = container.querySelectorAll('.hero__bar');
    expect(bars[0].classList.contains('is-done')).toBe(true);
    expect(bars[1].classList.contains('is-active')).toBe(true);
  });

  // --- auto-advance --------------------------------------------------------

  it('auto-advances after SLIDE_DUR_MS when motion is allowed', () => {
    const { container } = renderHero([{}, {}]);
    act(() => vi.advanceTimersByTime(7000));
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides[1].classList.contains('is-active')).toBe(true);
  });

  it('does not auto-advance with prefers-reduced-motion', () => {
    motionAllowed = false;
    const { container } = renderHero([{}, {}]);
    act(() => vi.advanceTimersByTime(7000));
    const slides = container.querySelectorAll('.hero__slide');
    expect(slides[0].classList.contains('is-active')).toBe(true);
  });

  it('pauses auto-advance on mouse enter and resumes on mouse leave', () => {
    const { container } = renderHero([{}, {}]);
    const section = container.querySelector('section')!;
    fireEvent.mouseEnter(section);
    act(() => vi.advanceTimersByTime(7000));
    // Still on slide 1
    expect(container.querySelector('.hero__slide.is-active')!.getAttribute('aria-label')).toBe('1 / 2');
    fireEvent.mouseLeave(section);
    act(() => vi.advanceTimersByTime(7000));
    // Now advanced
    expect(container.querySelector('.hero__slide.is-active')!.getAttribute('aria-label')).toBe('2 / 2');
  });

  it('pauses auto-advance when focus enters the section', () => {
    const { container } = renderHero([{}, {}]);
    const section = container.querySelector('section')!;
    fireEvent.focus(section);
    act(() => vi.advanceTimersByTime(14000));
    expect(container.querySelector('.hero__slide.is-active')!.getAttribute('aria-label')).toBe('1 / 2');
  });

  it('resumes auto-advance when focus leaves the section', () => {
    const { container } = renderHero([{}, {}]);
    const section = container.querySelector('section')!;
    fireEvent.focus(section);
    act(() => vi.advanceTimersByTime(7000));
    // Still paused, on slide 1
    expect(container.querySelector('.hero__slide.is-active')!.getAttribute('aria-label')).toBe('1 / 2');
    // Blur away from section
    fireEvent.blur(section, { relatedTarget: document.body });
    act(() => vi.advanceTimersByTime(7000));
    // Now advanced
    expect(container.querySelector('.hero__slide.is-active')!.getAttribute('aria-label')).toBe('2 / 2');
  });

  // --- copy rendering ------------------------------------------------------

  it('renders eyebrow, title, subtitle when set', () => {
    const { container } = renderHero([{
      eyebrow: 'Autumn 2026',
      title: 'The Art of Dressing',
      subtitle: 'Modern essentials',
    }]);
    expect(container.querySelector('.hero__eyebrow')?.textContent).toBe('Autumn 2026');
    expect(container.querySelector('.hero__title')?.textContent).toBe('The Art of Dressing');
    expect(container.querySelector('.hero__sub')?.textContent).toBe('Modern essentials');
  });

  it('renders primary and secondary CTA links', () => {
    const { container } = renderHero([{
      cta_text: 'Shop Now',
      cta_url: '/collections',
      cta2_text: 'View Lookbook',
      cta2_url: '/lookbook',
    }]);
    const links = container.querySelectorAll<HTMLAnchorElement>('.hero__ctas a');
    expect(links).toHaveLength(2);
    expect(links[0].textContent).toBe('Shop Now');
    expect(links[0].href).toContain('/collections');
    expect(links[1].textContent).toBe('View Lookbook');
  });

  it('renders no CTA section when no cta_text is set', () => {
    const { container } = renderHero([{ title: 'No CTA' }]);
    expect(container.querySelector('.hero__ctas')).toBeNull();
  });

  // --- align variant -------------------------------------------------------

  it('adds hero__slide--end class when align is "end"', () => {
    const { container } = renderHero([{ align: 'end' }]);
    expect(container.querySelector('.hero__slide--end')).not.toBeNull();
  });

  it('defaults to hero__slide--start when align is unset', () => {
    const { container } = renderHero([{}]);
    expect(container.querySelector('.hero__slide--start')).not.toBeNull();
  });

  // --- mobile image --------------------------------------------------------

  it('renders a separate mobile image when mobile_image is set', () => {
    const { container } = renderHero([{
      image: 'desktop.jpg',
      mobile_image: 'mobile.jpg',
    }]);
    const imgs = container.querySelectorAll<HTMLImageElement>('.hero__img');
    expect(imgs).toHaveLength(2);
    expect(imgs[0].classList.contains('hero__img--desktop')).toBe(true);
    expect(imgs[1].classList.contains('hero__img--m')).toBe(true);
  });

  it('renders only one image when mobile_image is not set', () => {
    const { container } = renderHero([{}]);
    expect(container.querySelectorAll('.hero__img')).toHaveLength(1);
  });

  // --- nav arrows RTL class ------------------------------------------------

  it('renders nav arrows with the hero__nav-icon class for RTL CSS targeting', () => {
    const { container } = renderHero([{}, {}]);
    const icons = container.querySelectorAll('.hero__nav-icon');
    expect(icons.length).toBeGreaterThan(0);
  });
});

// =============================================================================
// resolveCta — CTA destination resolution
// =============================================================================

describe('resolveCta', () => {
  it('uses quick-select destination path when set and not "custom"', () => {
    expect(resolveCta('products', undefined)).toBe('/products');
    expect(resolveCta('categories', undefined)).toBe('/categories');
    expect(resolveCta('brands', undefined)).toBe('/brands');
    expect(resolveCta('contact', undefined)).toBe('/contact');
    expect(resolveCta('blog', undefined)).toBe('/blog');
    expect(resolveCta('account', undefined)).toBe('/account');
  });

  it('falls through to cta_url when dest is "custom"', () => {
    expect(resolveCta('custom', '/collections/summer')).toBe('/collections/summer');
  });

  it('falls through to cta_url when dest is undefined', () => {
    expect(resolveCta(undefined, '/sale')).toBe('/sale');
  });

  it('returns "/" when both dest and url are absent', () => {
    expect(resolveCta(undefined, undefined)).toBe('/');
    expect(resolveCta('custom', undefined)).toBe('/');
  });

  it('handles engine array format [{value}] for dest', () => {
    expect(resolveCta([{ value: 'products' }], undefined)).toBe('/products');
    expect(resolveCta([{ value: 'custom' }], '/sale')).toBe('/sale');
    expect(resolveCta([{ value: 'custom' }], undefined)).toBe('/');
  });

  it('handles engine array with no value key', () => {
    expect(resolveCta([{}], '/fallback')).toBe('/fallback');
  });

  it('ignores unknown dest values and falls back to cta_url', () => {
    expect(resolveCta('invalid-destination', '/my-url')).toBe('/my-url');
  });

  it('HERO_DEST_PATHS covers expected internal destinations', () => {
    for (const key of ['products', 'categories', 'brands', 'contact', 'blog', 'account']) {
      expect(HERO_DEST_PATHS[key]).toMatch(/^\//);
    }
  });
});

// =============================================================================
// HeroBlock — animation settings and modifier classes
// =============================================================================

describe('HeroBlock — animation settings', () => {
  beforeEach(() => { themeSettings = {}; vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('adds forme-hero--no-animate class when hero_animate is false', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', title: 'T' }], hero_animate: false }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).not.toBeNull();
  });

  it('does not add forme-hero--no-animate when hero_animate is true (default)', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', title: 'T' }] }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).toBeNull();
  });

  it('suppresses autoplay when master hero_animate is false', () => {
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg' }, { image: 'img2.jpg' }],
        hero_animate: false,
      }} />
    );
    act(() => vi.advanceTimersByTime(10000));
    // Slide 1 still active — no autoplay
    expect(container.querySelector('.hero__slide:first-child')!.classList.contains('is-active')).toBe(true);
  });

  it('adds forme-hero--no-ken-burns class when hero_ken_burns is false', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_ken_burns: false }} />
    );
    expect(container.querySelector('.forme-hero--no-ken-burns')).not.toBeNull();
  });

  it('adds forme-hero--no-crossfade class when hero_crossfade is false', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_crossfade: false }} />
    );
    expect(container.querySelector('.forme-hero--no-crossfade')).not.toBeNull();
  });

  it('adds forme-hero--no-text-anim class when hero_animate_text is false', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_animate_text: false }} />
    );
    expect(container.querySelector('.forme-hero--no-text-anim')).not.toBeNull();
  });

  it('master off (no-animate) overrides individual on flags — no individual classes needed', () => {
    // When master is off, we only need the master class, not individual ones
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg' }],
        hero_animate: false,
        hero_ken_burns: true,   // explicitly on — but master overrides
        hero_crossfade: true,
        hero_animate_text: true,
      }} />
    );
    const section = container.querySelector('.forme-hero')!;
    expect(section.classList.contains('forme-hero--no-animate')).toBe(true);
    // Individual classes not added when master is off (master owns the responsibility)
    expect(section.classList.contains('forme-hero--no-ken-burns')).toBe(false);
  });

  it('applies custom slide duration to --hero-dur CSS variable', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_slide_duration: 10 }} />
    );
    const section = container.querySelector<HTMLElement>('.forme-hero')!;
    expect(section.style.getPropertyValue('--hero-dur')).toBe('10000ms');
  });

  it('clamps slide duration to minimum 2s', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_slide_duration: 0 }} />
    );
    const section = container.querySelector<HTMLElement>('.forme-hero')!;
    expect(section.style.getPropertyValue('--hero-dur')).toBe('2000ms');
  });

  it('defaults --hero-dur to 7000ms when hero_slide_duration is unset', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }] }} />
    );
    const section = container.querySelector<HTMLElement>('.forme-hero')!;
    expect(section.style.getPropertyValue('--hero-dur')).toBe('7000ms');
  });

  it('applies custom transition duration to --hero-transition-dur', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_transition_duration: 2.5 }} />
    );
    const section = container.querySelector<HTMLElement>('.forme-hero')!;
    expect(section.style.getPropertyValue('--hero-transition-dur')).toBe('2500ms');
  });
});

// =============================================================================
// HeroBlock — header overlap (hero_header_overlap)
// =============================================================================

describe('HeroBlock — header overlap', () => {
  it('adds forme-hero-block class by default (overlap enabled)', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }] }} />
    );
    expect(container.querySelector('.forme-hero-block')).not.toBeNull();
  });

  it('adds forme-hero-block when hero_header_overlap is true', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_header_overlap: true }} />
    );
    expect(container.querySelector('.forme-hero-block')).not.toBeNull();
  });

  it('omits forme-hero-block when hero_header_overlap is false (separate mode)', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_header_overlap: false }} />
    );
    expect(container.querySelector('.forme-hero-block')).toBeNull();
    // The base forme-hero class is still present
    expect(container.querySelector('.forme-hero')).not.toBeNull();
  });
});

// =============================================================================
// HeroBlock — per-slide color CSS custom properties
// =============================================================================

describe('HeroBlock — per-slide colors', () => {
  it('applies heading_color as --hero-heading-color on the slide element', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', heading_color: '#FF0000' }] }} />
    );
    const slide = container.querySelector<HTMLElement>('.hero__slide')!;
    expect(slide.style.getPropertyValue('--hero-heading-color')).toBe('#FF0000');
  });

  it('applies eyebrow_color as --hero-eyebrow-color', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', eyebrow_color: '#FFAA00' }] }} />
    );
    const slide = container.querySelector<HTMLElement>('.hero__slide')!;
    expect(slide.style.getPropertyValue('--hero-eyebrow-color')).toBe('#FFAA00');
  });

  it('applies cta2_border_color as --hero-cta2-border', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', cta2_border_color: '#00FF00' }] }} />
    );
    const slide = container.querySelector<HTMLElement>('.hero__slide')!;
    expect(slide.style.getPropertyValue('--hero-cta2-border')).toBe('#00FF00');
  });

  it('renders merchant overlay when both overlay_color and overlay_opacity are set', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', overlay_color: '#000000', overlay_opacity: 50 }] }} />
    );
    expect(container.querySelector('.hero__overlay')).not.toBeNull();
    const slide = container.querySelector<HTMLElement>('.hero__slide')!;
    expect(slide.style.getPropertyValue('--hero-overlay-color')).toBe('#000000');
    expect(slide.style.getPropertyValue('--hero-overlay-opacity')).toBe('0.5');
  });

  it('does not render overlay when overlay_opacity is 0', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', overlay_color: '#000', overlay_opacity: 0 }] }} />
    );
    expect(container.querySelector('.hero__overlay')).toBeNull();
  });

  it('does not render overlay when overlay_color is absent', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', overlay_opacity: 50 }] }} />
    );
    expect(container.querySelector('.hero__overlay')).toBeNull();
  });

  it('applies hero_control_color to --hero-control-color on the section', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_control_color: '#FFFF00' }} />
    );
    const section = container.querySelector<HTMLElement>('.forme-hero')!;
    expect(section.style.getPropertyValue('--hero-control-color')).toBe('#FFFF00');
  });

  it('omits --hero-control-color when hero_control_color is unset', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }] }} />
    );
    const section = container.querySelector<HTMLElement>('.forme-hero')!;
    expect(section.style.getPropertyValue('--hero-control-color')).toBe('');
  });
});

// =============================================================================
// HeroBlock — CTA destination rendering
// =============================================================================

describe('HeroBlock — CTA destination rendering', () => {
  it('uses quick-select destination for primary CTA', () => {
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg', cta_text: 'Shop', cta_dest: 'products' }],
      }} />
    );
    const link = container.querySelector<HTMLAnchorElement>('.btn--hero-light');
    expect(link?.getAttribute('href')).toBe('/products');
  });

  it('uses cta_url when dest is "custom"', () => {
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg', cta_text: 'Shop', cta_dest: 'custom', cta_url: '/sale' }],
      }} />
    );
    expect(container.querySelector<HTMLAnchorElement>('.btn--hero-light')?.getAttribute('href')).toBe('/sale');
  });

  it('uses cta_url when dest is absent', () => {
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg', cta_text: 'Shop', cta_url: '/summer' }],
      }} />
    );
    expect(container.querySelector<HTMLAnchorElement>('.btn--hero-light')?.getAttribute('href')).toBe('/summer');
  });

  it('falls back to "/" when both dest and url are absent', () => {
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg', cta_text: 'Shop' }],
      }} />
    );
    expect(container.querySelector<HTMLAnchorElement>('.btn--hero-light')?.getAttribute('href')).toBe('/');
  });
});

// =============================================================================
// HeroBlock — G4 global animation kill-switch (forme_animations)
// Priority: prefers-reduced-motion > forme_animations > hero_animate > individual flags
// =============================================================================

describe('HeroBlock — G4 global animation kill-switch', () => {
  beforeEach(() => { themeSettings = {}; vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('adds forme-hero--no-animate when forme_animations is false', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }] }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).not.toBeNull();
  });

  it('global false overrides block hero_animate: true', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_animate: true }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).not.toBeNull();
  });

  it('global false overrides all individual on flags (no-animate is sufficient)', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg' }],
        hero_animate: true,
        hero_ken_burns: true,
        hero_crossfade: true,
        hero_animate_text: true,
      }} />
    );
    const section = container.querySelector('.forme-hero')!;
    expect(section.classList.contains('forme-hero--no-animate')).toBe(true);
    expect(section.classList.contains('forme-hero--no-ken-burns')).toBe(false);
    expect(section.classList.contains('forme-hero--no-crossfade')).toBe(false);
    expect(section.classList.contains('forme-hero--no-text-anim')).toBe(false);
  });

  it('suppresses autoplay when forme_animations is false', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{
        slides: [{ image: 'img.jpg' }, { image: 'img2.jpg' }],
        hero_autoplay: true,
      }} />
    );
    act(() => vi.advanceTimersByTime(10000));
    expect(container.querySelector('.hero__slide:first-child')!.classList.contains('is-active')).toBe(true);
  });

  it('does not add forme-hero--no-animate when forme_animations is true', () => {
    themeSettings = { forme_animations: true };
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }] }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).toBeNull();
  });

  it('does not add forme-hero--no-animate when forme_animations is unset (default on)', () => {
    themeSettings = {};
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }] }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).toBeNull();
  });

  it('block hero_animate: false still disables when global is on', () => {
    themeSettings = { forme_animations: true };
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg' }], hero_animate: false }} />
    );
    expect(container.querySelector('.forme-hero--no-animate')).not.toBeNull();
  });

  it('slide content remains visible when forme_animations is false', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'img.jpg', title: 'Still visible' }] }} />
    );
    expect(container.querySelector('.hero__title')?.textContent).toBe('Still visible');
    expect(container.querySelector('.hero__slide.is-active')).not.toBeNull();
  });

  it('carousel navigation still works when forme_animations is false', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{ slides: [{ image: 'a.jpg' }, { image: 'b.jpg' }] }} />
    );
    fireEvent.click(container.querySelector('[aria-label="Next slide"]')!);
    expect(container.querySelector('.hero__slide:nth-child(2)')!.classList.contains('is-active')).toBe(true);
  });

  // ---- 011: Hero height desktop (FR-H01) -----------------------------------

  describe('Hero height desktop', () => {
    it('original → no desktop height class', () => {
      const { container } = renderHero([{}], { hero_height_desktop: 'original' });
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--h-desktop-/);
    });

    it('unset → no desktop height class (backward compat)', () => {
      const { container } = renderHero([{}]);
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--h-desktop-/);
    });

    it('compact → forme-hero--h-desktop-compact', () => {
      const { container } = renderHero([{}], { hero_height_desktop: 'compact' });
      expect(container.querySelector('.forme-hero--h-desktop-compact')).not.toBeNull();
    });

    it('medium → forme-hero--h-desktop-medium', () => {
      const { container } = renderHero([{}], { hero_height_desktop: 'medium' });
      expect(container.querySelector('.forme-hero--h-desktop-medium')).not.toBeNull();
    });

    it('full → forme-hero--h-desktop-full', () => {
      const { container } = renderHero([{}], { hero_height_desktop: 'full' });
      expect(container.querySelector('.forme-hero--h-desktop-full')).not.toBeNull();
    });

    it('accepts items-array format from engine', () => {
      const { container } = renderHero([{}], {
        hero_height_desktop: [{ value: 'compact' }],
      });
      expect(container.querySelector('.forme-hero--h-desktop-compact')).not.toBeNull();
    });
  });

  // ---- 011: Hero height mobile (FR-H02) ------------------------------------

  describe('Hero height mobile', () => {
    it('original → no mobile height class', () => {
      const { container } = renderHero([{}], { hero_height_mobile: 'original' });
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--h-mobile-/);
    });

    it('compact → forme-hero--h-mobile-compact', () => {
      const { container } = renderHero([{}], { hero_height_mobile: 'compact' });
      expect(container.querySelector('.forme-hero--h-mobile-compact')).not.toBeNull();
    });

    it('medium → forme-hero--h-mobile-medium', () => {
      const { container } = renderHero([{}], { hero_height_mobile: 'medium' });
      expect(container.querySelector('.forme-hero--h-mobile-medium')).not.toBeNull();
    });

    it('full → forme-hero--h-mobile-full', () => {
      const { container } = renderHero([{}], { hero_height_mobile: 'full' });
      expect(container.querySelector('.forme-hero--h-mobile-full')).not.toBeNull();
    });
  });

  // ---- 011: Mobile content alignment (FR-H04) ------------------------------

  describe('Hero mobile align', () => {
    it('start → no align class (default)', () => {
      const { container } = renderHero([{}], { hero_mobile_align: 'start' });
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--mobile-align-/);
    });

    it('unset → no align class (backward compat)', () => {
      const { container } = renderHero([{}]);
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--mobile-align-/);
    });

    it('center → forme-hero--mobile-align-center', () => {
      const { container } = renderHero([{}], { hero_mobile_align: 'center' });
      expect(container.querySelector('.forme-hero--mobile-align-center')).not.toBeNull();
    });

    it('end → forme-hero--mobile-align-end', () => {
      const { container } = renderHero([{}], { hero_mobile_align: 'end' });
      expect(container.querySelector('.forme-hero--mobile-align-end')).not.toBeNull();
    });
  });

  // ---- 011: CTA2 style (FR-H06) --------------------------------------------

  describe('Hero CTA2 style', () => {
    it('outline → no cta2 class (default)', () => {
      const { container } = renderHero([{}], { hero_cta2_style: 'outline' });
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--cta2-/);
    });

    it('unset → no cta2 class (backward compat)', () => {
      const { container } = renderHero([{}]);
      const section = container.querySelector('section.forme-hero')!;
      expect(section.className).not.toMatch(/forme-hero--cta2-/);
    });

    it('solid → forme-hero--cta2-solid', () => {
      const { container } = renderHero([{}], { hero_cta2_style: 'solid' });
      expect(container.querySelector('.forme-hero--cta2-solid')).not.toBeNull();
    });

    it('text-link → forme-hero--cta2-text-link', () => {
      const { container } = renderHero([{}], { hero_cta2_style: 'text-link' });
      expect(container.querySelector('.forme-hero--cta2-text-link')).not.toBeNull();
    });

    it('per-slide cta2_bg inline style is preserved alongside cta2 class', () => {
      const { container } = renderHero(
        [{ cta2_text: 'Shop', cta2_bg: '#FF0000' } as unknown as Record<string, string>],
        { hero_cta2_style: 'solid' }
      );
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--hero-cta2-bg')).toBe('#FF0000');
      expect(container.querySelector('.forme-hero--cta2-solid')).not.toBeNull();
    });
  });

  // ---- 011: G4 animation + height coexistence (FR-C05) ---------------------

  it('forme-hero--no-animate and height modifier coexist when both are set', () => {
    themeSettings = { forme_animations: false };
    const { container } = renderHero([{}], { hero_height_desktop: 'compact' });
    const section = container.querySelector('section.forme-hero')!;
    expect(section.className).toContain('forme-hero--no-animate');
    expect(section.className).toContain('forme-hero--h-desktop-compact');
  });

  // ---- 011: Focal points (FR-H08, FR-H09) ----------------------------------

  describe('Focal point — desktop', () => {
    it('center → no focal CSS vars (default)', () => {
      const { container } = renderHero([{ desktop_focal: 'center' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-x')).toBe('');
      expect(slide.style.getPropertyValue('--focal-y')).toBe('');
    });

    it('unset → no focal CSS vars (backward compat)', () => {
      const { container } = renderHero([{}]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-x')).toBe('');
    });

    it('top-left → --focal-x: left, --focal-y: top', () => {
      const { container } = renderHero([{ desktop_focal: 'top-left' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-x')).toBe('left');
      expect(slide.style.getPropertyValue('--focal-y')).toBe('top');
    });

    it('bottom-right → --focal-x: right, --focal-y: bottom', () => {
      const { container } = renderHero([{ desktop_focal: 'bottom-right' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-x')).toBe('right');
      expect(slide.style.getPropertyValue('--focal-y')).toBe('bottom');
    });

    it('center-right → --focal-x: right, --focal-y: center', () => {
      const { container } = renderHero([{ desktop_focal: 'center-right' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-x')).toBe('right');
      expect(slide.style.getPropertyValue('--focal-y')).toBe('center');
    });

    it('accepts items-array format from engine', () => {
      const { container } = renderHero([{ desktop_focal: [{ value: 'top-center' }] } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-y')).toBe('top');
    });
  });

  describe('Focal point — mobile', () => {
    it('inherit-desktop → no mobile focal vars', () => {
      const { container } = renderHero([{ desktop_focal: 'top-left', mobile_focal: 'inherit-desktop' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-m-x')).toBe('');
      expect(slide.style.getPropertyValue('--focal-m-y')).toBe('');
    });

    it('unset mobile_focal → no mobile focal vars', () => {
      const { container } = renderHero([{ desktop_focal: 'top-left' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-m-x')).toBe('');
    });

    it('bottom-center → --focal-m-x: center, --focal-m-y: bottom', () => {
      const { container } = renderHero([{ mobile_focal: 'bottom-center' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-m-x')).toBe('center');
      expect(slide.style.getPropertyValue('--focal-m-y')).toBe('bottom');
    });

    it('mobile focal set independently of desktop focal', () => {
      const { container } = renderHero([{ desktop_focal: 'top-left', mobile_focal: 'bottom-right' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-x')).toBe('left');
      expect(slide.style.getPropertyValue('--focal-y')).toBe('top');
      expect(slide.style.getPropertyValue('--focal-m-x')).toBe('right');
      expect(slide.style.getPropertyValue('--focal-m-y')).toBe('bottom');
    });

    it('mobile_focal: center with non-center desktop → sets --focal-m-x/y to center', () => {
      const { container } = renderHero([{ desktop_focal: 'top-left', mobile_focal: 'center' } as unknown as Record<string, string>]);
      const slide = container.querySelector('.hero__slide') as HTMLElement;
      expect(slide.style.getPropertyValue('--focal-m-x')).toBe('center');
      expect(slide.style.getPropertyValue('--focal-m-y')).toBe('center');
    });
  });
});
