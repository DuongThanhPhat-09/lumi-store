import { describe, expect, it } from 'vitest';
import { searchCatalog } from './search';

const slugs = (query: string, limit?: number) => searchCatalog(query, limit).products.map((product) => product.slug);

describe('search suggestions', () => {
  it('puts an exact name first', () => {
    expect(slugs('iPhone 16')[0]).toBe('iphone-16');
    expect(slugs('apple iphone 16')[0]).toBe('iphone-16');
    expect(slugs('WH-1000XM3')).toEqual(['wh-1000xm3']);
  });

  it('suggests categories and brands from the start of a word', () => {
    expect(searchCatalog('cam').categories.map((category) => category.id)).toEqual(['cameras']);
    expect(searchCatalog('so').brands).toEqual(['Sonos', 'Sony']);
    expect(searchCatalog('ony').brands).toEqual([]);
  });

  it('shows a few products and counts all of them', () => {
    const result = searchCatalog('apple', 4);
    expect(result.products).toHaveLength(4);
    expect(result.total).toBeGreaterThan(20);
  });

  it.each(['', '   ', 'zzzz'])('finds nothing for %j', (query) => {
    expect(searchCatalog(query)).toEqual({ categories: [], brands: [], products: [], total: 0 });
  });

  it('copes with symbols that mean something in a pattern', () => {
    expect(() => searchCatalog('s24+ (.*) [')).not.toThrow();
    expect(slugs('S24+')).toContain('galaxy-s24-plus');
  });
});
