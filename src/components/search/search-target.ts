import type { Category, Product } from '@/types';

export type SearchTarget = { key: string; to: string } & (
  | { kind: 'category'; category: Category }
  | { kind: 'brand'; brand: string }
  | { kind: 'product'; product: Product }
  | { kind: 'all'; total: number }
);
