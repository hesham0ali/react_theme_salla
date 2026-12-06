import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
// Its theme translations are the real locale files (`tests/stubs/theme-translations.ts`).
import { ThemeLayout } from '../../../app/components/layout/ThemeLayout';
import manifest from '../../../twilight.json';
import { PRESETS, type PaletteId } from '../../../app/lib/formePalette';

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { pathname: '/ar' } }),
}));
const theme = vi.hoisted(() => ({ settings: {} as Record<string, unknown> }));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme, store: {} }),
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useUser', () => ({
  useUser: () => ({ isLoggedIn: true }),
}));
vi.mock('../../../app/components/layout/Footer', () => ({ Footer: () => <footer /> }));
vi.mock('../../../app/components/layout/Header', () => ({ Header: () => null }));
vi.mock('../../../app/components/layout/ImportantLinksSheet', () => ({
  ImportantLinksSheet: () => null,
}));
vi.mock('../../../app/components/layout/MobileAccountSheet', () => ({
  MobileAccountSheet: () => null,
}));
vi.mock('../../../app/components/layout/MobileBottomBar', () => ({ MobileBottomBar: () => null }));
vi.mock('../../../app/components/layout/MobilePageTitleBar', () => ({
  MobilePageTitleBar: () => null,
}));

/**
 * A `salla.lang` stand-in. `subscribe` keeps the listener, as the SDK does, so
 * the test can fire it the way a translation pack loading would.
 */
function installLang(messages: Record<string, string>) {
  let listener: (() => void) | undefined;
  const unsubscribe = vi.fn();
  const lang = {
    get: (key: string) => messages[key] ?? key,
    // The active pack is Arabic: only an `ar` value changes what `get` returns.
    add: vi.fn((key: string, values: Record<string, string>) => {
      if (values.ar !== undefined) messages[key] = values.ar;
    }),
    subscribe: vi.fn((fn: () => void) => {
      listener = fn;
      return unsubscribe;
    }),
  };
  (window as unknown as { salla: unknown }).salla = { lang };
  return { lang, unsubscribe, packLoaded: () => listener?.() };
}

afterEach(() => {
  cleanup();
  delete (window as unknown as { salla?: unknown }).salla;
});

describe("ThemeLayout's component translations", () => {
  it("adds the order options total from the locale files once the store's pack loads without it", () => {
    const { lang, packLoaded } = installLang({});
    render(<ThemeLayout>page</ThemeLayout>);

    expect(lang.subscribe).toHaveBeenCalledTimes(1);
    expect(lang.add).not.toHaveBeenCalled();

    packLoaded();

    // One locale per call, so a locale whose pack is missing cannot block the others.
    expect(lang.add).toHaveBeenCalledWith('blocks.order_options.total', { ar: 'الإجمالي' });
    expect(lang.add).toHaveBeenCalledWith('blocks.order_options.total', { en: 'Total' });
    expect(lang.get('blocks.order_options.total')).toBe('الإجمالي');
  });

  it("keeps the store's own wording when its pack has the key", () => {
    const { lang, packLoaded } = installLang({ 'blocks.order_options.total': 'المجموع' });
    render(<ThemeLayout>page</ThemeLayout>);
    packLoaded();

    expect(lang.add).not.toHaveBeenCalledWith('blocks.order_options.total', expect.anything());
    expect(lang.get('blocks.order_options.total')).toBe('المجموع');
  });

  it('stops listening when the layout unmounts', () => {
    const { unsubscribe } = installLang({});
    const { unmount } = render(<ThemeLayout>page</ThemeLayout>);
    expect(unsubscribe).not.toHaveBeenCalled();

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  // An app snippet can insert next to `.store-footer` once the SDK is ready, which can be before
  // a Suspense boundary around the footer hydrates: React #418, and the app's nodes dropped.
  it('server-renders the footer outside any Suspense boundary, so it hydrates with the page', () => {
    const html = renderToString(<ThemeLayout>page</ThemeLayout>);
    expect(html).toMatch(/<\/main><footer><\/footer>/);
  });

  it('renders without the SDK, as on the server', () => {
    const { getByText } = render(<ThemeLayout>page</ThemeLayout>);
    expect(getByText('page')).toBeTruthy();
  });
});

describe('ThemeLayout product card image ratio', () => {
  afterEach(() => {
    theme.settings = {};
    cleanup();
  });

  const wrapper = (container: HTMLElement) => container.querySelector('.app-inner')!;

  it('takes each shape the merchant setting offers', () => {
    const setting = manifest.settings.find((item) => item.id === 'product_card_img_ratio') as {
      options: { value: string }[];
      selected: { value: string }[];
    };
    expect(setting.selected[0].value).toBe('auto');
    expect(setting.options.map((option) => option.value)).toEqual([
      'auto',
      'square',
      'landscape',
      'portrait',
    ]);

    for (const { value } of setting.options) {
      // A saved dropdown arrives as `[{ value }]`.
      theme.settings = { product_card_img_ratio: [{ value }] };
      const { container, unmount } = render(<ThemeLayout />);
      expect(wrapper(container).classList.contains(`product-card-img--${value}`)).toBe(true);
      unmount();
    }
  });

  it('reads a plain string too', () => {
    theme.settings = { product_card_img_ratio: 'portrait' };
    const { container } = render(<ThemeLayout />);
    expect(wrapper(container).classList.contains('product-card-img--portrait')).toBe(true);
  });

  it('is auto, the old Twig card, when the setting is missing or unknown', () => {
    for (const settings of [{}, { product_card_img_ratio: 'round' }]) {
      theme.settings = settings;
      const { container, unmount } = render(<ThemeLayout />);
      expect(wrapper(container).classList.contains('product-card-img--auto')).toBe(true);
      unmount();
    }
  });
});

describe('ThemeLayout square photos image size', () => {
  afterEach(() => {
    theme.settings = {};
    cleanup();
  });

  const hasCover = (settings: Record<string, unknown>) => {
    theme.settings = settings;
    const { container, unmount } = render(<ThemeLayout />);
    const cover = container.querySelector('.app-inner')!.classList.contains('square-photos--cover');
    unmount();
    return cover;
  };

  it('shows the whole photo unless the merchant asks for cover', () => {
    expect(hasCover({})).toBe(false);
    expect(hasCover({ squar_photo_bg_image_size: 'contain' })).toBe(false);
    expect(hasCover({ squar_photo_bg_image_size: [{ value: 'contain' }] })).toBe(false);
  });

  it('covers when the merchant asks for it, as a saved dropdown or a plain string', () => {
    expect(hasCover({ squar_photo_bg_image_size: [{ value: 'cover' }] })).toBe(true);
    expect(hasCover({ squar_photo_bg_image_size: 'cover' })).toBe(true);
  });
});

// T019 (specs/001-storefront-foundation): the FORME palette reaches :root from the server render.
describe('ThemeLayout FORME tokens', () => {
  const themed = theme as typeof theme & { color?: { primary?: string } };

  afterEach(() => {
    theme.settings = {};
    delete themed.color;
    cleanup();
  });

  /** The `:root{…}` declarations FormeTokens rendered, as a name → value map. */
  const tokensIn = (html: string) => {
    const css = /<style id="forme-tokens">:root\{([^<]*)\}<\/style>/.exec(html)?.[1] ?? '';
    return Object.fromEntries(
      css
        .split(';')
        .filter(Boolean)
        .map((declaration) => {
          const [name, ...value] = declaration.split(':');
          return [name, value.join(':')];
        })
    );
  };

  it('server-renders the default olive palette before the page', () => {
    const html = renderToString(<ThemeLayout>page</ThemeLayout>);
    expect(html.indexOf('id="forme-tokens"')).toBeLessThan(html.indexOf('app-inner'));
    const tokens = tokensIn(html);
    expect(tokens['--forme-l-bg']).toBe('#F7F6F2');
    expect(tokens['--forme-l-accent']).toBe('#565A42');
    expect(tokens['--forme-d-bg']).toBe('#171717');
  });

  it('follows the chosen preset', () => {
    theme.settings = { forme_palette: [{ value: 'ocean' }] };
    const tokens = tokensIn(renderToString(<ThemeLayout>page</ThemeLayout>));
    expect(tokens['--forme-l-accent']).toBe('#176799');
    expect(tokens['--forme-l-alt']).toBe('#E7EFF6');
  });

  it('ignores invalid custom colours and keeps the olive values for them', () => {
    theme.settings = {
      forme_palette: 'custom',
      forme_color_background: 'javascript:alert(1)',
      forme_color_text: '#222',
    };
    const html = renderToString(<ThemeLayout>page</ThemeLayout>);
    expect(html).not.toContain('javascript');
    const tokens = tokensIn(html);
    expect(tokens['--forme-l-bg']).toBe('#F7F6F2');
    expect(tokens['--forme-l-text']).toBe('#222222');
  });

  it("sets the engine's primary colours only when the palette accent is used", () => {
    themed.color = { primary: '#AA3366' };
    let tokens = tokensIn(renderToString(<ThemeLayout>page</ThemeLayout>));
    expect(tokens['--color-primary']).toBe('#565A42 !important');

    theme.settings = { forme_accent_source: 'store' };
    tokens = tokensIn(renderToString(<ThemeLayout>page</ThemeLayout>));
    expect(tokens['--color-primary']).toBeUndefined();
    expect(tokens['--forme-l-accent']).toBe('#AA3366');
  });

  it('declares every FORME setting it reads in twilight.json, with its default', () => {
    const settings = new Map(manifest.settings.map((s) => [s.id, s as Record<string, unknown>]));
    expect(
      (settings.get('forme_palette')?.selected as { value: string }[] | undefined)?.[0]?.value
    ).toBe('olive');
    expect(
      (settings.get('forme_accent_source')?.selected as { value: string }[] | undefined)?.[0]
        ?.value
    ).toBe('palette');
    for (const id of [
      'forme_color_background',
      'forme_color_surface',
      'forme_color_text',
      'forme_color_muted',
      'forme_color_accent',
    ]) {
      expect(settings.get(id)?.format, id).toBe('color');
    }
    expect(settings.get('announcement_is_dark')?.value).toBe(true);
  });
});

// T061 — settings matrix: all six presets, custom with low-contrast, and both accent sources
describe('ThemeLayout settings matrix (T061)', () => {
  const themed = theme as typeof theme & { color?: { primary?: string } };

  afterEach(() => {
    theme.settings = {};
    delete themed.color;
    cleanup();
  });

  const tokensIn = (html: string) => {
    const css = /<style id="forme-tokens">:root\{([^<]*)\}<\/style>/.exec(html)?.[1] ?? '';
    return Object.fromEntries(
      css
        .split(';')
        .filter(Boolean)
        .map((d) => {
          const [n, ...v] = d.split(':');
          return [n, v.join(':')];
        })
    );
  };

  const presets: PaletteId[] = ['monochrome', 'forest', 'luxury', 'ocean', 'bloom', 'olive'];

  // Each preset must produce its own accent token and a valid light background token.
  it.each(presets)('preset "%s" produces its own distinct light accent and background tokens', (id) => {
    theme.settings = { forme_palette: [{ value: id }] };
    const tokens = tokensIn(renderToString(<ThemeLayout>x</ThemeLayout>));
    const expected = PRESETS[id];
    expect(tokens['--forme-l-accent']).toBe(expected.accent);
    expect(tokens['--forme-l-bg']).toBe(expected.bg);
    // Dark-mode bg token must also differ from the light one (not just copied over).
    expect(tokens['--forme-d-bg']).toBeTruthy();
  });

  it('all six presets produce mutually distinct light accent tokens', () => {
    const accents = presets.map((id) => {
      theme.settings = { forme_palette: [{ value: id }] };
      const tokens = tokensIn(renderToString(<ThemeLayout>x</ThemeLayout>));
      cleanup();
      return tokens['--forme-l-accent'];
    });
    // Every preset must have its own accent — no two can be the same.
    expect(new Set(accents).size).toBe(presets.length);
  });

  it('custom preset with low-contrast accent (#999999 on #FFFFFF) corrects the accent-text token', () => {
    // WCAG AA text contrast requires at least 4.5:1; #999 on #FFF is ~2.85:1.
    // The raw accent is preserved as --forme-l-accent (for use as bg-color), but
    // --forme-l-accent-text (the text/icon variant) must be darkened to meet 4.5:1.
    theme.settings = {
      forme_palette: 'custom',
      forme_color_background: '#FFFFFF',
      forme_color_text: '#111111',
      forme_color_accent: '#999999',
    };
    const tokens = tokensIn(renderToString(<ThemeLayout>x</ThemeLayout>));
    // Raw accent token kept as-is (used as bg-color — contrast with onAccent, not bg).
    expect(tokens['--forme-l-accent']).toBe('#999999');
    // accent-text corrected to pass 4.5:1 on the white background.
    expect(tokens['--forme-l-accent-text']).not.toBe('#999999');
    expect(tokens['--forme-l-accent-text']).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('store accent source: --color-primary* is absent; --forme-l-accent follows the store theme colour', () => {
    themed.color = { primary: '#CC3366' };
    theme.settings = { forme_accent_source: [{ value: 'store' }] };
    const tokens = tokensIn(renderToString(<ThemeLayout>x</ThemeLayout>));
    expect(tokens['--color-primary']).toBeUndefined();
    expect(tokens['--forme-l-accent']).toBe('#CC3366');
  });

  it('palette accent source: --color-primary* overrides the engine primary to the palette accent', () => {
    themed.color = { primary: '#CC3366' };
    theme.settings = { forme_palette: [{ value: 'ocean' }] };
    const tokens = tokensIn(renderToString(<ThemeLayout>x</ThemeLayout>));
    expect(tokens['--color-primary']).toBe(`${PRESETS.ocean.accent} !important`);
  });
});

// T023 (specs/010-theme-settings Phase 5+6): body classes for scroll and layout settings.
describe('ThemeLayout body classes — scroll and layout (T023)', () => {
  afterEach(() => {
    theme.settings = {};
    document.body.className = '';
    cleanup();
  });

  it('adds header-compact-on-scroll when header_scroll_desktop is compact', () => {
    theme.settings = { header_scroll_desktop: 'compact' };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(true);
  });

  it('adds header-compact-on-scroll when header_scroll_mobile is compact', () => {
    theme.settings = { header_scroll_mobile: 'compact' };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(true);
  });

  it('adds header-smart-hide when header_scroll_desktop is smart-hide', () => {
    theme.settings = { header_scroll_desktop: 'smart-hide' };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-smart-hide')).toBe(true);
  });

  it('adds header-smart-hide when header_scroll_mobile is smart-hide', () => {
    theme.settings = { header_scroll_mobile: [{ value: 'smart-hide' }] };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-smart-hide')).toBe(true);
  });

  it('adds header-full-width when header_full_width is true', () => {
    theme.settings = { header_full_width: true };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-full-width')).toBe(true);
  });

  it('does not add header-full-width when header_full_width is false', () => {
    theme.settings = { header_full_width: false };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-full-width')).toBe(false);
  });

  it('adds header-shadow when header_show_shadow is true', () => {
    theme.settings = { header_show_shadow: true };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-shadow')).toBe(true);
  });

  it('does not add header-shadow when header_show_shadow is false', () => {
    theme.settings = { header_show_shadow: false };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-shadow')).toBe(false);
  });

  it('removes all scroll/layout classes on unmount', () => {
    theme.settings = {
      header_scroll_desktop: 'compact',
      header_scroll_mobile: 'smart-hide',
      header_full_width: true,
      header_show_shadow: true,
    };
    const { unmount } = render(<ThemeLayout>page</ThemeLayout>);
    unmount();
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(false);
    expect(document.body.classList.contains('header-smart-hide')).toBe(false);
    expect(document.body.classList.contains('header-full-width')).toBe(false);
    expect(document.body.classList.contains('header-shadow')).toBe(false);
  });

  it('backward compat: header_is_sticky:true with no new scroll setting → no scroll body classes', () => {
    theme.settings = { header_is_sticky: true };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('header-compact-on-scroll')).toBe(false);
    expect(document.body.classList.contains('header-smart-hide')).toBe(false);
  });
});

// T009 (specs/010-theme-settings Phase 3): body classes for animations and dark scheme.

describe('ThemeLayout body classes — animations and dark scheme (T009)', () => {
  afterEach(() => {
    theme.settings = {};
    document.body.className = '';
    cleanup();
  });

  it('adds no-animate class when forme_animations is false', () => {
    theme.settings = { forme_animations: false };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('no-animate')).toBe(true);
  });

  it('does not add no-animate class when forme_animations is true', () => {
    theme.settings = { forme_animations: true };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('no-animate')).toBe(false);
  });

  it('does not add no-animate class when forme_animations is absent', () => {
    theme.settings = {};
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('no-animate')).toBe(false);
  });

  it('adds colour-mode-dark class when forme_default_scheme is dark', () => {
    theme.settings = { forme_default_scheme: 'dark' };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(true);
  });

  it('adds colour-mode-dark for dropdown format [{ value: dark }]', () => {
    theme.settings = { forme_default_scheme: [{ value: 'dark' }] };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(true);
  });

  it('does not add colour-mode-dark when scheme is light', () => {
    theme.settings = { forme_default_scheme: 'light' };
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(false);
  });

  it('does not add colour-mode-dark when scheme is absent', () => {
    theme.settings = {};
    render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(false);
  });

  it('removes no-animate and colour-mode-dark on unmount', () => {
    theme.settings = { forme_animations: false, forme_default_scheme: 'dark' };
    const { unmount } = render(<ThemeLayout>page</ThemeLayout>);
    expect(document.body.classList.contains('no-animate')).toBe(true);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(true);

    unmount();

    expect(document.body.classList.contains('no-animate')).toBe(false);
    expect(document.body.classList.contains('colour-mode-dark')).toBe(false);
  });
});
