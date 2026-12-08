/**
 * Phase 5 tests — Active Filter Chips (spec 012, FR-F01–FR-F09).
 * Covers: null/empty appliedFilters, chips rendered from appliedFilters, label
 * resolution, × removal, clear-all, preserve other params, showClearAll=false,
 * showFilterChips=false. Navigation uses window.location.search at click time.
 */
import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { FilterChips } from '../../../app/components/product/FilterChips';
import type { Filter, ProductListFilters } from '@salla.sa/twilight-theme-engine/api/product';

// ─── Engine mocks ──────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
const mockDispatch = vi.fn();

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ searchStr: '', pathname: '/ar/shop' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

// parseFiltersFromSearch is used at click time for the new filter state
vi.mock('@salla.sa/twilight-theme-engine/routes/product-listing', () => ({
  parseFiltersFromSearch: (search: string) => {
    if (!search) return null;
    const params = new URLSearchParams(search);
    const result: Record<string, string | string[]> = {};
    for (const [key, value] of params.entries()) {
      const m = key.match(/^filters\[([^\]]+)\](\[\])?$/);
      if (!m) continue;
      const k = m[1];
      if (m[2]) {
        (result[k] = result[k] ?? []);
        (result[k] as string[]).push(value);
      } else {
        result[k] = value;
      }
    }
    return Object.keys(result).length ? result : null;
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({
  getSallaSDK: () => ({ event: { dispatch: mockDispatch } }),
}));

// ─── window.location.search mock ──────────────────────────────────────────

let mockWindowSearch = '';

// Override window.location.search for click handler URL manipulation
Object.defineProperty(window, 'location', {
  writable: true,
  value: {
    ...window.location,
    get search() { return mockWindowSearch ? `?${mockWindowSearch}` : ''; },
    pathname: '/ar/shop',
  },
});

// ─── Fixtures ──────────────────────────────────────────────────────────────

const colorFilter: Filter = {
  key: 'color',
  label: 'اللون',
  type: 'list',
  values: [
    { key: 'red', value: 'أحمر' },
    { key: 'blue', value: 'أزرق' },
  ],
};

const sizeFilter: Filter = {
  key: 'size',
  label: 'المقاس',
  type: 'list',
  values: [{ key: 'sm', value: 'صغير' }],
};

const defaultFilters: Filter[] = [colorFilter, sizeFilter];

function applied(qs: string): ProductListFilters | null {
  if (!qs) return null;
  const params = new URLSearchParams(qs);
  const result: ProductListFilters = {};
  for (const [key, value] of params.entries()) {
    const m = key.match(/^filters\[([^\]]+)\]$/);
    if (!m) continue;
    result[m[1]] = value;
  }
  return Object.keys(result).length ? result : null;
}

afterEach(() => {
  cleanup();
  mockNavigate.mockReset();
  mockDispatch.mockReset();
  mockWindowSearch = '';
});

// ─── Tests ─────────────────────────────────────────────────────────────────

describe('FilterChips', () => {
  it('renders null when appliedFilters is null', () => {
    const { container } = render(
      <FilterChips filters={defaultFilters} appliedFilters={null} showClearAll showFilterChips />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders null when showFilterChips is false', () => {
    const { container } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red' }}
        showClearAll
        showFilterChips={false}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders null when appliedFilters is an empty object', () => {
    const { container } = render(
      <FilterChips filters={defaultFilters} appliedFilters={{}} showClearAll showFilterChips />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders a chip for each active filter with label resolved from filters array', () => {
    const { getAllByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red' }}
        showClearAll
        showFilterChips
      />
    );
    const chips = getAllByTestId('filter-chip');
    expect(chips).toHaveLength(1);
    expect(chips[0].textContent).toContain('اللون');
    expect(chips[0].textContent).toContain('أحمر');
  });

  it('falls back to raw key/value when no matching filter group found', () => {
    const { getAllByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ brand: 'acme' }}
        showClearAll
        showFilterChips
      />
    );
    const chips = getAllByTestId('filter-chip');
    expect(chips[0].textContent).toContain('brand');
    expect(chips[0].textContent).toContain('acme');
  });

  it('renders chips for multiple active filters', () => {
    const { getAllByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red', size: 'sm' }}
        showClearAll
        showFilterChips
      />
    );
    expect(getAllByTestId('filter-chip')).toHaveLength(2);
  });

  it('× button dispatches salla-filters::changed and navigates without that filter', () => {
    mockWindowSearch = 'sort=price&filters[color]=red&filters[size]=sm';
    const { getAllByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red', size: 'sm' }}
        showClearAll
        showFilterChips
      />
    );
    fireEvent.click(getAllByTestId('filter-chip')[0].querySelector('button')!);
    expect(mockDispatch).toHaveBeenCalledWith('salla-filters::changed', expect.anything());
    expect(mockNavigate).toHaveBeenCalledOnce();
    const navigatedTo: string = decodeURIComponent(mockNavigate.mock.calls[0][0]);
    expect(navigatedTo).toContain('sort=price');
    expect(navigatedTo).toContain('filters[size]=sm');
    expect(navigatedTo).not.toContain('filters[color]=red');
  });

  it('clear all dispatches salla-filters::changed and navigates without any filters', () => {
    mockWindowSearch = 'sort=price&filters[color]=red&filters[size]=sm';
    const { getByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red', size: 'sm' }}
        showClearAll
        showFilterChips
      />
    );
    fireEvent.click(getByTestId('filter-chips-clear-all'));
    expect(mockDispatch).toHaveBeenCalledWith('salla-filters::changed', {});
    expect(mockNavigate).toHaveBeenCalledOnce();
    const navigatedTo: string = decodeURIComponent(mockNavigate.mock.calls[0][0]);
    expect(navigatedTo).toContain('sort=price');
    expect(navigatedTo).not.toContain('filters[');
  });

  it('does not render clear all button when showClearAll is false', () => {
    const { queryByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red' }}
        showClearAll={false}
        showFilterChips
      />
    );
    expect(queryByTestId('filter-chips-clear-all')).toBeNull();
  });

  it('renders clear all button when showClearAll is true and filters are active', () => {
    const { getByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red' }}
        showClearAll
        showFilterChips
      />
    );
    expect(getByTestId('filter-chips-clear-all')).toBeTruthy();
  });

  it('× navigation preserves non-filter query params', () => {
    mockWindowSearch = 'page=3&sort=price_asc&filters[color]=blue';
    const { getAllByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'blue' }}
        showClearAll
        showFilterChips
      />
    );
    fireEvent.click(getAllByTestId('filter-chip')[0].querySelector('button')!);
    const navigatedTo: string = decodeURIComponent(mockNavigate.mock.calls[0][0]);
    expect(navigatedTo).toContain('page=3');
    expect(navigatedTo).toContain('sort=price_asc');
    expect(navigatedTo).not.toContain('filters[color]');
  });

  it('renders correctly from appliedFilters regardless of location.searchStr state', () => {
    // appliedFilters is set (from salla-filters::changed) but searchStr is still empty
    const { getAllByTestId } = render(
      <FilterChips
        filters={defaultFilters}
        appliedFilters={{ color: 'red' }}
        showClearAll
        showFilterChips
      />
    );
    expect(getAllByTestId('filter-chip')).toHaveLength(1);
  });
});
