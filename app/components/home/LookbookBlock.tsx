import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useId,
  Fragment,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';

// ---- Types ------------------------------------------------------------------

interface LookbookItem {
  product?: string;
  x?: number | string;
  y?: number | string;
}

export interface LookbookBlockProps {
  data: {
    image?: string;
    eyebrow?: string;
    heading?: string;
    lede?: string;
    cta_text?: string;
    cta_url?: string;
    total_label?: string;
    items?: LookbookItem[];
    [key: string]: unknown;
  };
}

// ---- Helpers ----------------------------------------------------------------

function clamp(v: number, min: number, max: number): number {
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : min;
}

function calcPopStyle(x: number, y: number): React.CSSProperties {
  const style: React.CSSProperties = { position: 'absolute' };
  if (y >= 50) {
    style.bottom = `calc(${100 - y}% + 24px)`;
  } else {
    style.top = `calc(${y}% + 24px)`;
  }
  if (x > 60) {
    style.right = `calc(${100 - x}% - 10px)`;
  } else {
    style.left = `${x}%`;
  }
  return style;
}

// ---- Component --------------------------------------------------------------

export function LookbookBlock({ data }: LookbookBlockProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const uid = useId();

  const {
    image,
    eyebrow,
    heading,
    lede,
    cta_text,
    cta_url,
    total_label,
    items = [],
  } = data;

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const hotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const popRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Null guards
  if (!image) return null;
  if (!items.length) return null;

  // Deduplicated numeric product IDs for a single batch request
  const productIds = useMemo(() => {
    const seen = new Set<number>();
    return items
      .map(item => Number(item.product))
      .filter(n => n && !isNaN(n) && !seen.has(n) && seen.add(n));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map(i => i.product).join(',')]);

  const { data: productList } = useQuery({
    ...product.queries.list({
      source: 'selected',
      sourceValue: productIds,
    }),
    enabled: productIds.length > 0,
  });

  // Map string(id) → Product for O(1) lookup using the string IDs from items
  const productMap = useMemo<Map<string, Product>>(
    () => new Map((productList?.items ?? []).map((p) => [String(p.id), p])),
    [productList],
  );

  // Close on Escape
  useEffect(() => {
    if (activeIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const idx = activeIndex;
        setActiveIndex(null);
        hotRefs.current[idx]?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [activeIndex]);

  // Close on click outside .look__media
  useEffect(() => {
    if (activeIndex === null) return;
    const handler = (e: MouseEvent) => {
      if (mediaRef.current && !mediaRef.current.contains(e.target as Node)) {
        setActiveIndex(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [activeIndex]);

  // CTA label with optional total price
  const totalPrice = useMemo(() => {
    if (!total_label) return null;
    const loaded = items
      .map(item => productMap.get(item.product ?? ''))
      .filter(Boolean) as Product[];
    if (loaded.length < items.length) return null;
    return loaded.reduce((sum, p) => sum + Number(p.price), 0);
  }, [items, productMap, total_label]);

  const showCta = Boolean(cta_text && cta_url);
  const ctaLabel =
    total_label && totalPrice !== null
      ? `${cta_text} ${format(totalPrice)}`
      : cta_text;

  return (
    <section
      className="s-block--forme-lookbook"
      aria-label={t('blocks.lookbook.aria', 'صورة قابلة للتسوّق')}
    >
      <div className="container">
        <div className="look__grid">

          {/* Copy column */}
          <div className="look__copy">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="look__title">
              {heading || t('blocks.lookbook.heading', 'ارتدِها على طريقتك')}
            </h2>
            {lede && <p className="lede">{lede}</p>}

            <div className="look__items">
              {items.map((item, i) => {
                const prod = productMap.get(item.product ?? '');
                return (
                  <button
                    key={i}
                    type="button"
                    className={`look__item${activeIndex === i ? ' is-on' : ''}`}
                    aria-pressed={activeIndex === i}
                    onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                  >
                    <b>{String(i + 1).padStart(2, '0')}</b>
                    <span>
                      {prod?.name ?? t('blocks.lookbook.loading', 'جارٍ التحميل')}
                    </span>
                    <em>{prod ? format(prod.price) : ''}</em>
                  </button>
                );
              })}
            </div>

            {showCta && (
              <div>
                <a className="btn btn--primary" href={cta_url}>
                  {ctaLabel}
                </a>
              </div>
            )}
          </div>

          {/* Media column */}
          <div
            className="look__media"
            ref={mediaRef}
            onClick={(e) => {
              const tgt = e.target as Node;
              const img = mediaRef.current?.querySelector('img');
              if (tgt === e.currentTarget || tgt === img) {
                setActiveIndex(null);
              }
            }}
          >
            <img
              src={image}
              alt={t('blocks.lookbook.aria', 'صورة قابلة للتسوّق')}
              loading="lazy"
              decoding="async"
            />

            {items.map((item, i) => {
              const isActive = activeIndex === i;
              const prod = productMap.get(item.product ?? '');
              const panelId = `lookbook-pop-${uid}-${i}`;
              const btnId = `lookbook-btn-${uid}-${i}`;
              const x = clamp(parseFloat(String(item.x ?? 50)), 0, 100);
              const y = clamp(parseFloat(String(item.y ?? 50)), 0, 100);

              return (
                <Fragment key={i}>
                  <button
                    id={btnId}
                    ref={(el) => { hotRefs.current[i] = el; }}
                    type="button"
                    className={`hot${isActive ? ' is-on' : ''}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    aria-expanded={isActive}
                    aria-controls={panelId}
                    aria-label={
                      prod?.name ??
                      t('blocks.lookbook.open_product', `عرض ${i + 1}`, { name: i + 1 })
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(isActive ? null : i);
                    }}
                  >
                    <i>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </i>
                  </button>

                  {isActive && (
                    <div
                      id={panelId}
                      ref={(el) => { popRefs.current[i] = el; }}
                      className="pop"
                      role="dialog"
                      aria-modal="false"
                      aria-label={
                        prod?.name ?? t('blocks.lookbook.loading', 'جارٍ التحميل')
                      }
                      style={calcPopStyle(x, y)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {prod ? (
                        <>
                          <img
                            src={prod.image?.url ?? ''}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                          <div className="pop__b">
                            <strong>{prod.name}</strong>
                            <em>{format(prod.price)}</em>
                            <a className="link-u" href={prod.url}>
                              {t('blocks.lookbook.shop_now', 'تسوّق الآن')}
                            </a>
                          </div>
                        </>
                      ) : (
                        <div className="pop__b pop__b--loading">
                          <strong>
                            {t('blocks.lookbook.loading', 'جارٍ التحميل')}
                          </strong>
                        </div>
                      )}

                      <button
                        type="button"
                        className="pop__close"
                        aria-label={t('blocks.lookbook.close', 'إغلاق')}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(null);
                          hotRefs.current[i]?.focus();
                        }}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
