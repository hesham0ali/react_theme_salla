import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useNavigate, useLocation } from '@salla.sa/twilight-theme-engine/providers';
import { parseFiltersFromSearch } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import type { Filter } from '@salla.sa/twilight-theme-engine/api/product';

export interface FilterChipsProps {
  filters: Filter[] | undefined;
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
function removeFilter(searchStr: string, paramKey: string, paramValue: string): string {
  const params = new URLSearchParams(searchStr);
  // URLSearchParams.getAll handles multi-value keys
  const values = params.getAll(paramKey).filter((v) => v !== paramValue);
  params.delete(paramKey);
  values.forEach((v) => params.append(paramKey, v));
  return params.toString();
}

export function FilterChips({ filters, showClearAll, showFilterChips }: FilterChipsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  if (!showFilterChips) return null;

  const active = parseFiltersFromSearch(location.searchStr);
  if (!active) return null;

  // Build a flat list of { label, value, paramKey } entries from the active selection
  const chips: { label: string; value: string; paramKey: string; paramValue: string }[] = [];

  for (const [rawKey, rawVal] of Object.entries(active)) {
    // Find the matching Filter group for label resolution
    const group = filters?.find((f) => f.key === rawKey);
    const groupLabel = group?.label ?? rawKey;

    const values = Array.isArray(rawVal) ? rawVal : [rawVal];
    for (const v of values) {
      const strVal = String(v);
      const optionLabel = group?.values?.find((fv) => String(fv.key ?? fv.value) === strVal)?.value;
      chips.push({
        label: groupLabel,
        value: optionLabel ?? strVal,
        // <salla-filters> writes: filters[key]=value
        paramKey: `filters[${rawKey}]`,
        paramValue: strVal,
      });
    }
  }

  if (chips.length === 0) return null;

  const handleRemove = (paramKey: string, paramValue: string) => {
    const qs = removeFilter(location.searchStr, paramKey, paramValue);
    navigate(location.pathname + (qs ? `?${qs}` : ''));
  };

  const handleClearAll = () => {
    const qs = clearAllFilters(location.searchStr);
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
