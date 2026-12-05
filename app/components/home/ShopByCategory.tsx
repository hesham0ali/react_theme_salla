import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';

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
    [key: string]: unknown;
  };
}

/** Modifier suffix for each card slot: a = tall hero, b–e = supporting cards. */
const SLOT = ['a', 'b', 'c', 'd', 'e'] as const;

/**
 * `forme-shop-by-category` home block.
 *
 * Renders an asymmetric 5-card category grid (desktop) → 2-col grid (tablet) →
 * horizontal scroll carousel (mobile). Matches the FORME reference design section.
 * Categories are selected by the merchant via the theme editor.
 *
 * Registered in `app/router.tsx`.
 */
export function ShopByCategory({ data }: ShopByCategoryProps) {
  const { t } = useTranslation();
  const { eyebrow, title, view_all_url: viewAllUrl, categories = [] } = data;

  const visible = categories.slice(0, 5);
  if (!visible.length) return null;

  return (
    <div className="container">
      <div className="forme-sbc">
        {/* Section heading */}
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

        {/* Category grid */}
        <ul
          className={`forme-sbc__grid forme-sbc__grid--${visible.length}`}
          role="list"
        >
          {visible.map((cat, i) => {
            const slot = SLOT[i] ?? 'a';
            const href = cat.url || '#';
            const imgSrc = cat.image
              ? (getCdnImageUrl(cat.image, { width: 900 }) ?? cat.image)
              : null;

            return (
              <li key={cat.id ?? i} className={`forme-sbc__item forme-sbc__item--${slot}`}>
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
                      {cat.products_count != null && cat.products_count > 0 && (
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
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
