/**
 * Phase 5 tests — Active Filter Chips (spec 012, FR-F01–FR-F09).
 * Covers: empty search → null, active filters → chips, remove chip, clear all,
 * other params preserved, showClearAll=false, showFilterChips=false.
 */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { FilterChips } from '../../../app/components/product/FilterChips';
import type { Filter } from '@salla.sa/twilight-theme-engine/api/product';

// ─── Engine mocks ──────────────────────────────────────────────────────────

let mockSearchStr = '';
const mockNavigate = vi.fn();

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ searchStr: mockSearchStr, pathname: '/ar/shop' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

// parseFiltersFromSearch is a pure URL parser — use a minimal real-ish implementation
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
        // filters[k][] = multi-value
        (result[k] = result[k] ?? []);
        (result[k] as string[]).push(value);
      } else {
        result[k] = value;
      }
    }
    return Object.keys(result).length ? result : null;
  },
}));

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
  values: [
    { key: 'sm', value: 'صغير' },
  ],
};

const defaultFilters: Filter[] = [colorFilter, sizeFilter];

afterEach(() => {
  cleanup();
  mockNavigate.mockReset();
  mockSearchStr = '';
});

// ─── Tests ─────────────────────────────────────────────────────────────────

describe('FilterChips', () => {
  it('renders null when search string is empty', () => {
    mockSearchStr = '';
    const { container } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders null when showFilterChips is false', () => {
    mockSearchStr = 'filters[color]=red';
    const { container } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips={false} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders null when no filters[*] params in search', () => {
    mockSearchStr = 'sort=price&page=2';
    const { container } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders a chip for each active filter with label from filters array', () => {
    mockSearchStr = 'filters[color]=red';
    const { getAllByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    const chips = getAllByTestId('filter-chip');
    expect(chips).toHaveLength(1);
    // label resolved from filter values
    expect(chips[0].textContent).toContain('اللون');
    expect(chips[0].textContent).toContain('أحمر');
  });

  it('falls back to raw URL key/value when no matching filter group found', () => {
    mockSearchStr = 'filters[brand]=acme';
    const { getAllByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    const chips = getAllByTestId('filter-chip');
    expect(chips[0].textContent).toContain('brand');
    expect(chips[0].textContent).toContain('acme');
  });

  it('renders chips for multiple active filters', () => {
    mockSearchStr = 'filters[color]=red&filters[size]=sm';
    const { getAllByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    expect(getAllByTestId('filter-chip')).toHaveLength(2);
  });

  it('× button navigates without that filter, preserving other params', () => {
    mockSearchStr = 'sort=price&filters[color]=red&filters[size]=sm';
    const { getAllByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    // Click × on the first chip (color=red)
    const removeBtn = getAllByTestId('filter-chip')[0].querySelector('button')!;
    fireEvent.click(removeBtn);
    expect(mockNavigate).toHaveBeenCalledOnce();
    const navigatedTo: string = decodeURIComponent(mockNavigate.mock.calls[0][0]);
    expect(navigatedTo).toContain('sort=price');
    expect(navigatedTo).toContain('filters[size]=sm');
    expect(navigatedTo).not.toContain('filters[color]=red');
  });

  it('clear all button navigates without any filters, keeping other params', () => {
    mockSearchStr = 'sort=price&filters[color]=red&filters[size]=sm';
    const { getByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    fireEvent.click(getByTestId('filter-chips-clear-all'));
    expect(mockNavigate).toHaveBeenCalledOnce();
    const navigatedTo: string = decodeURIComponent(mockNavigate.mock.calls[0][0]);
    expect(navigatedTo).toContain('sort=price');
    expect(navigatedTo).not.toContain('filters[');
  });

  it('does not render clear all button when showClearAll is false', () => {
    mockSearchStr = 'filters[color]=red';
    const { queryByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll={false} showFilterChips />
    );
    expect(queryByTestId('filter-chips-clear-all')).toBeNull();
  });

  it('renders clear all button when showClearAll is true and filters are active', () => {
    mockSearchStr = 'filters[color]=red';
    const { getByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    expect(getByTestId('filter-chips-clear-all')).toBeTruthy();
  });

  it('navigate call after × preserves non-filter query params', () => {
    mockSearchStr = 'page=3&sort=price_asc&filters[color]=blue';
    const { getAllByTestId } = render(
      <FilterChips filters={defaultFilters} showClearAll showFilterChips />
    );
    fireEvent.click(getAllByTestId('filter-chip')[0].querySelector('button')!);
    const navigatedTo: string = decodeURIComponent(mockNavigate.mock.calls[0][0]);
    expect(navigatedTo).toContain('page=3');
    expect(navigatedTo).toContain('sort=price_asc');
    expect(navigatedTo).not.toContain('filters[color]');
  });
});
