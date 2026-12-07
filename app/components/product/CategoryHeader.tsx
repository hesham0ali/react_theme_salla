import { Image } from '@salla.sa/twilight-theme-engine/common';
import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';

type CategoryEntity = {
  name: string;
  image?: string | null;
  description?: string | null;
};

export type Layout = 'banner' | 'compact' | 'text';
export type BannerHeightDesktop = 'small' | 'medium' | 'large' | 'full';
export type BannerHeightMobile = 'small' | 'medium' | 'large';
export type ImageFit = 'cover' | 'contain';
export type FocalX = 'left' | 'center' | 'right';
export type FocalY = 'top' | 'center' | 'bottom';
export type Scheme = 'inherit' | 'light' | 'dark';

interface CategoryHeaderProps {
  source: ProductListLoaderData['source'];
  layout: Layout;
  showDescription: boolean;
  overlay: boolean;
  overlayOpacity: number;
  scheme: Scheme;
  imageFit: ImageFit;
  focalX: FocalX;
  focalY: FocalY;
  bannerHeightDesktop: BannerHeightDesktop;
  bannerHeightMobile: BannerHeightMobile;
}

const DESKTOP_HEIGHT_MAP: Record<BannerHeightDesktop, string> = {
  small: '240px',
  medium: '320px',
  large: '440px',
  full: '100dvh',
};

const MOBILE_HEIGHT_MAP: Record<BannerHeightMobile, string> = {
  small: '160px',
  medium: '220px',
  large: '300px',
};

const DESKTOP_HEIGHT_MAP_FALLBACK: Record<BannerHeightDesktop, string> = {
  small: '240px',
  medium: '320px',
  large: '440px',
  full: '100vh',
};

export function CategoryHeader({
  source,
  layout,
  showDescription,
  overlay,
  overlayOpacity,
  scheme,
  imageFit,
  focalX,
  focalY,
  bannerHeightDesktop,
  bannerHeightMobile,
}: CategoryHeaderProps) {
  if (source.type !== 'categories') return null;

  const entity = source.entity as CategoryEntity | undefined;
  if (!entity) return null;

  const hasImage = !!(entity.image);
  // banner mode without image degrades to text
  const effectiveLayout: Layout = layout === 'banner' && !hasImage ? 'text' : layout;

  const schemeClass =
    scheme === 'dark'
      ? 'forme-scheme-dark'
      : scheme === 'light'
        ? 'forme-scheme-light'
        : '';

  if (effectiveLayout === 'text') {
    return (
      <div className={`plp-head plp-head--text${schemeClass ? ` ${schemeClass}` : ''}`}>
        {showDescription && entity.description && (
          <p
            className="plp-head__desc"
            dangerouslySetInnerHTML={{ __html: entity.description }}
          />
        )}
      </div>
    );
  }

  if (effectiveLayout === 'compact') {
    return (
      <div className={`plp-head plp-head--compact${schemeClass ? ` ${schemeClass}` : ''}`}>
        {hasImage && (
          <Image
            className="plp-head__compact-img"
            src={entity.image || undefined}
            alt={entity.name}
            width={96}
            height={96}
          />
        )}
        <div className="plp-head__content">
          {showDescription && entity.description && (
            <p
              className="plp-head__desc"
              dangerouslySetInnerHTML={{ __html: entity.description }}
            />
          )}
        </div>
      </div>
    );
  }

  // banner mode
  const desktopH = DESKTOP_HEIGHT_MAP[bannerHeightDesktop];
  const desktopHFallback = DESKTOP_HEIGHT_MAP_FALLBACK[bannerHeightDesktop];
  const mobileH = MOBILE_HEIGHT_MAP[bannerHeightMobile];

  const bannerStyle = {
    '--plp-banner-h': desktopH,
    '--plp-banner-h-fallback': desktopHFallback,
    '--plp-banner-h-mobile': mobileH,
    '--plp-focal-x': focalX,
    '--plp-focal-y': focalY,
  } as React.CSSProperties;

  const overlayStyle = overlay
    ? ({ '--plp-overlay-opacity': String(overlayOpacity / 100) } as React.CSSProperties)
    : undefined;

  return (
    <div className="plp-banner" style={bannerStyle} data-testid="plp-banner">
      <Image
        className={`plp-banner__img plp-banner__img--${imageFit}`}
        src={entity.image || undefined}
        alt={entity.name}
        width={1920}
        height={640}
        priority
      />
      {overlay && (
        <div className="plp-overlay" style={overlayStyle} aria-hidden="true" />
      )}
      <div className={`plp-head-wrap${schemeClass ? ` ${schemeClass}` : ''}`}>
        {showDescription && entity.description && (
          <p
            className="plp-head__desc"
            dangerouslySetInnerHTML={{ __html: entity.description }}
          />
        )}
      </div>
    </div>
  );
}
