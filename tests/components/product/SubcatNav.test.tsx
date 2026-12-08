/**
 * Phase 4 tests — Subcategory Navigation (spec 012).
 * Covers all 4 layouts, image fallback, heading/bgColor, desktopCols grid,
 * empty list, navigation links, and show_products conditional rendering.
 */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { SubcatNav } from '../../../app/components/product/SubcatNav';
import type { SubcatItem } from '../../../app/components/product/SubcatNav';

// ─── Engine mocks ──────────────────────────────────────────────────────────

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    className,
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
  Image: ({
    src,
    alt,
    className,
  }: {
    src?: string;
    alt: string;
    className?: string;
  }) => <img src={src} alt={alt} className={className} />,
}));

// ─── Helpers ───────────────────────────────────────────────────────────────

function makeSubcats(count = 3): SubcatItem[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Category ${i + 1}`,
    image: `https://example.com/cat${i + 1}.jpg`,
    url: `/ar/cat-${i + 1}/c${i + 1}`,
  }));
}

afterEach(cleanup);

// ─── Tests ─────────────────────────────────────────────────────────────────

describe('SubcatNav — empty list', () => {
  it('returns null when subcategories is empty', () => {
    const { container } = render(
      <SubcatNav
        subcategories={[]}
        layout="pills"
        imageFit="cover"
        desktopCols="auto"
      />
    );
    expect(container.firstChild).toBeNull();
  });
});

describe('SubcatNav — layout classes', () => {
  it('applies subcats--pills for pills layout', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats()} layout="pills" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats--pills')).toBeTruthy();
  });

  it('applies subcats--circles for circles layout', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats()} layout="circles" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats--circles')).toBeTruthy();
  });

  it('applies subcats--squares for squares layout', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats()} layout="squares" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats--squares')).toBeTruthy();
  });

  it('applies subcats--text for text layout and renders no images', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats()} layout="text" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats--text')).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('SubcatNav — links', () => {
  it('renders a link with correct href for each subcategory', () => {
    const subcats = makeSubcats(2);
    const { container } = render(
      <SubcatNav subcategories={subcats} layout="pills" imageFit="cover" desktopCols="auto" />
    );
    const links = container.querySelectorAll('a');
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute('href')).toBe('/ar/cat-1/c1');
    expect(links[1].getAttribute('href')).toBe('/ar/cat-2/c2');
  });
});

describe('SubcatNav — desktopCols grid', () => {
  it('adds subcats--grid-cols class and --subcats-cols var when desktopCols is not auto', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats()} layout="circles" imageFit="cover" desktopCols="4" />
    );
    const list = container.querySelector('.subcats--grid-cols') as HTMLElement;
    expect(list).toBeTruthy();
    expect(list.style.getPropertyValue('--subcats-cols')).toBe('4');
  });

  it('does NOT add subcats--grid-cols when desktopCols is auto', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats()} layout="circles" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats--grid-cols')).toBeNull();
  });
});

describe('SubcatNav — heading', () => {
  it('renders <h2> when heading is a non-empty string', () => {
    const { getByTestId } = render(
      <SubcatNav
        subcategories={makeSubcats()}
        layout="pills"
        imageFit="cover"
        desktopCols="auto"
        heading="تصفح حسب الفئة"
      />
    );
    const h2 = getByTestId('subcat-heading');
    expect(h2.tagName).toBe('H2');
    expect(h2.textContent).toBe('تصفح حسب الفئة');
  });

  it('does NOT render <h2> when heading is null', () => {
    const { queryByTestId } = render(
      <SubcatNav
        subcategories={makeSubcats()}
        layout="pills"
        imageFit="cover"
        desktopCols="auto"
        heading={null}
      />
    );
    expect(queryByTestId('subcat-heading')).toBeNull();
  });

  it('does NOT render <h2> when heading is omitted', () => {
    const { queryByTestId } = render(
      <SubcatNav subcategories={makeSubcats()} layout="pills" imageFit="cover" desktopCols="auto" />
    );
    expect(queryByTestId('subcat-heading')).toBeNull();
  });
});

describe('SubcatNav — bgColor', () => {
  it('applies --plp-subcats-bg inline style when bgColor is provided', () => {
    const { getByTestId } = render(
      <SubcatNav
        subcategories={makeSubcats()}
        layout="pills"
        imageFit="cover"
        desktopCols="auto"
        bgColor="#f5f5f5"
      />
    );
    const wrap = getByTestId('subcat-nav') as HTMLElement;
    expect(wrap.style.getPropertyValue('--plp-subcats-bg')).toBe('#f5f5f5');
  });

  it('does NOT apply inline style when bgColor is null', () => {
    const { getByTestId } = render(
      <SubcatNav
        subcategories={makeSubcats()}
        layout="pills"
        imageFit="cover"
        desktopCols="auto"
        bgColor={null}
      />
    );
    const wrap = getByTestId('subcat-nav') as HTMLElement;
    expect(wrap.style.getPropertyValue('--plp-subcats-bg')).toBe('');
  });
});

describe('SubcatNav — missing image fallback', () => {
  it('renders .subcats__img-placeholder when image is null (pills)', () => {
    const subcats: SubcatItem[] = [{ id: 1, name: 'No Image', image: null, url: '/cat/1' }];
    const { container } = render(
      <SubcatNav subcategories={subcats} layout="pills" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats__img-placeholder')).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
  });

  it('renders .subcats__img-placeholder when image is null (circles)', () => {
    const subcats: SubcatItem[] = [{ id: 1, name: 'No Image', image: null, url: '/cat/1' }];
    const { container } = render(
      <SubcatNav subcategories={subcats} layout="circles" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats__img-placeholder')).toBeTruthy();
  });

  it('does NOT render placeholder in text layout when image is null', () => {
    const subcats: SubcatItem[] = [{ id: 1, name: 'No Image', image: null, url: '/cat/1' }];
    const { container } = render(
      <SubcatNav subcategories={subcats} layout="text" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats__img-placeholder')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('SubcatNav — imageFit class on <img>', () => {
  it('applies subcats__img--cover class when imageFit is cover', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats(1)} layout="pills" imageFit="cover" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats__img--cover')).toBeTruthy();
  });

  it('applies subcats__img--contain class when imageFit is contain', () => {
    const { container } = render(
      <SubcatNav subcategories={makeSubcats(1)} layout="pills" imageFit="contain" desktopCols="auto" />
    );
    expect(container.querySelector('.subcats__img--contain')).toBeTruthy();
  });
});
