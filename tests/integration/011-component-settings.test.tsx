/**
 * Phase 6 integration tests for 011-component-settings.
 * Verifies cross-component coexistence, cascade isolation, and backward compat.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { HeroBlock } from '../../app/components/home/HeroBlock';
import { ShopByCategory } from '../../app/components/home/ShopByCategory';

// ---- shared mocks -----------------------------------------------------------

let themeSettings: Record<string, unknown> = {};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: themeSettings }, store: {} }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: Record<string, unknown>) => (
    <a href={String(to ?? '#')} className={String(className ?? '')}>
      {children as React.ReactNode}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (src: string | undefined) => src,
  getCdnImageSrcSet: (src: string | undefined) => src ?? '',
}));

vi.mock('../../app/hooks/useMotionAllowed', () => ({
  useMotionAllowed: () => true,
}));

vi.mock('../../app/components/common', () => ({
  ScrollCarousel: ({ children, heading }: { children: React.ReactNode; heading?: React.ReactNode }) => (
    <div data-testid="scroll-carousel">{heading}{children}</div>
  ),
}));

function makeSlide(overrides: Record<string, unknown> = {}) {
  return { image: 'https://cdn.test/slide.jpg', title: 'Title', ...overrides };
}

function makeCategory(overrides: Record<string, unknown> = {}) {
  return { id: Math.random(), name: 'Cat', image: 'img.jpg', url: '/cat', products_count: 5, ...overrides };
}

// ---- tests ------------------------------------------------------------------

describe('011 Integration: coexistence and isolation', () => {
  beforeEach(() => {
    themeSettings = {};
  });

  // T045: G4 animation kill-switch + height modifier coexist (FR-C05)
  it('T045: forme-hero--no-animate and forme-hero--h-desktop-compact coexist', () => {
    themeSettings = { forme_animations: false };
    const { container } = render(
      <HeroBlock data={{ slides: [makeSlide()], hero_height_desktop: 'compact' }} />
    );
    const section = container.querySelector('section.forme-hero')!;
    expect(section.className).toContain('forme-hero--no-animate');
    expect(section.className).toContain('forme-hero--h-desktop-compact');
  });

  // T046: backward compat — no new settings → no new modifier classes
  it('T046-Hero: no 011 settings → no new modifier classes on HeroBlock', () => {
    const { container } = render(
      <HeroBlock data={{ slides: [makeSlide()] }} />
    );
    const section = container.querySelector('section.forme-hero')!;
    expect(section.className).not.toMatch(/forme-hero--h-desktop-/);
    expect(section.className).not.toMatch(/forme-hero--h-mobile-/);
    expect(section.className).not.toMatch(/forme-hero--mobile-align-/);
    expect(section.className).not.toMatch(/forme-hero--cta2-/);
    // No focal vars on slide
    const slide = container.querySelector('.hero__slide') as HTMLElement;
    expect(slide.style.getPropertyValue('--focal-x')).toBe('');
    expect(slide.style.getPropertyValue('--focal-m-x')).toBe('');
  });

  it('T046-SBC: no 011 settings → no new modifier classes on ShopByCategory', () => {
    const { container } = render(
      <ShopByCategory data={{ categories: [makeCategory()] }} />
    );
    const wrapper = container.querySelector('.forme-sbc')!;
    expect(wrapper.className).toBe('forme-sbc');
    // No inline CSS vars
    const el = wrapper as HTMLElement;
    expect(el.style.getPropertyValue('--sbc-cols')).toBe('');
    expect(el.style.getPropertyValue('--sbc-bg')).toBe('');
  });

  // NA scheme isolation: .forme-scheme-dark on .forme-na should not conflict with global colour-mode
  it('NA scheme dark class is scoped to .forme-na wrapper only', () => {
    themeSettings = {};
    const { container } = render(
      <ShopByCategory data={{ categories: [makeCategory()], sbc_scheme: 'dark' }} />
    );
    // Only the SBC wrapper gets the scheme class
    const sbcWrapper = container.querySelector('.forme-sbc')!;
    expect(sbcWrapper.className).toContain('forme-scheme-dark');
    // The outer container does not get it
    const outer = container.querySelector('.container')!;
    expect(outer.className).not.toContain('forme-scheme-dark');
  });

  // NA ratio isolation: forme-na--ratio-* should not add product-card-img--* on the same element
  it('SBC contain class does not affect images outside the .forme-sbc--contain block', () => {
    const { container } = render(
      <div>
        <ShopByCategory data={{ categories: [makeCategory()], sbc_image_fit: 'contain' }} />
        <ShopByCategory data={{ categories: [makeCategory()], sbc_image_fit: 'cover' }} />
      </div>
    );
    const wrappers = container.querySelectorAll('.forme-sbc');
    expect(wrappers[0].className).toContain('forme-sbc--contain');
    expect(wrappers[1].className).not.toContain('forme-sbc--contain');
  });

  // Multiple SBC instances with different settings are isolated
  it('two SBC instances with different settings do not share CSS vars', () => {
    const { container } = render(
      <div>
        <ShopByCategory data={{ categories: [makeCategory({ id: 1 })], sbc_scheme: 'dark', sbc_bg_color: '#111111', sbc_radius: 'rounded' }} />
        <ShopByCategory data={{ categories: [makeCategory({ id: 2 })], sbc_scheme: 'light', sbc_bg_color: '#FAFAFA', sbc_radius: 'sharp' }} />
      </div>
    );
    const wrappers = container.querySelectorAll('.forme-sbc') as NodeListOf<HTMLElement>;
    expect(wrappers[0].className).toContain('forme-scheme-dark');
    expect(wrappers[0].style.getPropertyValue('--sbc-bg')).toBe('#111111');
    expect(wrappers[0].style.getPropertyValue('--sbc-radius')).toBe('8px');

    expect(wrappers[1].className).toContain('forme-scheme-light');
    expect(wrappers[1].style.getPropertyValue('--sbc-bg')).toBe('#FAFAFA');
    expect(wrappers[1].style.getPropertyValue('--sbc-radius')).toBe('0px');
  });

  // Hero focal + SBC scheme together: different blocks render independently
  it('Hero focal and SBC scheme do not conflict when both are on the same page', () => {
    const { container } = render(
      <div>
        <HeroBlock data={{ slides: [makeSlide({ desktop_focal: 'top-left' } as Record<string, unknown>)] }} />
        <ShopByCategory data={{ categories: [makeCategory()], sbc_scheme: 'dark' }} />
      </div>
    );
    const heroSlide = container.querySelector('.hero__slide') as HTMLElement;
    expect(heroSlide.style.getPropertyValue('--focal-x')).toBe('left');
    const sbcWrapper = container.querySelector('.forme-sbc')!;
    expect(sbcWrapper.className).toContain('forme-scheme-dark');
  });
});
