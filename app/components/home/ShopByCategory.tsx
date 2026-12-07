import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { readChoice, resolveScheme, normalizeHex, SPACING_MAP, RADIUS_MAP } from '../../lib/formePalette';
import { ScrollCarousel } from '../common';

interface CategoryItem {
  id?: number | string;
  name?: string;
  image?: string | null;
  url?: string;
  products_count?: number;
}

export interface ShopByCategoryProps {
  data: {
    eyebrow?: string;
    title?: string;
    view_all_url?: string;
    categories?: CategoryItem[];
    position?: number;
    /** Layout variant (asymmetric | uniform | carousel). Default: asymmetric. */
    sbc_layout?: unknown;
    /** Columns for uniform grid on desktop (2 | 3 | 4 | 5). Default: 3. */
    sbc_columns_desktop?: unknown;
    /** Mobile layout (carousel | grid). Default: carousel. */
    sbc_mobile_layout?: unknown;
    /** Image display mode (cover | contain). Default: cover. */
    sbc_image_fit?: unknown;
    /** Show product count below category name. Default: true. */
    sbc_show_count?: boolean;
    /** Section color scheme (inherit | light | dark). Default: inherit. */
    sbc_scheme?: unknown;
    /** Optional section background color. */
    sbc_bg_color?: unknown;
    /** Optional heading text color. */
    sbc_heading_color?: unknown;
    /** Optional category name/meta text color. */
    sbc_text_color?: unknown;
    /** Section vertical spacing override (inherit | compact | default | spacious). */
    sbc_spacing?: unknown;
    /** Card corner radius override (inherit | sharp | subtle | soft | rounded | extra-rounded). */
    sbc_radius?: unknown;
    [key: string]: unknown;
  };
}

/** Modifier suffix for each card slot: a = tall hero, b–e = supporting cards. */
const SLOT = ['a', 'b', 'c', 'd', 'e'] as const;

/**
 * `forme-shop-by-category` home block.
 *
 * Renders an asymmetric 5-card category grid (default) or a uniform CSS grid
 * or a horizontal ScrollCarousel. Supports 11 merchant-configurable settings
 * via spec 011-component-settings.
 *
 * Registered in `app/router.tsx`.
 */
export function ShopByCategory({ data }: ShopByCategoryProps) {
  const { t } = useTranslation();
  const { eyebrow, title, view_all_url: viewAllUrl, categories = [] } = data;

  const visible = categories.slice(0, 5);
  if (!visible.length) return null;

  // 011: layout
  const sbcLayout = readChoice(data.sbc_layout) ?? 'asymmetric';
  const layoutClass = sbcLayout !== 'asymmetric' ? ` forme-sbc--${sbcLayout}` : '';

  // 011: mobile layout
  const mobileLayout = readChoice(data.sbc_mobile_layout) ?? 'carousel';
  const mobileLayoutClass = mobileLayout === 'grid' ? ' forme-sbc--m-grid' : '';

  // 011: image fit
  const imageFit = readChoice(data.sbc_image_fit) ?? 'cover';
  const imageFitClass = imageFit === 'contain' ? ' forme-sbc--contain' : '';

  // 011: show count
  const showCount = data.sbc_show_count !== false;

  // 011: scheme
  const sbcScheme = resolveScheme(readChoice(data.sbc_scheme), undefined);
  const schemeClass =
    sbcScheme === 'dark' ? ' forme-scheme-dark' :
    sbcScheme === 'light' ? ' forme-scheme-light' : '';

  // 011: color tokens (inline styles, only when set)
  const bgColor = normalizeHex(data.sbc_bg_color);
  const headingColor = normalizeHex(data.sbc_heading_color);
  const textColor = normalizeHex(data.sbc_text_color);

  // 011: spacing + radius
  const spacingKey = readChoice(data.sbc_spacing);
  const spacingCss = spacingKey && spacingKey !== 'inherit' ? SPACING_MAP[spacingKey] : undefined;
  const radiusKey = readChoice(data.sbc_radius);
  const radiusCss = radiusKey && radiusKey !== 'inherit' ? RADIUS_MAP[radiusKey] : undefined;

  // 011: columns for uniform grid
  const colsDesktop = readChoice(data.sbc_columns_desktop) ?? '3';

  const wrapperStyle: React.CSSProperties = {
    ...(sbcLayout === 'uniform' ? { '--sbc-cols': colsDesktop } as React.CSSProperties : {}),
    ...(bgColor ? { '--sbc-bg': bgColor } as React.CSSProperties : {}),
    ...(headingColor ? { '--sbc-heading-color': headingColor } as React.CSSProperties : {}),
    ...(textColor ? { '--sbc-text-color': textColor } as React.CSSProperties : {}),
    ...(spacingCss ? { '--sbc-section': spacingCss } as React.CSSProperties : {}),
    ...(radiusCss ? { '--sbc-radius': radiusCss } as React.CSSProperties : {}),
  };
  const hasStyle = Object.keys(wrapperStyle).length > 0;

  const wrapperClass = `forme-sbc${layoutClass}${mobileLayoutClass}${imageFitClass}${schemeClass}`.trim();

  // Shared card render (used by both list and carousel modes)
  function renderCardContent(cat: CategoryItem) {
    const href = cat.url || '#';
    const imgSrc = cat.image
      ? (getCdnImageUrl(cat.image, { width: 900 }) ?? cat.image)
      : null;

    return (
      <Link to={href} className="forme-sbc__card">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt=""
            loading="lazy"
            decoding="async"
            className="forme-sbc__img"
          />
        ) : (
          <div className="forme-sbc__img-placeholder" aria-hidden="true" />
        )}
        <div className="forme-sbc__label">
          <div>
            <p className="forme-sbc__name">{cat.name}</p>
            {showCount && cat.products_count != null && cat.products_count > 0 && (
              <p className="forme-sbc__meta">
                {t('blocks.home.products_count', '{{count}} منتج', {
                  count: cat.products_count,
                })}
              </p>
            )}
          </div>
          <span className="forme-sbc__go" aria-hidden="true">
            <i className="sicon-arrow-left" />
          </span>
        </div>
      </Link>
    );
  }

  const heading = (
    <div className="forme-sbc__head">
      <div className="forme-sbc__head-l">
        {eyebrow && <p className="forme-sbc__eyebrow">{eyebrow}</p>}
        {title && <h2 className="forme-sbc__title">{title}</h2>}
      </div>
      {viewAllUrl && (
        <div className="forme-sbc__head-r">
          <Link to={viewAllUrl} className="forme-sbc__view-all">
            {t('blocks.home.display_all', 'عرض الكل')}
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <div className="container">
      <div
        className={wrapperClass}
        {...(hasStyle ? { style: wrapperStyle } : {})}
      >
        {sbcLayout === 'carousel' ? (
          <ScrollCarousel
            heading={heading}
            showProgressBar
            prevLabel={t('blocks.home.sbc_prev', 'السابق')}
            nextLabel={t('blocks.home.sbc_next', 'التالي')}
          >
            {visible.map((cat, i) => (
              <div key={cat.id ?? i} className="forme-sbc__slide">
                {renderCardContent(cat)}
              </div>
            ))}
          </ScrollCarousel>
        ) : (
          <>
            {heading}
            <ul
              className={`forme-sbc__grid forme-sbc__grid--${visible.length}`}
              role="list"
            >
              {visible.map((cat, i) => {
                const slot = SLOT[i] ?? 'a';
                return (
                  <li key={cat.id ?? i} className={`forme-sbc__item forme-sbc__item--${slot}`}>
                    {renderCardContent(cat)}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
