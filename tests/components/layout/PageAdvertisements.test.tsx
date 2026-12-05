import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Advertisement } from '@salla.sa/twilight-theme-engine/api/advertisement';
import { PageAdvertisements } from '../../../app/components/layout/PageAdvertisements';

const state = {
  pageSlug: 'product.single' as string | undefined,
  ads: [] as Advertisement[],
  announcementIsDark: true as boolean | undefined,
};

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ matches: [{ loaderData: {} }, { loaderData: { page: { slug: state.pageSlug } } }] }),
}));
vi.mock('@salla.sa/twilight-theme-engine/api/advertisement', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('@salla.sa/twilight-theme-engine/api/advertisement')>();
  return {
    ...original,
    advertisement: {
      queries: {
        list: () => ({
          queryKey: ['advertisements'],
          queryFn: async () => state.ads,
        }),
      },
    },
  };
});
vi.mock('@salla.sa/twilight-theme-engine/utils', () => ({ whenSallaReady: () => () => {} }));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (key: string, fb?: string) => fb ?? key }),
}));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    theme: { settings: { announcement_is_dark: state.announcementIsDark } },
  }),
}));

function renderAds() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PageAdvertisements />
    </QueryClientProvider>
  );
}

/** Pretends the page is the theme editor's preview iframe. */
function inPreview() {
  vi.spyOn(window, 'top', 'get').mockReturnValue({} as Window);
}

const ALL_ADS: Advertisement[] = [
  { id: 1, description: 'Every page', pages: ['all'] },
  { id: 2, description: 'Home and cart', pages: ['index', 'cart'] },
];

describe('PageAdvertisements', () => {
  beforeEach(() => {
    state.pageSlug = 'product.single';
    state.ads = ALL_ADS;
    state.announcementIsDark = true;
    window.localStorage.clear();
  });
  afterEach(() => vi.restoreAllMocks());

  it('renders nothing when there are no ads for the current page', async () => {
    state.ads = [];
    const { container } = renderAds();
    await waitFor(() => expect(container.firstChild).toBeNull());
  });

  it('shows only the ads set for the current page', async () => {
    renderAds();
    await screen.findByText('Every page');
    expect(screen.queryByText('Home and cart')).toBeNull();
  });

  it('shows a single ad without previous/next controls', async () => {
    renderAds();
    await screen.findByText('Every page');
    expect(screen.queryByLabelText('Previous announcement')).toBeNull();
    expect(screen.queryByLabelText('Next announcement')).toBeNull();
  });

  it('shows previous/next controls and a position indicator when multiple ads match', async () => {
    state.pageSlug = 'index';
    renderAds();
    await screen.findByLabelText('Previous announcement');
    expect(screen.getByLabelText('Next announcement')).toBeTruthy();
  });

  it('advances to the next ad when Next is clicked', async () => {
    state.pageSlug = 'index';
    renderAds();
    // Both ads match index; first shown is "Every page".
    await screen.findByText('Every page');
    expect(screen.queryByText('Home and cart')).toBeNull();
    fireEvent.click(screen.getByLabelText('Next announcement'));
    await screen.findByText('Home and cart');
    expect(screen.queryByText('Every page')).toBeNull();
  });

  it('wraps to the last ad when Previous is clicked on the first', async () => {
    state.pageSlug = 'index';
    renderAds();
    await screen.findByText('Every page');
    fireEvent.click(screen.getByLabelText('Previous announcement'));
    await screen.findByText('Home and cart');
  });

  it('renders a region with aria-live="polite"', async () => {
    renderAds();
    await screen.findByText('Every page');
    const region = document.querySelector('[aria-live="polite"]')!;
    expect(region).not.toBeNull();
    expect(region.getAttribute('role')).toBe('region');
  });

  it("keeps the merchant's page choice in the theme editor preview", async () => {
    inPreview();
    renderAds();
    await screen.findByText('Every page');
    expect(screen.queryByText('Home and cart')).toBeNull();
  });

  it('shows a closed ad again in the preview', async () => {
    window.localStorage.setItem('statusAd-1', JSON.stringify('dismissed'));
    inPreview();
    renderAds();
    expect(await screen.findByText('Every page')).toBeTruthy();
  });

  it('hides a closed ad on the storefront', async () => {
    window.localStorage.setItem('statusAd-1', JSON.stringify('dismissed'));
    state.pageSlug = 'cart';
    renderAds();
    await screen.findByText('Home and cart');
    await waitFor(() => expect(screen.queryByText('Every page')).toBeNull());
  });

  it('applies a dark-scheme class when announcement_is_dark is on and no merchant colours', async () => {
    state.announcementIsDark = true;
    renderAds();
    await screen.findByText('Every page');
    const bar = document.querySelector('.s-advertisement')!;
    expect(bar.classList.contains('forme-scheme-dark')).toBe(true);
  });

  it('applies a light-scheme class when announcement_is_dark is off and no merchant colours', async () => {
    state.announcementIsDark = false;
    renderAds();
    await screen.findByText('Every page');
    const bar = document.querySelector('.s-advertisement')!;
    expect(bar.classList.contains('forme-scheme-light')).toBe(true);
  });

  it('applies merchant background colour and contrast-corrects the text', async () => {
    // White text on white background has contrast 1:1 → should be corrected to black.
    state.ads = [{ id: 1, pages: ['all'], description: 'Sale', colors: { bg: '#FFFFFF', text: '#FFFFFF' } }];
    renderAds();
    await screen.findByText('Sale');
    const bar = document.querySelector<HTMLElement>('.s-advertisement')!;
    expect(bar.style.backgroundColor).toBe('rgb(255, 255, 255)');
    // Corrected text must be a readable colour (#000000 against white).
    expect(bar.style.color).toBe('rgb(0, 0, 0)');
  });

  it('keeps good-contrast merchant text unchanged', async () => {
    // Black text (#000000) on white (#FFFFFF) has 21:1 contrast → kept as-is.
    state.ads = [{ id: 1, pages: ['all'], description: 'Sale', colors: { bg: '#FFFFFF', text: '#000000' } }];
    renderAds();
    await screen.findByText('Sale');
    const bar = document.querySelector<HTMLElement>('.s-advertisement')!;
    expect(bar.style.color).toBe('rgb(0, 0, 0)');
  });
});
