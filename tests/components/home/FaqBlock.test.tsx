import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { FaqBlock } from '../../../app/components/home/FaqBlock';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

// ---- helpers ----------------------------------------------------------------

function makeItem(q = 'What is your return policy?', a = 'You have 14 days from delivery.') {
  return { question: q, answer: a };
}

function renderFaq(
  items: { question: string; answer: string }[],
  extra: Record<string, unknown> = {},
) {
  return render(<FaqBlock data={{ items, ...extra }} />);
}

// ---- tests ------------------------------------------------------------------

describe('FaqBlock', () => {
  // FA-T01
  it('returns null when items is undefined', () => {
    const { container } = render(<FaqBlock data={{}} />);
    expect(container.firstChild).toBeNull();
  });

  // FA-T02
  it('returns null when items is empty', () => {
    const { container } = renderFaq([]);
    expect(container.firstChild).toBeNull();
  });

  // FA-T03
  it('renders a section element when at least one item is present', () => {
    const { container } = renderFaq([makeItem()]);
    expect(container.querySelector('section')).not.toBeNull();
  });

  // FA-T04
  it('gives the first item is-open on initial render', () => {
    const { container } = renderFaq([makeItem(), makeItem('Q2', 'A2')]);
    const items = container.querySelectorAll('.acc');
    expect(items[0].classList.contains('is-open')).toBe(true);
    expect(items[1].classList.contains('is-open')).toBe(false);
  });

  // FA-T05
  it('closes an open item when its button is clicked', () => {
    const { container } = renderFaq([makeItem()]);
    const btn = container.querySelector<HTMLButtonElement>('.acc__btn')!;
    expect(container.querySelector('.acc')!.classList.contains('is-open')).toBe(true);
    fireEvent.click(btn);
    expect(container.querySelector('.acc')!.classList.contains('is-open')).toBe(false);
  });

  // FA-T06
  it('opens a closed item and closes the previously open item', () => {
    const { container } = renderFaq([makeItem('Q1', 'A1'), makeItem('Q2', 'A2')]);
    const btns = container.querySelectorAll<HTMLButtonElement>('.acc__btn');
    // Initial: item 0 open
    expect(container.querySelectorAll('.acc')[0].classList.contains('is-open')).toBe(true);
    // Click item 1
    fireEvent.click(btns[1]);
    const accs = container.querySelectorAll('.acc');
    expect(accs[0].classList.contains('is-open')).toBe(false);
    expect(accs[1].classList.contains('is-open')).toBe(true);
  });

  // FA-T07
  it('sets aria-expanded correctly for each button', () => {
    const { container } = renderFaq([makeItem('Q1', 'A1'), makeItem('Q2', 'A2')]);
    const btns = container.querySelectorAll<HTMLButtonElement>('.acc__btn');
    expect(btns[0].getAttribute('aria-expanded')).toBe('true');
    expect(btns[1].getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(btns[1]);
    expect(btns[0].getAttribute('aria-expanded')).toBe('false');
    expect(btns[1].getAttribute('aria-expanded')).toBe('true');
  });

  // FA-T08
  it('links each button aria-controls to its panel id', () => {
    const { container } = renderFaq([makeItem('Q1', 'A1'), makeItem('Q2', 'A2')]);
    const btns = container.querySelectorAll<HTMLButtonElement>('.acc__btn');
    const panels = container.querySelectorAll<HTMLDivElement>('.acc__panel');
    btns.forEach((btn, i) => {
      const panelId = panels[i].getAttribute('id');
      expect(panelId).toBeTruthy();
      expect(btn.getAttribute('aria-controls')).toBe(panelId);
    });
  });

  // FA-T09
  it('renders the contact CTA when both cta_text and cta_url are set', () => {
    const { container } = renderFaq([makeItem()], {
      cta_text: 'Contact support',
      cta_url: '/contact',
    });
    const link = container.querySelector<HTMLAnchorElement>('a[href="/contact"]');
    expect(link).not.toBeNull();
    expect(link!.textContent).toBe('Contact support');
  });

  // FA-T10
  it('does not render CTA when only cta_text is set', () => {
    const { container } = renderFaq([makeItem()], { cta_text: 'Contact support' });
    expect(container.querySelector('.faq__head a')).toBeNull();
  });

  // FA-T11
  it('does not render CTA when only cta_url is set', () => {
    const { container } = renderFaq([makeItem()], { cta_url: '/contact' });
    expect(container.querySelector('.faq__head a')).toBeNull();
  });

  // FA-T12
  it('renders the eyebrow when set', () => {
    const { container } = renderFaq([makeItem()], { eyebrow: 'Help' });
    expect(container.querySelector('.eyebrow')?.textContent).toBe('Help');
  });

  // FA-T13
  it('does not render an eyebrow element when eyebrow is not set', () => {
    const { container } = renderFaq([makeItem()]);
    expect(container.querySelector('.faq__head .eyebrow')).toBeNull();
  });

  // FA-T14
  it('renders the lede paragraph when set', () => {
    const { container } = renderFaq([makeItem()], { lede: 'Some description.' });
    expect(container.querySelector('.lede')?.textContent).toBe('Some description.');
  });

  // FA-T15
  it('applies faq--stacked class when layout is stacked', () => {
    const { container } = renderFaq([makeItem()], { layout: 'stacked' });
    expect(container.querySelector('.faq--stacked')).not.toBeNull();
  });

  // FA-T16
  it('does not apply faq--stacked class when layout is split', () => {
    const { container } = renderFaq([makeItem()], { layout: 'split' });
    expect(container.querySelector('.faq--stacked')).toBeNull();
  });

  // FA-T16b (no layout prop)
  it('does not apply faq--stacked class when layout is not provided', () => {
    const { container } = renderFaq([makeItem()]);
    expect(container.querySelector('.faq--stacked')).toBeNull();
  });

  // FA-T17
  it('renders a JSON-LD script tag with @type FAQPage', () => {
    const { container } = renderFaq([makeItem('Return policy?', 'Within 14 days.')]);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const parsed = JSON.parse(script!.innerHTML);
    expect(parsed['@type']).toBe('FAQPage');
  });

  // FA-T18
  it('includes all items in the JSON-LD schema', () => {
    const items = [
      makeItem('Q1', 'A1'),
      makeItem('Q2', 'A2'),
      makeItem('Q3', 'A3'),
    ];
    const { container } = renderFaq(items);
    const script = container.querySelector('script[type="application/ld+json"]');
    const parsed = JSON.parse(script!.innerHTML);
    expect(parsed.mainEntity).toHaveLength(3);
    expect(parsed.mainEntity[0].name).toBe('Q1');
    expect(parsed.mainEntity[1]['acceptedAnswer'].text).toBe('A2');
  });

  // FA-T19
  it('two instances have independent open state', () => {
    const { container: c1 } = render(<FaqBlock data={{ items: [makeItem('Q1', 'A1'), makeItem('Q2', 'A2')] }} />);
    const { container: c2 } = render(<FaqBlock data={{ items: [makeItem('Q3', 'A3'), makeItem('Q4', 'A4')] }} />);

    // Both start with item 0 open
    expect(c1.querySelectorAll('.acc')[0].classList.contains('is-open')).toBe(true);
    expect(c2.querySelectorAll('.acc')[0].classList.contains('is-open')).toBe(true);

    // Close item 0 in block 1
    fireEvent.click(c1.querySelector<HTMLButtonElement>('.acc__btn')!);

    // Block 1: item 0 closed
    expect(c1.querySelectorAll('.acc')[0].classList.contains('is-open')).toBe(false);
    // Block 2: item 0 still open
    expect(c2.querySelectorAll('.acc')[0].classList.contains('is-open')).toBe(true);
  });

  // FA-T20
  it('wraps each accordion button in an h3 element', () => {
    const { container } = renderFaq([makeItem('Q1', 'A1'), makeItem('Q2', 'A2')]);
    const h3s = container.querySelectorAll('h3');
    expect(h3s).toHaveLength(2);
    h3s.forEach((h3) => {
      expect(h3.querySelector('.acc__btn')).not.toBeNull();
    });
  });
});
