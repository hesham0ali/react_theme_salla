import { lazy, Suspense, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
import themeTranslations from 'virtual:twilight/theme-translations';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useUser } from '@salla.sa/twilight-theme-engine/hooks/useUser';
import { Footer } from './Footer';
import { FormeTokens } from './FormeTokens';
import { Header } from './Header';
import { ImportantLinksSheet } from './ImportantLinksSheet';
import { MobileAccountSheet } from './MobileAccountSheet';
import { MobileBottomBar } from './MobileBottomBar';
import { MobilePageTitleBar } from './MobilePageTitleBar';
import { fillComponentTranslations, type ComponentLang } from '../../lib/componentTranslations';
import { computeEffectiveHeaderBtn } from '../../lib/mobileNav';
import { readChoice, resolveScrollMode } from '../../lib/formePalette';

/**
 * Theme layout — passed to `<TwilightProvider layout={ThemeLayout}>` in
 * `app/routes/__root.tsx` to swap in the rebuilt {@link Header} and the same
 * global modals (offer / login / scopes) as the engine's `MasterLayout`.
 *
 * `Footer` is a fork of the engine's (`./Footer`, see `FORKS.md`) for its contacts
 * column; `Header` is theme-owned since it's deeply specific to this theme's
 * nav/search/account UI.
 */
const SallaLoginModal = lazy(() =>
  import('@salla.sa/twilight-components-react/login-modal').then((m) => ({
    default: m.SallaLoginModal,
  }))
);
const SallaScopes = lazy(() =>
  import('@salla.sa/twilight-components-react/scopes').then((m) => ({
    default: m.SallaScopes,
  }))
);
const SallaOfferModal = lazy(() =>
  import('@salla.sa/twilight-components-react/offer-modal').then((m) => ({
    default: m.SallaOfferModal,
  }))
);
const SallaLocalizationModal = lazy(() =>
  import('@salla.sa/twilight-components-react/localization-modal').then((m) => ({
    default: m.SallaLocalizationModal,
  }))
);

// Dev-only: the gate G1 options-form harness (`?forme-g1=<productId>`); tree-shaken from
// production builds, like the dev settings widget in `__root.tsx`.
const G1OptionsHarness = import.meta.env.DEV
  ? lazy(() =>
      import('../product/G1OptionsHarness').then((m) => ({ default: m.G1OptionsHarness }))
    )
  : null;

export interface ThemeLayoutProps {
  children: ReactNode;
}

const IMG_RATIOS = ['auto', 'square', 'landscape', 'portrait'] as const;
type ImgRatio = (typeof IMG_RATIOS)[number];

/**
 * Read the `product_card_img_ratio` dropdown setting (string, or `[{value}]`).
 * No value means `auto`, the old Twig card, so a store moving over keeps its look.
 */
function productImageRatio(raw: unknown): ImgRatio {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value =
    typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return (IMG_RATIOS as readonly string[]).includes(value ?? '') ? (value as ImgRatio) : 'auto';
}

/** Whether the merchant's `squar_photo_bg_image_size` dropdown asks for cover. */
function squarePhotosCover(raw: unknown): boolean {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value =
    typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return value === 'cover';
}

/**
 * The engine's shared modals ThemeLayout mounts globally, each gated on
 * whether the store actually needs it: the offer modal always, the
 * language / currency switcher only when the store has more than one of
 * either, the login modal only for a guest, scopes only when the store has
 * one. Split out from {@link ThemeLayout} itself so that component stays
 * about the page structure (header, footer, bottom bar, sheets) rather than
 * also carrying every modal's own gating condition.
 */
function GlobalModals() {
  const { store, currency } = useTwilight();
  const { locale } = useTranslation();
  const { isLoggedIn } = useUser();
  const showLocalization =
    !!store?.settings?.is_multilingual || !!store?.settings?.currencies_enabled;

  return (
    <>
      <Suspense>
        <SallaOfferModal />
      </Suspense>

      {/* Language / currency switcher — the header nav's sticky footer buttons
          dispatch `localization::open`; mount the modal here since our Header
          replaces the engine one that normally hosts it. */}
      {showLocalization && (
        <Suspense>
          <SallaLocalizationModal
            language={locale}
            currency={currency?.code || 'SAR'}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {!isLoggedIn && (
        <Suspense>
          <SallaLoginModal
            isEmailAllowed={store?.settings?.auth?.email_allowed}
            isMobileAllowed={store?.settings?.auth?.mobile_allowed}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {store?.scope && (
        <Suspense>
          <SallaScopes
            selection={store?.scope?.display_as === 'popup' ? 'mandatory' : 'optional'}
            suppressHydrationWarning
          />
        </Suspense>
      )}
    </>
  );
}

export function ThemeLayout({ children }: ThemeLayoutProps) {
  const { theme } = useTwilight();
  // Mobile nav settings. Defaults: bottom bar on, header btn off, categories tab on.
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const bottomBarEnabled = settings?.mobile_bottom_nav !== false;
  const headerMenuBtn = settings?.mobile_header_menu_btn === true;
  const bottomBarCategories = settings?.mobile_bottom_nav_categories !== false;
  // Safe fallback: the hamburger must be available whenever there is no other accessible
  // navigation entry. See lib/mobileNav.ts for the full rule set.
  const effectiveHeaderBtn = computeEffectiveHeaderBtn({ headerMenuBtn, bottomBarEnabled, bottomBarCategories });

  // Owned here so the header's nav drawer and the mobile bottom bar's Categories
  // tab drive the same slide-in panel.
  const [navOpen, setNavOpen] = useState(false);
  // The mobile bottom bar's My Account tab opens this sheet (the customer's
  // links, settings, contacts and the footer widgets).
  const [accountOpen, setAccountOpen] = useState(false);
  // Its own "Important links" row opens this one in turn.
  const [importantLinksOpen, setImportantLinksOpen] = useState(false);

  // Close every sheet/drawer on any route change.
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    setNavOpen(false);
    setAccountOpen(false);
    setImportantLinksOpen(false);
  }, [pathname]);

  // Apply body classes for mobile nav settings (CSS uses them for conditional rules).
  useEffect(() => {
    document.body.classList.toggle('no-mobile-bottom-bar', !bottomBarEnabled);
    document.body.classList.toggle('mobile-header-btn', effectiveHeaderBtn);
    return () => {
      document.body.classList.remove('no-mobile-bottom-bar', 'mobile-header-btn');
    };
  }, [bottomBarEnabled, effectiveHeaderBtn]);

  // Global scheme and animation body classes (SSR token already handles FOUC via formeLayoutCss).
  const isDark = readChoice(settings?.forme_default_scheme) === 'dark';
  const noAnimate = settings?.forme_animations === false;
  useEffect(() => {
    document.body.classList.toggle('colour-mode-dark', isDark);
    document.body.classList.toggle('no-animate', noAnimate);
    return () => {
      document.body.classList.remove('colour-mode-dark', 'no-animate');
    };
  }, [isDark, noAnimate]);

  // Header scroll / layout body classes (Phase 5+6).
  const scrollDesktop = resolveScrollMode(settings?.header_scroll_desktop, settings?.header_is_sticky);
  const scrollMobile = resolveScrollMode(settings?.header_scroll_mobile, settings?.header_is_sticky);
  const compactEnabled = scrollDesktop === 'compact' || scrollMobile === 'compact';
  const smartHideEnabled = scrollDesktop === 'smart-hide' || scrollMobile === 'smart-hide';
  const fullWidth = settings?.header_full_width === true;
  const showShadow = settings?.header_show_shadow === true;
  useEffect(() => {
    document.body.classList.toggle('header-compact-on-scroll', compactEnabled);
    document.body.classList.toggle('header-smart-hide', smartHideEnabled);
    document.body.classList.toggle('header-full-width', fullWidth);
    document.body.classList.toggle('header-shadow', showShadow);
    return () => {
      document.body.classList.remove(
        'header-compact-on-scroll',
        'header-smart-hide',
        'header-full-width',
        'header-shadow',
      );
    };
  }, [compactEnabled, smartHideEnabled, fullWidth, showShadow]);

  // Fill the web components' strings the store's pack lacks from the theme's
  // locale files, each time a pack loads.
  useEffect(() => {
    const lang = window.salla?.lang as
      | (ComponentLang & { subscribe?: (fn: () => void) => () => void })
      | undefined;
    if (typeof lang?.subscribe !== 'function' || typeof lang.add !== 'function') return;
    return lang.subscribe(() => fillComponentTranslations(lang, themeTranslations));
  }, []);

  const imgRatio = productImageRatio(theme?.settings?.product_card_img_ratio);
  const squarePhotos = squarePhotosCover(theme?.settings?.squar_photo_bg_image_size)
    ? ' square-photos--cover'
    : '';

  return (
    <>
      {/* The FORME palette on :root, before the page so portalled UI inherits it too. */}
      <FormeTokens />
      <div
        className={`app-inner flex flex-col min-h-full product-card-img--${imgRatio}${squarePhotos}`}
        suppressHydrationWarning
      >
        <Header navOpen={navOpen} onNavOpenChange={setNavOpen} />
        <MobilePageTitleBar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        {bottomBarEnabled && (
          <MobileBottomBar
            navOpen={navOpen}
            onOpenNav={() => setNavOpen(true)}
            onCloseNav={() => setNavOpen(false)}
            accountOpen={accountOpen}
            onAccountOpenChange={setAccountOpen}
            secondSheetOpen={importantLinksOpen}
            onCloseSecondSheet={() => setImportantLinksOpen(false)}
            showCategories={bottomBarCategories}
          />
        )}
      </div>

      <MobileAccountSheet
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onOpenImportantLinks={() => {
          setAccountOpen(false);
          setImportantLinksOpen(true);
        }}
      />

      <ImportantLinksSheet open={importantLinksOpen} onClose={() => setImportantLinksOpen(false)} />

      <GlobalModals />

      {G1OptionsHarness && (
        <Suspense fallback={null}>
          <G1OptionsHarness />
        </Suspense>
      )}
    </>
  );
}
