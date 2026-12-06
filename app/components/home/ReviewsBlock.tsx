import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

// ---- Types ------------------------------------------------------------------

interface ReviewItem {
  text?: string;
  stars?: string | number;
  name?: string;
  avatar?: string;
  product?: string;
  verified?: boolean;
}

export interface ReviewsBlockProps {
  data: {
    eyebrow?: string;
    heading?: string;
    avg_rating?: string;
    avg_stars?: string;
    avg_label?: string;
    footer_note?: string;
    items?: ReviewItem[];
    [key: string]: unknown;
  };
}

// ---- Star path (reference design) ------------------------------------------

const STAR_PATH = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z';
const STAR_POSITIONS = [1, 2, 3, 4, 5] as const;

// ---- Sub-components --------------------------------------------------------

function ReviewStars({ stars, hideLabel }: { stars: number; hideLabel?: boolean }) {
  const { t } = useTranslation();
  const filled = Math.max(0, Math.min(5, Math.round(stars)));
  const label = t('blocks.reviews.stars_label', '{stars} من 5 نجوم', { stars: filled });

  return (
    <span className="stars" role="img" aria-label={hideLabel ? undefined : label}>
      {STAR_POSITIONS.map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={pos > filled ? 'star--empty' : undefined}
        >
          <path d={STAR_PATH} />
        </svg>
      ))}
    </span>
  );
}

function VerifiedBadge() {
  const { t } = useTranslation();
  return (
    <span className="ok">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      {t('blocks.reviews.verified', 'شراء موثّق')}
    </span>
  );
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const stars = parseInt(String(item.stars ?? 5), 10) || 5;
  const name = item.name?.trim() ?? '';

  return (
    <figure className="rev">
      <ReviewStars stars={stars} />
      <blockquote>
        <q>{item.text}</q>
      </blockquote>
      <figcaption className="rev__who">
        {item.avatar ? (
          <img
            className="rev__thumb"
            src={item.avatar}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          name && (
            <span className="rev__thumb rev__thumb--initial" aria-hidden="true">
              {name.charAt(0)}
            </span>
          )
        )}
        <div>
          <strong>{item.name}</strong>
          {item.product && <span>{item.product}</span>}
          {item.verified && <VerifiedBadge />}
        </div>
      </figcaption>
    </figure>
  );
}

// ---- Main component --------------------------------------------------------

export function ReviewsBlock({ data }: ReviewsBlockProps) {
  const { t } = useTranslation();
  const {
    eyebrow,
    heading,
    avg_rating,
    avg_stars,
    avg_label,
    footer_note,
    items = [],
  } = data;

  if (!items.length) return null;

  const aggStars = parseInt(String(avg_stars ?? '5'), 10) || 5;
  const showSummary = Boolean(avg_rating);

  return (
    <section
      className="s-block--forme-reviews"
      aria-label={t('blocks.reviews.aria', 'آراء العملاء')}
    >
      <div className="container">
        {/* Section header */}
        <div className="shead">
          <div className="shead__l">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="h2">
              {heading || t('blocks.reviews.heading', 'محبوبة من أول ارتداء')}
            </h2>
          </div>
          {showSummary && (
            <div className="shead__r rev-summary">
              <strong>{avg_rating}</strong>
              <div>
                <ReviewStars stars={aggStars} hideLabel />
                {avg_label && <span>{avg_label}</span>}
              </div>
            </div>
          )}
        </div>

        {/* Reviews grid */}
        <div className="revs">
          {items.map((item, i) => (
            <ReviewCard key={i} item={item} />
          ))}
        </div>

        {footer_note && <p className="revs-note">{footer_note}</p>}
      </div>
    </section>
  );
}
