/**
 * Phase 3 tests — Product Grid & Density Controls (spec 012).
 * Tests the CSS vars injected on the page container and the density/list-view controls.
 * ProductListPage has many engine dependencies; only the parts touched by Phase 3
 * are exercised here via a minimal render harness.
 */
import React, { type ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { ProductListPage } from '../../../app/components/product/ProductListPage';
import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';

// ─── Engine mocks ──────────────────────────────────────────────────────────

const themeSettings = vi.hoisted<Record<string, unknown>>(() => ({}));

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
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Breadcrumb: () => null,
  NoContent: () => null,
  ProductCardSkeleton: () => null,
  Image: ({ src, alt }: { src?: string; alt: string }) => <img src={src} alt={alt} />,
  RenderWhenVisible: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock('@salla.sa/twilight-components-react/filters', () => ({
  SallaFilters: () => null,
}));

vi.mock('@salla.sa/twilight-components-react', () => ({
  ItemsList: ({
    children,
    className,
    itemsClassName,
  }: {
    children?: (items: unknown[]) => ReactNode;
    className?: string;
    itemsClassName?: string;
  }) => (
    <div className={className}>
      <div className={itemsClassName} data-testid="items-wrapper">
        {children?.([]) ?? null}
      </div>
    </div>
  ),
  ReviewItemSkeleton: () => null,
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: { list: vi.fn() },
  parseNextPageToken: () => ({ cursor: null, page: undefined }),
}));

vi.mock('@salla.sa/twilight-theme-engine/routes/product-listing', () => ({
  useAppliedFilters: () => ({
    filters: null,
    page: null,
    lastPage: null,
    status: 'idle',
    retry: vi.fn(),
  }),
  parseFiltersFromSearch: () => null,
}));

vi.mock('@salla.sa/twilight-theme-engine/home', () => ({
  Testimonials: () => null,
  useReorderButtons: () => {},
}));

vi.mock('../../../app/components/common', () => ({
  BlockHookSlot: () => null,
  BottomSheet: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../../app/hooks/useAppSafeAreaTop', () => ({
  useAppSafeAreaTop: () => 0,
}));

vi.mock('../../../app/hooks/useProductCardLayout', () => ({
  useProductCardLayout: () => 'vertical',
}));

vi.mock('../../../app/hooks/useScrollDirection', () => ({
  useScrollDirection: () => 'up',
}));

vi.mock('../../../app/lib/productsFetched', () => ({
  dispatchProductsFetched: vi.fn(),
}));

vi.mock('../../../app/components/product/CategoryHeader', () => ({
  CategoryHeader: () => null,
}));

vi.mock('../../../app/components/product/ProductCard', () => ({
  ProductCard: () => null,
}));

vi.mock('../../../app/components/product/ProductListSkeleton', () => ({
  ProductListSkeleton: () => null,
}));

// ─── Helpers ───────────────────────────────────────────────────────────────

function makeLoaderData(overrides: Partial<ProductListLoaderData> = {}): ProductListLoaderData {
  return {
    page: { title: 'Products' } as ProductListLoaderData['page'],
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
  // Clear themeSettings between tests
  for (const k of Object.keys(themeSettings)) delete themeSettings[k];
  // Clear localStorage prefs between tests
  try { localStorage.clear(); } catch { /* ignore in jsdom */ }
});

// ─── Tests ─────────────────────────────────────────────────────────────────

describe('ProductListPage — Phase 3: grid columns CSS vars', () => {
  it('applies default --plp-cols-desktop: 4 when no setting', () => {
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-desktop')).toBe('4');
  });

  it('applies --plp-cols-desktop: 5 when plp_desktop_columns is "5"', () => {
    themeSettings['plp_desktop_columns'] = '5';
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-desktop')).toBe('5');
  });

  it('applies --plp-cols-desktop: 2 when plp_desktop_columns is "2"', () => {
    themeSettings['plp_desktop_columns'] = '2';
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-desktop')).toBe('2');
  });

  it('applies --plp-cols-tablet: 3 when plp_tablet_columns is "3"', () => {
    themeSettings['plp_tablet_columns'] = '3';
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-tablet')).toBe('3');
  });

  it('applies default --plp-cols-tablet: 2 when no tablet setting', () => {
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-tablet')).toBe('2');
  });

  it('applies --plp-cols-mobile: 1 when plp_mobile_columns is "1"', () => {
    themeSettings['plp_mobile_columns'] = '1';
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-mobile')).toBe('1');
  });

  it('applies default --plp-cols-mobile: 2 when no mobile setting', () => {
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-mobile')).toBe('2');
  });
});

describe('ProductListPage — Phase 3: density controls', () => {
  it('density controls are hidden when plp_show_density_controls is false (default)', () => {
    const { queryByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(queryByTestId('density-comfortable')).toBeNull();
    expect(queryByTestId('density-compact')).toBeNull();
  });

  it('density controls are visible when plp_show_density_controls is true', () => {
    themeSettings['plp_show_density_controls'] = true;
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(getByTestId('density-comfortable')).toBeTruthy();
    expect(getByTestId('density-compact')).toBeTruthy();
  });

  it('compact density increases desktop columns by 1 (capped at 5)', () => {
    themeSettings['plp_desktop_columns'] = '3';
    themeSettings['plp_show_density_controls'] = true;
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    // Click compact
    fireEvent.click(getByTestId('density-compact'));
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-desktop')).toBe('4');
  });

  it('compact density caps at 5 columns', () => {
    themeSettings['plp_desktop_columns'] = '5';
    themeSettings['plp_show_density_controls'] = true;
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    fireEvent.click(getByTestId('density-compact'));
    const container = getByTestId('plp-container');
    expect((container as HTMLElement).style.getPropertyValue('--plp-cols-desktop')).toBe('5');
  });
});

describe('ProductListPage — Phase 3: list view toggle', () => {
  it('list view button is hidden by default (plp_enable_list_view: false)', () => {
    const { queryByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(queryByTestId('list-view-btn')).toBeNull();
  });

  it('list view button is shown when plp_enable_list_view is true', () => {
    themeSettings['plp_enable_list_view'] = true;
    const { getByTestId } = render(<ProductListPage {...makeLoaderData()} />);
    expect(getByTestId('list-view-btn')).toBeTruthy();
  });
});
