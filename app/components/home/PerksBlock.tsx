import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

interface PerkItem {
  icon?: string;
  title?: string;
  description?: string;
  url?: string;
}

export interface PerksBlockProps {
  data: {
    items?: PerkItem[];
    [key: string]: unknown;
  };
}

function PerkCard({ item }: { item: PerkItem }) {
  const icon = item.icon || 'sicon-star';
  const inner = (
    <>
      <span className="perk__i" aria-hidden="true">
        <i className={icon} />
      </span>
      <div className="perk__body">
        <strong className="perk__title">{item.title}</strong>
        {item.description && (
          <span className="perk__desc">{item.description}</span>
        )}
      </div>
    </>
  );

  return (
    <li className="perk">
      {item.url ? (
        <a className="perk__inner" href={item.url}>
          {inner}
        </a>
      ) : (
        <div className="perk__inner">{inner}</div>
      )}
    </li>
  );
}

export function PerksBlock({ data }: PerksBlockProps) {
  const { t } = useTranslation();
  const items = data.items ?? [];
  if (!items.length) return null;

  const cols = Math.min(items.length, 4);

  return (
    <section
      className="s-block--forme-perks"
      aria-label={t('blocks.perks.aria', 'مزايا المتجر')}
    >
      <div className="container">
        <div className="perks-wrap">
          <ul className={`perks perks--${cols}`} role="list">
            {items.map((item, i) => (
              <PerkCard key={i} item={item} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
