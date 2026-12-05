import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import {
  advertisement,
  advertisementsFor,
  type Advertisement,
} from '@salla.sa/twilight-theme-engine/api/advertisement';
import { whenSallaReady } from '@salla.sa/twilight-theme-engine/utils';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { contrast, normalizeHex } from '../../lib/formePalette';

/** The key `<salla-advertisement>` marks a closed ad with, through `salla.storage` (store.js, JSON). */
const dismissedKey = (id: number) => `statusAd-${id}`;

const NO_ADS: Advertisement[] = [];

function isDismissed(id: number): boolean {
  try {
    return Boolean(window.localStorage.getItem(dismissedKey(id)));
  } catch {
    return false;
  }
}

function dismiss(id: number): void {
  const storage = window.salla?.storage;
  if (typeof storage?.set === 'function') storage.set(dismissedKey(id), 'dismissed');
  else {
    try {
      window.localStorage.setItem(dismissedKey(id), JSON.stringify('dismissed'));
    } catch {
      // Storage disabled: the ad hides for this page view only.
    }
  }
}

/**
 * Returns the merchant's text colour if it has at least 4.5 : 1 contrast against the background,
 * else falls back to white or black — whichever gives higher contrast (the reference's `ensure`).
 */
function correctedTextColor(bg: string | undefined, text: string | undefined): string | undefined {
  if (!bg || !text) return text;
  const bgNorm = normalizeHex(bg);
  const textNorm = normalizeHex(text);
  if (!bgNorm || !textNorm) return text;
  if (contrast(textNorm, bgNorm) >= 4.5) return text;
  return contrast('#FFFFFF', bgNorm) > contrast('#000000', bgNorm) ? '#FFFFFF' : '#000000';
}

interface ClientView {
  preview: boolean;
  inApp: boolean;
  dismissed: Set<number>;
}

/**
 * The merchant's announcement bars (`s-advertisement`), rendered by the header.
 *
 * Fork of the engine `PageAdvertisements` — same data, page-matching, dismissal and preview
 * rules; additionally shows one ad at a time with labelled previous/next controls and an
 * `aria-live` region (T039). The colour-contrast rule applies `formePalette.correctedTextColor`
 * to the merchant's foreground when it doesn't meet WCAG AA against their background. Scheme
 * (`announcement_is_dark`) applies when no merchant colours are set.
 *
 * Upgrade notes: `FORKS.md`.
 */
export function PageAdvertisements() {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const pageSlug = useRouterState({
    select: (s) =>
      s.matches.reduceRight<string | undefined>(
        (found, match) =>
          found ?? (match.loaderData as { page?: { slug?: string } } | undefined)?.page?.slug,
        undefined
      ),
  });
  const { data: ads = NO_ADS } = useQuery({ ...advertisement.queries.list(), retry: 2 });
  const [view, setView] = useState<ClientView | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const dismissed = new Set(ads.filter((ad) => isDismissed(ad.id)).map((ad) => ad.id));
    setView({ preview: window.self !== window.top, inApp: false, dismissed });
    return whenSallaReady((sdk) => {
      const config = sdk.config as { isMobileApp?: () => boolean; isDebug?: () => boolean };
      const inApp = Boolean(config?.isMobileApp?.());
      const debug = Boolean(config?.isDebug?.());
      if (inApp || debug) {
        setView((current) =>
          current ? { ...current, inApp, preview: current.preview || debug } : current
        );
      }
    });
  }, [ads]);

  if (view?.inApp) return null;
  const shown = advertisementsFor(ads, pageSlug).filter(
    (ad) => view?.preview || !view?.dismissed.has(ad.id)
  );
  if (!shown.length) return null;

  const total = shown.length;
  const safeIndex = Math.min(currentIndex, total - 1);
  const ad = shown[safeIndex];

  const close = (id: number) => {
    dismiss(id);
    setView((current) =>
      current ? { ...current, dismissed: new Set(current.dismissed).add(id) } : current
    );
    // Stay on a valid index after the dismissed ad is removed.
    setCurrentIndex((i) => Math.min(i, Math.max(0, total - 2)));
  };

  const hasMerchantColors = !!(ad.colors?.bg || ad.colors?.text);
  const announcementIsDark = (theme?.settings as { announcement_is_dark?: boolean } | undefined)
    ?.announcement_is_dark !== false;
  const schemeClass = hasMerchantColors
    ? ''
    : announcementIsDark
      ? ' forme-scheme-dark'
      : ' forme-scheme-light';

  const textColor = correctedTextColor(ad.colors?.bg, ad.colors?.text);

  const goTo = (delta: number) =>
    setCurrentIndex((i) => ((i + delta + total) % total));

  return (
    <div
      className="s-advertisement-region"
      role="region"
      aria-label={t('blocks.header.announcements', 'Announcements')}
      aria-live="polite"
    >
      <div
        className={`s-advertisement${schemeClass}`}
        data-id={ad.id}
        style={hasMerchantColors ? { backgroundColor: ad.colors?.bg, color: textColor } : {}}
      >
        <div className="s-advertisement-content container flex items-center py-2.5 gap-1">
          {total > 1 && (
            <button
              type="button"
              className="s-advertisement-action s-advertisement-action--prev shrink-0 px-1"
              aria-label={t('blocks.header.previous_announcement', 'Previous announcement')}
              onClick={() => goTo(-1)}
            >
              <i className="sicon-arrow-right inline-block" aria-hidden="true" />
            </button>
          )}

          <span className="s-advertisement-content-main flex-1 font-bold text-center text-sm">
            <i
              className={`s-advertisement-content-icon inline-block align-middle me-2 text-base ${ad.icon ?? ''}`}
              aria-hidden="true"
            />
            {ad.url ? (
              <a
                href={ad.url}
                target={ad.target ?? undefined}
                rel={ad.target === '_blank' ? 'noopener' : undefined}
              >
                {ad.description}
              </a>
            ) : (
              ad.description
            )}
          </span>

          {total > 1 && (
            <>
              <span
                className="s-advertisement-position shrink-0 text-xs opacity-70 tabular-nums px-1"
                aria-hidden="true"
              >
                {safeIndex + 1}/{total}
              </span>
              <span className="sr-only">
                {`${safeIndex + 1} ${t('blocks.home.count_of', 'of')} ${total}`}
              </span>
              <button
                type="button"
                className="s-advertisement-action s-advertisement-action--next shrink-0 px-1"
                aria-label={t('blocks.header.next_announcement', 'Next announcement')}
                onClick={() => goTo(1)}
              >
                <i className="sicon-arrow-left inline-block" aria-hidden="true" />
              </button>
            </>
          )}

          <button
            type="button"
            className="s-advertisement-action shrink-0 px-1"
            aria-label={t('blocks.header.close_announcement', 'Close announcement')}
            onClick={() => close(ad.id)}
          >
            <i className="sicon-cancel inline-block" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
