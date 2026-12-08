import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useNavigate, useLocation } from '@salla.sa/twilight-theme-engine/providers';
import { parseFiltersFromSearch } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { getSallaSDK } from '@salla.sa/twilight-theme-engine/utils';
import type { Filter, ProductListFilters } from '@salla.sa/twilight-theme-engine/api/product';

export interface FilterChipsProps {
  /** Filter groups from the loader — used only for label resolution. */
  filters: Filter[] | undefined;
  /**
   * The active filter selection from `useAppliedFilters`. This is kept in sync
   * by the `salla-filters::changed` event (which fires on both user interaction
   * and on our own dispatch below), so chips appear immediately when filters
   * are applied — even though `<salla-filters>` uses `history.pushState` and
   * never updates the router's `location.searchStr`.
   */
  appliedFilters: ProductListFilters | null;
  showClearAll: boolean;
  showFilterChips: boolean;
}

/** Strips all `filters[*]` params from a search string, keeping other params. */
function clearAllFilters(searchStr: string): string {
  const params = new URLSearchParams(searchStr);
  const toDelete: string[] = [];
  for (const key of params.keys()) {
    if (key.startsWith('filters[')) {
      toDelete.push(key);
    }
  }
  toDelete.forEach((k) => params.delete(k));
  return params.toString();
}

/** Removes a single `filters[key]=value` pair, keeping others. */
function removeOneFilter(searchStr: string, paramKey: string, paramValue: string): string {
  const params = new URLSearchParams(searchStr);
  const values = params.getAll(paramKey).filter((v) => v !== paramValue);
  params.delete(paramKey);
  values.forEach((v) => params.append(paramKey, v));
  return params.toString();
}

export function FilterChips({ filters, appliedFilters, showClearAll, showFilterChips }: FilterChipsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  if (!showFilterChips || !appliedFilters || Object.keys(appliedFilters).length === 0) return null;

  // Build chips from appliedFilters — kept in sync by salla-filters::changed
  const chips: { label: string; value: string; paramKey: string; paramValue: string }[] = [];

  for (const [rawKey, rawVal] of Object.entries(appliedFilters)) {
    const group = filters?.find((f) => f.key === rawKey);
    const groupLabel = group?.label ?? rawKey;

    const values = Array.isArray(rawVal) ? rawVal : [rawVal];
    for (const v of values) {
      const strVal = String(v);
      const optionLabel = group?.values?.find((fv) => String(fv.key ?? fv.value) === strVal)?.value;
      chips.push({
        label: groupLabel,
        value: optionLabel ?? strVal,
        paramKey: `filters[${rawKey}]`,
        paramValue: strVal,
      });
    }
  }

  if (chips.length === 0) return null;

  const handleRemove = (paramKey: string, paramValue: string) => {
    // Use window.location.search at click time — reflects the salla-filters pushState URL.
    const rawSearch = window.location.search.slice(1);
    const qs = removeOneFilter(rawSearch, paramKey, paramValue);
    const newFilters = parseFiltersFromSearch(qs);
    // Keep useAppliedFilters in sync: emit the same event salla-filters uses.
    getSallaSDK()?.event.dispatch('salla-filters::changed', newFilters ?? {});
    navigate(location.pathname + (qs ? `?${qs}` : ''));
  };

  const handleClearAll = () => {
    const rawSearch = window.location.search.slice(1);
    const qs = clearAllFilters(rawSearch);
    getSallaSDK()?.event.dispatch('salla-filters::changed', {});
    navigate(location.pathname + (qs ? `?${qs}` : ''));
  };

  return (
    <div className="plp-chips" data-testid="filter-chips">
      {chips.map(({ label, value, paramKey, paramValue }) => (
        <span key={`${paramKey}=${paramValue}`} className="fchip" data-testid="filter-chip">
          <span className="fchip__label">
            {label}: {value}
          </span>
          <button
            type="button"
            className="fchip__remove"
            aria-label={t('blocks.catalog.remove_filter', 'Remove filter')}
            onClick={() => handleRemove(paramKey, paramValue)}
          >
            ×
          </button>
        </span>
      ))}
      {showClearAll && (
        <button
          type="button"
          className="fchip fchip-clear"
          data-testid="filter-chips-clear-all"
          onClick={handleClearAll}
        >
          {t('blocks.catalog.clear_filters', 'Clear all')}
        </button>
      )}
    </div>
  );
}
