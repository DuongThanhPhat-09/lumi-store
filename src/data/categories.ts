import type { Category, CategoryId } from '@/types';

export const categories: Category[] = [
  { id: 'audio', name: 'Audio', tagline: 'Headphones, speakers and vinyl', image: 'category-audio', imageAlt: 'Sand-colored over-ear headphones on a round plinth' },
  { id: 'smartphones', name: 'Smartphones', tagline: 'From compact to foldable', image: 'category-smartphones', imageAlt: 'Two sage green smartphones, front and back' },
  { id: 'computing', name: 'Computing', tagline: 'Laptops, displays and desks', image: 'category-computing', imageAlt: 'Sky blue laptop, open' },
  { id: 'wearables', name: 'Wearables', tagline: 'Watches, rings and bands', image: 'category-wearables', imageAlt: 'Silver watch with a leather strap beside two gold smart rings' },
  { id: 'accessories', name: 'Accessories', tagline: 'Power, cables and stands', image: 'category-accessories', imageAlt: 'Clay power bank, white wall charger and a coiled braided cable' },
  { id: 'smart-home', name: 'Smart Home', tagline: 'Light, climate and calm', image: 'category-smart-home', imageAlt: 'White dome lamp on a plinth beside a small indoor camera' },
];

const byId = new Map(categories.map((category) => [category.id, category]));

export function categoryName(id: CategoryId): string {
  return byId.get(id)?.name ?? id;
}
