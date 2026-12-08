import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { PromoTilesBlock } from '../../../app/components/home/PromoTilesBlock';

// ---- mocks ------------------------------------------------------------------

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (src: string | undefined) => src,
  getCdnImageSrcSet: (src: string | undefined) => src ?? '',
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className, style }: Record<string, unknown>) => (
    <a
      href={String(to ?? '#')}
      className={String(className ?? '')}
      style={style as React.CSSProperties | undefined}
    >
      {children as React.ReactNode}
    </a>
  ),
}));

// Expose autoPlay so tests can inspect it.
vi.mock('../../../app/components/common', () => ({
  ScrollCarousel: ({
    children,
    autoPlay,
    className,
  }: {
    children: React.ReactNode;
    autoPlay?: boolean;
    className?: string;
  }) => (
    <div
      data-testid="scroll-carousel"
      data-autoplay={String(autoPlay ?? false)}
      className={className}
    >
      {children}
    </div>
  ),
}));

// Mutable so tests can override forme_animations.
let themeSettings: Record<string, unknown> = {};
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: themeSettings }, store: {} }),
}));

// ---- helpers ----------------------------------------------------------------

function makeTile(overrides: Record<string, unknown> = {}) {
  return {
    'tiles.image': 'https://cdn.test/tile.jpg',
    'tiles.url': '/products/summer',
    'tiles.title': 'عنوان البلاطة',
    ...overrides,
  };
}

function renderPromo(
  tiles: ReturnType<typeof makeTile>[],
  extra: Record<string, unknown> = {},
) {
  return render(<PromoTilesBlock data={{ tiles, ...extra }} />);
}

// ---- tests ------------------------------------------------------------------

describe('PromoTilesBlock', () => {
  beforeEach(() => {
    themeSettings = {};
  });

  // ── 1. Empty / null data ────────────────────────────────────────────────────

  describe('empty / null data', () => {
    it('returns null when tiles is empty array', () => {
      const { container } = render(<PromoTilesBlock data={{ tiles: [] }} />);
      expect(container.firstChild).toBeNull();
    });

    it('returns null when tiles is undefined', () => {
      const { container } = render(<PromoTilesBlock data={{}} />);
      expect(container.firstChild).toBeNull();
    });

    it('renders when tiles has at least one entry', () => {
      const { container } = renderPromo([makeTile()]);
      expect(container.querySelector('.promo-section')).toBeTruthy();
    });

    it('skips rendering img element when tile has no image', () => {
      const { container } = renderPromo([makeTile({ 'tiles.image': null })]);
      expect(container.querySelector('.promo-tile__img')).toBeNull();
    });
  });

  // ── 2. Desktop layouts ──────────────────────────────────────────────────────

  describe('Desktop layouts', () => {
    it('two-equal → .promo-grid--two-equal', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_desktop_layout: 'two-equal',
      });
      expect(container.querySelector('.promo-grid--two-equal')).toBeTruthy();
    });

    it('three-equal → .promo-grid--three-equal', () => {
      const { container } = renderPromo([makeTile(), makeTile(), makeTile()], {
        promo_desktop_layout: 'three-equal',
      });
      expect(container.querySelector('.promo-grid--three-equal')).toBeTruthy();
    });

    it('asymmetric + start → .promo-grid--asymmetric-start', () => {
      const { container } = renderPromo([makeTile(), makeTile(), makeTile()], {
        promo_desktop_layout: 'asymmetric',
        promo_asymmetric_position: 'start',
      });
      expect(container.querySelector('.promo-grid--asymmetric-start')).toBeTruthy();
    });

    it('asymmetric + end → .promo-grid--asymmetric-end', () => {
      const { container } = renderPromo([makeTile(), makeTile(), makeTile()], {
        promo_desktop_layout: 'asymmetric',
        promo_asymmetric_position: 'end',
      });
      expect(container.querySelector('.promo-grid--asymmetric-end')).toBeTruthy();
    });

    it('four-equal → .promo-grid--four-equal', () => {
      const { container } = renderPromo(
        [makeTile(), makeTile(), makeTile(), makeTile()],
        { promo_desktop_layout: 'four-equal' },
      );
      expect(container.querySelector('.promo-grid--four-equal')).toBeTruthy();
    });

    it('single tile → .promo-grid--single-tile regardless of layout setting', () => {
      const { container } = renderPromo([makeTile()], {
        promo_desktop_layout: 'three-equal',
      });
      expect(container.querySelector('.promo-grid--single-tile')).toBeTruthy();
      expect(container.querySelector('.promo-grid--three-equal')).toBeNull();
    });

    it('unset layout → defaults to two-equal', () => {
      const { container } = renderPromo([makeTile(), makeTile()]);
      expect(container.querySelector('.promo-grid--two-equal')).toBeTruthy();
    });

    it('accepts items-array format for desktop layout', () => {
      const { container } = renderPromo([makeTile(), makeTile(), makeTile()], {
        promo_desktop_layout: [{ value: 'three-equal' }],
      });
      expect(container.querySelector('.promo-grid--three-equal')).toBeTruthy();
    });
  });

  // ── 3. Mobile layouts ───────────────────────────────────────────────────────

  describe('Mobile layouts', () => {
    it('stacked → .promo-grid--mobile-stacked', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'stacked',
      });
      expect(container.querySelector('.promo-grid--mobile-stacked')).toBeTruthy();
    });

    it('two-col → .promo-grid--mobile-two-col', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'two-col',
      });
      expect(container.querySelector('.promo-grid--mobile-two-col')).toBeTruthy();
    });

    it('carousel → renders ScrollCarousel and desktop grid', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
      });
      expect(container.querySelector('[data-testid="scroll-carousel"]')).toBeTruthy();
      expect(container.querySelector('.promo-grid--desktop-only')).toBeTruthy();
      expect(container.querySelector('.promo-carousel-wrap')).toBeTruthy();
    });

    it('carousel → desktop grid clone uses forceLazy (all images lazy)', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
      });
      const desktopGrid = container.querySelector('.promo-grid--desktop-only')!;
      const imgs = desktopGrid.querySelectorAll('img');
      imgs.forEach((img) => {
        expect(img.getAttribute('loading')).toBe('lazy');
      });
    });

    it('carousel → carousel wrap tile[0] uses eager loading', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
      });
      const carouselWrap = container.querySelector('.promo-carousel-wrap')!;
      const firstImg = carouselWrap.querySelector('img');
      expect(firstImg?.getAttribute('loading')).toBe('eager');
    });

    it('unset → defaults to stacked', () => {
      const { container } = renderPromo([makeTile(), makeTile()]);
      expect(container.querySelector('.promo-grid--mobile-stacked')).toBeTruthy();
    });
  });

  // ── 4. Section header ───────────────────────────────────────────────────────

  describe('Section header', () => {
    it('renders eyebrow when promo_section_eyebrow is set', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_eyebrow: 'مجموعة جديدة',
      });
      expect(container.querySelector('.promo-section__eyebrow')?.textContent).toBe('مجموعة جديدة');
    });

    it('renders title as h2 when promo_section_title is set', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_title: 'عروض الموسم',
      });
      const h2 = container.querySelector('h2.promo-section__title');
      expect(h2?.textContent).toBe('عروض الموسم');
    });

    it('renders description when promo_section_description is set', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_description: 'اكتشف أحدث التصاميم',
      });
      expect(container.querySelector('.promo-section__description')?.textContent).toBe('اكتشف أحدث التصاميم');
    });

    it('no header when all three section-text fields are absent', () => {
      const { container } = renderPromo([makeTile()]);
      expect(container.querySelector('.promo-section__header')).toBeNull();
    });

    it('no header when all three are null', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_eyebrow: null,
        promo_section_title: null,
        promo_section_description: null,
      });
      expect(container.querySelector('.promo-section__header')).toBeNull();
    });

    it('header present when only eyebrow is set', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_eyebrow: 'تشكيلة حصرية',
      });
      expect(container.querySelector('.promo-section__header')).toBeTruthy();
    });

    it('center alignment → .promo-section__header--center', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_title: 'عنوان',
        promo_section_heading_align: 'center',
      });
      expect(container.querySelector('.promo-section__header--center')).toBeTruthy();
    });

    it('start alignment → .promo-section__header--start (default)', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_title: 'عنوان',
      });
      expect(container.querySelector('.promo-section__header--start')).toBeTruthy();
    });

    it('end alignment → .promo-section__header--end', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_title: 'عنوان',
        promo_section_heading_align: 'end',
      });
      expect(container.querySelector('.promo-section__header--end')).toBeTruthy();
    });
  });

  // ── 5. Section-level CSS vars ───────────────────────────────────────────────

  describe('Section settings — inline CSS vars', () => {
    it('section_width full-width → .promo-section--full-width', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_width: 'full-width',
      });
      expect(container.querySelector('.promo-section--full-width')).toBeTruthy();
    });

    it('section_width contained (default) → no full-width class', () => {
      const { container } = renderPromo([makeTile()]);
      expect(container.querySelector('.promo-section--full-width')).toBeNull();
    });

    it('tile_gap medium → --promo-gap: 12px', () => {
      const { container } = renderPromo([makeTile()], { promo_tile_gap: 'medium' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-gap')).toBe('12px');
    });

    it('tile_gap none → --promo-gap: 0', () => {
      const { container } = renderPromo([makeTile()], { promo_tile_gap: 'none' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-gap')).toBe('0');
    });

    it('tile_gap large → --promo-gap: 24px', () => {
      const { container } = renderPromo([makeTile()], { promo_tile_gap: 'large' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-gap')).toBe('24px');
    });

    it('section_radius rounded → --promo-radius: 8px', () => {
      const { container } = renderPromo([makeTile()], { promo_section_radius: 'rounded' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-radius')).toBe('8px');
    });

    it('section_radius sharp → --promo-radius: 0px', () => {
      const { container } = renderPromo([makeTile()], { promo_section_radius: 'sharp' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-radius')).toBe('0px');
    });

    it('section_radius extra-rounded → --promo-radius: 16px', () => {
      const { container } = renderPromo([makeTile()], { promo_section_radius: 'extra-rounded' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-radius')).toBe('16px');
    });

    it('section_radius inherit → no --promo-radius inline style', () => {
      const { container } = renderPromo([makeTile()], { promo_section_radius: 'inherit' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-radius')).toBe('');
    });

    it('section_spacing compact → --promo-spacing with clamp value', () => {
      const { container } = renderPromo([makeTile()], { promo_section_spacing: 'compact' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-spacing')).toContain('clamp');
    });

    it('section_spacing spacious → --promo-spacing includes 144px', () => {
      const { container } = renderPromo([makeTile()], { promo_section_spacing: 'spacious' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-spacing')).toContain('144px');
    });

    it('section_spacing inherit → no --promo-spacing inline style', () => {
      const { container } = renderPromo([makeTile()]);
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-spacing')).toBe('');
    });

    it('section_bg_color → --promo-section-bg', () => {
      const { container } = renderPromo([makeTile()], { promo_section_bg_color: '#1a1a1a' });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-section-bg')).toBe('#1a1a1a');
    });

    it('no section_bg_color → no --promo-section-bg', () => {
      const { container } = renderPromo([makeTile()]);
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-section-bg')).toBe('');
    });
  });

  // ── 6. Aspect ratios ────────────────────────────────────────────────────────

  describe('Aspect ratios', () => {
    it('portrait → --promo-ratio-desktop: 3/4', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'portrait',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('3/4');
    });

    it('square → --promo-ratio-desktop: 1/1', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'square',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('1/1');
    });

    it('landscape → --promo-ratio-desktop: 4/3', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'landscape',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('4/3');
    });

    it('wide → --promo-ratio-desktop: 16/9', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'wide',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('16/9');
    });

    it('original desktop → --promo-ratio-desktop: auto (not 3/4 fallback)', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'original',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('auto');
    });

    it('original desktop → adds .promo-section--ratio-original-d modifier class', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'original',
      });
      expect(container.querySelector('.promo-section--ratio-original-d')).toBeTruthy();
    });

    it('original desktop → no .promo-section--ratio-original-d when portrait', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'portrait',
      });
      expect(container.querySelector('.promo-section--ratio-original-d')).toBeNull();
    });

    it('mobile aspect square → --promo-ratio-mobile: 1/1', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_mobile: 'square',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-mobile')).toBe('1/1');
    });

    it('original mobile → --promo-ratio-mobile: auto', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_mobile: 'original',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-mobile')).toBe('auto');
    });

    it('desktop and mobile ratios are independent', () => {
      const { container } = renderPromo([makeTile()], {
        promo_aspect_ratio_desktop: 'wide',
        promo_aspect_ratio_mobile: 'square',
      });
      const section = container.querySelector('.promo-section') as HTMLElement;
      expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('16/9');
      expect(section.style.getPropertyValue('--promo-ratio-mobile')).toBe('1/1');
    });
  });

  // ── 7. Scheme ───────────────────────────────────────────────────────────────

  describe('Scheme', () => {
    it('dark → .forme-scheme-dark on section', () => {
      const { container } = renderPromo([makeTile()], { promo_section_scheme: 'dark' });
      expect(container.querySelector('section.forme-scheme-dark')).toBeTruthy();
    });

    it('light → .forme-scheme-light on section', () => {
      const { container } = renderPromo([makeTile()], { promo_section_scheme: 'light' });
      expect(container.querySelector('section.forme-scheme-light')).toBeTruthy();
    });

    it('inherit → no scheme class on section', () => {
      const { container } = renderPromo([makeTile()], { promo_section_scheme: 'inherit' });
      const section = container.querySelector('section')!;
      expect(section.className).not.toContain('forme-scheme-');
    });

    it('unset → no scheme class (backward compat)', () => {
      const { container } = renderPromo([makeTile()]);
      const section = container.querySelector('section')!;
      expect(section.className).not.toContain('forme-scheme-');
    });
  });

  // ── 8. Section header colors ────────────────────────────────────────────────

  describe('Section header colors', () => {
    it('title color → --promo-section-title-color on header', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_title: 'عنوان',
        promo_section_title_color: '#ff0000',
      });
      const header = container.querySelector('.promo-section__header') as HTMLElement;
      expect(header.style.getPropertyValue('--promo-section-title-color')).toBe('#ff0000');
    });

    it('description color → --promo-section-desc-color on header', () => {
      const { container } = renderPromo([makeTile()], {
        promo_section_title: 'عنوان',
        promo_section_description_color: '#0000ff',
      });
      const header = container.querySelector('.promo-section__header') as HTMLElement;
      expect(header.style.getPropertyValue('--promo-section-desc-color')).toBe('#0000ff');
    });

    it('no color → no inline style on header', () => {
      const { container } = renderPromo([makeTile()], { promo_section_title: 'عنوان' });
      const header = container.querySelector('.promo-section__header') as HTMLElement;
      expect(header.style.cssText).toBe('');
    });
  });

  // ── 9. Image loading behavior ───────────────────────────────────────────────

  describe('Image loading behavior', () => {
    it('first tile → loading="eager"', () => {
      const { container } = renderPromo([makeTile(), makeTile()]);
      const imgs = container.querySelectorAll('img.promo-tile__img');
      expect(imgs[0].getAttribute('loading')).toBe('eager');
    });

    it('second tile → loading="lazy"', () => {
      const { container } = renderPromo([makeTile(), makeTile()]);
      const imgs = container.querySelectorAll('img.promo-tile__img');
      expect(imgs[1].getAttribute('loading')).toBe('lazy');
    });

    it('first tile → decoding="sync" and fetchpriority="high"', () => {
      const { container } = renderPromo([makeTile()]);
      const img = container.querySelector('img.promo-tile__img')!;
      expect(img.getAttribute('decoding')).toBe('sync');
      expect(img.getAttribute('fetchpriority')).toBe('high');
    });

    it('second tile → decoding="async" and no fetchpriority', () => {
      const { container } = renderPromo([makeTile(), makeTile()]);
      const imgs = container.querySelectorAll('img.promo-tile__img');
      expect(imgs[1].getAttribute('decoding')).toBe('async');
      expect(imgs[1].getAttribute('fetchpriority')).toBeNull();
    });

    it('mobile_image → renders picture element with source', () => {
      const { container } = renderPromo([
        makeTile({
          'tiles.image': 'https://cdn.test/desktop.jpg',
          'tiles.mobile_image': 'https://cdn.test/mobile.jpg',
        }),
      ]);
      expect(container.querySelector('picture')).toBeTruthy();
      const source = container.querySelector('source');
      expect(source?.getAttribute('media')).toBe('(max-width: 639px)');
    });

    it('no mobile_image → plain img, no picture element', () => {
      const { container } = renderPromo([makeTile({ 'tiles.mobile_image': null })]);
      expect(container.querySelector('picture')).toBeNull();
      expect(container.querySelector('img.promo-tile__img')).toBeTruthy();
    });

    it('image_fit contain → .promo-tile--fit-contain', () => {
      const { container } = renderPromo([makeTile({ 'tiles.image_fit': 'contain' })]);
      expect(container.querySelector('.promo-tile--fit-contain')).toBeTruthy();
    });

    it('image_fit cover (default) → .promo-tile--fit-cover', () => {
      const { container } = renderPromo([makeTile()]);
      expect(container.querySelector('.promo-tile--fit-cover')).toBeTruthy();
    });
  });

  // ── 10. Focal points ────────────────────────────────────────────────────────

  describe('Focal points', () => {
    it('desktop_focal top-left → --promo-tile-focal-x: left, --promo-tile-focal-y: top', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.desktop_focal': 'top-left' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-focal-x')).toBe('left');
      expect(tile.style.getPropertyValue('--promo-tile-focal-y')).toBe('top');
    });

    it('desktop_focal center (default) → no focal CSS vars', () => {
      const { container } = renderPromo([makeTile()]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-focal-x')).toBe('');
      expect(tile.style.getPropertyValue('--promo-tile-focal-y')).toBe('');
    });

    it('mobile_focal top-right → --promo-tile-focal-x-mobile: right, focal-y-mobile: top', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.mobile_focal': 'top-right' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-focal-x-mobile')).toBe('right');
      expect(tile.style.getPropertyValue('--promo-tile-focal-y-mobile')).toBe('top');
    });

    it('mobile_focal inherit-desktop (default) → no mobile focal CSS vars', () => {
      const { container } = renderPromo([makeTile()]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-focal-x-mobile')).toBe('');
      expect(tile.style.getPropertyValue('--promo-tile-focal-y-mobile')).toBe('');
    });
  });

  // ── 11. Text placement: overlay ─────────────────────────────────────────────

  describe('Text placement: overlay', () => {
    it('overlay → .promo-tile__content--overlay', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.text_placement': 'overlay' }),
      ]);
      expect(container.querySelector('.promo-tile__content--overlay')).toBeTruthy();
    });

    it('overlay + text_h_align center → .promo-tile__content--h-center', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.text_placement': 'overlay', 'tiles.text_h_align': 'center' }),
      ]);
      expect(container.querySelector('.promo-tile__content--h-center')).toBeTruthy();
    });

    it('overlay + text_v_align top → .promo-tile__content--v-top', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.text_placement': 'overlay', 'tiles.text_v_align': 'top' }),
      ]);
      expect(container.querySelector('.promo-tile__content--v-top')).toBeTruthy();
    });

    it('overlay + text_v_align bottom (default) → .promo-tile__content--v-bottom', () => {
      const { container } = renderPromo([makeTile({ 'tiles.text_placement': 'overlay' })]);
      expect(container.querySelector('.promo-tile__content--v-bottom')).toBeTruthy();
    });

    it('text_color overlay → --promo-tile-text-color', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.text_color': '#ffffff', 'tiles.text_placement': 'overlay' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-text-color')).toBe('#ffffff');
    });
  });

  // ── 12. Text placement: below ───────────────────────────────────────────────

  describe('Text placement: below', () => {
    it('below → .promo-tile__caption (not .promo-tile__content--overlay)', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.text_placement': 'below' }),
      ]);
      expect(container.querySelector('.promo-tile__caption')).toBeTruthy();
      expect(container.querySelector('.promo-tile__content--overlay')).toBeNull();
    });

    it('content_bg_color below → --promo-tile-content-bg', () => {
      const { container } = renderPromo([
        makeTile({
          'tiles.text_placement': 'below',
          'tiles.content_bg_color': '#f5f5f5',
        }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-content-bg')).toBe('#f5f5f5');
    });

    it('no content_bg_color → no --promo-tile-content-bg', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.text_placement': 'below' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-content-bg')).toBe('');
    });
  });

  // ── 13. Per-tile text content ───────────────────────────────────────────────

  describe('Per-tile text content', () => {
    it('eyebrow present → .promo-tile__eyebrow rendered', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.eyebrow': 'جديد' }),
      ]);
      expect(container.querySelector('.promo-tile__eyebrow')?.textContent).toBe('جديد');
    });

    it('eyebrow null → no .promo-tile__eyebrow', () => {
      const { container } = renderPromo([makeTile({ 'tiles.eyebrow': null })]);
      expect(container.querySelector('.promo-tile__eyebrow')).toBeNull();
    });

    it('title present → .promo-tile__title rendered as h3', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.title': 'مجموعة الصيف' }),
      ]);
      expect(container.querySelector('h3.promo-tile__title')?.textContent).toBe('مجموعة الصيف');
    });

    it('description present → .promo-tile__description rendered', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.description': 'أحدث التصاميم' }),
      ]);
      expect(container.querySelector('.promo-tile__description')?.textContent).toBe('أحدث التصاميم');
    });

    it('description null → no .promo-tile__description', () => {
      const { container } = renderPromo([makeTile({ 'tiles.description': null })]);
      expect(container.querySelector('.promo-tile__description')).toBeNull();
    });
  });

  // ── 14. Overlay type and opacity ────────────────────────────────────────────

  describe('Overlay type and opacity', () => {
    it('overlay_type gradient → .promo-tile__overlay--gradient', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.overlay_type': 'gradient', 'tiles.text_placement': 'overlay' }),
      ]);
      expect(container.querySelector('.promo-tile__overlay--gradient')).toBeTruthy();
    });

    it('overlay_type solid → .promo-tile__overlay--solid', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.overlay_type': 'solid', 'tiles.text_placement': 'overlay' }),
      ]);
      expect(container.querySelector('.promo-tile__overlay--solid')).toBeTruthy();
    });

    it('overlay_type none → no overlay element', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.overlay_type': 'none', 'tiles.text_placement': 'overlay' }),
      ]);
      expect(container.querySelector('.promo-tile__overlay')).toBeNull();
    });

    it('overlay_type none → no --promo-overlay-opacity CSS var', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.overlay_type': 'none' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-overlay-opacity')).toBe('');
    });

    it('overlay_opacity light → --promo-overlay-opacity: 0.25', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.overlay_opacity': 'light' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-overlay-opacity')).toBe('0.25');
    });

    it('overlay_opacity medium (default) → --promo-overlay-opacity: 0.45', () => {
      const { container } = renderPromo([makeTile()]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-overlay-opacity')).toBe('0.45');
    });

    it('overlay_opacity strong → --promo-overlay-opacity: 0.65', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.overlay_opacity': 'strong' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-overlay-opacity')).toBe('0.65');
    });

    it('overlay does not render when text_placement is below', () => {
      const { container } = renderPromo([
        makeTile({
          'tiles.text_placement': 'below',
          'tiles.overlay_type': 'gradient',
        }),
      ]);
      expect(container.querySelector('.promo-tile__overlay')).toBeNull();
    });
  });

  // ── 15. CTA behavior ────────────────────────────────────────────────────────

  describe('CTA behavior', () => {
    it('cta_label + url → .promo-tile__cta rendered', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': 'تسوّق الآن', 'tiles.url': '/products' }),
      ]);
      expect(container.querySelector('.promo-tile__cta')).toBeTruthy();
    });

    it('cta_label null → no .promo-tile__cta', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': null, 'tiles.url': '/products' }),
      ]);
      expect(container.querySelector('.promo-tile__cta')).toBeNull();
    });

    it('url null → no .promo-tile__cta even when cta_label is set', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': 'تسوّق', 'tiles.url': null }),
      ]);
      expect(container.querySelector('.promo-tile__cta')).toBeNull();
    });

    it('cta_style outline → .promo-tile__cta--outline', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': 'تسوّق', 'tiles.cta_style': 'outline' }),
      ]);
      expect(container.querySelector('.promo-tile__cta--outline')).toBeTruthy();
    });

    it('cta_style solid → .promo-tile__cta--solid', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': 'تسوّق', 'tiles.cta_style': 'solid' }),
      ]);
      expect(container.querySelector('.promo-tile__cta--solid')).toBeTruthy();
    });

    it('cta_style text-link → .promo-tile__cta--text-link', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': 'تسوّق', 'tiles.cta_style': 'text-link' }),
      ]);
      expect(container.querySelector('.promo-tile__cta--text-link')).toBeTruthy();
    });

    it('cta_color → --promo-tile-cta-color', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.cta_label': 'تسوّق', 'tiles.cta_color': '#e63946' }),
      ]);
      const tile = container.querySelector('.promo-tile') as HTMLElement;
      expect(tile.style.getPropertyValue('--promo-tile-cta-color')).toBe('#e63946');
    });
  });

  // ── 16. Clickable area ──────────────────────────────────────────────────────

  describe('Clickable area — no nested interactive elements', () => {
    it('clickable_area: tile → tile is <a>, CTA is <span> (no nested anchor)', () => {
      const { container } = renderPromo([
        makeTile({
          'tiles.url': '/products/tile',
          'tiles.cta_label': 'تسوّق',
          'tiles.clickable_area': 'tile',
        }),
      ]);
      // Tile is an <a>
      const tileLink = container.querySelector('a.promo-tile');
      expect(tileLink).toBeTruthy();
      expect(tileLink?.getAttribute('href')).toBe('/products/tile');
      // CTA inside is a <span>, not <a>
      const ctaEl = tileLink?.querySelector('.promo-tile__cta');
      expect(ctaEl?.tagName.toLowerCase()).toBe('span');
      // No <a> nested inside the tile <a>
      expect(tileLink?.querySelector('a')).toBeNull();
    });

    it('clickable_area: cta-only → tile is <div>, CTA is <a>', () => {
      const { container } = renderPromo([
        makeTile({
          'tiles.url': '/products/cta',
          'tiles.cta_label': 'تسوّق',
          'tiles.clickable_area': 'cta-only',
        }),
      ]);
      // Tile is a <div>
      const tileDiv = container.querySelector('div.promo-tile');
      expect(tileDiv).toBeTruthy();
      // CTA inside is an <a>
      const ctaLink = tileDiv?.querySelector('a.promo-tile__cta');
      expect(ctaLink).toBeTruthy();
      expect(ctaLink?.getAttribute('href')).toBe('/products/cta');
    });

    it('no url → tile is <div> even with clickable_area: tile', () => {
      const { container } = renderPromo([
        makeTile({ 'tiles.url': null, 'tiles.clickable_area': 'tile' }),
      ]);
      expect(container.querySelector('div.promo-tile')).toBeTruthy();
      expect(container.querySelector('a.promo-tile')).toBeNull();
    });

    it('image-only tile (no text, no CTA) → renders without error', () => {
      const { container } = renderPromo([
        {
          'tiles.image': 'https://cdn.test/img.jpg',
          'tiles.url': '/products',
          'tiles.title': null,
          'tiles.eyebrow': null,
          'tiles.description': null,
          'tiles.cta_label': null,
        },
      ]);
      expect(container.querySelector('.promo-tile')).toBeTruthy();
      expect(container.querySelector('.promo-tile__eyebrow')).toBeNull();
      expect(container.querySelector('.promo-tile__cta')).toBeNull();
    });
  });

  // ── 17. Hover zoom ──────────────────────────────────────────────────────────

  describe('Hover zoom', () => {
    it('image_hover true (default) → .promo-tile--hover-zoom', () => {
      const { container } = renderPromo([makeTile()]);
      expect(container.querySelector('.promo-tile--hover-zoom')).toBeTruthy();
    });

    it('image_hover false → no .promo-tile--hover-zoom', () => {
      const { container } = renderPromo([makeTile()], { promo_image_hover: false });
      expect(container.querySelector('.promo-tile--hover-zoom')).toBeNull();
    });
  });

  // ── 18. Carousel controls ───────────────────────────────────────────────────

  describe('Carousel controls', () => {
    it('arrows on, pagination on → no modifier classes', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_show_arrows: true,
        promo_carousel_show_pagination: true,
      });
      const wrap = container.querySelector('.promo-carousel-wrap')!;
      expect(wrap.className).not.toContain('promo-carousel--no-arrows');
      expect(wrap.className).not.toContain('promo-carousel--no-dots');
    });

    it('arrows off, pagination on → promo-carousel--no-arrows only', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_show_arrows: false,
        promo_carousel_show_pagination: true,
      });
      const wrap = container.querySelector('.promo-carousel-wrap')!;
      expect(wrap.className).toContain('promo-carousel--no-arrows');
      expect(wrap.className).not.toContain('promo-carousel--no-dots');
    });

    it('arrows on, pagination off → promo-carousel--no-dots only', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_show_arrows: true,
        promo_carousel_show_pagination: false,
      });
      const wrap = container.querySelector('.promo-carousel-wrap')!;
      expect(wrap.className).not.toContain('promo-carousel--no-arrows');
      expect(wrap.className).toContain('promo-carousel--no-dots');
    });

    it('arrows off, pagination off → both modifier classes', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_show_arrows: false,
        promo_carousel_show_pagination: false,
      });
      const wrap = container.querySelector('.promo-carousel-wrap')!;
      expect(wrap.className).toContain('promo-carousel--no-arrows');
      expect(wrap.className).toContain('promo-carousel--no-dots');
    });
  });

  // ── 19. Autoplay and motion (FR-M05, FR-A09) ────────────────────────────────

  describe('Autoplay and motion', () => {
    it('promo_carousel_autoplay true → autoPlay=true passed to ScrollCarousel', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_autoplay: true,
      });
      const carousel = container.querySelector('[data-testid="scroll-carousel"]')!;
      expect(carousel.getAttribute('data-autoplay')).toBe('true');
    });

    it('promo_carousel_autoplay false (default) → autoPlay=false', () => {
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
      });
      const carousel = container.querySelector('[data-testid="scroll-carousel"]')!;
      expect(carousel.getAttribute('data-autoplay')).toBe('false');
    });

    it('forme_animations false → autoplay disabled even when promo_carousel_autoplay is true', () => {
      themeSettings = { forme_animations: false };
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_autoplay: true,
      });
      const carousel = container.querySelector('[data-testid="scroll-carousel"]')!;
      expect(carousel.getAttribute('data-autoplay')).toBe('false');
    });

    it('forme_animations true → autoplay passes through normally', () => {
      themeSettings = { forme_animations: true };
      const { container } = renderPromo([makeTile(), makeTile()], {
        promo_mobile_layout: 'carousel',
        promo_carousel_autoplay: true,
      });
      const carousel = container.querySelector('[data-testid="scroll-carousel"]')!;
      expect(carousel.getAttribute('data-autoplay')).toBe('true');
    });
  });

  // ── 20. Multiple independent instances ─────────────────────────────────────

  describe('Multiple independent instances', () => {
    it('two instances have isolated settings — scheme and gap', () => {
      const { container } = render(
        <div>
          <PromoTilesBlock
            data={{ tiles: [makeTile()], promo_section_scheme: 'dark', promo_tile_gap: 'large' }}
          />
          <PromoTilesBlock
            data={{ tiles: [makeTile()], promo_section_scheme: 'light', promo_tile_gap: 'none' }}
          />
        </div>,
      );
      const sections = container.querySelectorAll('section.promo-section');
      expect(sections[0].className).toContain('forme-scheme-dark');
      expect(sections[1].className).toContain('forme-scheme-light');
      expect((sections[0] as HTMLElement).style.getPropertyValue('--promo-gap')).toBe('24px');
      expect((sections[1] as HTMLElement).style.getPropertyValue('--promo-gap')).toBe('0');
    });

    it('two carousel instances do not share control state', () => {
      const { container } = render(
        <div>
          <PromoTilesBlock
            data={{
              tiles: [makeTile(), makeTile()],
              promo_mobile_layout: 'carousel',
              promo_carousel_show_arrows: false,
            }}
          />
          <PromoTilesBlock
            data={{
              tiles: [makeTile(), makeTile()],
              promo_mobile_layout: 'carousel',
              promo_carousel_show_arrows: true,
            }}
          />
        </div>,
      );
      const wraps = container.querySelectorAll('.promo-carousel-wrap');
      expect(wraps[0].className).toContain('promo-carousel--no-arrows');
      expect(wraps[1].className).not.toContain('promo-carousel--no-arrows');
    });
  });

  // ── 21. All settings coexist (integration) ──────────────────────────────────

  it('multiple settings applied together without conflict', () => {
    const { container } = renderPromo(
      [
        makeTile({ 'tiles.text_placement': 'overlay', 'tiles.cta_label': 'تسوّق', 'tiles.cta_style': 'solid' }),
        makeTile({ 'tiles.text_placement': 'below', 'tiles.overlay_type': 'none' }),
      ],
      {
        promo_desktop_layout: 'two-equal',
        promo_mobile_layout: 'stacked',
        promo_section_scheme: 'dark',
        promo_section_title: 'مجموعة المنتجات',
        promo_section_heading_align: 'center',
        promo_tile_gap: 'large',
        promo_section_radius: 'rounded',
        promo_section_spacing: 'default',
        promo_section_bg_color: '#0d0d0d',
        promo_image_hover: true,
        promo_aspect_ratio_desktop: 'landscape',
      },
    );
    const section = container.querySelector('section.promo-section') as HTMLElement;
    expect(section.className).toContain('forme-scheme-dark');
    expect(section.style.getPropertyValue('--promo-gap')).toBe('24px');
    expect(section.style.getPropertyValue('--promo-radius')).toBe('8px');
    expect(section.style.getPropertyValue('--promo-ratio-desktop')).toBe('4/3');
    expect(section.style.getPropertyValue('--promo-section-bg')).toBe('#0d0d0d');
    expect(container.querySelector('.promo-section__header--center')).toBeTruthy();
    expect(container.querySelector('.promo-tile--hover-zoom')).toBeTruthy();
    expect(container.querySelector('.promo-tile__cta--solid')).toBeTruthy();
    expect(container.querySelector('.promo-tile__caption')).toBeTruthy();
  });
});
