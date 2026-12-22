import { products } from '@/data/products';
import type { Product } from '@/types';
import { getProductById, isAvailable, relatedProducts } from './catalog';
import { popularity } from './product-filters';

/** Products like the ones someone viewed or saved. Without any, the best pick of the first few categories. */
export function recommendFor(productIds: readonly string[], limit = 4): { personal: boolean; products: Product[] } {
  const seen = new Set(productIds);
  const similar = [...seen].flatMap((id) => {
    const product = getProductById(id);
    return product ? relatedProducts(product, 6) : [];
  });
  const personal = [...new Set(similar)].filter((product) => !seen.has(product.id)).slice(0, limit);
  if (personal.length === limit) return { personal: true, products: personal };

  const picks = new Map<string, Product>();
  for (const product of [...products].sort((a, b) => popularity(b) - popularity(a))) if (isAvailable(product) && !picks.has(product.category)) picks.set(product.category, product);
  return { personal: false, products: [...picks.values()].slice(-limit) };
}
