import { useCallback, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { product, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsListSkeleton } from '@salla.sa/twilight-components-react';
import { ScrollCarousel } from '../common';
import { ProductCard } from '../product';
import { blockLimit } from '../../lib/blockLimit';
import { showsDisplayAll } from '../../lib/displayAll';

export interface NewArrivalsProps {
  data: {
    eyebrow?: string;
    title?: string;
    products?: { source?: ProductsListSource; source_value?: number | number[] | null };
    limit?: number | string;
    display_all_url?: string;
    position?: number;
    [key: string]: unknown;
  };
}

/**
 * `forme-new-arrivals` home block.
 *
 * A horizontally scrollable product carousel with an `--alt` section background,
 * a thin scroll-progress bar, and an eyebrow + h2 heading with optional prev/next nav.
 * Matches the FORME reference "New Arrivals" section.
 *
 * Reuses {@link ScrollCarousel} and the theme's {@link ProductCard}.
 * Registered in `app/router.tsx`.
 */
export function NewArrivals({ data }: NewArrivalsProps) {
  const { t } = useTranslation();
  const source = (data.products?.source ?? 'latest') as ProductsListSource;
  const sourceValue = data.products?.source_value ?? undefined;
  const limit = blockLimit(data.limit) ?? 8;

  const {
    data: result,
    isSuccess,
    isError,
  } = useQuery({
    ...product.queries.list({ source, sourceValue, perPage: limit }),
    enabled: !!source,
  });

  const items = result?.items?.slice(0, limit);

  const onResolveRef = useRef<((n: number) => void) | undefined>(undefined);
  useEffect(() => {
    if (isSuccess) onResolveRef.current?.(items?.length ?? 0);
  }, [isSuccess, items?.length]);

  if (isError || (isSuccess && !items?.length)) return null;

  const { eyebrow, title } = data;
  const displayAllUrl =
    data.display_all_url &&
    data.display_all_url !== '#' &&
    (isSuccess
      ? showsDisplayAll(source, items?.length ?? 0, limit, result?.next)
      : source !== 'latest')
      ? data.display_all_url
      : '';

  const heading = (
    <div className="forme-na__head">
      <div className="forme-na__head-l">
        {eyebrow && <p className="forme-na__eyebrow">{eyebrow}</p>}
        {(title || displayAllUrl) && (
          <h2 className="forme-na__title">{title}</h2>
        )}
      </div>
      {displayAllUrl && (
        <Link to={displayAllUrl} className="forme-na__view-all">
          {t('blocks.home.display_all', 'عرض الكل')}
          <i className="sicon-arrow-left" aria-hidden="true" />
        </Link>
      )}
    </div>
  );

  return (
    <div className="container">
      <div className="forme-na">
        {!isSuccess ? (
          <>
            {heading && <div className="forme-na__head-wrap">{heading}</div>}
            <ProductsListSkeleton />
          </>
        ) : (
          <ScrollCarousel
            heading={heading}
            showProgressBar
            prevLabel={t('blocks.home.reviews_prev', 'السابق')}
            nextLabel={t('blocks.home.reviews_next', 'التالي')}
          >
            {(items ?? []).map((item) => (
              <div key={item.id} className="forme-na__slide">
                <ProductCard product={item} layout="vertical" />
              </div>
            ))}
          </ScrollCarousel>
        )}
      </div>
    </div>
  );
}
