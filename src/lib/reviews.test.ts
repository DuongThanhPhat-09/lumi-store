import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { listReviews, ratingDistribution, sampleReviews, sanitizeReviews } from './reviews';

const own = { productId: 'airtag', rating: 3, title: 'Mine', body: 'Text', date: '2026-01-02T00:00:00.000Z' };

describe('sample reviews', () => {
  it('are labeled, unnamed and undated', () => {
    for (const review of sampleReviews) {
      expect(review.title).toMatch(/^Sample: /);
      expect(review).toMatchObject({ author: 'Sample reviewer', date: null, mine: false });
      expect(`${review.title} ${review.body}`).not.toMatch(/verified/i);
    }
  });

  it('have a distribution that adds up to the count and matches the average', () => {
    for (const product of products) {
      const counts = Object.entries(ratingDistribution(product));
      expect(counts.every(([, count]) => count >= 0)).toBe(true);
      expect(counts.reduce((sum, [, count]) => sum + count, 0)).toBe(product.reviewCount);
      const average = counts.reduce((sum, [stars, count]) => sum + Number(stars) * count, 0) / product.reviewCount;
      expect(Math.abs(average - product.rating)).toBeLessThan(0.06);
    }
  });
});

describe('the review list', () => {
  it('sorts both ways, with the own review on top', () => {
    const ratings = (sort: 'highest' | 'lowest') => listReviews(own, { sort, rating: null }).map((review) => review.rating);
    expect(ratings('highest')).toEqual([3, 5, 5, 5, 4, 4, 3, 2]);
    expect(ratings('lowest')).toEqual([3, 2, 3, 4, 4, 5, 5, 5]);
  });

  it('filters by stars', () => {
    expect(listReviews(own, { sort: 'highest', rating: 3 }).map((review) => review.mine)).toEqual([true, false]);
    expect(listReviews(undefined, { sort: 'highest', rating: 1 })).toEqual([]);
  });

  it('drops saved reviews that make no sense', () => {
    expect(sanitizeReviews([own, { ...own, rating: 9 }, { ...own, body: 'x'.repeat(5000) }, null, 'x'])).toEqual([own]);
    expect(sanitizeReviews('text')).toEqual([]);
  });
});
