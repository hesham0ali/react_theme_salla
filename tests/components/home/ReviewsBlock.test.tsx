import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ReviewsBlock } from '../../../app/components/home/ReviewsBlock';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

// ---- helpers ----------------------------------------------------------------

function makeItem(overrides: {
  text?: string;
  stars?: string;
  name?: string;
  avatar?: string;
  product?: string;
  verified?: boolean;
} = {}) {
  return {
    text: overrides.text ?? 'Great product, highly recommend.',
    stars: overrides.stars ?? '5',
    name: overrides.name ?? 'Amira K.',
    avatar: overrides.avatar,
    product: overrides.product,
    verified: overrides.verified,
  };
}

function renderReviews(
  items: ReturnType<typeof makeItem>[],
  extra: Record<string, unknown> = {},
) {
  return render(<ReviewsBlock data={{ items, ...extra }} />);
}

// ---- tests ------------------------------------------------------------------

describe('ReviewsBlock', () => {
  // RV-T01
  it('returns null when items is undefined', () => {
    const { container } = render(<ReviewsBlock data={{}} />);
    expect(container.firstChild).toBeNull();
  });

  // RV-T02
  it('returns null when items is empty', () => {
    const { container } = renderReviews([]);
    expect(container.firstChild).toBeNull();
  });

  // RV-T03
  it('renders a section element when items are present', () => {
    const { container } = renderReviews([makeItem()]);
    expect(container.querySelector('section')).not.toBeNull();
  });

  // RV-T04
  it('section carries an aria-label attribute', () => {
    const { container } = renderReviews([makeItem()]);
    expect(container.querySelector('section')?.getAttribute('aria-label')).toBeTruthy();
  });

  // RV-T05
  it('renders the heading in an h2 element', () => {
    const { container } = renderReviews([makeItem()], { heading: 'Loved Beyond the First Wear' });
    const h2 = container.querySelector('h2');
    expect(h2?.textContent).toBe('Loved Beyond the First Wear');
  });

  // RV-T06
  it('renders eyebrow when set', () => {
    const { container } = renderReviews([makeItem()], { eyebrow: 'Reviews' });
    expect(container.querySelector('.eyebrow')?.textContent).toBe('Reviews');
  });

  // RV-T07
  it('does not render eyebrow element when not set', () => {
    const { container } = renderReviews([makeItem()]);
    expect(container.querySelector('.eyebrow')).toBeNull();
  });

  // RV-T08
  it('renders .rev-summary when avg_rating is set', () => {
    const { container } = renderReviews([makeItem()], { avg_rating: '4.8' });
    expect(container.querySelector('.rev-summary')).not.toBeNull();
    expect(container.querySelector('.rev-summary strong')?.textContent).toBe('4.8');
  });

  // RV-T09
  it('does not render .rev-summary when avg_rating is empty', () => {
    const { container } = renderReviews([makeItem()]);
    expect(container.querySelector('.rev-summary')).toBeNull();
  });

  // RV-T10
  it('renders the correct number of .rev cards', () => {
    const { container } = renderReviews([makeItem(), makeItem(), makeItem()]);
    expect(container.querySelectorAll('.rev')).toHaveLength(3);
  });

  // RV-T11
  it('renders review text inside a <q> element', () => {
    const { container } = renderReviews([makeItem({ text: 'Amazing quality.' })]);
    const q = container.querySelector('blockquote q');
    expect(q?.textContent).toBe('Amazing quality.');
  });

  // RV-T12
  it('renders reviewer name in a <strong> element', () => {
    const { container } = renderReviews([makeItem({ name: 'Sofia L.' })]);
    const strong = container.querySelector('.rev__who strong');
    expect(strong?.textContent).toBe('Sofia L.');
  });

  // RV-T13
  it('renders avatar <img> when items.avatar is set', () => {
    const { container } = renderReviews([makeItem({ avatar: 'https://cdn.test/avatar.jpg' })]);
    const img = container.querySelector<HTMLImageElement>('img.rev__thumb');
    expect(img).not.toBeNull();
    expect(img!.src).toContain('avatar.jpg');
  });

  // RV-T14
  it('renders initial letter span when avatar is absent', () => {
    const { container } = renderReviews([makeItem({ name: 'Amira K.' })]);
    const initial = container.querySelector('.rev__thumb--initial');
    expect(initial).not.toBeNull();
    expect(initial!.textContent).toBe('A');
  });

  // RV-T15
  it('renders product name span when items.product is set', () => {
    const { container } = renderReviews([makeItem({ product: 'Wool Overcoat' })]);
    const spans = container.querySelectorAll('.rev__who span');
    const productSpan = [...spans].find((s) => s.textContent === 'Wool Overcoat');
    expect(productSpan).not.toBeNull();
  });

  // RV-T16
  it('does not render product name when items.product is empty', () => {
    const { container } = renderReviews([makeItem({ product: '' })]);
    // .ok and no extra span
    const spans = container.querySelectorAll('.rev__who > div > span');
    spans.forEach((s) => {
      expect(s.textContent).not.toBe('');
    });
    expect(container.querySelector('.rev__who > div > span:not(.ok)')).toBeNull();
  });

  // RV-T17
  it('renders .ok badge when items.verified is true', () => {
    const { container } = renderReviews([makeItem({ verified: true })]);
    expect(container.querySelector('.ok')).not.toBeNull();
  });

  // RV-T18
  it('does not render .ok badge when items.verified is false', () => {
    const { container } = renderReviews([makeItem({ verified: false })]);
    expect(container.querySelector('.ok')).toBeNull();
  });

  // RV-T19
  it('renders footer note when footer_note is set', () => {
    const { container } = renderReviews([makeItem()], { footer_note: 'Sample reviews only.' });
    const note = container.querySelector('.revs-note');
    expect(note?.textContent).toBe('Sample reviews only.');
  });

  // RV-T20
  it('does not render footer note when footer_note is empty', () => {
    const { container } = renderReviews([makeItem()]);
    expect(container.querySelector('.revs-note')).toBeNull();
  });

  // RV-T21
  it('renders exactly 5 star SVGs per card', () => {
    const { container } = renderReviews([makeItem()]);
    const card = container.querySelector('.rev')!;
    const stars = card.querySelectorAll('.stars svg');
    expect(stars).toHaveLength(5);
  });

  // RV-T22
  it('marks N stars as filled matching items.stars', () => {
    const { container } = renderReviews([makeItem({ stars: '3' })]);
    const card = container.querySelector('.rev')!;
    const filled = card.querySelectorAll('.stars svg:not(.star--empty)');
    const empty = card.querySelectorAll('.stars .star--empty');
    expect(filled).toHaveLength(3);
    expect(empty).toHaveLength(2);
  });

  // RV-T23
  it('star span has role="img"', () => {
    const { container } = renderReviews([makeItem()]);
    const span = container.querySelector('.rev .stars');
    expect(span?.getAttribute('role')).toBe('img');
  });

  // RV-T24
  it('star span has an aria-label', () => {
    const { container } = renderReviews([makeItem({ stars: '4' })]);
    const span = container.querySelector('.rev .stars');
    expect(span?.getAttribute('aria-label')).toBeTruthy();
  });

  // RV-T25
  it('avatar image has loading="lazy"', () => {
    const { container } = renderReviews([makeItem({ avatar: 'https://cdn.test/a.jpg' })]);
    const img = container.querySelector<HTMLImageElement>('img.rev__thumb');
    expect(img?.getAttribute('loading')).toBe('lazy');
  });
});
