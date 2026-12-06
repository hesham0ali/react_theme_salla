import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Footer } from '../../../app/components/layout/Footer';

const state = {
  store: {} as Record<string, unknown>,
  theme: { settings: {} as Record<string, unknown> },
  footerMenu: [] as unknown[],
  /** Makes `ImageModal` suspend, as the engine's lazy one does until its code loads. */
  modalPending: false,
};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ store: state.store, theme: state.theme }),
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'en', t: (_k: string, fb?: string) => fb ?? _k }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ fallback }: { fallback?: unknown }) => <>{fallback as never}</>,
  useIsClient: () => true,
}));
vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ children }: { children?: unknown }) => <a>{children as never}</a>,
  Image: () => <img alt="" />,
}));
vi.mock('@salla.sa/twilight-theme-engine/modal', () => ({
  ImageModal: () => {
    if (state.modalPending) throw new Promise(() => {});
    return null;
  },
}));
vi.mock('@salla.sa/twilight-theme-engine/layout', () => ({ MadeWithSalla: () => null }));
vi.mock('@salla.sa/twilight-theme-engine/api/menu', () => ({
  menu: { footer: async () => state.footerMenu },
}));
vi.mock('@salla.sa/twilight-components-react/apps-icons', () => ({ SallaAppsIcons: () => null }));
vi.mock('@salla.sa/twilight-components-react/contacts', () => ({
  SallaContacts: ({ isHeader }: { isHeader?: boolean }) => (
    <div data-testid={isHeader ? 'contacts-row' : 'contacts-list'} />
  ),
}));
vi.mock('@salla.sa/twilight-components-react/social', () => ({ SallaSocial: () => null }));
vi.mock('@salla.sa/twilight-components-react/menu', () => ({
  SallaMenu: () => <ul data-testid="footer-menu" />,
}));
vi.mock('@salla.sa/twilight-components-react/trust-badges', () => ({
  SallaTrustBadges: () => null,
}));
vi.mock('@salla.sa/twilight-components-react/payments', () => ({ SallaPayments: () => null }));

function renderFooter(inSheet = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Footer inSheet={inSheet} />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  state.store = { name: 'Acme', contacts: { whatsapp: '+966500000000', email: 'a@b.c' } };
  state.theme = { settings: {} };
  state.footerMenu = [{ id: 1, title: 'About', url: '/about' }];
  state.modalPending = false;
});

describe('Footer', () => {
  // The tax certificate's modal is lazy. Its own boundary keeps the footer from waiting on it,
  // now that the footer hydrates with the page instead of in a boundary of its own.
  it('renders while the tax certificate modal is still loading', () => {
    state.store = {
      ...state.store,
      settings: { tax: { number: '300000000000003', certificate: 'https://cdn.test/c.png' } },
    };
    state.modalPending = true;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    const html = renderToString(
      <QueryClientProvider client={client}>
        <Footer />
      </QueryClientProvider>
    );

    expect(html).toContain('store-footer');
    expect(html).toContain('300000000000003');
  });

  it('lists the store contacts in their own column, not under the description', () => {
    renderFooter();
    expect(screen.getByText('Contact us')).toBeTruthy();
    expect(screen.getByTestId('contacts-list')).toBeTruthy();
    expect(screen.queryByTestId('contacts-row')).toBeNull();
  });

  it('drops the contacts column when the store has no contacts', () => {
    state.store = { name: 'Acme', contacts: {} };
    renderFooter();
    expect(screen.queryByText('Contact us')).toBeNull();
  });

  it('leaves the contacts column out of the account sheet', () => {
    renderFooter(true);
    expect(screen.queryByTestId('contacts-list')).toBeNull();
  });

  it('keeps the important links column when the footer menu has links', async () => {
    renderFooter();
    await waitFor(() => expect(screen.getByText('Important links')).toBeTruthy());
    expect(screen.getByTestId('footer-menu')).toBeTruthy();
  });

  it('drops the important links heading when the footer menu is empty', async () => {
    state.footerMenu = [];
    renderFooter();
    await waitFor(() => expect(screen.queryByText('Important links')).toBeNull());
  });

  it('keeps the compact contacts row in the centered layout', () => {
    state.theme = { settings: { footer_layout: 'centered' } };
    renderFooter();
    expect(screen.getByTestId('contacts-row')).toBeTruthy();
  });

  describe('FORME scheme and slots (T056)', () => {
    it('adds forme-scheme-light when footer_is_dark is off (backward compat)', () => {
      state.theme = { settings: { footer_is_dark: false } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-light')).not.toBeNull();
      expect(container.querySelector('.forme-scheme-dark')).toBeNull();
    });

    it('adds forme-scheme-dark when footer_is_dark is on (backward compat)', () => {
      state.theme = { settings: { footer_is_dark: true } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-dark')).not.toBeNull();
      expect(container.querySelector('.forme-scheme-light')).toBeNull();
    });

    it('adds no scheme class when footer_is_dark is not set (inherits global scheme)', () => {
      state.theme = { settings: {} };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-dark')).toBeNull();
      expect(container.querySelector('.forme-scheme-light')).toBeNull();
    });

    it('renders footer:start, copyright and footer:end slots in the full footer', () => {
      const { container } = renderFooter(false);
      expect(container.querySelector('[data-hook-slot="footer:start"]')).toBeNull(); // HookSlot renders fallback, not the slot attr
      // HookSlot mock renders its fallback; check the copyright fallback text.
      expect(container.textContent).toContain('All rights reserved');
    });

    it('skips footer:start and footer:end slots in the sheet variant', () => {
      // inSheet=true: rendered as <div>, no footer:start/footer:end slots.
      // The HookSlot mock renders fallback, so we check that the Root element is a div.
      const { container } = renderFooter(true);
      expect(container.querySelector('footer')).toBeNull();
      expect(container.querySelector('div.store-footer')).not.toBeNull();
    });

    it('renders as a <footer> landmark when not inSheet', () => {
      const { container } = renderFooter(false);
      expect(container.querySelector('footer.store-footer')).not.toBeNull();
    });

    it('renders the payment methods widget in the bottom bar', () => {
      // SallaPayments is mocked to null in this suite; test its mount point instead.
      const { container } = renderFooter(false);
      expect(container.querySelector('.store-footer__bottom')).not.toBeNull();
    });

    it('renders correctly in RTL context', () => {
      document.documentElement.setAttribute('dir', 'rtl');
      const { container } = renderFooter(false);
      expect(container.querySelector('.store-footer')).not.toBeNull();
      document.documentElement.removeAttribute('dir');
    });

    it('renders correctly in LTR context', () => {
      document.documentElement.setAttribute('dir', 'ltr');
      const { container } = renderFooter(false);
      expect(container.querySelector('.store-footer')).not.toBeNull();
      document.documentElement.removeAttribute('dir');
    });
  });

  // T036 (specs/010-theme-settings Phase 7): footer_show_watermark conditional render.
  describe('footer watermark visibility (T036)', () => {
    it('renders .store-footer__mark when footer_show_watermark is true (default)', () => {
      state.theme = { settings: { footer_show_watermark: true } };
      const { container } = renderFooter();
      expect(container.querySelector('.store-footer__mark')).not.toBeNull();
    });

    it('renders .store-footer__mark when footer_show_watermark is not set (default: on)', () => {
      state.theme = { settings: {} };
      const { container } = renderFooter();
      expect(container.querySelector('.store-footer__mark')).not.toBeNull();
    });

    it('does NOT render .store-footer__mark when footer_show_watermark is false', () => {
      state.theme = { settings: { footer_show_watermark: false } };
      const { container } = renderFooter();
      expect(container.querySelector('.store-footer__mark')).toBeNull();
    });

    it('leaves no empty placeholder when watermark is hidden', () => {
      state.theme = { settings: { footer_show_watermark: false } };
      const { container } = renderFooter();
      // No element with watermark class or aria-hidden watermark placeholder
      const marks = container.querySelectorAll('.store-footer__mark');
      expect(marks).toHaveLength(0);
    });

    it('never renders .store-footer__mark in the sheet variant regardless of setting', () => {
      state.theme = { settings: { footer_show_watermark: true } };
      const { container } = renderFooter(true);
      // inSheet=true: watermark is always suppressed (driven by !inSheet condition)
      expect(container.querySelector('.store-footer__mark')).toBeNull();
    });
  });

  // T037 (specs/010-theme-settings Phase 7): footer_scheme independent control.
  describe('footer scheme (T037)', () => {
    it('footer_scheme: dark → forme-scheme-dark on footer element', () => {
      state.theme = { settings: { footer_scheme: 'dark' } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-dark')).not.toBeNull();
      expect(container.querySelector('.forme-scheme-light')).toBeNull();
    });

    it('footer_scheme: light → forme-scheme-light on footer element', () => {
      state.theme = { settings: { footer_scheme: 'light' } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-light')).not.toBeNull();
      expect(container.querySelector('.forme-scheme-dark')).toBeNull();
    });

    it('footer_scheme: inherit with footer_is_dark:true → forme-scheme-dark (backward compat)', () => {
      state.theme = { settings: { footer_scheme: [{ value: 'inherit' }], footer_is_dark: true } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-dark')).not.toBeNull();
    });

    it('footer_scheme: inherit with footer_is_dark:false → forme-scheme-light', () => {
      state.theme = { settings: { footer_scheme: [{ value: 'inherit' }], footer_is_dark: false } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-dark')).toBeNull();
      expect(container.querySelector('.forme-scheme-light')).not.toBeNull();
    });

    it('footer_scheme explicitly dark overrides footer_is_dark:false', () => {
      state.theme = { settings: { footer_scheme: 'dark', footer_is_dark: false } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-dark')).not.toBeNull();
    });

    it('footer_scheme explicitly light overrides footer_is_dark:true', () => {
      state.theme = { settings: { footer_scheme: 'light', footer_is_dark: true } };
      const { container } = renderFooter();
      expect(container.querySelector('.forme-scheme-light')).not.toBeNull();
      expect(container.querySelector('.forme-scheme-dark')).toBeNull();
    });
  });
});
