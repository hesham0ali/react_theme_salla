/**
 * Integration tests for spec 012 — PLP Category Pages (Phase 6).
 * Verifies cross-component behavior, backward compat, and 25-setting coverage.
 * Tests render ProductListPage with realistic loader data.
 */
import React, { type ReactNode } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { ProductListPage } from '../../app/components/product/ProductListPage';
import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';

// ─── Shared mocks ─────────────────────────────────────────────────────────

const themeSettings = vi.hoisted<Record<string, unknown>>(() => ({}));
const appliedFiltersState = vi.hoisted<{ filters: Record<string, unknown> | null }>(() => ({ filters: null }));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: themeSettings } }),
  useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: '/ar/products', searchStr: '' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'ar', t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useStore', () => ({
  useStore: () => ({ settings: { product: { filters: false }, category: {} } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-hook={name} />,
}));

vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  sortOptions: () => [],
  onSallaEvent: () => () => {},
  getSallaSDK: () => ({ event: { dispatch: vi.fn() } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Breadcrumb: () => null,
  NoContent: () => null,
  ProductCardSkeleton: () => null,
  Image: ({ src, alt }: { src?: string; alt: string }) => <img src={src} alt={alt} />,
  RenderWhenVisible: ({ children }: { children: ReactNode }) => <>{children}</>,
  Link: ({ to, children, className }: { to: string; children?: ReactNode; className?: string }) => (
    <a href={to} className={className}>{children}</a>
  ),
}));

vi.mock('@salla.sa/twilight-components-react/filters', () => ({
  SallaFilters: () => null,
}));

vi.mock('@salla.sa/twilight-components-react', () => ({
  ItemsList: ({ children, className }: { children?: (items: unknown[]) => ReactNode; className?: string }) => (
    <div className={className}><div data-testid="items-wrapper">{children?.([]) ?? null}</div></div>
  ),
  ReviewItemSkeleton: () => null,
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: { list: vi.fn() },
  parseNextPageToken: () => ({ cursor: null, page: undefined }),
}));

vi.mock('@salla.sa/twilight-theme-engine/routes/product-listing', () => ({
  useAppliedFilters: () => ({
    filters: appliedFiltersState.filters,
    page: null,
    lastPage: null,
    status: appliedFiltersState.filters ? 'ready' : 'idle',
    retry: vi.fn(),
  }),
  parseFiltersFromSearch: () => null,
}));

vi.mock('@salla.sa/twilight-theme-engine/home', () => ({
  Testimonials: () => null,
  useReorderButtons: () => {},
}));

vi.mock('../../app/components/common', () => ({
  BlockHookSlot: () => null,
  BottomSheet: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../app/hooks/useAppSafeAreaTop', () => ({ useAppSafeAreaTop: () => 0 }));
vi.mock('../../app/hooks/useProductCardLayout', () => ({ useProductCardLayout: () => 'vertical' }));
vi.mock('../../app/hooks/useScrollDirection', () => ({ useScrollDirection: () => 'up' }));
vi.mock('../../app/lib/productsFetched', () => ({ dispatchProductsFetched: vi.fn() }));
vi.mock('../../app/components/product/CategoryHeader', () => ({
  CategoryHeader: ({ layout, overlay }: { layout: string; overlay?: boolean }) => (
    <div data-testid="category-header" data-layout={layout} data-overlay={String(!!overlay)} />
  ),
}));
vi.mock('../../app/components/product/ProductCard', () => ({ ProductCard: () => null }));
vi.mock('../../app/components/product/ProductListSkeleton', () => ({ ProductListSkeleton: () => null }));

// ─── Fixtures ─────────────────────────────────────────────────────────────

const makeSubcat = (id: number) => ({
  id, name: `Cat ${id}`, url: `/ar/cat-${id}/c${id}`, image: null,
});

function makeLoaderData(overrides: Partial<ProductListLoaderData> = {}): ProductListLoaderData {
  return {
    page: { title: 'Products', slug: 'products' } as ProductListLoaderData['page'],
    source: { type: 'categories', value: '1', entity: null },
    query: { sort: 'newest', filters: null },
    products: [],
    pagination: { next: null, perPage: 12 },
    filters: null,
    ...overrides,
  } as unknown as ProductListLoaderData;
}

afterEach(() => {
  cleanup();
  for (const k of Object.keys(themeSettings)) delete themeSettings[k];
  appliedFiltersState.filters = null;
  try { localStorage.clear(); } catch { /* ignore */ }
});

// ─── Tests ────────────────────────────────────────────────────────────────

describe('012 PLP Integration — backward compat and cross-feature', () => {
  it('renders with no themeSettings (all defaults): no crash, container present', () => {
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(getByTestId('plp-container')).toBeTruthy();
  });

  it('category-specific entity data (subcats) does not render on non-category source', () => {
    // Brand listing: source.type = 'brands', no entity.sub_categories
    const loaderData = makeLoaderData({
      source: { type: 'brands', value: '10', entity: { name: 'Nike' } as never },
    });
    themeSettings['plp_show_subcategories'] = true;
    const { queryByTestId } = render(<ProductListPage {...loaderData} />);
    // No subcategories from entity — SubcatNav should not render chips
    // (subcategories array will be empty → SubcatNav renders null)
    expect(queryByTestId('subcats')).toBeNull();
  });

  it('disabling subcategories does not hide the product grid (content remains usable)', () => {
    themeSettings['plp_show_subcategories'] = false;
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    // Products grid should still render
    expect(getByTestId('items-wrapper')).toBeTruthy();
  });

  it('hide_when_subcats without subcategories: products still visible', () => {
    // No subcategories on the entity → subcategories array is empty → products shown
    themeSettings['plp_subcats_show_products'] = 'hide_when_subcats';
    const loaderData = makeLoaderData({
      source: {
        type: 'categories', value: '1',
        entity: { name: 'Clothes', sub_categories: [] } as never,
      },
    });
    const { getByTestId } = render(<ProductListPage {...loaderData} />);
    expect(getByTestId('items-wrapper')).toBeTruthy();
  });

  it('filter chips render from appliedFilters, not from location.searchStr', () => {
    // location.searchStr is '' (router has no filters), but appliedFilters is set
    themeSettings['plp_show_filter_chips'] = true;
    appliedFiltersState.filters = { color: 'red' };
    const loaderData = makeLoaderData({
      query: { sort: 'newest', filters: true },
      filters: [{ key: 'color', label: 'اللون', values: [{ key: 'red', value: 'أحمر' }] }],
    });
    // ProductListPage passes appliedFilters → FilterChips shows chips even with empty searchStr
    const { queryByTestId } = render(<ProductListPage {...loaderData} />);
    // FilterChips is rendered; check the container exists
    expect(queryByTestId('filter-chips')).toBeTruthy();
  });

  it('changing density setting does not hide the product grid', () => {
    themeSettings['plp_show_density_controls'] = true;
    themeSettings['plp_desktop_columns'] = '3';
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(getByTestId('plp-container')).toBeTruthy();
    expect(getByTestId('items-wrapper')).toBeTruthy();
  });

  it('CategoryHeader receives layout from themeSettings (no data leakage)', () => {
    themeSettings['plp_category_header_layout'] = 'compact';
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(getByTestId('category-header').dataset.layout).toBe('compact');
  });

  it('all 25 settings have safe defaults: render with every setting missing', () => {
    // Completely empty themeSettings — all 25 PLP settings absent
    const loaderData = makeLoaderData({
      source: {
        type: 'categories', value: '1',
        entity: { name: 'Clothes', sub_categories: [makeSubcat(1), makeSubcat(2)] } as never,
      },
    });
    // Should not throw or crash
    expect(() => render(<ProductListPage {...loaderData} />)).not.toThrow();
  });

  it('RTL-safe: renders without crash in a document with dir=rtl', () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(getByTestId('plp-container')).toBeTruthy();
    document.documentElement.removeAttribute('dir');
  });
});
