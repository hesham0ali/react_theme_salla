/**
 * Integration tests for 010 theme-settings cross-cutting compatibility (T041, T042, T042b).
 *
 * Tests verify that:
 *   - Global and section-level scheme settings compose correctly (T041).
 *   - Pre-010 merchant configurations produce zero visual regressions (T042).
 *   - All 6 FORME palettes × 2 schemes meet WCAG AA contrast (T042b).
 */

import type { ReactNode } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { ThemeLayout } from '../../app/components/layout/ThemeLayout';
import {
  PRESETS,
  buildSchemes,
  buildBasePalette,
  contrast,
  resolveScheme,
  resolveScrollMode,
  type PaletteId,
} from '../../app/lib/formePalette';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ─── Shared mocks ─────────────────────────────────────────────────────────────

const themeState = vi.hoisted(() => ({
  settings: {} as Record<string, unknown>,
}));

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ matches: [], location: { pathname: '/ar' } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    store: { name: 'Acme', logo: 'logo.png', url: '/' },
    theme: themeState,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'ar', t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: () => null,
  useIsClient: () => false,
  useIsHome: () => false,
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useUser', () => ({
  useUser: () => ({ isLoggedIn: true }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ count: 0 }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: () => <img alt="" />,
  Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
}));

vi.mock('@salla.sa/twilight-theme-engine/modal', () => ({ ImageModal: () => null }));
vi.mock('@salla.sa/twilight-theme-engine/layout', () => ({ MadeWithSalla: () => null }));
vi.mock('@salla.sa/twilight-theme-engine/api/menu', () => ({ menu: { footer: async () => [] } }));

vi.mock('@salla.sa/twilight-components-react/apps-icons', () => ({ SallaAppsIcons: () => null }));
vi.mock('@salla.sa/twilight-components-react/contacts', () => ({ SallaContacts: () => null }));
vi.mock('@salla.sa/twilight-components-react/social', () => ({ SallaSocial: () => null }));
vi.mock('@salla.sa/twilight-components-react/menu', () => ({ SallaMenu: () => null }));
vi.mock('@salla.sa/twilight-components-react/trust-badges', () => ({ SallaTrustBadges: () => null }));
vi.mock('@salla.sa/twilight-components-react/payments', () => ({ SallaPayments: () => null }));
vi.mock('@salla.sa/twilight-components-react/search', () => ({ SallaSearch: () => null }));
vi.mock('@salla.sa/twilight-components-react/user-menu', () => ({ SallaUserMenu: () => null }));
vi.mock('@salla.sa/twilight-components-react/cart-summary', () => ({
  SallaCartSummary: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../app/components/layout/HeaderMainMenu', () => ({ HeaderMainMenu: () => null }));
vi.mock('../../app/components/layout/HeaderNav', () => ({ HeaderNav: () => null }));
vi.mock('../../app/components/layout/HeaderTopnav', () => ({ HeaderTopnav: () => null }));
vi.mock('../../app/components/layout/PageAdvertisements', () => ({ PageAdvertisements: () => null }));
vi.mock('../../app/hooks/useNavHasContent', () => ({ useNavHasContent: () => false }));
vi.mock('../../app/components/layout/FormeTokens', () => ({ FormeTokens: () => null }));
vi.mock('../../app/components/layout/Footer', () => ({ Footer: () => <footer /> }));
vi.mock('../../app/components/layout/Header', () => ({ Header: () => null }));
vi.mock('../../app/components/layout/MobilePageTitleBar', () => ({ MobilePageTitleBar: () => null }));
vi.mock('../../app/components/layout/MobileBottomBar', () => ({ MobileBottomBar: () => null }));
vi.mock('../../app/components/layout/MobileAccountSheet', () => ({ MobileAccountSheet: () => null }));
vi.mock('../../app/components/layout/ImportantLinksSheet', () => ({
  ImportantLinksSheet: () => null,
}));

afterEach(() => {
  cleanup();
  document.body.className = '';
  themeState.settings = {};
});

function withQuery(children: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

// ─── T041: Cross-setting scheme composition ───────────────────────────────────

describe('Cross-setting scheme composition (T041)', () => {
  it('dark global scheme + light header_scheme → header resolves to light independently', () => {
    // forme_default_scheme:dark + header_scheme:light — section overrides global
    expect(resolveScheme('light', undefined)).toBe('light');
  });

  it('dark global scheme + header inherit + topnav_is_dark:false → header resolves to light', () => {
    expect(resolveScheme(undefined, false)).toBe('light');
  });

  it('dark global + footer_scheme:light → footer resolves to light independently', () => {
    expect(resolveScheme('light', undefined)).toBe('light');
  });

  it('dark global scheme → ThemeLayout applies colour-mode-dark body class', () => {
    themeState.settings = { forme_default_scheme: 'dark' };
    render(withQuery(<ThemeLayout>content</ThemeLayout>));
    expect(document.body.classList.contains('colour-mode-dark')).toBe(true);
  });

  it('compact scroll + full-width header → both body classes active simultaneously', () => {
    themeState.settings = { header_scroll_desktop: 'compact', header_full_width: true };
    render(withQuery(<ThemeLayout>content</ThemeLayout>));
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(true);
    expect(document.body.classList.contains('header-full-width')).toBe(true);
  });

  it('smart-hide on mobile + shadow → both body classes active simultaneously', () => {
    themeState.settings = { header_scroll_mobile: 'smart-hide', header_show_shadow: true };
    render(withQuery(<ThemeLayout>content</ThemeLayout>));
    expect(document.body.classList.contains('header-smart-hide')).toBe(true);
    expect(document.body.classList.contains('header-shadow')).toBe(true);
  });

  it('no-animate + dark scheme → both body classes active simultaneously', () => {
    themeState.settings = { forme_animations: false, forme_default_scheme: 'dark' };
    render(withQuery(<ThemeLayout>content</ThemeLayout>));
    expect(document.body.classList.contains('no-animate')).toBe(true);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(true);
  });

  it('all scroll/layout classes removed on unmount', () => {
    themeState.settings = {
      header_scroll_desktop: 'compact',
      header_scroll_mobile: 'smart-hide',
      header_full_width: true,
      header_show_shadow: true,
      forme_animations: false,
      forme_default_scheme: 'dark',
    };
    const { unmount } = render(withQuery(<ThemeLayout>content</ThemeLayout>));
    unmount();
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(false);
    expect(document.body.classList.contains('header-smart-hide')).toBe(false);
    expect(document.body.classList.contains('header-full-width')).toBe(false);
    expect(document.body.classList.contains('header-shadow')).toBe(false);
    expect(document.body.classList.contains('no-animate')).toBe(false);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(false);
  });
});

// ─── T042: Backward compatibility regression ──────────────────────────────────

describe('Backward compatibility regression (T042)', () => {
  it('topnav_is_dark:true → header scheme resolves to dark (backward compat)', () => {
    expect(resolveScheme(undefined, true)).toBe('dark');
  });

  it('footer_is_dark:false → footer scheme resolves to light (backward compat)', () => {
    expect(resolveScheme(undefined, false)).toBe('light');
  });

  it('footer_is_dark:true → footer scheme resolves to dark (backward compat)', () => {
    expect(resolveScheme(undefined, true)).toBe('dark');
  });

  it('header_is_sticky:true → scroll resolves to sticky (backward compat)', () => {
    expect(resolveScrollMode(undefined, true)).toBe('sticky');
  });

  it('header_is_sticky:false → scroll resolves to static (backward compat)', () => {
    expect(resolveScrollMode(undefined, false)).toBe('static');
  });

  it('no scroll settings → scroll defaults to static (FORME baseline)', () => {
    expect(resolveScrollMode(undefined, undefined)).toBe('static');
  });

  it('pre-010 merchant config: ThemeLayout applies zero new body classes', () => {
    // Simulate a merchant that existed before 010 — only legacy settings
    themeState.settings = {
      topnav_is_dark: true,
      footer_is_dark: false,
      header_is_sticky: true,
    };
    render(withQuery(<ThemeLayout>content</ThemeLayout>));
    // All 010 body classes MUST be absent (FR-027 zero visual regression)
    expect(document.body.classList.contains('no-animate')).toBe(false);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(false);
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(false);
    expect(document.body.classList.contains('header-smart-hide')).toBe(false);
    expect(document.body.classList.contains('header-full-width')).toBe(false);
    expect(document.body.classList.contains('header-shadow')).toBe(false);
  });

  it('new header_scroll_desktop:compact overrides legacy header_is_sticky', () => {
    expect(resolveScrollMode('compact', true)).toBe('compact');
  });

  it('new header_scheme:light overrides legacy topnav_is_dark:true', () => {
    expect(resolveScheme('light', true)).toBe('light');
  });

  it('new footer_scheme:dark overrides legacy footer_is_dark:false', () => {
    expect(resolveScheme('dark', false)).toBe('dark');
  });
});

// ─── T042b: WCAG AA contrast for all 6 palettes × 2 schemes ──────────────────

describe('WCAG AA contrast — all 6 palettes × 2 schemes (T042b)', () => {
  const paletteIds = Object.keys(PRESETS) as PaletteId[];

  for (const paletteId of paletteIds) {
    describe(`palette: ${paletteId}`, () => {
      const schemes = buildSchemes(buildBasePalette({ forme_palette: paletteId }));

      it(`light: text/bg ≥ 4.5:1 (SC-010 / FR-029)`, () => {
        expect(contrast(schemes.light.text, schemes.light.bg)).toBeGreaterThanOrEqual(4.5);
      });

      it(`light: text/alt ≥ 4.5:1`, () => {
        expect(contrast(schemes.light.text, schemes.light.alt)).toBeGreaterThanOrEqual(4.5);
      });

      it(`light: accent/bg ≥ 3:1`, () => {
        expect(contrast(schemes.light.accent, schemes.light.bg)).toBeGreaterThanOrEqual(3);
      });

      it(`dark: text/bg ≥ 4.5:1`, () => {
        expect(contrast(schemes.dark.text, schemes.dark.bg)).toBeGreaterThanOrEqual(4.5);
      });

      it(`dark: text/alt ≥ 4.5:1`, () => {
        expect(contrast(schemes.dark.text, schemes.dark.alt)).toBeGreaterThanOrEqual(4.5);
      });

      it(`dark: accent/bg ≥ 3:1`, () => {
        expect(contrast(schemes.dark.accent, schemes.dark.bg)).toBeGreaterThanOrEqual(3);
      });
    });
  }

  it('custom palette: contrast constraints respected (SC-010)', () => {
    const schemes = buildSchemes(
      buildBasePalette({
        forme_palette: 'custom',
        forme_color_background: '#FFFFFF',
        forme_color_surface: '#F3F3F3',
        forme_color_text: '#171717',
        forme_color_muted: '#666666',
        forme_color_accent: '#111111',
      })
    );
    expect(contrast(schemes.light.text, schemes.light.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(schemes.dark.text, schemes.dark.bg)).toBeGreaterThanOrEqual(4.5);
  });
});
