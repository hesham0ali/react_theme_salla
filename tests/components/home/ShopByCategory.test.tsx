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
});
