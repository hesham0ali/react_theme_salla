import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ShopByCategory } from '../../../app/components/home/ShopByCategory';

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (src: string | undefined) => src,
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

vi.mock('../../../app/components/common', () => ({
  ScrollCarousel: ({ children, heading }: { children: React.ReactNode; heading?: React.ReactNode }) => (
    <div data-testid="scroll-carousel">
      {heading}
      {children}
    </div>
  ),
}));

function makeCategory(overrides: Record<string, unknown> = {}) {
  return {
    id: Math.random(),
    name: 'Category',
    image: 'https://cdn.test/cat.jpg',
    url: '/category',
    products_count: 12,
    ...overrides,
  };
}

describe('ShopByCategory', () => {
  it('returns null when categories is empty', () => {
    const { container } = render(<ShopByCategory data={{ categories: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('returns null when categories is undefined', () => {
    const { container } = render(<ShopByCategory data={{}} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders category names', () => {
    const cats = [
      makeCategory({ name: 'Coats', id: 1 }),
      makeCategory({ name: 'Shoes', id: 2 }),
    ];
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(screen.getByText('Coats')).toBeTruthy();
    expect(screen.getByText('Shoes')).toBeTruthy();
  });

  it('renders category images with lazy loading', () => {
    const cats = [makeCategory({ id: 1, image: 'https://cdn.test/img.jpg' })];
    render(<ShopByCategory data={{ categories: cats }} />);
    const img = document.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('lazy');
  });

  it('renders section heading with eyebrow and title', () => {
    const cats = [makeCategory({ id: 1 })];
    render(<ShopByCategory data={{ categories: cats, eyebrow: 'OUR RANGE', title: 'Shop by Category' }} />);
    expect(screen.getByText('OUR RANGE')).toBeTruthy();
    expect(screen.getByText('Shop by Category')).toBeTruthy();
  });

  it('renders view-all link when view_all_url is provided', () => {
    const cats = [makeCategory({ id: 1 })];
    render(<ShopByCategory data={{ categories: cats, view_all_url: '/categories' }} />);
    const link = document.querySelector('a[href="/categories"]');
    expect(link).toBeTruthy();
  });

  it('does not render view-all link when view_all_url is absent', () => {
    const cats = [makeCategory({ id: 1 })];
    const { container } = render(<ShopByCategory data={{ categories: cats }} />);
    expect(container.querySelector('.forme-sbc__view-all')).toBeNull();
  });

  it('shows product count meta element when products_count is positive', () => {
    const cats = [makeCategory({ id: 1, products_count: 42 })];
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelector('.forme-sbc__meta')).toBeTruthy();
  });

  it('omits product count when zero', () => {
    const cats = [makeCategory({ id: 1, products_count: 0 })];
    const { container } = render(<ShopByCategory data={{ categories: cats }} />);
    expect(container.querySelector('.forme-sbc__meta')).toBeNull();
  });

  it('limits to 5 categories even when more are provided', () => {
    const cats = Array.from({ length: 8 }, (_, i) => makeCategory({ id: i, name: `Cat ${i}` }));
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelectorAll('.forme-sbc__card').length).toBe(5);
  });

  it('applies slot modifiers a–e on the item elements', () => {
    const cats = Array.from({ length: 5 }, (_, i) => makeCategory({ id: i }));
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelector('.forme-sbc__item--a')).toBeTruthy();
    expect(document.querySelector('.forme-sbc__item--e')).toBeTruthy();
  });

  it('applies count modifier class on grid for fewer categories', () => {
    const cats = [makeCategory({ id: 1 }), makeCategory({ id: 2 }), makeCategory({ id: 3 })];
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelector('.forme-sbc__grid--3')).toBeTruthy();
  });

  it('renders image placeholder when image is null', () => {
    const cats = [makeCategory({ id: 1, image: null })];
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelector('.forme-sbc__img-placeholder')).toBeTruthy();
    expect(document.querySelector('.forme-sbc__img')).toBeNull();
  });

  it('renders category links with correct href', () => {
    const cats = [makeCategory({ id: 1, url: '/women' })];
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelector('a[href="/women"]')).toBeTruthy();
  });

  it('uses # as fallback href when url is missing', () => {
    const cats = [makeCategory({ id: 1, url: undefined })];
    render(<ShopByCategory data={{ categories: cats }} />);
    expect(document.querySelector('a.forme-sbc__card[href="#"]')).toBeTruthy();
  });

  // ---- 011: layout variants (FR-S05) ----------------------------------------

  describe('Layout variants', () => {
    it('asymmetric (default) → no layout class, renders ul grid', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      const wrapper = container.querySelector('.forme-sbc')!;
      expect(wrapper.className).not.toContain('forme-sbc--uniform');
      expect(wrapper.className).not.toContain('forme-sbc--carousel');
      expect(container.querySelector('ul.forme-sbc__grid')).toBeTruthy();
    });

    it('unset → asymmetric by default (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      const wrapper = container.querySelector('.forme-sbc')!;
      expect(wrapper.className).toBe('forme-sbc');
    });

    it('uniform → forme-sbc--uniform class', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_layout: 'uniform' }} />);
      expect(container.querySelector('.forme-sbc--uniform')).toBeTruthy();
      expect(container.querySelector('ul.forme-sbc__grid')).toBeTruthy();
    });

    it('carousel → forme-sbc--carousel + renders ScrollCarousel', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_layout: 'carousel' }} />);
      expect(container.querySelector('.forme-sbc--carousel')).toBeTruthy();
      expect(container.querySelector('[data-testid="scroll-carousel"]')).toBeTruthy();
      expect(container.querySelector('ul.forme-sbc__grid')).toBeNull();
    });

    it('carousel → renders slide divs for each category', () => {
      const cats = [makeCategory({ id: 1 }), makeCategory({ id: 2 }), makeCategory({ id: 3 })];
      const { container } = render(<ShopByCategory data={{ categories: cats, sbc_layout: 'carousel' }} />);
      expect(container.querySelectorAll('.forme-sbc__slide').length).toBe(3);
    });
  });

  // ---- 011: uniform columns (FR-S06) ----------------------------------------

  describe('Uniform columns', () => {
    it('uniform + columns 4 → --sbc-cols: 4 inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_layout: 'uniform', sbc_columns_desktop: '4' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-cols')).toBe('4');
    });

    it('uniform + default columns → --sbc-cols: 3', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_layout: 'uniform' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-cols')).toBe('3');
    });

    it('asymmetric → no --sbc-cols inline style even if columns set', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_columns_desktop: '5' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-cols')).toBe('');
    });

    it('accepts items-array format for sbc_columns_desktop', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_layout: 'uniform', sbc_columns_desktop: [{ value: '5' }] }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-cols')).toBe('5');
    });
  });

  // ---- 011: mobile layout (FR-S07) ------------------------------------------

  describe('Mobile layout', () => {
    it('grid → forme-sbc--m-grid class', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_mobile_layout: 'grid' }} />);
      expect(container.querySelector('.forme-sbc--m-grid')).toBeTruthy();
    });

    it('carousel (default) → no forme-sbc--m-grid class', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_mobile_layout: 'carousel' }} />);
      expect(container.querySelector('.forme-sbc--m-grid')).toBeNull();
    });

    it('unset → no forme-sbc--m-grid (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      expect(container.querySelector('.forme-sbc--m-grid')).toBeNull();
    });
  });

  // ---- 011: image fit (FR-S01) -----------------------------------------------

  describe('Image fit', () => {
    it('contain → forme-sbc--contain class', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_image_fit: 'contain' }} />);
      expect(container.querySelector('.forme-sbc--contain')).toBeTruthy();
    });

    it('cover (default) → no forme-sbc--contain', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_image_fit: 'cover' }} />);
      expect(container.querySelector('.forme-sbc--contain')).toBeNull();
    });

    it('unset → no forme-sbc--contain (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      expect(container.querySelector('.forme-sbc--contain')).toBeNull();
    });
  });

  // ---- 011: show count (FR-S03) -----------------------------------------------

  describe('Show count', () => {
    it('false → no .forme-sbc__meta rendered', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory({ products_count: 10 })], sbc_show_count: false }} />);
      expect(container.querySelector('.forme-sbc__meta')).toBeNull();
    });

    it('true (explicit) → .forme-sbc__meta rendered when count > 0', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory({ products_count: 10 })], sbc_show_count: true }} />);
      expect(container.querySelector('.forme-sbc__meta')).toBeTruthy();
    });

    it('unset → count shown by default (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory({ products_count: 5 })] }} />);
      expect(container.querySelector('.forme-sbc__meta')).toBeTruthy();
    });
  });

  // ---- 011: scheme (FR-S04) ---------------------------------------------------

  describe('Scheme', () => {
    it('dark → forme-scheme-dark on wrapper', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_scheme: 'dark' }} />);
      expect(container.querySelector('.forme-scheme-dark')).toBeTruthy();
    });

    it('light → forme-scheme-light on wrapper', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_scheme: 'light' }} />);
      expect(container.querySelector('.forme-scheme-light')).toBeTruthy();
    });

    it('inherit (default) → no scheme class', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_scheme: 'inherit' }} />);
      const wrapper = container.querySelector('.forme-sbc')!;
      expect(wrapper.className).not.toContain('forme-scheme-');
    });

    it('unset → no scheme class (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      const wrapper = container.querySelector('.forme-sbc')!;
      expect(wrapper.className).not.toContain('forme-scheme-');
    });
  });

  // ---- 011: local colors (FR-S08–S10) ----------------------------------------

  describe('Local colors', () => {
    it('sbc_bg_color → --sbc-bg inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_bg_color: '#111111' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-bg')).toBe('#111111');
    });

    it('sbc_heading_color → --sbc-heading-color inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_heading_color: '#FF0000' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-heading-color')).toBe('#FF0000');
    });

    it('sbc_text_color → --sbc-text-color inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_text_color: '#0000FF' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-text-color')).toBe('#0000FF');
    });

    it('unset colors → no color inline styles (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-bg')).toBe('');
      expect(wrapper.style.getPropertyValue('--sbc-heading-color')).toBe('');
      expect(wrapper.style.getPropertyValue('--sbc-text-color')).toBe('');
    });

    it('invalid color string → no inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_bg_color: 'not-a-color' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-bg')).toBe('');
    });
  });

  // ---- 011: spacing (FR-S11) --------------------------------------------------

  describe('Spacing', () => {
    it('compact → --sbc-section with compact clamp value', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_spacing: 'compact' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-section')).toContain('clamp');
    });

    it('spacious → --sbc-section with spacious clamp value', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_spacing: 'spacious' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      const val = wrapper.style.getPropertyValue('--sbc-section');
      expect(val).toContain('clamp');
      expect(val).toContain('144px');
    });

    it('inherit → no --sbc-section inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_spacing: 'inherit' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-section')).toBe('');
    });

    it('unset → no --sbc-section (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-section')).toBe('');
    });
  });

  // ---- 011: radius (FR-S12) ---------------------------------------------------

  describe('Radius', () => {
    it('rounded → --sbc-radius: 8px', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_radius: 'rounded' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-radius')).toBe('8px');
    });

    it('sharp → --sbc-radius: 0px', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_radius: 'sharp' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-radius')).toBe('0px');
    });

    it('extra-rounded → --sbc-radius: 16px', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_radius: 'extra-rounded' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-radius')).toBe('16px');
    });

    it('inherit → no --sbc-radius inline style', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()], sbc_radius: 'inherit' }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-radius')).toBe('');
    });

    it('unset → no --sbc-radius (backward compat)', () => {
      const { container } = render(<ShopByCategory data={{ categories: [makeCategory()] }} />);
      const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
      expect(wrapper.style.getPropertyValue('--sbc-radius')).toBe('');
    });
  });

  // ---- 011: multiple settings coexist -----------------------------------------

  it('multiple settings applied together without conflict', () => {
    const { container } = render(
      <ShopByCategory data={{
        categories: [makeCategory()],
        sbc_layout: 'uniform',
        sbc_columns_desktop: '4',
        sbc_scheme: 'dark',
        sbc_bg_color: '#222222',
        sbc_spacing: 'compact',
        sbc_radius: 'soft',
        sbc_image_fit: 'contain',
        sbc_show_count: false,
      }} />
    );
    const wrapper = container.querySelector('.forme-sbc') as HTMLElement;
    expect(wrapper.className).toContain('forme-sbc--uniform');
    expect(wrapper.className).toContain('forme-scheme-dark');
    expect(wrapper.className).toContain('forme-sbc--contain');
    expect(wrapper.style.getPropertyValue('--sbc-cols')).toBe('4');
    expect(wrapper.style.getPropertyValue('--sbc-bg')).toBe('#222222');
    expect(wrapper.style.getPropertyValue('--sbc-radius')).toBe('4px');
    expect(container.querySelector('.forme-sbc__meta')).toBeNull();
  });

  it('two independent instances have isolated settings', () => {
    const { container } = render(
      <div>
        <ShopByCategory data={{ categories: [makeCategory({ id: 1 })], sbc_scheme: 'dark' }} />
        <ShopByCategory data={{ categories: [makeCategory({ id: 2 })], sbc_scheme: 'light' }} />
      </div>
    );
    const wrappers = container.querySelectorAll('.forme-sbc');
    expect(wrappers[0].className).toContain('forme-scheme-dark');
    expect(wrappers[1].className).toContain('forme-scheme-light');
  });
});
