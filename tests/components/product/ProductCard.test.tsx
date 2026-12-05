import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductCard } from '../../../app/components/product/ProductCard';
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../../app/lib/productImage';

// T020/T021 (specs/001-storefront-foundation, contracts/product-card.md): the FORME card renders
// its own markup from list data. Fields per data-model.md "Product (list item, card view)".

const wishlistState = { ids: [] as number[], toggle: vi.fn() };
const settings: { notify_when_available_in_card?: boolean } = {};
const notifyError = vi.fn();
let addOutcome: 'failed' | 'success' | 'silent' = 'failed';
let addFailureDetail: unknown = new TypeError('Failed to fetch');

vi.mock('@salla.sa/twilight-theme-engine/product', () => ({
  // The engine card must never be rendered by the FORME card (it resolves back to it).
  ProductCard: () => {
    throw new Error('engine ProductCard rendered');
  },
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({
    has: (id: number) => wishlistState.ids.includes(id),
    toggle: wishlistState.toggle,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  useMoney: () => ({ format: (amount: number) => `SAR ${amount}` }),
  useNumber: () => ({ format: (value: number) => String(value) }),
  useHostAttributes: () => () => {},
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ store: { settings: {} }, theme: { settings }, currency: { code: 'SAR' } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: ({ src, alt, className }: { src?: string; alt: string; className?: string }) => (
    <img src={src} alt={alt} className={className} />
  ),
  Link: ({ href, children, ...rest }: { href?: string; children?: React.ReactNode }) => (
    <a href={href} data-spa-link="" {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-components-react/add-product-button', () => ({
  SallaAddProductButton: ({
    productId,
    productStatus,
    productType,
    onSuccess,
    onFailed,
  }: {
    productId: unknown;
    productStatus?: string;
    productType?: string;
    onSuccess?: (event: CustomEvent<unknown>) => void;
    onFailed?: (event: CustomEvent<unknown>) => void;
  }) => (
    <salla-add-product-button
      data-product-id={String(productId)}
      data-status={productStatus}
      data-type={productType}
      onClick={() => {
        if (addOutcome === 'failed') {
          onFailed?.(new CustomEvent('failed', { detail: addFailureDetail }));
        } else if (addOutcome === 'success') {
          onSuccess?.(new CustomEvent('success'));
        }
      }}
    />
  ),
}));

vi.mock('../../../app/lib/nativeBooking', () => ({ registerNativeBookingHook: () => {} }));

const base = {
  id: 42,
  name: 'Linen shirt',
  url: 'https://store.test/ar/linen-shirt/p42',
  image: { url: 'https://cdn.salla.sa/a.jpg' },
  price: 249,
  regular_price: 249,
  sale_price: 0,
  is_on_sale: false,
  is_out_of_stock: false,
  status: 'sale',
  type: 'product',
  currency: 'SAR',
} as unknown as Product;

const card = (overrides: Partial<Product> & Record<string, unknown> = {}, props = {}) =>
  render(<ProductCard product={{ ...base, ...overrides } as Product} {...props} />);

beforeEach(() => {
  wishlistState.ids = [];
  wishlistState.toggle.mockReset();
  notifyError.mockReset();
  addOutcome = 'failed';
  addFailureDetail = new TypeError('Failed to fetch');
  (window as unknown as { salla: unknown }).salla = { notify: { error: notifyError } };
  delete settings.notify_when_available_in_card;
});
afterEach(cleanup);

describe('FORME product card — content', () => {
  it('keeps the engine hooks other code relies on', () => {
    const { container } = card();
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains('s-product-card-entry')).toBe(true);
    expect(root.classList.contains('forme-card')).toBe(true);
    expect(root.getAttribute('data-product-id')).toBe('42');
  });

  it('links the name to the product, with a single product link in the card', () => {
    const { getByText, container } = card();
    const link = getByText('Linen shirt').closest('a')!;
    expect(link.getAttribute('href')).toBe(base.url);
    expect(link.classList.contains('forme-card__link')).toBe(true);
    expect(container.querySelectorAll(`a[href="${base.url}"]`)).toHaveLength(1);
    expect(container.querySelector('.s-product-card-image a')).toBeNull();
  });

  it('shows the regular price', () => {
    const { container } = card();
    expect(container.querySelector('.s-product-card-price')?.textContent).toBe('SAR 249');
    expect(container.querySelector('.forme-card__sale')).toBeNull();
  });

  it('shows the sale price, the struck original price and a sale badge', () => {
    const { container } = card({ is_on_sale: true, sale_price: 199, regular_price: 249 } as never);
    const sale = container.querySelector('.s-product-card-sale-price')!;
    expect(sale.querySelector('h4')?.textContent).toBe('SAR 199');
    expect(sale.querySelector('s')?.textContent).toContain('SAR 249');
    expect(container.querySelector('.forme-card__sale')?.textContent).toBe('Sale');
    expect(container.querySelector('.forme-card')?.classList.contains('is-sale')).toBe(true);
  });

  it('shows a starting-from price', () => {
    const { container } = card({ starting_price: 99 } as never);
    expect(container.querySelector('.s-product-card-starting-price')?.textContent).toContain('SAR 99');
  });

  it.each([
    ['pre-order label first', { preorder: { label: 'Pre-order' }, promotion_title: 'Promo', is_out_of_stock: true }, 'Pre-order'],
    ['then the promotion title', { promotion_title: 'Promo', is_out_of_stock: true }, 'Promo'],
    ['then sold out', { is_out_of_stock: true, status: 'out' }, 'Out of Stock'],
  ])('badge priority: %s', (_name, overrides, text) => {
    const { container } = card(overrides as never);
    expect(container.querySelector('.forme-card__badge')?.textContent).toBe(text);
  });

  it('shows the remaining quantity when asked', () => {
    const { container } = card({ quantity: 3 } as never, { withQuantity: true });
    expect(container.querySelector('.forme-card__badge')?.textContent).toContain('3');
  });

  it('shows the rating as text', () => {
    const { container } = card({ rating: { stars: 4.8 } } as never);
    expect(container.querySelector('.s-product-card-rating')?.textContent).toContain('4.8');
  });

  it('uses the FORME placeholder for a product without a photo', () => {
    const { container } = card({ image: { url: '' } } as never);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(PRODUCT_IMAGE_PLACEHOLDER);
    expect(container.firstElementChild?.hasAttribute('data-image-placeholder')).toBe(true);
  });

  it.each(['vertical', 'horizontal', 'fullImage', 'minimal', 'special'] as const)(
    'renders the %s layout with its engine class',
    (layout) => {
      const { container } = card({ quantity: 5 } as never, { layout });
      const expected = {
        vertical: 's-product-card-vertical',
        horizontal: 's-product-card-horizontal',
        fullImage: 's-product-card-full-image',
        minimal: 's-product-card-minimal',
        special: 's-product-card-special',
      }[layout];
      expect(container.querySelector('.forme-card')?.classList.contains(expected)).toBe(true);
      expect(container.querySelector('.forme-card')?.classList.contains(`forme-card--${layout}`)).toBe(
        true
      );
    }
  );
});

describe('FORME product card — add control', () => {
  it('quick-adds a product without options through the Salla button', () => {
    const { container } = card();
    const button = container.querySelector('salla-add-product-button')!;
    expect(button.getAttribute('data-product-id')).toBe('42');
    expect(button.getAttribute('data-status')).toBe('sale');
  });

  it('shows a translated fallback when quick-add fails without an API response message', () => {
    const { container, getByRole } = card();
    fireEvent.click(container.querySelector('salla-add-product-button')!);
    expect(notifyError).toHaveBeenCalledWith(
      'Could not add this product to the cart. Please try again.'
    );
    expect(getByRole('alert').textContent).toBe(
      'Could not add this product to the cart. Please try again.'
    );
  });

  it('does not duplicate an API response error that the SDK can display', () => {
    addFailureDetail = { response: { data: { message: 'Product is unavailable' } } };
    const { container, queryByRole } = card();
    fireEvent.click(container.querySelector('salla-add-product-button')!);
    expect(notifyError).not.toHaveBeenCalled();
    expect(queryByRole('alert')).toBeNull();
  });

  it('shows the fallback when a transport failure emits no component event', () => {
    vi.useFakeTimers();
    try {
      addOutcome = 'silent';
      const { container, getByRole } = card();
      fireEvent.click(container.querySelector('salla-add-product-button')!);
      expect(notifyError).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(8_000));
      expect(notifyError).toHaveBeenCalledWith(
        'Could not add this product to the cart. Please try again.'
      );
      expect(getByRole('alert').textContent).toBe(
        'Could not add this product to the cart. Please try again.'
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('offers notify-me for a sold-out product by default', () => {
    const { container } = card({ is_out_of_stock: true, status: 'out' } as never);
    expect(container.querySelector('salla-add-product-button')?.getAttribute('data-status')).toBe(
      'out-and-notify'
    );
    expect(container.querySelector('.forme-card')?.classList.contains('is-sold-out')).toBe(true);
  });

  it('shows the plain sold-out state when the merchant turned notify off', () => {
    settings.notify_when_available_in_card = false;
    const { container } = card({ is_out_of_stock: true, status: 'out' } as never);
    expect(container.querySelector('salla-add-product-button')?.getAttribute('data-status')).toBe('out');
  });

  // T021 — G1 chose product-page navigation (contracts/option-selection-flow.md).
  it('sends a product with options to its product page instead of quick-adding it', () => {
    const { getByText, container } = card({ has_options: true } as never);
    const link = getByText('Choose options').closest('a')!;
    expect(link.getAttribute('href')).toBe(base.url);
    expect(link.hasAttribute('data-spa-link')).toBe(true);
    expect(container.querySelector('salla-add-product-button')).toBeNull();
    expect(container.querySelector('.forme-card')?.classList.contains('has-options')).toBe(true);
  });

  it('keeps the Salla button for a sold-out product with options', () => {
    const { container, queryByText } = card({ has_options: true, is_out_of_stock: true, status: 'out' } as never);
    expect(queryByText('Choose options')).toBeNull();
    expect(container.querySelector('salla-add-product-button')).not.toBeNull();
  });

  it('renders no add control with withoutAddButton', () => {
    const { container, queryByText } = card({ has_options: true } as never, { withoutAddButton: true });
    expect(container.querySelector('salla-add-product-button')).toBeNull();
    expect(queryByText('Choose options')).toBeNull();
  });
});

describe('FORME product card — wishlist', () => {
  it('reflects and toggles the real wishlist, with the id apps look for', () => {
    wishlistState.ids = [42];
    const { getByLabelText } = card({ id: '42' } as never);
    const heart = getByLabelText('Add or remove to wishlist');
    expect(heart.getAttribute('aria-pressed')).toBe('true');
    expect(heart.getAttribute('data-id')).toBe('42');
    fireEvent.click(heart);
    expect(wishlistState.toggle).toHaveBeenCalledWith(42);
  });

  it('reports an unsaved product as not pressed', () => {
    const { getByLabelText } = card();
    expect(getByLabelText('Add or remove to wishlist').getAttribute('aria-pressed')).toBe('false');
  });

  it('puts the heart on the image for vertical cards and in the footer for horizontal ones', () => {
    const vertical = card();
    expect(vertical.container.querySelector('.s-product-card-image [data-id="42"]')).not.toBeNull();
    cleanup();
    const horizontal = card({}, { layout: 'horizontal' });
    expect(horizontal.container.querySelector('.s-product-card-content-footer [data-id="42"]')).not.toBeNull();
  });
});

describe('FORME product card — directions and DOM safety', () => {
  it.each(['rtl', 'ltr'])('renders in %s without touching the DOM after render', (dir) => {
    document.documentElement.dir = dir;
    const observer = vi.fn();
    const { container, unmount } = card({ is_on_sale: true, sale_price: 199 } as never);
    const mo = new MutationObserver(observer);
    mo.observe(container, { attributes: true, childList: true, subtree: true });
    return new Promise<void>((resolve) =>
      setTimeout(() => {
        mo.disconnect();
        expect(observer).not.toHaveBeenCalled();
        expect(() => unmount()).not.toThrow();
        document.documentElement.dir = '';
        resolve();
      }, 20)
    );
  });
});
