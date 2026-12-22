import type { CategoryId, Product } from '@/types';

/** The finish could not be named with certainty from the photo's source, so the store says so. */
export const AS_PICTURED = (hex: string, stock: number): Finish => ['as-pictured', 'As pictured', hex, stock];

/** id, manufacturer's name, swatch, sample stock */
type Finish = [id: string, name: string, hex: string, stock: number];
/** file name, what the photo shows, finish in the photo */
type Photo = [id: string, alt: string, colorId?: string];
type Choice = [name: string, extra: number, soldOut?: 'sold out'];

interface Entry {
  slug: string;
  name: string;
  brand: string;
  type: string;
  price: number;
  was?: number;
  short: string;
  about: string;
  photos: Photo[];
  colors: Finish[];
  options?: [label: string, ...choices: Choice[]];
  specs: [label: string, value: string][];
  source: string;
  /** Comma separated, lower case. The first ones are the product type the finder looks for. */
  tags: string;
  released: string;
  /** Sample rating and number of sample ratings. */
  rated: [rating: number, count: number];
  best?: true;
  featured?: true;
}

/** Expands the short notation of the catalog files into products. */
export const catalog = (category: CategoryId, entries: Entry[]): Product[] =>
  entries.map((entry) => {
    const [optionLabel, ...choices] = entry.options ?? [];
    return {
      id: entry.slug,
      slug: entry.slug,
      name: entry.name,
      brand: entry.brand,
      category,
      type: entry.type,
      price: entry.price,
      ...(entry.was !== undefined && { originalPrice: entry.was }),
      shortDescription: entry.short,
      description: entry.about,
      images: entry.photos.map(([id, alt, colorId]) => ({ id, alt, ...(colorId && { colorId }) })),
      rating: entry.rated[0],
      reviewCount: entry.rated[1],
      colors: entry.colors.map(([id, name, hex, stock]) => ({ id, name, hex, stock })),
      ...(optionLabel && { optionLabel }),
      options: choices.map(([name, extra, soldOut]) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, extra, ...(soldOut && { soldOut: true }) })),
      specifications: entry.specs.map(([label, value]) => ({ label, value })),
      specSource: entry.source,
      keywords: entry.tags.split(',').map((tag) => tag.trim()),
      addedAt: entry.released,
      featured: entry.featured ?? false,
      bestSeller: entry.best ?? false,
    };
  });

export const apple = (id: number) => `https://support.apple.com/en-us/${id}`;
export const wikipedia = (article: string) => `https://en.wikipedia.org/wiki/${article}`;
