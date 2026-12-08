import { Link, Image } from '@salla.sa/twilight-theme-engine/common';

export type SubcatLayout = 'pills' | 'circles' | 'squares' | 'text';
export type SubcatImageFit = 'cover' | 'contain';
export type SubcatDesktopCols = 'auto' | '3' | '4' | '5' | '6';

export type SubcatItem = {
  id: number | string;
  name: string;
  image?: string | null;
  url: string;
};

interface SubcatNavProps {
  subcategories: SubcatItem[];
  layout: SubcatLayout;
  imageFit: SubcatImageFit;
  desktopCols: SubcatDesktopCols;
  heading?: string | null;
  bgColor?: string | null;
}

export function SubcatNav({
  subcategories,
  layout,
  imageFit,
  desktopCols,
  heading,
  bgColor,
}: SubcatNavProps) {
  if (!subcategories.length) return null;

  const hasGrid = desktopCols !== 'auto';
  const showImages = layout !== 'text';

  const listStyle = hasGrid
    ? ({ '--subcats-cols': desktopCols } as React.CSSProperties)
    : undefined;

  const wrapStyle = bgColor
    ? ({ '--plp-subcats-bg': bgColor } as React.CSSProperties)
    : undefined;

  const listClassName = [
    'subcats',
    `subcats--${layout}`,
    hasGrid ? 'subcats--grid-cols' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="plp-subcats-wrap" style={wrapStyle} data-testid="subcat-nav">
      {heading ? (
        <h2 className="plp-subcats-heading" data-testid="subcat-heading">
          {heading}
        </h2>
      ) : null}
      <ul className={listClassName} style={listStyle}>
        {subcategories.map((cat) => (
          <li key={cat.id} className="subcats__item">
            <Link to={cat.url} className="subcats__link">
              {showImages &&
                (cat.image ? (
                  <Image
                    className={`subcats__img subcats__img--${imageFit}`}
                    src={cat.image}
                    alt={cat.name}
                    width={96}
                    height={96}
                  />
                ) : (
                  <div className="subcats__img-placeholder" aria-hidden="true" />
                ))}
              <span className="subcats__name">{cat.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
