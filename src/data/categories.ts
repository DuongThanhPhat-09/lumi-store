import type { Category, CategoryId } from '@/types';

export const categories: Category[] = [
  { id: 'smartphones', name: 'Smartphones', tagline: 'iPhone, Galaxy, Pixel and foldables', coverSlug: 'iphone-17-pro-max' },
  { id: 'computers', name: 'Computers', tagline: 'Laptops and desktops', coverSlug: 'macbook-air-15-m4' },
  { id: 'tablets', name: 'Tablets', tagline: 'iPad, Galaxy Tab and e-readers', coverSlug: 'ipad-pro-11-m5' },
  { id: 'audio', name: 'Audio', tagline: 'Headphones, earbuds and speakers', coverSlug: 'wh-1000xm3' },
  { id: 'wearables', name: 'Wearables', tagline: 'Smartwatches and trackers', coverSlug: 'apple-watch-series-10' },
  { id: 'cameras', name: 'Cameras', tagline: 'Mirrorless, compact and action', coverSlug: 'canon-eos-r5' },
  { id: 'gaming', name: 'Gaming', tagline: 'Consoles, handhelds and controllers', coverSlug: 'dualsense' },
  { id: 'accessories', name: 'Accessories', tagline: 'Keyboards, mice and more', coverSlug: 'logitech-mx-master-3s' },
];

const byId = new Map(categories.map((category) => [category.id, category]));

export function categoryName(id: CategoryId): string {
  return byId.get(id)?.name ?? id;
}
