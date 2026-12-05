import { memo, useEffect, useRef, useState, type MouseEventHandler, type ReactNode } from 'react';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useHostAttributes, useMoney, useNumber } from '@salla.sa/twilight-theme-engine/hooks';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { ProductCardProps } from '@salla.sa/twilight-theme-engine/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { registerNativeBookingHook } from '../../lib/nativeBooking';
import { withImageFallback } from '../../lib/productImage';
import { WishlistHeartButton } from './WishlistHeartButton';

const IMAGE_SRCSET_WIDTHS = [150, 300, 450, 600] as const;
/** `.s-products-list-vertical-cards`: 2 columns below 768px, 4 above. */
const IMAGE_SIZES = '(min-width: 768px) 25vw, 50vw';
/** fullImage / minimal slots in featured products (`lg:grid-cols-2`). */
const WIDE_IMAGE_SIZES = '(min-width: 1024px) 50vw, 100vw';
const ADD_FAILURE_TIMEOUT_MS = 8_000;

const LAYOUT_CLASS = {
  vertical: 's-product-card-vertical',
  horizontal: 's-product-card-horizontal',
  fullImage: 's-product-card-full-image',
  minimal: 's-product-card-minimal',
  special: 's-product-card-special',
} as const;

/**
 * The FORME product card, registered for every engine and theme list
 * (`registry.register` + `registry.override('product:card')` in `app/router.tsx`).
 *
 * A fork of the engine `ProductCard` markup (`FORKS.md`), not a wrapper: it never renders the
 * engine card (which would resolve back to this one) and never changes the DOM after render.
 * It keeps the engine's structure and `s-product-card-*` classes — the theme's grid, ratio and
 * slider styles, the native booking hook and wishlist apps depend on them — and adds FORME's
 * classes and behaviour (`specs/001-storefront-foundation/contracts/product-card.md`):
 *  - a product with options is not quick-added: "Choose options" goes to its product page
 *    (gate G1 chose navigation, `contracts/option-selection-flow.md`);
 *  - a sale badge beside the main badge, and "sold out" whenever the product is out of stock;
 *  - one product link in the tab order: the name link is stretched over the card in CSS;
 *  - the add button solid with a centred loader, set as host attributes.
 * Everything comes from list data; nothing is fetched per card.
 */
export const ProductCard = memo(function ProductCard({
  product: rawProduct,
  layout = 'vertical',
  className = '',
  withShadow = false,
  withQuantity = false,
  withoutAddButton = false,
  index = 0,
  imagePriority = false,
  sizes,
}: ProductCardProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const { format: formatNumber } = useNumber();
  const { store, theme, currency } = useTwilight();
  const wishlist = useWishlist();
  const addButtonRef = useHostAttributes({ fill: 'solid', width: 'wide', 'loader-position': 'center' });
  const addFailureTimerRef = useRef<number | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [addButtonKey, setAddButtonKey] = useState(0);

  // Inside the Salla app, a booking card's "Book now" opens the app's booking page.
  useEffect(() => {
    registerNativeBookingHook();
    return () => {
      if (addFailureTimerRef.current !== null) window.clearTimeout(addFailureTimerRef.current);
    };
  }, []);

  const { product, isPlaceholder } = withImageFallback(rawProduct);
  const id = Number(product.id);
  const inWishlist = wishlist.has(id);
  const isVertical = layout === 'vertical';
  const isHorizontal = layout === 'horizontal';
  const isFullImage = layout === 'fullImage';
  const isMinimal = layout === 'minimal';
  const isSpecial = layout === 'special';
  const isOnSale = Boolean(product.is_on_sale && product.sale_price);
  const isSoldOut = Boolean(product.is_out_of_stock);
  const hasOptions = (product as Product & { has_options?: boolean }).has_options === true;
  const choosesOptions = hasOptions && !isSoldOut;

  // Store setting: a unified image height for vertical and horizontal cards (as Twig).
  const fitImageHeight = (store?.settings as { product?: { fit_type?: string } } | undefined)?.product
    ?.fit_type;
  const imageFit = isPlaceholder ? 'contain' : fitImageHeight || 'cover';

  // Sold-out cards offer "notify me when available" unless the merchant switched it off.
  const notifyInCard =
    (theme?.settings as { notify_when_available_in_card?: boolean } | undefined)
      ?.notify_when_available_in_card !== false;
  const addButtonStatus =
    notifyInCard && isSoldOut && product.type !== 'donating' && product.type !== 'financial_support'
      ? 'out-and-notify'
      : product.status;

  // The component emits `failed`, but a transport failure has no API response message for the
  // SDK notifier to show. Provide a translated fallback only in that case; response errors keep
  // the SDK's own message and avoid duplicate toasts (`sdk/notify`, web-components/add-product-button).
  const clearAddFailureTimer = () => {
    if (addFailureTimerRef.current === null) return;
    window.clearTimeout(addFailureTimerRef.current);
    addFailureTimerRef.current = null;
  };
  const showAddFailureFallback = () => {
    const message = t(
      'blocks.product_card.add_failed',
      'Could not add this product to the cart. Please try again.'
    );
    setAddError(message);
    setAddButtonKey((key) => key + 1);
    const notify = (window.salla as { notify?: { error?: (message: string) => void } } | undefined)
      ?.notify;
    notify?.error?.(message);
  };
  const handleAddAttempt = () => {
    clearAddFailureTimer();
    setAddError(null);
    addFailureTimerRef.current = window.setTimeout(() => {
      addFailureTimerRef.current = null;
      showAddFailureFallback();
    }, ADD_FAILURE_TIMEOUT_MS);
  };
  const handleFooterClickCapture: MouseEventHandler<HTMLDivElement> = (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest('salla-add-product-button')) handleAddAttempt();
  };
  const handleAddFailed = (event: CustomEvent<unknown>) => {
    clearAddFailureTimer();
    const detail = event.detail as
      | { response?: { data?: { message?: unknown } }; data?: { message?: unknown } }
      | undefined;
    const responseMessage = detail?.response?.data?.message ?? detail?.data?.message;
    if (typeof responseMessage === 'string' && responseMessage.trim()) return;
    showAddFailureFallback();
  };
  const handleAddSuccess = () => {
    clearAddFailureTimer();
    setAddError(null);
  };

  const priceOptions = { currency: currency?.code ?? product.currency };
  const badge = mainBadge(product, withQuantity, t, formatNumber);
  const heart = (
    <WishlistHeartButton
      productId={id}
      ariaLabel={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
      pressed={inWishlist}
      className={`s-product-card-wishlist-btn forme-card__wishlist ${inWishlist ? 's-product-card-wishlist-added' : 'not-added'}`}
      onClick={() => wishlist.toggle(id)}
    />
  );

  const cardClassName = [
    's-product-card',
    's-product-card-entry',
    LAYOUT_CLASS[layout],
    fitImageHeight && (isVertical || isHorizontal) ? 's-product-card-fit-height' : '',
    product.donation ? 's-product-card-donation' : '',
    withShadow ? 's-product-card-shadow' : '',
    isSoldOut ? 's-product-card-out-of-stock' : '',
    'forme-card',
    `forme-card--${layout}`,
    isOnSale ? 'is-sale' : '',
    isSoldOut ? 'is-sold-out' : '',
    hasOptions ? 'has-options' : '',
    isPlaceholder ? 'is-placeholder' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      id={`product-card-${product.id}`}
      className={cardClassName}
      data-product-id={product.id}
      data-image-placeholder={isPlaceholder ? 'true' : undefined}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className={isFullImage ? 's-product-card-image-full' : 's-product-card-image'}>
        {/* Not a link: the name link below is stretched over the card (`.forme-card__link`,
            product.scss), so the whole card opens the product with one link in the tab order. */}
        <div className="forme-card__media">
          <Image
            className={`s-product-card-image-${imageFit}`}
            src={product.image?.url}
            alt={product.image?.alt ?? product.name}
            width={300}
            height={300}
            sizes={sizes ?? (isFullImage || isMinimal ? WIDE_IMAGE_SIZES : IMAGE_SIZES)}
            srcSetWidths={IMAGE_SRCSET_WIDTHS}
            aspectRatio="1/1"
            priority={imagePriority}
          />
        </div>
        {!isFullImage && !isMinimal && (badge || isOnSale) && (
          <div className="forme-card__badges">
            {badge}
            {isOnSale && (
              <span className="forme-card__badge forme-card__sale">
                {t('blocks.product_card.sale', 'Sale')}
              </span>
            )}
          </div>
        )}
        {!isHorizontal && !isFullImage && heart}
      </div>

      <div className="s-product-card-content forme-card__content">
        {isSpecial && product.quantity ? (
          <div className="s-product-card-content-pie">
            <span>
              <b>{formatNumber(product.quantity)}</b>
              {t('pages.products.remained', 'Remained')}
            </span>
            <svg viewBox="-2 -1 36 34" className="s-product-card-content-pie-svg" aria-hidden="true">
              <circle cx="16" cy="16" r="15.9155" className="s-product-card-content-pie-svg-base" />
              <circle cx="16" cy="16" r="15.9155" className="s-product-card-content-pie-svg-bar" />
            </svg>
          </div>
        ) : null}

        <div className="s-product-card-content-main">
          <h3 className="s-product-card-content-title">
            <Link href={product.url} className="forme-card__link">
              {product.name}
            </Link>
          </h3>
          {product.subtitle && !isMinimal && (
            <p className="s-product-card-content-subtitle">{product.subtitle}</p>
          )}
        </div>

        <div className="s-product-card-content-sub">
          {!product.donation?.can_donate && (
            <Price product={product} isOnSale={isOnSale} format={(v) => format(v, priceOptions)} t={t} />
          )}
          {product.rating?.stars ? (
            <div className="s-product-card-rating">
              <i className="sicon-star2" aria-hidden="true" />
              <span className="sr-only">{t('blocks.product_card.rating', 'Rating')}</span>
              <span>{product.rating.stars}</span>
            </div>
          ) : null}
        </div>

        {!withoutAddButton && (
          <div
            className="s-product-card-content-footer forme-card__footer"
            onClickCapture={handleFooterClickCapture}
          >
            {choosesOptions ? (
              // G1: products with options choose them on their product page (one options form).
              <Link href={product.url} className="btn btn--primary forme-card__choose">
                {t('blocks.product_card.choose_options', 'Choose options')}
              </Link>
            ) : (
              <SallaAddProductButton
                key={addButtonKey}
                ref={addButtonRef}
                width="wide"
                productId={product.id}
                productStatus={addButtonStatus}
                productType={product.type}
                hasPreOrder={product.has_preorder_campaign}
                onSuccess={handleAddSuccess}
                onFailed={handleAddFailed}
              />
            )}
            {(isHorizontal || isFullImage) && heart}
          </div>
        )}
        {addError && (
          <p className="forme-card__add-error" role="alert">
            {addError}
          </p>
        )}
      </div>
    </div>
  );
});

type Translate = ReturnType<typeof useTranslation>['t'];

/** The first badge that applies: pre-order, promotion, remaining quantity, sold out. */
function mainBadge(
  product: Product,
  withQuantity: boolean,
  t: Translate,
  formatNumber: (value: number | string) => string
): ReactNode {
  const label = product.preorder?.label;
  if (typeof label === 'string' && label) {
    return <span className="forme-card__badge s-product-card-promotion-title">{label}</span>;
  }
  if (product.promotion_title) {
    return (
      <span className="forme-card__badge s-product-card-promotion-title">{product.promotion_title}</span>
    );
  }
  if (withQuantity && product.quantity) {
    return (
      <span className="forme-card__badge s-product-card-quantity">
        {t('pages.products.remained', 'Remained')} {formatNumber(product.quantity)}
      </span>
    );
  }
  if (product.is_out_of_stock) {
    return (
      <span className="forme-card__badge s-product-card-out-badge">
        {t('pages.products.out_of_stock', 'Out of Stock')}
      </span>
    );
  }
  return null;
}

function Price({
  product,
  isOnSale,
  format,
  t,
}: {
  product: Product;
  isOnSale: boolean;
  format: (value: number | string) => ReactNode;
  t: Translate;
}) {
  if (isOnSale) {
    return (
      <div className="s-product-card-sale-price">
        <h4>{format(product.sale_price as number)}</h4>
        {product.regular_price ? (
          <s>
            <span className="sr-only">{t('blocks.product_card.original_price', 'Original price')} </span>
            {format(product.regular_price)}
          </s>
        ) : null}
      </div>
    );
  }
  if (product.starting_price) {
    return (
      <div className="s-product-card-starting-price">
        <p>{t('pages.products.starting_price', 'Starting from')}</p>
        <h4>{format(product.starting_price)}</h4>
      </div>
    );
  }
  return <h4 className="s-product-card-price">{format(product.price)}</h4>;
}
