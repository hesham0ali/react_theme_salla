import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LookbookBlock } from '../../../app/components/home/LookbookBlock';

// ---- mocks ------------------------------------------------------------------

const listMock = vi.fn();

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_k: string, fb?: string, _vars?: Record<string, unknown>) => fb ?? _k,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: unknown) => ({
        queryKey: ['products', 'list', params],
        queryFn: () => listMock(params),
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (v: number) => `SAR ${v}` }),
}));

// ---- helpers ----------------------------------------------------------------

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

function makeItem(overrides: { product?: string; x?: number; y?: number } = {}) {
  return {
    product: overrides.product ?? 'pid-1',
    x: overrides.x ?? 30,
    y: overrides.y ?? 30,
  };
}

function renderLookbook(
  items: ReturnType<typeof makeItem>[],
  extra: Record<string, unknown> = {},
) {
  return render(
    <LookbookBlock
      data={{ image: 'https://test.img/look.jpg', items, ...extra }}
    />,
    { wrapper },
  );
}

// ---- tests ------------------------------------------------------------------

describe('LookbookBlock', () => {
  beforeEach(() => {
    listMock.mockResolvedValue({ items: [] });
  });

  // LK-T01
  it('returns null when image is undefined', () => {
    const { container } = render(
      <LookbookBlock data={{ image: undefined, items: [makeItem()] }} />,
      { wrapper },
    );
    expect(container.firstChild).toBeNull();
  });

  // LK-T02
  it('returns null when items is empty', () => {
    const { container } = render(
      <LookbookBlock data={{ image: 'https://test.img/look.jpg', items: [] }} />,
      { wrapper },
    );
    expect(container.firstChild).toBeNull();
  });

  // LK-T03
  it('renders section when image and items are present', () => {
    const { container } = renderLookbook([makeItem()]);
    expect(container.querySelector('section')).not.toBeNull();
  });

  // LK-T04
  it('section has an aria-label', () => {
    const { container } = renderLookbook([makeItem()]);
    const section = container.querySelector('section')!;
    expect(section.getAttribute('aria-label')).toBeTruthy();
  });

  // LK-T05
  it('renders the correct number of .hot buttons', () => {
    const { container } = renderLookbook([makeItem(), makeItem(), makeItem()]);
    expect(container.querySelectorAll('.hot').length).toBe(3);
  });

  // LK-T06
  it('hotspot button has correct left/top inline style', () => {
    const { container } = renderLookbook([makeItem({ x: 45, y: 70 })]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    expect(btn.style.left).toBe('45%');
    expect(btn.style.top).toBe('70%');
  });

  // LK-T07
  it('hotspot has aria-expanded="false" initially', () => {
    const { container } = renderLookbook([makeItem()]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  // LK-T08
  it('clicking hotspot sets aria-expanded="true"', () => {
    const { container } = renderLookbook([makeItem()]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });

  // LK-T09
  it('clicking active hotspot closes it (aria-expanded="false")', () => {
    const { container } = renderLookbook([makeItem()]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  // LK-T10
  it('clicking different hotspot switches active', () => {
    const { container } = renderLookbook([makeItem({ x: 20, y: 20 }), makeItem({ x: 60, y: 60 })]);
    const btns = container.querySelectorAll<HTMLButtonElement>('.hot');
    fireEvent.click(btns[0]);
    expect(btns[0].getAttribute('aria-expanded')).toBe('true');
    expect(btns[1].getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(btns[1]);
    expect(btns[0].getAttribute('aria-expanded')).toBe('false');
    expect(btns[1].getAttribute('aria-expanded')).toBe('true');
  });

  // LK-T11
  it('Escape key closes the active popover', () => {
    const { container } = renderLookbook([makeItem()]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  // LK-T12
  it('popover is not rendered when no hotspot is active', () => {
    const { container } = renderLookbook([makeItem()]);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  // LK-T13
  it('popover renders when hotspot is active', () => {
    const { container } = renderLookbook([makeItem()]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    fireEvent.click(btn);
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  });

  // LK-T14
  it('popover has role="dialog"', () => {
    const { container } = renderLookbook([makeItem()]);
    fireEvent.click(container.querySelector<HTMLButtonElement>('.hot')!);
    const pop = container.querySelector('.pop');
    expect(pop?.getAttribute('role')).toBe('dialog');
  });

  // LK-T15
  it('close button in popover closes the popover', () => {
    const { container } = renderLookbook([makeItem()]);
    const hot = container.querySelector<HTMLButtonElement>('.hot')!;
    fireEvent.click(hot);
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    const closeBtn = container.querySelector<HTMLButtonElement>('.pop__close')!;
    fireEvent.click(closeBtn);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  // LK-T16
  it('clicking the media container closes the popover', () => {
    const { container } = renderLookbook([makeItem()]);
    const hot = container.querySelector<HTMLButtonElement>('.hot')!;
    fireEvent.click(hot);
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    const media = container.querySelector<HTMLDivElement>('.look__media')!;
    fireEvent.click(media);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  // LK-T17
  it('renders the correct number of .look__item buttons', () => {
    const { container } = renderLookbook([makeItem(), makeItem(), makeItem()]);
    expect(container.querySelectorAll('.look__item').length).toBe(3);
  });

  // LK-T18
  it('clicking .look__item[i] activates hotspot i', () => {
    const { container } = renderLookbook([makeItem(), makeItem()]);
    const listBtns = container.querySelectorAll<HTMLButtonElement>('.look__item');
    const hotBtns = container.querySelectorAll<HTMLButtonElement>('.hot');
    fireEvent.click(listBtns[1]);
    expect(hotBtns[1].getAttribute('aria-expanded')).toBe('true');
    expect(hotBtns[0].getAttribute('aria-expanded')).toBe('false');
  });

  // LK-T19
  it('CTA renders when both cta_text and cta_url are set', () => {
    const { container } = renderLookbook([makeItem()], {
      cta_text: 'Shop the Look',
      cta_url: 'https://store.test/collection',
    });
    const cta = container.querySelector<HTMLAnchorElement>('.btn--primary');
    expect(cta).not.toBeNull();
    expect(cta?.textContent).toContain('Shop the Look');
  });

  // LK-T20
  it('no CTA when only cta_text is set (no cta_url)', () => {
    const { container } = renderLookbook([makeItem()], {
      cta_text: 'Shop the Look',
    });
    expect(container.querySelector('.btn--primary')).toBeNull();
  });

  // LK-T21
  it('eyebrow renders when set', () => {
    const { container } = renderLookbook([makeItem()], { eyebrow: 'Lookbook' });
    const p = container.querySelector('.eyebrow');
    expect(p?.textContent).toBe('Lookbook');
  });

  // LK-T22
  it('heading renders inside h2.look__title', () => {
    const { container } = renderLookbook([makeItem()], { heading: 'Wear It Your Way' });
    const h2 = container.querySelector('h2.look__title');
    expect(h2?.textContent).toBe('Wear It Your Way');
  });

  // LK-T23
  it('lede renders when set', () => {
    const { container } = renderLookbook([makeItem()], {
      lede: 'Find your perfect look.',
    });
    const p = container.querySelector('.lede');
    expect(p?.textContent).toBe('Find your perfect look.');
  });

  // LK-T24
  it('x=120 is clamped to 100 in hotspot left style', () => {
    const { container } = renderLookbook([makeItem({ x: 120, y: 50 })]);
    const btn = container.querySelector<HTMLButtonElement>('.hot')!;
    expect(btn.style.left).toBe('100%');
  });

  // LK-T25
  it('multiple instances have independent state', () => {
    const { container } = render(
      <>
        <LookbookBlock
          data={{
            image: 'https://test.img/a.jpg',
            items: [makeItem({ x: 20, y: 20 })],
          }}
        />
        <LookbookBlock
          data={{
            image: 'https://test.img/b.jpg',
            items: [makeItem({ x: 60, y: 60 })],
          }}
        />
      </>,
      { wrapper },
    );
    const hots = container.querySelectorAll<HTMLButtonElement>('.hot');
    expect(hots.length).toBe(2);
    // Open only the first instance's hotspot
    fireEvent.click(hots[0]);
    expect(hots[0].getAttribute('aria-expanded')).toBe('true');
    expect(hots[1].getAttribute('aria-expanded')).toBe('false');
    // The second instance still has no popover open
    expect(container.querySelectorAll('[role="dialog"]').length).toBe(1);
  });
});
