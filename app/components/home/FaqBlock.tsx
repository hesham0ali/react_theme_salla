import { useId, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

interface FaqItem {
  question?: string;
  answer?: string;
}

export interface FaqBlockProps {
  data: {
    items?: FaqItem[];
    layout?: string;
    eyebrow?: string;
    title?: string;
    lede?: string;
    cta_text?: string;
    cta_url?: string;
    [key: string]: unknown;
  };
}

function FaqJsonLd({ items }: { items: FaqItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question ?? '',
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer ?? '',
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FaqBlock({ data }: FaqBlockProps) {
  const { t } = useTranslation();
  const uid = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items = data.items ?? [];
  if (!items.length) return null;

  const layout = data.layout ?? 'split';
  const isStacked = layout === 'stacked';

  const { eyebrow, title, lede, cta_text: ctaText, cta_url: ctaUrl } = data;
  const showCta = Boolean(ctaText && ctaUrl);

  function toggle(i: number) {
    setOpenIndex((prev) => (prev === i ? null : i));
  }

  return (
    <section className="s-block--forme-faq">
      <div className="container">
        <div className={`faq${isStacked ? ' faq--stacked' : ''}`}>
          {/* Head */}
          <div className="faq__head">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="h2">{title || t('blocks.faq.title', 'معلومات تهمّك')}</h2>
            {lede && <p className="lede">{lede}</p>}
            {showCta && (
              <a className="link-u" href={ctaUrl as string}>
                {ctaText}
              </a>
            )}
          </div>

          {/* Accordion list */}
          <div className="faq__list">
            {items.map((item, i) => {
              const isOpen = openIndex === i;
              const panelId = `faq-panel-${uid}-${i}`;
              const btnId = `faq-btn-${uid}-${i}`;

              return (
                <div key={i} className={`acc${isOpen ? ' is-open' : ''}`}>
                  <h3 style={{ margin: 0 }}>
                    <button
                      id={btnId}
                      className="acc__btn"
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(i)}
                    >
                      {item.question}
                      <span className="acc__ic" aria-hidden="true" />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    className="acc__panel"
                    aria-hidden={!isOpen}
                  >
                    <div>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <FaqJsonLd items={items} />
      </div>
    </section>
  );
}
