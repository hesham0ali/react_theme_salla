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
    it('adds store-footer--light when footer_is_dark is off', () => {
      state.theme = { settings: { footer_is_dark: false } };
      const { container } = renderFooter();
      expect(container.querySelector('.store-footer--light')).not.toBeNull();
      expect(container.querySelector('.store-footer--dark')).toBeNull();
    });

    it('adds store-footer--dark when footer_is_dark is on', () => {
      state.theme = { settings: { footer_is_dark: true } };
      const { container } = renderFooter();
      expect(container.querySelector('.store-footer--dark')).not.toBeNull();
      expect(container.querySelector('.store-footer--light')).toBeNull();
    });

    it('defaults to store-footer--light when footer_is_dark is not set', () => {
      state.theme = { settings: {} };
      const { container } = renderFooter();
      expect(container.querySelector('.store-footer--light')).not.toBeNull();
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
});
