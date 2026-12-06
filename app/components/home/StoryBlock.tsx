import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';

// ---- Types ------------------------------------------------------------------

interface StoryItem {
  heading?: string;
  description?: string;
}

export interface StoryBlockProps {
  data: {
    image?: string;
    image_focal?: 'top' | 'center' | 'bottom';
    video_url?: string;
    tag?: string;
    eyebrow?: string;
    title?: string;
    lede?: string;
    cta_text?: string;
    cta_url?: string;
    items?: StoryItem[];
    [key: string]: unknown;
  };
}

// ---- Focal-point map -------------------------------------------------------

const FOCAL: Record<string, string> = {
  top:    '50% 20%',
  center: '50% 50%',
  bottom: '50% 80%',
};

// ---- Sub-components --------------------------------------------------------

function StoryMedia({
  image,
  focalPos,
  videoUrl,
  tag,
}: {
  image: string;
  focalPos: string;
  videoUrl?: string;
  tag?: string;
}) {
  return (
    <div className="story__media">
      {videoUrl && (
        <video
          className="story__video"
          src={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      )}
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        className={videoUrl ? 'story__img story__img--has-video' : 'story__img'}
        style={{ objectPosition: focalPos }}
      />
      {tag && <span className="story__tag">{tag}</span>}
    </div>
  );
}

function StoryList({ items }: { items: StoryItem[] }) {
  return (
    <ul className="story__list">
      {items.map((item, i) => (
        <li key={i}>
          <b>{String(i + 1).padStart(2, '0')}</b>
          <div>
            <strong>{item.heading}</strong>
            {item.description && <span>{item.description}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

// ---- Main component --------------------------------------------------------

export function StoryBlock({ data }: StoryBlockProps) {
  const { t } = useTranslation();
  const motionAllowed = useMotionAllowed();
  const copyRef = useRef<HTMLDivElement>(null);
  const [willAnimate, setWillAnimate] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  const { image, image_focal, video_url, tag, eyebrow, title, lede, cta_text, cta_url, items = [] } = data;

  // Scroll-reveal: progressive enhancement — SSR renders at full opacity.
  // Uses React state (not classList) to avoid the no-manual-dom lint rule.
  useEffect(() => {
    if (!motionAllowed) return;
    setWillAnimate(true);

    const el = copyRef.current;
    if (!el || !window.IntersectionObserver) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [motionAllowed]);

  if (!image) return null;

  const focalPos = FOCAL[image_focal ?? 'center'] ?? FOCAL.center;
  const showCta = Boolean(cta_text && cta_url);

  return (
    <section
      className="s-block--forme-story"
      aria-label={t('blocks.story.aria', 'قصة المتجر')}
    >
      <div className="container">
        <div className="story">
          <StoryMedia
            image={image}
            focalPos={focalPos}
            videoUrl={video_url}
            tag={tag}
          />

          <div
            className={[
              'story__copy',
              willAnimate && 'will-animate',
              isRevealed && 'is-revealed',
            ].filter(Boolean).join(' ')}
            ref={copyRef}
          >
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="display story__title">{title}</h2>
            {lede && <p className="lede">{lede}</p>}
            {items.length > 0 && <StoryList items={items} />}
            {showCta && (
              <div>
                <a className="btn btn--primary" href={cta_url as string}>
                  {cta_text}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
