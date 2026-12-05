import type { Product } from '@salla.sa/twilight-theme-engine/types';
import formePlaceholder from '../assets/forme-placeholder.svg?url';

/**
 * FORME's own placeholder for a product with no photo yet: an image-free hanger mark, no
 * people or text (constitution VIII; recorded in ASSETS.md). Replaces the Raed theme's PNG.
 */
export const PRODUCT_IMAGE_PLACEHOLDER: string = formePlaceholder;

/**
 * The product with a photo to show, picked as the Twig card does: its image, its
 * thumbnail, then the placeholder. `isPlaceholder` says the last one was used.
 */
export function withImageFallback<T extends Pick<Product, 'image'> & { thumbnail?: string | null }>(
  product: T
): { product: T; isPlaceholder: boolean } {
  if (product.image?.url) return { product, isPlaceholder: false };
  const url = product.thumbnail || PRODUCT_IMAGE_PLACEHOLDER;
  return {
    product: { ...product, image: { ...product.image, url } },
    isPlaceholder: !product.thumbnail,
  };
}
