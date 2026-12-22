import { products } from '@/data/products';
import { categories, categoryName } from '@/data/categories';
import type { Category, Product } from '@/types';
import { brands } from './catalog';
import { matchesQuery, normalize, popularity } from './product-filters';

export interface SearchResults {
  categories: Category[];
  brands: string[];
  products: Product[];
  total: number;
}

function relevance(product: Product, query: string): number {
  const name = normalize(product.name);
  const brand = normalize(product.brand);
  let score = popularity(product) / 10;
  if (name === query || `${brand} ${name}` === query) score += 100;
  if (name.startsWith(query)) score += 50;
  if (`${brand} ${name}`.includes(query)) score += 30;
  if (brand.startsWith(query)) score += 20;
  if (normalize(product.type).includes(query)) score += 15;
  if (normalize(categoryName(product.category)).startsWith(query)) score += 10;
  return score;
}

const startsAWord = (text: string, query: string) => normalize(text).startsWith(query) || normalize(text).split(' ').some((word) => word.startsWith(query));

export function searchCatalog(input: string, limit = 6): SearchResults {
  const query = normalize(input);
  if (!query) return { categories: [], brands: [], products: [], total: 0 };
  const matches = products.filter((product) => matchesQuery(product, query)).sort((a, b) => relevance(b, query) - relevance(a, query));
  return {
    categories: categories.filter((category) => startsAWord(category.name, query)).slice(0, 2),
    brands: brands.filter((brand) => startsAWord(brand, query)).slice(0, 2),
    products: matches.slice(0, limit),
    total: matches.length,
  };
}
