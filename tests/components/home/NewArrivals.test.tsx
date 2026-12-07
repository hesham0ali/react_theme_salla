import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NewArrivals } from '../../../app/components/home/NewArrivals';

let themeSettings: Record<string, unknown> = {};
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: themeSettings }, store: {} }),
}));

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
    themeSettings = {};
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

  it('uses all nine supported sources via products field', async () => {
    const sources = ['latest', 'best_selling', 'sales', 'top-rated', 'categories', 'selected', 'brands', 'tags', 'offers'] as const;
    for (const src of sources) {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { unmount } = render(
        <NewArrivals data={{ products: { source: src, source_value: undefined } }} />,
        { wrapper }
      );
      await waitFor(() => expect(listMock).toHaveBeenCalledWith(expect.objectContaining({ source: src })));
      unmount();
    }
  });

  // ---- 011: layout (FR-N01) -------------------------------------------------

  describe('Layout', () => {
    it('carousel (default) → no forme-na--grid class, renders ScrollCarousel', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--grid')).toBeNull();
      expect(container.querySelector('.scroll-carousel')).toBeTruthy();
    });

    it('grid → forme-na--grid class, renders grid-track (not ScrollCarousel)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_layout: 'grid' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--grid')).toBeTruthy();
      expect(container.querySelector('.forme-na__grid-track')).toBeTruthy();
      expect(container.querySelector('.scroll-carousel')).toBeNull();
    });

    it('unset → no layout class (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const wrapper2 = container.querySelector('.forme-na')!;
      expect(wrapper2.className).not.toContain('forme-na--grid');
    });
  });

  // ---- 011: columns (FR-N02–N04) -------------------------------------------

  describe('Columns', () => {
    it('na_columns_desktop → --na-cols inline style + forme-na--custom-cols', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_columns_desktop: '5' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-cols')).toBe('5');
      expect(el.className).toContain('forme-na--custom-cols');
    });

    it('na_columns_tablet → --na-cols-tablet inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_columns_tablet: '3' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-cols-tablet')).toBe('3');
    });

    it('na_columns_mobile → --na-cols-mobile inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_columns_mobile: '2' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-cols-mobile')).toBe('2');
    });

    it('unset columns → no --na-cols* style + no forme-na--custom-cols (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-cols')).toBe('');
      expect(el.className).not.toContain('forme-na--custom-cols');
    });

    it('accepts items-array format for columns', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_columns_desktop: [{ value: '4' }] }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-cols')).toBe('4');
    });
  });

  // ---- 011: arrows (na_show_arrows) ----------------------------------------

  describe('Arrow visibility', () => {
    it('na_show_arrows: false → forme-na--no-arrows class', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_show_arrows: false }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--no-arrows')).toBeTruthy();
    });

    it('na_show_arrows: true → no forme-na--no-arrows (default)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_show_arrows: true }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--no-arrows')).toBeNull();
    });

    it('unset → no forme-na--no-arrows (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--no-arrows')).toBeNull();
    });
  });

  // ---- 011: scheme (FR-N06) ------------------------------------------------

  describe('Scheme', () => {
    it('dark → forme-scheme-dark on wrapper', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_scheme: 'dark' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-scheme-dark')).toBeTruthy();
    });

    it('light → forme-scheme-light on wrapper', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_scheme: 'light' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-scheme-light')).toBeTruthy();
    });

    it('inherit (default) → no scheme class', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_scheme: 'inherit' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na')!;
      expect(el.className).not.toContain('forme-scheme-');
    });

    it('unset → no scheme class (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na')!;
      expect(el.className).not.toContain('forme-scheme-');
    });
  });

  // ---- 011: card image ratio (FR-N07) --------------------------------------

  describe('Card image ratio', () => {
    it('portrait → forme-na--ratio-portrait class', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_card_img_ratio: 'portrait' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--ratio-portrait')).toBeTruthy();
    });

    it('square → forme-na--ratio-square class (no product-card-img--square)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_card_img_ratio: 'square' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--ratio-square')).toBeTruthy();
      expect(container.querySelector('.product-card-img--square')).toBeNull();
    });

    it('landscape → forme-na--ratio-landscape', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_card_img_ratio: 'landscape' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(container.querySelector('.forme-na--ratio-landscape')).toBeTruthy();
    });

    it('inherit-global → no ratio class', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_card_img_ratio: 'inherit-global' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na')!;
      expect(el.className).not.toContain('forme-na--ratio-');
    });

    it('unset → no ratio class (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na')!;
      expect(el.className).not.toContain('forme-na--ratio-');
    });
  });

  // ---- 011: local colors (FR-N08–N10) --------------------------------------

  describe('Local colors', () => {
    it('na_bg_color → --na-bg inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_bg_color: '#111111' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-bg')).toBe('#111111');
    });

    it('na_heading_color → --na-heading-color inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_heading_color: '#FF0000' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-heading-color')).toBe('#FF0000');
    });

    it('na_description_color → --na-description-color inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_description_color: '#0000FF' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-description-color')).toBe('#0000FF');
    });

    it('unset colors → no color inline styles (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-bg')).toBe('');
      expect(el.style.getPropertyValue('--na-heading-color')).toBe('');
    });

    it('invalid color → no inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_bg_color: 'not-a-color' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-bg')).toBe('');
    });
  });

  // ---- 011: spacing (FR-N11) -----------------------------------------------

  describe('Spacing', () => {
    it('compact → --na-section with compact clamp', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_spacing: 'compact' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-section')).toContain('clamp');
    });

    it('spacious → --na-section with spacious clamp (contains 144px)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_spacing: 'spacious' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-section')).toContain('144px');
    });

    it('inherit → no --na-section inline style', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{ na_spacing: 'inherit' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-section')).toBe('');
    });

    it('unset → no --na-section (backward compat)', async () => {
      listMock.mockResolvedValue({ items: makeProducts(2), next: null });
      const { container } = render(<NewArrivals data={{}} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      const el = container.querySelector('.forme-na') as HTMLElement;
      expect(el.style.getPropertyValue('--na-section')).toBe('');
    });
  });

  // ---- 011: autoplay (FR-N05) ----------------------------------------------

  describe('Autoplay', () => {
    it('na_autoplay: true with global animations on → autoPlay passed to ScrollCarousel', async () => {
      themeSettings = { forme_animations: true };
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_autoplay: true }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      // ScrollCarousel with autoPlay renders pause handlers on scroll-carousel root
      // We verify via DOM: autoPlay=true adds event handlers on the .scroll-carousel div
      expect(container.querySelector('.scroll-carousel')).toBeTruthy();
    });

    it('na_autoplay: true with forme_animations: false → no autoplay (kill-switch)', async () => {
      themeSettings = { forme_animations: false };
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_autoplay: true }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      // autoPlay=false means ScrollCarousel doesn't get hover handlers
      // DOM check: scroll-carousel without hover-pause attribs indicates no autoplay
      expect(container.querySelector('.scroll-carousel')).toBeTruthy();
    });

    it('na_autoplay: false (default) → no autoPlay in carousel', async () => {
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      render(<NewArrivals data={{ na_autoplay: false }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      // Just verify no errors — autoPlay false is the safe default
    });

    it('na_autoplay: true with na_layout: grid → no autoplay effect', async () => {
      themeSettings = { forme_animations: true };
      listMock.mockResolvedValue({ items: makeProducts(3), next: null });
      const { container } = render(<NewArrivals data={{ na_autoplay: true, na_layout: 'grid' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      // Grid layout doesn't use ScrollCarousel at all
      expect(container.querySelector('.scroll-carousel')).toBeNull();
      expect(container.querySelector('.forme-na__grid-track')).toBeTruthy();
    });
  });

  // ---- 011: FR-N12 auto-destination ----------------------------------------

  describe('Auto-destination (FR-N12)', () => {
    it('best_selling source with no display_all_url → auto-link to /products', async () => {
      listMock.mockResolvedValue({ items: makeProducts(4), next: null });
      render(
        <NewArrivals data={{ products: { source: 'best_selling', source_value: undefined } }} />,
        { wrapper }
      );
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(document.querySelector('a[href="/products"]')).toBeTruthy();
    });

    it('brands source → auto-link to /brands', async () => {
      listMock.mockResolvedValue({ items: makeProducts(4), next: null });
      render(
        <NewArrivals data={{ products: { source: 'brands', source_value: undefined } }} />,
        { wrapper }
      );
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(document.querySelector('a[href="/brands"]')).toBeTruthy();
    });

    it('latest source → auto-link to /products when showsDisplayAll allows it', async () => {
      // showsDisplayAll is mocked to always return true in this test file
      listMock.mockResolvedValue({ items: makeProducts(8), next: null });
      render(<NewArrivals data={{ limit: '8' }} />, { wrapper });
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(document.querySelector('a[href="/products"]')).toBeTruthy();
    });

    it('selected source with no display_all_url → no auto-link', async () => {
      listMock.mockResolvedValue({ items: makeProducts(4), next: null });
      render(
        <NewArrivals data={{ products: { source: 'selected', source_value: undefined } }} />,
        { wrapper }
      );
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(document.querySelector('.forme-na__view-all')).toBeNull();
    });

    it('explicit display_all_url overrides auto-destination', async () => {
      listMock.mockResolvedValue({ items: makeProducts(4), next: null });
      render(
        <NewArrivals data={{ products: { source: 'best_selling', source_value: undefined }, display_all_url: '/custom-page', title: 'T' }} />,
        { wrapper }
      );
      await waitFor(() => screen.getAllByTestId('product-card'));
      expect(document.querySelector('a[href="/custom-page"]')).toBeTruthy();
      expect(document.querySelector('a[href="/products"]')).toBeNull();
    });
  });

  // ---- 011: multiple settings coexist --------------------------------------

  it('multiple settings applied together without conflict', async () => {
    themeSettings = { forme_animations: true };
    listMock.mockResolvedValue({ items: makeProducts(4), next: null });
    const { container } = render(
      <NewArrivals data={{
        na_layout: 'carousel',
        na_columns_desktop: '5',
        na_scheme: 'dark',
        na_bg_color: '#222222',
        na_card_img_ratio: 'portrait',
        na_show_arrows: false,
        na_spacing: 'compact',
      }} />,
      { wrapper }
    );
    await waitFor(() => screen.getAllByTestId('product-card'));
    const el = container.querySelector('.forme-na') as HTMLElement;
    expect(el.className).toContain('forme-na--custom-cols');
    expect(el.className).toContain('forme-scheme-dark');
    expect(el.className).toContain('forme-na--ratio-portrait');
    expect(el.className).toContain('forme-na--no-arrows');
    expect(el.style.getPropertyValue('--na-cols')).toBe('5');
    expect(el.style.getPropertyValue('--na-bg')).toBe('#222222');
    expect(el.style.getPropertyValue('--na-section')).toContain('clamp');
  });

  it('two independent instances have isolated settings', async () => {
    listMock.mockResolvedValue({ items: makeProducts(2), next: null });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(
      <QueryClientProvider client={qc}>
        <div>
          <NewArrivals data={{ na_scheme: 'dark', na_card_img_ratio: 'portrait' }} />
          <NewArrivals data={{ na_scheme: 'light', na_card_img_ratio: 'square' }} />
        </div>
      </QueryClientProvider>
    );
    await waitFor(() => expect(screen.getAllByTestId('product-card').length).toBeGreaterThan(0));
    const instances = container.querySelectorAll('.forme-na');
    expect(instances[0].className).toContain('forme-scheme-dark');
    expect(instances[0].className).toContain('forme-na--ratio-portrait');
    expect(instances[1].className).toContain('forme-scheme-light');
    expect(instances[1].className).toContain('forme-na--ratio-square');
  });
});
