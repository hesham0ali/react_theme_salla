import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { PerksBlock } from '../../../app/components/home/PerksBlock';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

// ---- helpers ----------------------------------------------------------------

function makeItem(overrides: {
  icon?: string;
  title?: string;
  description?: string;
  url?: string;
} = {}) {
  return {
    icon: overrides.icon ?? 'sicon-truck',
    title: overrides.title ?? 'Free Shipping',
    description: overrides.description ?? 'On orders over SAR 400.',
    url: overrides.url,
  };
}

function renderPerks(
  items: ReturnType<typeof makeItem>[],
  extra: Record<string, unknown> = {},
) {
  return render(<PerksBlock data={{ items, ...extra }} />);
}

// ---- tests ------------------------------------------------------------------

describe('PerksBlock', () => {
  // PK-T01
  it('returns null when items is undefined', () => {
    const { container } = render(<PerksBlock data={{}} />);
    expect(container.firstChild).toBeNull();
  });

  // PK-T02
  it('returns null when items is empty', () => {
    const { container } = renderPerks([]);
    expect(container.firstChild).toBeNull();
  });

  // PK-T03
  it('renders a section element when at least one item is present', () => {
    const { container } = renderPerks([makeItem()]);
    expect(container.querySelector('section')).not.toBeNull();
  });

  // PK-T04
  it('section carries an aria-label attribute', () => {
    const { container } = renderPerks([makeItem()]);
    const section = container.querySelector('section');
    expect(section?.getAttribute('aria-label')).toBeTruthy();
  });

  // PK-T05
  it('renders the correct number of perk list items', () => {
    const { container } = renderPerks([makeItem(), makeItem(), makeItem()]);
    expect(container.querySelectorAll('li.perk')).toHaveLength(3);
  });

  // PK-T06
  it('applies perks--1 class for one item', () => {
    const { container } = renderPerks([makeItem()]);
    expect(container.querySelector('.perks--1')).not.toBeNull();
  });

  // PK-T07
  it('applies perks--4 class for four items', () => {
    const items = Array.from({ length: 4 }, () => makeItem());
    const { container } = renderPerks(items);
    expect(container.querySelector('.perks--4')).not.toBeNull();
  });

  // PK-T08
  it('applies perks--4 class for eight items (capped at 4)', () => {
    const items = Array.from({ length: 8 }, () => makeItem());
    const { container } = renderPerks(items);
    expect(container.querySelector('.perks--4')).not.toBeNull();
    expect(container.querySelector('.perks--8')).toBeNull();
  });

  // PK-T09
  it('renders the icon class when items.icon is set', () => {
    const { container } = renderPerks([makeItem({ icon: 'sicon-truck' })]);
    expect(container.querySelector('i.sicon-truck')).not.toBeNull();
  });

  // PK-T10
  it('falls back to sicon-star when items.icon is empty', () => {
    const { container } = renderPerks([makeItem({ icon: '' })]);
    expect(container.querySelector('i.sicon-star')).not.toBeNull();
  });

  // PK-T11
  it('renders the title inside a <strong> element', () => {
    const { container } = renderPerks([makeItem({ title: 'Easy Returns' })]);
    const strong = container.querySelector('strong.perk__title');
    expect(strong).not.toBeNull();
    expect(strong!.textContent).toBe('Easy Returns');
  });

  // PK-T12
  it('renders description when set', () => {
    const { container } = renderPerks([makeItem({ description: '14 days.' })]);
    expect(container.querySelector('.perk__desc')?.textContent).toBe('14 days.');
  });

  // PK-T13
  it('does not render description element when description is empty', () => {
    const { container } = renderPerks([makeItem({ description: '' })]);
    expect(container.querySelector('.perk__desc')).toBeNull();
  });

  // PK-T14
  it('wraps content in <a> when items.url is set', () => {
    const { container } = renderPerks([makeItem({ url: '/shipping' })]);
    const link = container.querySelector<HTMLAnchorElement>('a.perk__inner');
    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe('/shipping');
  });

  // PK-T15
  it('does not render an <a> wrapper when items.url is absent', () => {
    const { container } = renderPerks([makeItem({ url: undefined })]);
    expect(container.querySelector('a.perk__inner')).toBeNull();
  });

  // PK-T16
  it('link href matches items.url', () => {
    const { container } = renderPerks([makeItem({ url: '/returns' })]);
    expect(container.querySelector('a[href="/returns"]')).not.toBeNull();
  });

  // PK-T17
  it('renders ul[role="list"] containing li elements', () => {
    const { container } = renderPerks([makeItem(), makeItem()]);
    const ul = container.querySelector('ul[role="list"]');
    expect(ul).not.toBeNull();
    expect(ul!.querySelectorAll('li')).toHaveLength(2);
  });

  // PK-T18
  it('perk icon container has aria-hidden="true"', () => {
    const { container } = renderPerks([makeItem()]);
    const iconWrap = container.querySelector('.perk__i');
    expect(iconWrap?.getAttribute('aria-hidden')).toBe('true');
  });
});
