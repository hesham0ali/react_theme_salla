import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { product, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsListSkeleton } from '@salla.sa/twilight-components-react';
import { ScrollCarousel } from '../common';
import { ProductCard } from '../product';
import { blockLimit } from '../../lib/blockLimit';
import { showsDisplayAll } from '../../lib/displayAll';
import { readChoice, resolveScheme, normalizeHex, SPACING_MAP } from '../../lib/formePalette';

/**
 * Canonical "View All" destinations for homepage product sources (FR-N12).
 * Used as auto-fallback when `display_all_url` is not explicitly configured.
 */
const SOURCE_AUTO_DEST: Partial<Record<ProductsListSource, string>> = {
  latest: '/products',
  best_selling: '/products',
  sales: '/products',
  'top-rated': '/products',
  offers: '/products',
  brands: '/brands',
};

export interface NewArrivalsProps {
  data: {
    eyebrow?: string;
    title?: string;
    products?: { source?: ProductsListSource; source_value?: number | number[] | null };
    limit?: number | string;
    display_all_url?: string;
    position?: number;
    /** Layout (carousel | grid). Default: carousel. */
    na_layout?: unknown;
    /** Visible desktop columns (carousel) or grid columns ≥ 1024px. Default: 3. */
    na_columns_desktop?: unknown;
    /** Columns at 768–1023px. Default: 2. */
    na_columns_tablet?: unknown;
    /** Columns below 768px. Default: 1. */
    na_columns_mobile?: unknown;
    /** Auto-advance carousel. Respects forme_animations kill-switch. Default: false. */
    na_autoplay?: boolean;
    /** Show prev/next nav arrows. Default: true. */
    na_show_arrows?: boolean;
    /** Section color scheme (inherit | light | dark). Default: inherit. */
    na_scheme?: unknown;
    /** Card image ratio override (inherit-global | auto | square | portrait | landscape). */
    na_card_img_ratio?: unknown;
    /** Optional section background color. */
    na_bg_color?: unknown;
    /** Optional heading text color. */
    na_heading_color?: unknown;
    /** Optional eyebrow/description text color. */
    na_description_color?: unknown;
    /** Section vertical spacing override (inherit | compact | default | spacious). */
    na_spacing?: unknown;
    [key: string]: unknown;
  };
}

/**
 * `forme-new-arrivals` home block.
 *
 * Supports 12 merchant-configurable settings via spec 011-component-settings:
 * layout, 3-breakpoint columns, autoplay, arrow visibility, scheme, card ratio,
 * local colors, and spacing. Defaults preserve the existing FORME appearance.
 *
 * Product source verification: all 9 approved sources (latest, best_selling,
 * sales, top-rated, categories, selected, brands, tags, offers) are valid
 * ProductsListSource values. Runtime retrieval for non-latest sources requires
 * browser/live-store QA.
 *
 * Pagination dots: CarouselDots auto-hides when all slides fit — no separate
 * merchant toggle needed.
 *
 * Registered in `app/router.tsx`.
 */
export function NewArrivals({ data }: NewArrivalsProps) {
  const { t } = useTranslation();
  const { theme } = useTwilight();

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

  // 011: layout
  const naLayout = readChoice(data.na_layout) ?? 'carousel';
  const layoutClass = naLayout === 'grid' ? ' forme-na--grid' : '';

  // 011: columns — only add modifier class when any column is explicitly set
  const colsDesktop = readChoice(data.na_columns_desktop);
  const colsTablet = readChoice(data.na_columns_tablet);
  const colsMobile = readChoice(data.na_columns_mobile);
  const hasCustomCols = colsDesktop != null || colsTablet != null || colsMobile != null;
  const colsClass = hasCustomCols ? ' forme-na--custom-cols' : '';

  // 011: arrows
  const showArrows = data.na_show_arrows !== false;
  const arrowsClass = showArrows ? '' : ' forme-na--no-arrows';

  // 011: scheme
  const naScheme = resolveScheme(readChoice(data.na_scheme), undefined);
  const schemeClass =
    naScheme === 'dark' ? ' forme-scheme-dark' :
    naScheme === 'light' ? ' forme-scheme-light' : '';

  // 011: card ratio
  const cardRatio = readChoice(data.na_card_img_ratio) ?? 'inherit-global';
  const ratioClass = cardRatio !== 'inherit-global' ? ` forme-na--ratio-${cardRatio}` : '';

  // 011: autoplay — respects global forme_animations kill-switch
  const themeSettings = theme?.settings as Record<string, unknown> | undefined;
  const globalAnimationsOn = themeSettings?.forme_animations !== false;
  const naAutoplay = globalAnimationsOn && data.na_autoplay === true && naLayout === 'carousel';

  // 011: color tokens
  const bgColor = normalizeHex(data.na_bg_color);
  const headingColor = normalizeHex(data.na_heading_color);
  const descColor = normalizeHex(data.na_description_color);

  // 011: spacing
  const spacingKey = readChoice(data.na_spacing);
  const spacingCss = spacingKey && spacingKey !== 'inherit' ? SPACING_MAP[spacingKey] : undefined;

  const wrapperStyle: React.CSSProperties = {
    ...(colsDesktop ? { '--na-cols': colsDesktop } as React.CSSProperties : {}),
    ...(colsTablet ? { '--na-cols-tablet': colsTablet } as React.CSSProperties : {}),
    ...(colsMobile ? { '--na-cols-mobile': colsMobile } as React.CSSProperties : {}),
    ...(bgColor ? { '--na-bg': bgColor } as React.CSSProperties : {}),
    ...(headingColor ? { '--na-heading-color': headingColor } as React.CSSProperties : {}),
    ...(descColor ? { '--na-description-color': descColor } as React.CSSProperties : {}),
    ...(spacingCss ? { '--na-section': spacingCss } as React.CSSProperties : {}),
  };
  const hasStyle = Object.keys(wrapperStyle).length > 0;

  const wrapperClass = `forme-na${layoutClass}${colsClass}${arrowsClass}${ratioClass}${schemeClass}`.trim();

  const { eyebrow, title } = data;

  // FR-N12: auto-destination when no explicit display_all_url is set
  const displayAllUrl = (() => {
    if (data.display_all_url && data.display_all_url !== '#') {
      if (!isSuccess) return source !== 'latest' ? data.display_all_url : '';
      return showsDisplayAll(source, items?.length ?? 0, limit, result?.next)
        ? data.display_all_url : '';
    }
    if (!isSuccess || !items?.length) return '';
    const dest = SOURCE_AUTO_DEST[source];
    if (!dest) return '';
    if (source === 'latest') {
      return showsDisplayAll(source, items.length, limit, result?.next) ? dest : '';
    }
    return dest;
  })();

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
      <div
        className={wrapperClass}
        {...(hasStyle ? { style: wrapperStyle } : {})}
      >
        {!isSuccess ? (
          <>
            <div className="forme-na__head-wrap">{heading}</div>
            <ProductsListSkeleton />
          </>
        ) : naLayout === 'grid' ? (
          <>
            <div className="forme-na__head-wrap">{heading}</div>
            <div className="forme-na__grid-track">
              {(items ?? []).map((item) => (
                <div key={item.id} className="forme-na__slide">
                  <ProductCard product={item} layout="vertical" />
                </div>
              ))}
            </div>
          </>
        ) : (
          <ScrollCarousel
            heading={heading}
            showProgressBar
            autoPlay={naAutoplay}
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
