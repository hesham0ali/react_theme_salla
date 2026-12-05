import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NewArrivals } from '../../../app/components/home/NewArrivals';

const listMock = vi.fn();

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: { source: string; sourceValue?: unknown; perPage?: number }) => ({
        queryKey: ['products', 'list', params],
        queryFn: () => listMock(params),
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: Record<string, unknown>) => (
    <a href={String(to ?? '#')} className={String(className ?? '')}>
      {children as React.ReactNode}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-components-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@salla.sa/twilight-components-react')>();
  return {
    ...actual,
    ProductsListSkeleton: () => <div data-testid="list-skeleton" />,
  };
});

vi.mock('../../../app/components/product', () => ({
  ProductCard: ({ product }: { product: { id?: number; name?: string } }) => (
    <div data-testid="product-card">{product.name}</div>
  ),
}));

vi.mock('../../../app/lib/blockLimit', () => ({
  blockLimit: (v?: unknown) => (v ? Number(v) : undefined),
}));

vi.mock('../../../app/lib/displayAll', () => ({
  showsDisplayAll: () => true,
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

function makeProducts(n: number) {
  return Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Product ${i + 1}` }));
}

describe('NewArrivals', () => {
  beforeEach(() => {
    listMock.mockReset();
  });

  it('shows skeleton while loading', () => {
    listMock.mockReturnValue(new Promise(() => {})); // never resolves
    render(<NewArrivals data={{}} />, { wrapper });
    expect(screen.getByTestId('list-skeleton')).toBeTruthy();
  });

  it('returns null when products list is empty', async () => {
    listMock.mockResolvedValue({ items: [], next: null });
    const { container } = render(<NewArrivals data={{}} />, { wrapper });
    await waitFor(() => expect(listMock).toHaveBeenCalled());
    await waitFor(() => expect(container.firstChild).toBeNull());
  });

  it('renders product cards when data resolves', async () => {
    listMock.mockResolvedValue({ items: makeProducts(4), next: null });
    render(<NewArrivals data={{}} />, { wrapper });
    await waitFor(() => expect(screen.getAllByTestId('product-card').length).toBeGreaterThan(0));
  });

  it('renders section heading with eyebrow and title', async () => {
    listMock.mockResolvedValue({ items: makeProducts(4), next: null });
    render(
      <NewArrivals data={{ eyebrow: 'جديد', title: 'وصل حديثاً' }} />,
      { wrapper }
    );
    await waitFor(() => screen.getAllByTestId('product-card'));
    expect(screen.getByText('جديد')).toBeTruthy();
    expect(screen.getByText('وصل حديثاً')).toBeTruthy();
  });

  it('renders view-all link when display_all_url is set', async () => {
    listMock.mockResolvedValue({ items: makeProducts(4), next: null });
    render(
      <NewArrivals data={{ display_all_url: '/products', title: 'New' }} />,
      { wrapper }
    );
    await waitFor(() => screen.getAllByTestId('product-card'));
    expect(document.querySelector('a[href="/products"]')).toBeTruthy();
  });

  it('limits results to the configured limit', async () => {
    listMock.mockResolvedValue({ items: makeProducts(10), next: null });
    render(<NewArrivals data={{ limit: '4' }} />, { wrapper });
    await waitFor(() => expect(screen.getAllByTestId('product-card').length).toBe(4));
  });

  it('defaults to source latest when no products field provided', async () => {
    listMock.mockResolvedValue({ items: makeProducts(2), next: null });
    render(<NewArrivals data={{}} />, { wrapper });
    await waitFor(() => expect(listMock).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'latest' })
    ));
  });

  it('uses provided source from products field', async () => {
    listMock.mockResolvedValue({ items: makeProducts(2), next: null });
    render(
      <NewArrivals data={{ products: { source: 'sales', source_value: undefined } }} />,
      { wrapper }
    );
    await waitFor(() => expect(listMock).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'sales' })
    ));
  });

  it('renders ProductCard with vertical layout', async () => {
    listMock.mockResolvedValue({ items: makeProducts(2), next: null });
    render(<NewArrivals data={{}} />, { wrapper });
    await waitFor(() => screen.getAllByTestId('product-card'));
    // Cards are inside .forme-na__slide elements
    expect(document.querySelectorAll('.forme-na__slide').length).toBeGreaterThan(0);
  });
});
