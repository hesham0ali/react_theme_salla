import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { CategoryHeader } from '../../../app/components/product/CategoryHeader';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: ({
    src,
    alt,
    className,
    priority: _p,
    width: _w,
    height: _h,
    aspectRatio: _a,
  }: {
    src?: string;
    alt: string;
    className?: string;
    priority?: boolean;
    width?: number;
    height?: number;
    aspectRatio?: string;
  }) => <img src={src} alt={alt} className={className} />,
}));

const BASE_PROPS = {
  layout: 'banner' as const,
  showDescription: true,
  overlay: false,
  overlayOpacity: 30,
  scheme: 'dark' as const,
  imageFit: 'cover' as const,
  focalX: 'center' as const,
  focalY: 'center' as const,
  bannerHeightDesktop: 'medium' as const,
  bannerHeightMobile: 'small' as const,
};

function makeSource(overrides?: {
  type?: string;
  image?: string | null;
  description?: string | null;
}) {
  return {
    type: overrides?.type ?? 'categories',
    value: '1',
    entity: {
      name: 'Test Category',
      image: overrides?.image !== undefined ? overrides.image : 'https://example.com/banner.jpg',
      description: overrides?.description !== undefined ? overrides.description : 'Category desc',
    },
  } as Parameters<typeof CategoryHeader>[0]['source'];
}

afterEach(cleanup);

describe('CategoryHeader', () => {
  it('renders nothing for non-category source types', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} source={makeSource({ type: 'brands' })} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders banner with image in banner layout', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} source={makeSource()} />
    );
    expect(container.querySelector('[data-testid="plp-banner"]')).not.toBeNull();
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://example.com/banner.jpg');
  });

  it('falls back to text layout when banner mode has no image', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} source={makeSource({ image: null })} />
    );
    expect(container.querySelector('[data-testid="plp-banner"]')).toBeNull();
    expect(container.querySelector('.plp-head--text')).not.toBeNull();
  });

  it('renders compact layout with small image', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} layout="compact" source={makeSource()} />
    );
    expect(container.querySelector('.plp-head--compact')).not.toBeNull();
    expect(container.querySelector('.plp-head__compact-img')).not.toBeNull();
  });

  it('renders text layout with no image element', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} layout="text" source={makeSource()} />
    );
    expect(container.querySelector('.plp-head--text')).not.toBeNull();
    expect(container.querySelector('[data-testid="plp-banner"]')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows description when showDescription=true and description exists', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} layout="text" source={makeSource({ description: 'الوصف هنا' })} />
    );
    expect(container.querySelector('.plp-head__desc')).not.toBeNull();
  });

  it('hides description when showDescription=false', () => {
    const { container } = render(
      <CategoryHeader
        {...BASE_PROPS}
        showDescription={false}
        layout="text"
        source={makeSource({ description: 'وصف' })}
      />
    );
    expect(container.querySelector('.plp-head__desc')).toBeNull();
  });

  it('hides description when entity.description is empty', () => {
    const { container } = render(
      <CategoryHeader
        {...BASE_PROPS}
        layout="text"
        source={makeSource({ description: null })}
      />
    );
    expect(container.querySelector('.plp-head__desc')).toBeNull();
  });

  it('renders overlay div when overlay=true', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} overlay={true} source={makeSource()} />
    );
    expect(container.querySelector('.plp-overlay')).not.toBeNull();
  });

  it('does not render overlay div when overlay=false', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} overlay={false} source={makeSource()} />
    );
    expect(container.querySelector('.plp-overlay')).toBeNull();
  });

  it('applies correct scheme class (dark)', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} scheme="dark" source={makeSource()} />
    );
    expect(container.querySelector('.forme-scheme-dark')).not.toBeNull();
  });

  it('applies correct scheme class (light)', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} scheme="light" source={makeSource()} />
    );
    expect(container.querySelector('.forme-scheme-light')).not.toBeNull();
  });

  it('applies no scheme class when scheme=inherit', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} scheme="inherit" source={makeSource()} />
    );
    expect(container.querySelector('.forme-scheme-dark')).toBeNull();
    expect(container.querySelector('.forme-scheme-light')).toBeNull();
  });

  it('sets focal CSS vars as inline style on banner', () => {
    const { container } = render(
      <CategoryHeader
        {...BASE_PROPS}
        focalX="left"
        focalY="bottom"
        source={makeSource()}
      />
    );
    const banner = container.querySelector('[data-testid="plp-banner"]') as HTMLElement | null;
    expect(banner).not.toBeNull();
    expect(banner?.style.getPropertyValue('--plp-focal-x')).toBe('left');
    expect(banner?.style.getPropertyValue('--plp-focal-y')).toBe('bottom');
  });

  it('sets correct banner height desktop var for large', () => {
    const { container } = render(
      <CategoryHeader
        {...BASE_PROPS}
        bannerHeightDesktop="large"
        source={makeSource()}
      />
    );
    const banner = container.querySelector('[data-testid="plp-banner"]') as HTMLElement | null;
    expect(banner?.style.getPropertyValue('--plp-banner-h')).toBe('440px');
  });

  it('sets correct banner height mobile var for medium', () => {
    const { container } = render(
      <CategoryHeader
        {...BASE_PROPS}
        bannerHeightMobile="medium"
        source={makeSource()}
      />
    );
    const banner = container.querySelector('[data-testid="plp-banner"]') as HTMLElement | null;
    expect(banner?.style.getPropertyValue('--plp-banner-h-mobile')).toBe('220px');
  });

  it('applies contain image fit class', () => {
    const { container } = render(
      <CategoryHeader {...BASE_PROPS} imageFit="contain" source={makeSource()} />
    );
    expect(container.querySelector('.plp-banner__img--contain')).not.toBeNull();
  });

  it('renders nothing when entity is undefined', () => {
    const source = { type: 'categories', value: '1', entity: undefined } as Parameters<
      typeof CategoryHeader
    >[0]['source'];
    const { container } = render(<CategoryHeader {...BASE_PROPS} source={source} />);
    expect(container.firstChild).toBeNull();
  });
});
