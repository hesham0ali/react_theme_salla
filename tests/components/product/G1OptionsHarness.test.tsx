import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

// Gate G1 regression (specs/001-storefront-foundation, research R2): the harness must show
// when a second options form for the same product is in the page, and log every add.

const listeners = new Map<string, (...args: unknown[]) => void>();
const unsubscribed: string[] = [];

vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  onSallaEvent: (name: string, listener: (...args: unknown[]) => void) => {
    listeners.set(name, listener);
    return () => {
      listeners.delete(name);
      unsubscribed.push(name);
    };
  },
  whenSallaReady: (callback: () => void) => {
    callback();
    return () => {};
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      detail: (id: string) => ({
        queryKey: ['products', 'detail', id],
        queryFn: async () => ({
          id: Number(id),
          name: `Product ${id}`,
          options: [{ id: 1, name: 'Colour', type: 'color', required: true, details: [] }],
        }),
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    theme: { name: '227379448', profile: { id: 1658607655 }, mode: 'live', twilight: { version: '3.0.85' } },
    settings: {
      answer: { cacheStatus: 'HIT', age: '166009', requestId: '6bc7a3f0' },
      devFetchedAt: Date.UTC(2026, 11, 3, 12, 0, 0),
    },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'ar', t: (_key: string, fallback?: string) => fallback ?? _key }),
}));

// The real form is covered by AddToCartForm.test.tsx; here only its options host matters.
vi.mock('../../../app/components/product/AddToCartForm', () => ({
  AddToCartForm: ({ product }: { product: { id: number } }) => (
    <form>
      <salla-product-options product-id={String(product.id)} />
    </form>
  ),
}));

import { G1OptionsHarness } from '../../../app/components/product/G1OptionsHarness';

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function openWith(search: string) {
  window.history.replaceState(null, '', `/ar/some-page${search}`);
}

const pageForms: Element[] = [];

/**
 * The product page's own options form, outside the harness: with the id as a property only
 * (how the React wrapper sets it) or also as the attribute the add button's selector reads.
 */
function addPageForm(productId: string, { attribute = false } = {}) {
  const el = document.createElement('salla-product-options') as HTMLElement & {
    productId?: number;
  };
  el.productId = Number(productId);
  if (attribute) el.setAttribute('product-id', productId);
  document.body.appendChild(el);
  pageForms.push(el);
}

/** The harness recounts every second; give it time to see the late-mounting form. */
const slow = { timeout: 3000 };

beforeEach(() => {
  listeners.clear();
  unsubscribed.length = 0;
});

afterEach(() => {
  // Only what the test added: Testing Library unmounts its own containers.
  pageForms.splice(0).forEach((el) => el.remove());
  window.history.replaceState(null, '', '/');
});

describe('G1OptionsHarness', () => {
  it('renders nothing without the forme-g1 parameter', () => {
    openWith('');
    const { container } = render(<G1OptionsHarness />, { wrapper });
    expect(container.innerHTML).toBe('');
    expect(screen.queryByTestId('g1-harness')).toBeNull();
  });

  it('ignores a non-numeric product id', () => {
    openWith('?forme-g1=abc');
    render(<G1OptionsHarness />, { wrapper });
    expect(screen.queryByTestId('g1-harness')).toBeNull();
  });

  it('flags a duplicate when the page already has a form for the same product', async () => {
    addPageForm('42');
    openWith('?forme-g1=42');
    render(<G1OptionsHarness />, { wrapper });
    await waitFor(
      () => expect(screen.getByTestId('g1-form-count').textContent).toContain('in this page: 2'),
      slow
    );
    expect(screen.queryByTestId('g1-duplicate')).not.toBeNull();
    // The page form has no attribute; only the harness's mocked form carries one.
    expect(screen.getByTestId('g1-selector-count').textContent).toContain('selector: 1');
  });

  it("reports how many forms the add button's attribute selector finds", async () => {
    addPageForm('42', { attribute: true });
    openWith('?forme-g1=42');
    render(<G1OptionsHarness />, { wrapper });
    await waitFor(
      () => expect(screen.getByTestId('g1-selector-count').textContent).toContain('selector: 2'),
      slow
    );
  });

  it('shows the SDK state and the loaded product options', async () => {
    openWith('?forme-g1=42');
    render(<G1OptionsHarness />, { wrapper });
    const diagnostics = await screen.findByTestId('g1-diagnostics');
    expect(diagnostics.textContent).toContain('SDK ready: yes');
    await waitFor(() => expect(diagnostics.textContent).toContain('Product options loaded: 1'));
  });

  it('shows a single form when the page form belongs to another product', async () => {
    addPageForm('7');
    openWith('?forme-g1=42');
    render(<G1OptionsHarness />, { wrapper });
    await waitFor(
      () => expect(screen.getByTestId('g1-form-count').textContent).toContain('in this page: 1'),
      slow
    );
    expect(screen.queryByTestId('g1-duplicate')).toBeNull();
  });

  it('logs the cart lines of each add and failure, and unsubscribes on unmount', async () => {
    openWith('?forme-g1=42');
    const { unmount } = render(<G1OptionsHarness />, { wrapper });
    await screen.findByTestId('g1-harness');

    act(() => {
      listeners.get('cart::item.added')?.(
        { data: { cart: { items: [{ product_id: 42, options: { 9: 'red' } }] } } },
        42
      );
      listeners.get('cart::item.added.failed')?.('options not valid', 42);
    });

    const log = screen.getByTestId('g1-log').textContent;
    expect(log).toContain('added 42: [{"product_id":42,"options":{"9":"red"}}]');
    expect(log).toContain('failed 42: options not valid');

    unmount();
    expect(unsubscribed.sort()).toEqual(['cart::item.added', 'cart::item.added.failed']);
  });

  it('shows which settings snapshot and SDK build rendered the page', async () => {
    (window as unknown as { __SALLA_RUNTIME_ENV__?: unknown }).__SALLA_RUNTIME_ENV__ = {
      versionId: '42424242',
    };
    document.cookie = 'salla_vid=42424242; path=/';
    const script = document.createElement('script');
    script.src = 'https://cdn.salla.network/js/twilight/3.0.84/twilight.esm.js';
    document.head.appendChild(script);
    (window as unknown as { salla?: unknown }).salla = { versions: { twilight: '3.0.84' } };

    openWith('?forme-g1=42');
    render(<G1OptionsHarness />, { wrapper });
    const snapshot = await screen.findByTestId('g1-snapshot');
    await waitFor(() => expect(snapshot.textContent).toContain('Requested version: 42424242'));
    expect(snapshot.textContent).toContain('profile 1658607655');
    expect(snapshot.textContent).toContain('twilight pin 3.0.85');
    expect(snapshot.textContent).toContain('salla_vid=42424242');
    expect(snapshot.textContent).toContain('/3.0.84/twilight.esm.js');
    expect(snapshot.textContent).toContain('reports 3.0.84');
    expect(snapshot.textContent).toContain('cf-cache-status HIT');
    expect(snapshot.textContent).toContain('age 166009 s');
    expect(snapshot.textContent).toContain('request 6bc7a3f0');

    script.remove();
    document.cookie = 'salla_vid=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    delete (window as unknown as { __SALLA_RUNTIME_ENV__?: unknown }).__SALLA_RUNTIME_ENV__;
    delete (window as unknown as { salla?: unknown }).salla;
  });
});
