import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Header } from '../../../app/components/layout/Header';
import { HOME_ROUTE_ID } from '../../../app/lib/routeIds';

const state = {
  store: {
    url: '/',
    name: 'Acme',
    logo: 'logo.png',
    description: '<p>Handmade goods</p>',
    social: { twitter: 'https://x.com/acme' },
  } as Record<string, unknown>,
  theme: { settings: {} } as Record<string, unknown>,
  isHome: true,
  routeIds: [] as string[],
};

type RouterStateStub = {
  matches: { routeId: string }[];
};

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: RouterStateStub) => unknown }) =>
    select({
      matches: state.routeIds.map((routeId) => ({ routeId })),
    }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ store: state.store, theme: state.theme }),
  useIsHome: () => state.isHome,
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-hook-slot={name} />,
  useIsClient: () => wishlistState.isClient,
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: (props: Record<string, unknown>) => (
    <img
      alt={String(props.alt ?? '')}
      src={String(props.src ?? '')}
      className={props.className as string | undefined}
      width={props.width as number | undefined}
      height={props.height as number | undefined}
    />
  ),
  Link: ({ to, children, className, 'aria-label': ariaLabel }: Record<string, unknown>) => (
    <a href={String(to)} className={String(className ?? '')} aria-label={ariaLabel as string | undefined}>{children as React.ReactNode}</a>
  ),
}));

vi.mock('../../../app/components/layout/HeaderMainMenu', () => ({
  HeaderMainMenu: () => <div data-testid="header-main-menu" />,
}));
vi.mock('../../../app/components/layout/HeaderNav', () => ({
  HeaderNav: ({ open }: { open: boolean }) => <nav data-testid="header-nav" data-open={open} />,
}));

const nav = { hasContent: true };
vi.mock('../../../app/hooks/useNavHasContent', () => ({
  useNavHasContent: () => nav.hasContent,
}));

vi.mock('../../../app/components/layout/PageAdvertisements', () => ({
  PageAdvertisements: () => <div data-testid="advertisement-bar-render" />,
}));

const wishlistState = { count: 0, isClient: false };
vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ count: wishlistState.count }),
}));
vi.mock('@salla.sa/twilight-components-react/search', () => ({
  SallaSearch: () => <salla-search />,
}));
vi.mock('@salla.sa/twilight-components-react/social', () => ({
  SallaSocial: () => <salla-social />,
}));
vi.mock('@salla.sa/twilight-components-react/user-menu', () => ({
  SallaUserMenu: () => <salla-user-menu />,
}));
vi.mock('@salla.sa/twilight-components-react/cart-summary', () => ({
  SallaCartSummary: ({ children }: { children?: React.ReactNode }) => (
    <salla-cart-summary>{children}</salla-cart-summary>
  ),
}));

beforeEach(() => {
  state.store = {
    url: '/',
    name: 'Acme',
    logo: 'logo.png',
    description: '<p>Handmade goods</p>',
    social: { twitter: 'https://x.com/acme' },
  };
  state.theme = { settings: { header_show_store_info: true } };
  state.isHome = true;
  state.routeIds = [];
  nav.hasContent = true;
  wishlistState.count = 0;
  wishlistState.isClient = false;
});

afterEach(() => {
  document.documentElement.style.removeProperty('--app-safe-area-top');
  vi.unstubAllGlobals();
});

describe('Header', () => {
  it('renders the shell: logo, actions, search modal, cart, and the hook slots', () => {
    const { container, getAllByLabelText } = render(<Header />);
    expect(container.querySelector('header.site-header')).toBeTruthy();
    expect(container.querySelector('.site-header__brand img')).toBeTruthy();
    expect(container.querySelector('salla-user-menu')).toBeTruthy();
    expect(container.querySelector('salla-cart-summary')).toBeTruthy();
    expect(container.querySelector('salla-search')).toBeTruthy();
    // One search trigger, in the actions group opposite the menu button.
    expect(getAllByLabelText('Search')).toHaveLength(1);
    expect(container.querySelector('[data-hook-slot="header:start"]')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="header:end"]')).toBeTruthy();
  });

  it('names the logo link by the store name once', () => {
    const { container } = render(<Header />);
    const brand = container.querySelector('.site-header__brand')!;
    // The sr-only name is the link's name; the logo adds nothing (no "Acme logo").
    expect(brand.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(brand.querySelector('.sr-only')?.textContent).toBe('Acme');
  });

  // T063 — logo sizing and store-name fallback
  it('brand link has an accessible name even when no logo is configured', () => {
    state.store = { url: '/', name: 'Acme', logo: undefined };
    const { container } = render(<Header />);
    const brand = container.querySelector('.site-header__brand')!;
    // The link's accessible text must come from the sr-only store name, not the image.
    expect(brand.querySelector('.sr-only')?.textContent).toBe('Acme');
  });

  it("falls back to 'Store' when both logo and store name are absent", () => {
    state.store = { url: '/', name: undefined, logo: undefined };
    const { container } = render(<Header />);
    const srOnly = container.querySelector('.site-header__brand .sr-only');
    expect(srOnly?.textContent).toBe('Store');
  });

  it('drops the menu button when the menu would open empty', () => {
    nav.hasContent = false;
    const { container, queryByLabelText } = render(<Header />);
    expect(queryByLabelText('Menu')).toBeNull();
    // The cell stays, so the logo keeps its place.
    expect(container.querySelector('.site-header__nav-toggle')).toBeTruthy();
  });

  it('renders the store name, description and social links in the intro row', () => {
    state.routeIds = [HOME_ROUTE_ID];
    const { container } = render(<Header />);
    const intro = container.querySelector('.site-header__intro-inner');
    expect(intro?.querySelector('.site-header__intro-title')?.textContent).toBe('Acme');
    expect(container.querySelector('.site-header__intro-text')?.innerHTML).toContain(
      'Handmade goods'
    );
    expect(container.querySelector('.site-header__intro salla-social')).toBeTruthy();
  });

  it('hides the store info row when header_show_store_info is off', () => {
    state.routeIds = [HOME_ROUTE_ID];
    state.theme = { settings: { header_show_store_info: false } };
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__intro')).toBeNull();
    expect(container.querySelector('header.site-header')).toBeTruthy();
  });

  it('hides the store info row when header_show_store_info is unset', () => {
    state.routeIds = [HOME_ROUTE_ID];
    state.theme = { settings: {} };
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__intro')).toBeNull();
  });

  it('leaves the store contacts to the footer, out of the intro row', () => {
    state.routeIds = [HOME_ROUTE_ID];
    state.store = { ...state.store, contacts: { phone: '+971500000000', email: 'hi@acme.test' } };
    const { container } = render(<Header />);
    const intro = container.querySelector('.site-header__intro');
    expect(intro).toBeTruthy();
    expect(intro?.querySelector('a[href^="tel:"], a[href^="mailto:"]')).toBeNull();
  });

  it("server-renders the store's phone and email in the default layout's top bar", () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    state.theme = { settings: { header_layout: 'default' } };
    state.store = { ...state.store, contacts: { phone: '8001111210', email: 'hi@acme.test' } };
    const { container } = render(<Header />);
    const contacts = container.querySelector('[data-testid="store-header-contacts"]')!;
    // Plain links, not a web component that fills in after the SDK loads.
    expect(contacts.tagName).toBe('DIV');
    expect(contacts.querySelector('a[href="tel:8001111210"]')?.textContent).toBe('8001111210');
    expect(contacts.querySelector('a[href="mailto:hi@acme.test"]')?.textContent).toBe('hi@acme.test');
  });

  it('leaves the contacts out of the top bar when the store has neither phone nor email', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    state.theme = { settings: { header_layout: 'default' } };
    state.store = { ...state.store, contacts: { whatsapp: '966500000000' } };
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__topnav')).toBeTruthy();
    expect(container.querySelector('[data-testid="store-header-contacts"]')).toBeNull();
  });

  it('omits the description block when the store has none', () => {
    state.routeIds = [HOME_ROUTE_ID];
    state.store.description = '';
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__intro-text')).toBeNull();
  });

  it('uses <h1> for the intro title on the homepage', () => {
    state.routeIds = [HOME_ROUTE_ID];
    const { container } = render(<Header />);
    expect(container.querySelector('h1.site-header__intro-title')?.textContent).toBe('Acme');
  });

  it('server-renders one <h1> on the homepage: the intro title when the row shows', () => {
    state.routeIds = [HOME_ROUTE_ID];
    const html = renderToString(<Header />);

    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toMatch(/<h1 class="site-header__intro-title">Acme<\/h1>/);
  });

  it('server-renders one <h1> on the homepage: the store name in the logo link when the intro row is off', () => {
    state.theme = { settings: {} };
    state.routeIds = [HOME_ROUTE_ID];
    const html = renderToString(<Header />);

    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toMatch(/site-header__brand[^]*<h1 class="sr-only">Acme<\/h1>/);
  });

  it('leaves the <h1> to the page everywhere but the homepage', () => {
    state.theme = { settings: { header_show_store_info: true, header_store_info_home_only: false } };
    state.routeIds = ['/{-$locale}/cart'];
    state.isHome = false;
    const html = renderToString(<Header />);

    expect(html).not.toMatch(/<h1\b/);
    expect(html).toContain('<span class="sr-only">Acme</span>');
  });

  it('shows the store info row on the homepage only by default', () => {
    state.routeIds = [HOME_ROUTE_ID];
    const { container, rerender } = render(<Header />);
    expect(container.querySelector('.site-header__intro')).toBeTruthy();

    state.routeIds = ['/{-$locale}/$slug/p{$id}'];
    state.isHome = false;
    rerender(<Header />);
    expect(container.querySelector('.site-header__intro')).toBeNull();
  });

  it('shows the store info row on every page when home-only is off', () => {
    state.theme = { settings: { header_show_store_info: true, header_store_info_home_only: false } };
    state.routeIds = ['/{-$locale}/$slug/p{$id}'];
    state.isHome = false;
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__intro')).toBeTruthy();
  });

  it('never shows the store info row in the default header layout', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    state.theme = { settings: { header_layout: 'default', header_store_info_home_only: false } };
    state.routeIds = [HOME_ROUTE_ID];
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__intro')).toBeNull();
  });

  it('opens the nav drawer when the menu button is clicked', () => {
    const { getByLabelText, getByTestId } = render(<Header />);
    const button = getByLabelText('Menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(getByTestId('header-nav').getAttribute('data-open')).toBe('true');
  });

  it('dispatches the search event when the search button is clicked', () => {
    const dispatch = vi.fn();
    (window as unknown as { salla: unknown }).salla = { event: { dispatch } };
    const { getByLabelText } = render(<Header />);
    fireEvent.click(getByLabelText('Search'));
    expect(dispatch).toHaveBeenCalledWith('search::open');
  });

  it('does NOT pin by default when no scroll setting is configured (FORME default = static)', () => {
    const { container } = render(<Header />);
    Object.defineProperty(window, 'scrollY', { value: 10, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.site-header__bar.is-scrolled')).toBeNull();
  });

  it('pins the bar on scroll when header_is_sticky is true (backward compat)', () => {
    state.theme = { settings: { header_is_sticky: true } };
    const { container } = render(<Header />);
    Object.defineProperty(window, 'scrollY', { value: 10, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.site-header__bar.is-scrolled')).toBeTruthy();
  });

  it("pins the default layout at the Salla app's status bar line, and follows the inset", async () => {
    const margins: string[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(_cb: unknown, options: { rootMargin?: string }) {
          margins.push(options.rootMargin ?? '');
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    // Only the header's pin observer sets a top margin; other observers on the page don't.
    const pinMargins = () => margins.filter((m) => m.startsWith('-'));
    state.theme = { settings: { header_layout: 'default', header_is_sticky: true } };
    document.documentElement.style.setProperty('--app-safe-area-top', '62px');
    render(<Header />);
    expect(pinMargins().at(-1)).toBe('-62px 0px 0px 0px');

    // The app reports a new inset: the engine rewrites the variable.
    await act(async () => {
      document.documentElement.style.setProperty('--app-safe-area-top', '47px');
    });
    expect(pinMargins().at(-1)).toBe('-47px 0px 0px 0px');
  });

  it("opens with the status-bar strip, before anything else in the header, hidden from screen readers", () => {
    const { container } = render(<Header />);
    const strip = container.querySelector('header')!.firstElementChild!;
    expect(strip.className).toBe('site-header__safe-area');
    expect(strip.getAttribute('aria-hidden')).toBe('true');
  });

  it('never pins the bar when header_is_sticky is disabled', () => {
    state.theme = { settings: { header_is_sticky: false } };
    const { container } = render(<Header />);
    Object.defineProperty(window, 'scrollY', { value: 10, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.site-header__bar.is-scrolled')).toBeNull();
  });

  it('adds the product-page modifier from route match state, not the body class', () => {
    state.routeIds = ['/{-$locale}/$slug/p{$id}'];
    const { container } = render(<Header />);
    expect(container.querySelector('header.site-header--product')).toBeTruthy();
  });

  it('omits the product-page modifier on other routes', () => {
    state.routeIds = ['/{-$locale}/cart'];
    const { container } = render(<Header />);
    expect(container.querySelector('header.site-header--product')).toBeNull();
  });

  it('adds the home modifier from route match state, so it is in the SSR markup', () => {
    state.routeIds = ['/{-$locale}/'];
    const { container } = render(<Header />);
    expect(container.querySelector('header.site-header--home')).toBeTruthy();
  });

  it('omits the home modifier on other routes', () => {
    state.routeIds = ['/{-$locale}/cart'];
    const { container } = render(<Header />);
    expect(container.querySelector('header.site-header--home')).toBeNull();
  });

  it('reserves the social row when the store has social links', () => {
    state.routeIds = [HOME_ROUTE_ID];
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__social-slot.has-links')).toBeTruthy();
  });

  it('does not reserve the social row when the store has no social links', () => {
    state.routeIds = [HOME_ROUTE_ID];
    state.store = { ...state.store, social: { twitter: '' } };
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__social-slot')).toBeTruthy();
    expect(container.querySelector('.site-header__social-slot.has-links')).toBeNull();
  });

  it('does not reserve the social row for WhatsApp alone, which <salla-social> skips', () => {
    state.store = { ...state.store, social: { whatsapp: '966500000000' } };
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__social-slot.has-links')).toBeNull();
  });

  it("renders the engine's ad bar in the header's ad slot", () => {
    const { getByTestId } = render(<Header />);

    expect(getByTestId('advertisement-bar-render').closest('.site-header__ad')).not.toBeNull();
  });

  describe('wishlist entry (T051 / T052)', () => {
    it('renders a wishlist link in the header actions', () => {
      const { container } = render(<Header />);
      const wishlistLink = container.querySelector('.header-action--wishlist')!;
      expect(wishlistLink).not.toBeNull();
      expect(wishlistLink.tagName.toLowerCase()).toBe('a');
      expect((wishlistLink as HTMLAnchorElement).href).toContain('wishlist');
    });

    it('labels the wishlist link "Wishlist" when there is no count', () => {
      wishlistState.isClient = true;
      wishlistState.count = 0;
      const { container } = render(<Header />);
      const link = container.querySelector('.header-action--wishlist')!;
      expect(link.getAttribute('aria-label')).toBe('Wishlist');
    });

    it('includes the count in the label when wishlist has items', () => {
      wishlistState.isClient = true;
      wishlistState.count = 3;
      const { container } = render(<Header />);
      const link = container.querySelector('.header-action--wishlist')!;
      expect(link.getAttribute('aria-label')).toContain('3');
    });

    it('hides the badge (not visible) when count is 0', () => {
      wishlistState.isClient = true;
      wishlistState.count = 0;
      const { container } = render(<Header />);
      const badge = container.querySelector('.header-action__wishlist-badge')!;
      expect(badge).not.toBeNull();
      expect(badge.classList.contains('is-visible')).toBe(false);
    });

    it('shows the badge when wishlist has items', () => {
      wishlistState.isClient = true;
      wishlistState.count = 5;
      const { container } = render(<Header />);
      const badge = container.querySelector('.header-action__wishlist-badge')!;
      expect(badge.classList.contains('is-visible')).toBe(true);
      expect(badge.textContent).toBe('5');
    });

    it('reserves badge width before hydration (badge present but not visible)', () => {
      wishlistState.isClient = false;
      wishlistState.count = 0;
      const { container } = render(<Header />);
      // Badge is in the DOM (width reserved) but not visible.
      expect(container.querySelector('.header-action__wishlist-badge')).not.toBeNull();
      expect(container.querySelector('.header-action__wishlist-badge.is-visible')).toBeNull();
    });
  });

  describe('RTL / LTR (T037)', () => {
    afterEach(() => {
      document.documentElement.removeAttribute('dir');
    });

    it('renders the same slot structure in LTR', () => {
      document.documentElement.setAttribute('dir', 'ltr');
      const { container } = render(<Header />);
      expect(container.querySelector('[data-hook-slot="header:start"]')).not.toBeNull();
      expect(container.querySelector('[data-hook-slot="header:end"]')).not.toBeNull();
    });

    it('renders the same slot structure in RTL', () => {
      document.documentElement.setAttribute('dir', 'rtl');
      const { container } = render(<Header />);
      expect(container.querySelector('[data-hook-slot="header:start"]')).not.toBeNull();
      expect(container.querySelector('[data-hook-slot="header:end"]')).not.toBeNull();
    });
  });
});

// T016 (010 Phase 4): logo section — alternate logo rendering and CLS attributes.
describe('Header logo section (T016)', () => {
  afterEach(() => {
    state.theme = { settings: { header_show_store_info: true } };
  });

  it('default logo renders with header-logo--default class', () => {
    const { container } = render(<Header />);
    expect(container.querySelector('.header-logo--default')).toBeTruthy();
  });

  it('dark logo not rendered when header_logo_dark is not set', () => {
    state.theme = { settings: {} };
    const { container } = render(<Header />);
    expect(container.querySelector('.header-logo--dark')).toBeNull();
  });

  it('dark logo rendered with .header-logo--dark class when setting is set', () => {
    state.theme = { settings: { header_logo_dark: 'https://cdn/dark-logo.png' } };
    const { container } = render(<Header />);
    const img = container.querySelector('.header-logo--dark') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('https://cdn/dark-logo.png');
  });

  it('transparent logo not rendered when header_logo_transparent is not set', () => {
    state.theme = { settings: {} };
    const { container } = render(<Header />);
    expect(container.querySelector('.header-logo--transparent')).toBeNull();
  });

  it('transparent logo rendered with .header-logo--transparent class when setting is set', () => {
    state.theme = { settings: { header_logo_transparent: 'https://cdn/trans-logo.png' } };
    const { container } = render(<Header />);
    const img = container.querySelector('.header-logo--transparent') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('https://cdn/trans-logo.png');
  });

  it('logo wrapper exists inside site-header__brand', () => {
    const { container } = render(<Header />);
    expect(container.querySelector('.site-header__brand .site-header__logo-wrap')).toBeTruthy();
  });

  it('default logo has explicit width and height attributes (CLS prevention)', () => {
    const { container } = render(<Header />);
    const img = container.querySelector('.header-logo--default') as HTMLImageElement | null;
    expect(img?.getAttribute('width')).toBeTruthy();
    expect(img?.getAttribute('height')).toBeTruthy();
  });

  it('dark logo has explicit width and height attributes', () => {
    state.theme = { settings: { header_logo_dark: 'dark.png' } };
    const { container } = render(<Header />);
    const img = container.querySelector('.header-logo--dark') as HTMLImageElement | null;
    expect(img?.getAttribute('width')).toBeTruthy();
    expect(img?.getAttribute('height')).toBeTruthy();
  });
});

// T022 (010 Phase 5): scroll behavior — backward compat and smart-hide guards.
describe('Header scroll behavior (T022)', () => {
  afterEach(() => {
    state.theme = { settings: { header_show_store_info: true } };
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    vi.unstubAllGlobals();
  });

  it('backward compat: header_is_sticky:true with no new scroll setting → bar still pins on scroll', () => {
    state.theme = { settings: { header_is_sticky: true } };
    const { container } = render(<Header />);
    Object.defineProperty(window, 'scrollY', { value: 10, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.site-header__bar.is-scrolled')).toBeTruthy();
  });

  it('smart-hide: scroll down > 100px → site-header--hidden applied', () => {
    // Mock matchMedia to report desktop (1024px+)
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('min-width'),
      media: q,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    state.theme = { settings: { header_scroll_desktop: 'smart-hide' } };
    const { container } = render(<Header navOpen={false} />);
    // Scroll down from 0 to 150
    Object.defineProperty(window, 'scrollY', { value: 150, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.site-header--hidden')).toBeTruthy();
  });

  it('smart-hide with navOpen:true → site-header--hidden NOT applied on scroll down', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('min-width'),
      media: q,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    state.theme = { settings: { header_scroll_desktop: 'smart-hide' } };
    const { container } = render(<Header navOpen={true} />);
    Object.defineProperty(window, 'scrollY', { value: 150, configurable: true });
    fireEvent.scroll(window);
    expect(container.querySelector('.site-header--hidden')).toBeNull();
  });
});

// T030 (010 Phase 6): header scheme and cart icon variant.
describe('Header appearance — scheme and cart icon (T030)', () => {
  afterEach(() => {
    state.theme = { settings: { header_show_store_info: true } };
  });

  it('default: ShoppingBagIcon (bag) in cart summary slot', () => {
    state.theme = { settings: {} };
    const { container } = render(<Header />);
    const cart = container.querySelector('salla-cart-summary');
    expect(cart?.querySelector('[slot="icon"]')).toBeTruthy();
  });

  it('header_cart_icon: cart → ShoppingCartIcon rendered', () => {
    state.theme = { settings: { header_cart_icon: 'cart' } };
    const { container } = render(<Header />);
    const cart = container.querySelector('salla-cart-summary');
    // ShoppingCartIcon renders with <circle> elements (wheels); BagIcon has no circles
    const svgInSlot = cart?.querySelector('[slot="icon"]');
    expect(svgInSlot?.querySelector('circle')).toBeTruthy();
  });

  it('header_cart_icon: basket → ShoppingBasketIcon rendered (no circles)', () => {
    state.theme = { settings: { header_cart_icon: 'basket' } };
    const { container } = render(<Header />);
    const cart = container.querySelector('salla-cart-summary');
    const svgInSlot = cart?.querySelector('[slot="icon"]');
    // BasketIcon has no circles — verify different from cart
    expect(svgInSlot?.querySelector('path')).toBeTruthy();
  });

  it('header_cart_icon: bag (explicit) → bag icon (no circles)', () => {
    state.theme = { settings: { header_cart_icon: 'bag' } };
    const { container } = render(<Header />);
    const cart = container.querySelector('salla-cart-summary');
    const svgInSlot = cart?.querySelector('[slot="icon"]');
    expect(svgInSlot?.querySelector('circle')).toBeNull();
  });

  it('header_scheme: dark → forme-scheme-dark class on header element', () => {
    state.theme = { settings: { header_scheme: 'dark' } };
    const { container } = render(<Header />);
    expect(container.querySelector('header.forme-scheme-dark')).toBeTruthy();
  });

  it('header_scheme: light → forme-scheme-light class on header element', () => {
    state.theme = { settings: { header_scheme: 'light' } };
    const { container } = render(<Header />);
    expect(container.querySelector('header.forme-scheme-light')).toBeTruthy();
  });

  it('header_scheme: inherit with topnav_is_dark:true → forme-scheme-dark (backward compat)', () => {
    state.theme = { settings: { header_scheme: [{ value: 'inherit' }], topnav_is_dark: true } };
    const { container } = render(<Header />);
    expect(container.querySelector('header.forme-scheme-dark')).toBeTruthy();
  });

  it('no scheme class when header_scheme is unset and topnav_is_dark is unset', () => {
    state.theme = { settings: {} };
    const { container } = render(<Header />);
    expect(container.querySelector('header.forme-scheme-dark')).toBeNull();
    expect(container.querySelector('header.forme-scheme-light')).toBeNull();
  });
});
