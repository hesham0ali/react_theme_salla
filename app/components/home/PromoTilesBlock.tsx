import { getCdnImageUrl, getCdnImageSrcSet } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { readChoice, RADIUS_MAP, SPACING_MAP } from '../../lib/formePalette';
import { ScrollCarousel } from '../common';

const TILE_WIDTHS = [320, 480, 640, 960, 1200] as const;

/** Maps a focal preset to its physical CSS object-position [x, y] pair. */
const FOCAL_MAP: Record<string, [string, string]> = {
  'top-left':     ['left',   'top'],
  'top-center':   ['center', 'top'],
  'top-right':    ['right',  'top'],
  'center-left':  ['left',   'center'],
  'center':       ['center', 'center'],
  'center-right': ['right',  'center'],
  'bottom-left':  ['left',   'bottom'],
  'bottom-center':['center', 'bottom'],
  'bottom-right': ['right',  'bottom'],
};

const RATIO_MAP: Record<string, string> = {
  square:    '1/1',
  portrait:  '3/4',
  landscape: '4/3',
  wide:      '16/9',
};

const GAP_MAP: Record<string, string> = {
  none:   '0',
  small:  '4px',
  medium: '12px',
  large:  '24px',
};

const OVERLAY_OPACITY: Record<string, string> = {
  light:  '0.25',
  medium: '0.45',
  strong: '0.65',
};

interface TileData {
  'tiles.image'?: string | null;
  'tiles.mobile_image'?: string | null;
  'tiles.image_fit'?: string | Array<{ value?: string }>;
  'tiles.desktop_focal'?: string | Array<{ value?: string }>;
  'tiles.mobile_focal'?: string | Array<{ value?: string }>;
  'tiles.eyebrow'?: string | null;
  'tiles.title'?: string | null;
  'tiles.description'?: string | null;
  'tiles.url'?: string | null;
  'tiles.cta_label'?: string | null;
  'tiles.cta_style'?: string | Array<{ value?: string }>;
  'tiles.clickable_area'?: string | Array<{ value?: string }>;
  'tiles.cta_color'?: string | null;
  'tiles.text_placement'?: string | Array<{ value?: string }>;
  'tiles.text_h_align'?: string | Array<{ value?: string }>;
  'tiles.text_v_align'?: string | Array<{ value?: string }>;
  'tiles.overlay_type'?: string | Array<{ value?: string }>;
  'tiles.overlay_opacity'?: string | Array<{ value?: string }>;
  'tiles.text_color'?: string | null;
  'tiles.content_bg_color'?: string | null;
}

export interface PromoTilesBlockProps {
  data: {
    tiles?: TileData[];
    promo_desktop_layout?: string | Array<{ value?: string }>;
    promo_asymmetric_position?: string | Array<{ value?: string }>;
    promo_mobile_layout?: string | Array<{ value?: string }>;
    promo_section_width?: string | Array<{ value?: string }>;
    promo_aspect_ratio_desktop?: string | Array<{ value?: string }>;
    promo_aspect_ratio_mobile?: string | Array<{ value?: string }>;
    promo_section_spacing?: string | Array<{ value?: string }>;
    promo_section_radius?: string | Array<{ value?: string }>;
    promo_tile_gap?: string | Array<{ value?: string }>;
    promo_section_scheme?: string | Array<{ value?: string }>;
    promo_section_bg_color?: string | null;
    promo_section_title_color?: string | null;
    promo_section_description_color?: string | null;
    promo_image_hover?: boolean;
    promo_carousel_show_arrows?: boolean;
    promo_carousel_show_pagination?: boolean;
    promo_carousel_autoplay?: boolean;
    promo_section_eyebrow?: string | null;
    promo_section_title?: string | null;
    promo_section_description?: string | null;
    promo_section_heading_align?: string | Array<{ value?: string }>;
    position?: number;
    [key: string]: unknown;
  };
}

function tileImageSrcProps(src: string) {
  return {
    src: getCdnImageUrl(src, { width: 640 }) ?? src,
    srcSet: getCdnImageSrcSet(src, TILE_WIDTHS),
  };
}

interface PromoTileProps {
  tile: TileData;
  index: number;
  imageHover: boolean;
  /** When true: all images use loading="lazy" (used for the hidden desktop clone in carousel mode). */
  forceLazy?: boolean;
}

function PromoTile({ tile, index, imageHover, forceLazy = false }: PromoTileProps) {
  const src = tile['tiles.image'];
  const mobileSrc = tile['tiles.mobile_image'];
  const imageFit = readChoice(tile['tiles.image_fit']) ?? 'cover';
  const desktopFocal = readChoice(tile['tiles.desktop_focal']) ?? 'center';
  const mobileFocal = readChoice(tile['tiles.mobile_focal']) ?? 'inherit-desktop';
  const textPlacement = readChoice(tile['tiles.text_placement']) ?? 'overlay';
  const textHAlign = readChoice(tile['tiles.text_h_align']) ?? 'start';
  const textVAlign = readChoice(tile['tiles.text_v_align']) ?? 'bottom';
  const overlayType = readChoice(tile['tiles.overlay_type']) ?? 'gradient';
  const overlayOpacityKey = readChoice(tile['tiles.overlay_opacity']) ?? 'medium';
  const ctaStyle = readChoice(tile['tiles.cta_style']) ?? 'outline';
  const clickableArea = readChoice(tile['tiles.clickable_area']) ?? 'tile';

  const url = tile['tiles.url'] ?? null;
  const ctaLabel = tile['tiles.cta_label'] ?? null;
  const showCta = !!(ctaLabel && url);

  const [dfx, dfy] = FOCAL_MAP[desktopFocal] ?? ['center', 'center'];
  const resolvedMobileFocal =
    mobileFocal === 'inherit-desktop' ? null : (FOCAL_MAP[mobileFocal] ?? null);

  const tileStyle = {
    ...(desktopFocal !== 'center'
      ? { '--promo-tile-focal-x': dfx, '--promo-tile-focal-y': dfy }
      : {}),
    ...(resolvedMobileFocal
      ? { '--promo-tile-focal-x-mobile': resolvedMobileFocal[0], '--promo-tile-focal-y-mobile': resolvedMobileFocal[1] }
      : {}),
    ...(tile['tiles.text_color'] ? { '--promo-tile-text-color': tile['tiles.text_color'] } : {}),
    ...(tile['tiles.content_bg_color'] ? { '--promo-tile-content-bg': tile['tiles.content_bg_color'] } : {}),
    ...(tile['tiles.cta_color'] ? { '--promo-tile-cta-color': tile['tiles.cta_color'] } : {}),
    ...(overlayType !== 'none'
      ? { '--promo-overlay-opacity': OVERLAY_OPACITY[overlayOpacityKey] ?? '0.45' }
      : {}),
  } as React.CSSProperties;

  const tileClass = [
    'promo-tile',
    imageHover && 'promo-tile--hover-zoom',
    `promo-tile--fit-${imageFit}`,
  ].filter(Boolean).join(' ');

  const isEager = index === 0 && !forceLazy;

  const imgEl = src ? (
    mobileSrc ? (
      <picture>
        <source
          media="(max-width: 639px)"
          srcSet={tileImageSrcProps(mobileSrc).srcSet}
          sizes="100vw"
        />
        <img
          className="promo-tile__img"
          {...tileImageSrcProps(src)}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          alt=""
          loading={isEager ? 'eager' : 'lazy'}
          decoding={isEager ? 'sync' : 'async'}
          fetchPriority={isEager ? ('high' as const) : undefined}
        />
      </picture>
    ) : (
      <img
        className="promo-tile__img"
        {...tileImageSrcProps(src)}
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
        alt=""
        loading={isEager ? 'eager' : 'lazy'}
        decoding={isEager ? 'sync' : 'async'}
        fetchPriority={isEager ? ('high' as const) : undefined}
      />
    )
  ) : null;

  const overlayEl =
    textPlacement === 'overlay' && overlayType !== 'none' ? (
      <div
        className={`promo-tile__overlay promo-tile__overlay--${overlayType}`}
        aria-hidden="true"
      />
    ) : null;

  const ctaEl = showCta ? (
    clickableArea === 'tile' ? (
      <span
        className={`promo-tile__cta promo-tile__cta--${ctaStyle}`}
        aria-hidden="true"
      >
        {ctaLabel}
      </span>
    ) : (
      <Link
        to={url!}
        className={`promo-tile__cta promo-tile__cta--${ctaStyle}`}
      >
        {ctaLabel}
      </Link>
    )
  ) : null;

  const textContent =
    textPlacement === 'overlay' ? (
      <div
        className={[
          'promo-tile__content',
          'promo-tile__content--overlay',
          `promo-tile__content--h-${textHAlign}`,
          `promo-tile__content--v-${textVAlign}`,
        ].join(' ')}
      >
        {tile['tiles.eyebrow'] && (
          <p className="promo-tile__eyebrow">{tile['tiles.eyebrow']}</p>
        )}
        {tile['tiles.title'] && (
          <h3 className="promo-tile__title">{tile['tiles.title']}</h3>
        )}
        {tile['tiles.description'] && (
          <p className="promo-tile__description">{tile['tiles.description']}</p>
        )}
        {ctaEl}
      </div>
    ) : (
      <div className="promo-tile__caption">
        {tile['tiles.eyebrow'] && (
          <p className="promo-tile__eyebrow">{tile['tiles.eyebrow']}</p>
        )}
        {tile['tiles.title'] && (
          <h3 className="promo-tile__title">{tile['tiles.title']}</h3>
        )}
        {tile['tiles.description'] && (
          <p className="promo-tile__description">{tile['tiles.description']}</p>
        )}
        {ctaEl}
      </div>
    );

  const tileInner = (
    <>
      <div className="promo-tile__img-wrap">
        {imgEl}
        {overlayEl}
      </div>
      {textContent}
    </>
  );

  if (clickableArea === 'tile' && url) {
    return (
      <Link to={url} className={tileClass} style={tileStyle}>
        {tileInner}
      </Link>
    );
  }

  return (
    <div className={tileClass} style={tileStyle}>
      {tileInner}
    </div>
  );
}

export function PromoTilesBlock({ data }: PromoTilesBlockProps) {
  const { t } = useTranslation();
  const { theme } = useTwilight();

  const tiles = data.tiles ?? [];
  if (tiles.length === 0) return null;

  const desktopLayout = readChoice(data.promo_desktop_layout) ?? 'two-equal';
  const asymmetricPos = readChoice(data.promo_asymmetric_position) ?? 'start';
  const mobileLayout = readChoice(data.promo_mobile_layout) ?? 'stacked';
  const sectionWidth = readChoice(data.promo_section_width) ?? 'contained';
  const ratioDesktop = readChoice(data.promo_aspect_ratio_desktop) ?? 'portrait';
  const ratioMobile = readChoice(data.promo_aspect_ratio_mobile) ?? 'portrait';
  const spacingKey = readChoice(data.promo_section_spacing) ?? 'inherit';
  const radiusKey = readChoice(data.promo_section_radius) ?? 'inherit';
  const gapKey = readChoice(data.promo_tile_gap) ?? 'medium';
  const scheme = readChoice(data.promo_section_scheme) ?? 'inherit';
  const imageHover = data.promo_image_hover !== false;
  const showArrows = data.promo_carousel_show_arrows !== false;
  const showPagination = data.promo_carousel_show_pagination !== false;
  const headingAlign = readChoice(data.promo_section_heading_align) ?? 'start';

  // Autoplay respects the global forme_animations kill-switch (same pattern as NewArrivals).
  const themeSettings = theme?.settings as Record<string, unknown> | undefined;
  const globalAnimationsOn = themeSettings?.forme_animations !== false;
  const autoplay = globalAnimationsOn && data.promo_carousel_autoplay === true;

  // 'original' maps to CSS auto (no forced ratio); other values come from RATIO_MAP.
  const ratioDesktopVar = ratioDesktop === 'original' ? 'auto' : RATIO_MAP[ratioDesktop];
  const ratioMobileVar = ratioMobile === 'original' ? 'auto' : RATIO_MAP[ratioMobile];
  const gapVar = GAP_MAP[gapKey];
  const radiusVar = radiusKey !== 'inherit' ? RADIUS_MAP[radiusKey] : undefined;
  const spacingVar = spacingKey !== 'inherit' ? SPACING_MAP[spacingKey] : undefined;

  const sectionStyle = {
    ...(ratioDesktopVar ? { '--promo-ratio-desktop': ratioDesktopVar } : {}),
    ...(ratioMobileVar ? { '--promo-ratio-mobile': ratioMobileVar } : {}),
    ...(gapVar ? { '--promo-gap': gapVar } : {}),
    ...(radiusVar ? { '--promo-radius': radiusVar } : {}),
    ...(spacingVar ? { '--promo-spacing': spacingVar } : {}),
    ...(data.promo_section_bg_color ? { '--promo-section-bg': data.promo_section_bg_color } : {}),
  } as React.CSSProperties;

  const headerStyle = {
    ...(data.promo_section_title_color ? { '--promo-section-title-color': data.promo_section_title_color } : {}),
    ...(data.promo_section_description_color ? { '--promo-section-desc-color': data.promo_section_description_color } : {}),
  } as React.CSSProperties;

  const hasHeader = !!(
    data.promo_section_eyebrow ||
    data.promo_section_title ||
    data.promo_section_description
  );

  const isSingle = tiles.length === 1;
  const desktopGridClass =
    isSingle
      ? 'promo-grid--single-tile'
      : desktopLayout === 'asymmetric'
      ? `promo-grid--asymmetric-${asymmetricPos}`
      : `promo-grid--${desktopLayout}`;

  const sectionClasses = [
    'promo-section',
    sectionWidth === 'full-width' && 'promo-section--full-width',
    // Modifier classes remove forced aspect-ratio so images show at natural dimensions.
    // CLS may occur until the image loads — documented limitation LM-02.
    ratioDesktop === 'original' && 'promo-section--ratio-original-d',
    ratioMobile === 'original' && 'promo-section--ratio-original-m',
    scheme === 'dark' && 'forme-scheme-dark',
    scheme === 'light' && 'forme-scheme-light',
  ].filter(Boolean).join(' ');

  return (
    <section className={sectionClasses} style={sectionStyle}>
      {hasHeader && (
        <div
          className={`promo-section__header promo-section__header--${headingAlign}`}
          style={Object.keys(headerStyle).length > 0 ? headerStyle : undefined}
        >
          {data.promo_section_eyebrow && (
            <p className="promo-section__eyebrow">{data.promo_section_eyebrow}</p>
          )}
          {data.promo_section_title && (
            <h2 className="promo-section__title">{data.promo_section_title}</h2>
          )}
          {data.promo_section_description && (
            <p className="promo-section__description">{data.promo_section_description}</p>
          )}
        </div>
      )}

      {mobileLayout === 'carousel' ? (
        <>
          {/*
           * Dual render: carousel for mobile, grid for desktop.
           * CSS shows exactly one at a time (display: none on the other).
           * display: none removes from accessibility tree, so AT sees only the active layout.
           * LM-03: grid renders in SSR; carousel activates after hydration on mobile.
           */}
          <div
            className={[
              'promo-carousel-wrap',
              !showArrows && 'promo-carousel--no-arrows',
              !showPagination && 'promo-carousel--no-dots',
            ].filter(Boolean).join(' ')}
          >
            <ScrollCarousel
              prevLabel={t('blocks.home.promo_prev', 'السابق')}
              nextLabel={t('blocks.home.promo_next', 'التالي')}
              autoPlay={autoplay}
              className="promo-carousel__track"
            >
              {tiles.map((tile, i) => (
                <PromoTile key={i} tile={tile} index={i} imageHover={imageHover} />
              ))}
            </ScrollCarousel>
          </div>
          <div className={`promo-grid promo-grid--desktop-only ${desktopGridClass}`}>
            {tiles.map((tile, i) => (
              <PromoTile key={i} tile={tile} index={i} imageHover={imageHover} forceLazy />
            ))}
          </div>
        </>
      ) : (
        <div
          className={[
            'promo-grid',
            desktopGridClass,
            `promo-grid--mobile-${mobileLayout}`,
          ].join(' ')}
        >
          {tiles.map((tile, i) => (
            <PromoTile key={i} tile={tile} index={i} imageHover={imageHover} />
          ))}
        </div>
      )}
    </section>
  );
}
