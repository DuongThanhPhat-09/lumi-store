import type { Product } from '@/types';

export interface Review {
  id: string;
  rating: number;
  title: string;
  body: string;
  /** Who wrote it. Samples are signed "Sample reviewer", never with a name that could belong to someone. */
  author: string;
  /** ISO date. Samples have none, because nobody wrote them on a day. */
  date: string | null;
  /** Written by the visitor in this browser. */
  mine: boolean;
}

export interface MyReview {
  productId: string;
  rating: number;
  title: string;
  body: string;
  date: string;
}

export const REVIEW_SORTS = [
  { id: 'highest', label: 'Highest rated' },
  { id: 'lowest', label: 'Lowest rated' },
] as const;
export type ReviewSort = (typeof REVIEW_SORTS)[number]['id'];

/** Written to show the layout. They stay general on purpose and claim nothing about the real product. */
const SAMPLES: Record<number, { title: string; body: string }[]> = {
  5: [
    { title: 'Sample: very satisfied', body: 'This is placeholder text for a five-star review. A real review here would describe how the product held up in everyday use.' },
    { title: 'Sample: would choose it again', body: 'Example text that shows how a longer positive review wraps over several lines, so the spacing and line length can be judged in the layout.' },
    { title: 'Sample: exactly what was needed', body: 'A short example of a five-star review.' },
  ],
  4: [
    { title: 'Sample: good, with a small wish', body: 'Placeholder text for a four-star review. It would usually name one thing the reviewer liked and one that could be better.' },
    { title: 'Sample: solid choice', body: 'A short example of a four-star review.' },
  ],
  3: [{ title: 'Sample: mixed impression', body: 'Placeholder text for a three-star review, written to show how a balanced opinion looks in the list.' }],
  2: [{ title: 'Sample: not the right fit', body: 'Placeholder text for a two-star review. It exists to demonstrate the rating filter.' }],
  1: [],
};

/** Shares of five to one stars that add up to the sample count and stay close to the sample average. */
export function ratingDistribution({ rating, reviewCount }: Pick<Product, 'rating' | 'reviewCount'>): Record<1 | 2 | 3 | 4 | 5, number> {
  // The lower the average, the more of the rest falls below four stars.
  const missing = 5 - rating;
  const low = Math.round((reviewCount * missing) / 20);
  const two = low;
  const one = Math.round(low / 2);
  const three = low * 2;
  // The remaining distance to the average is made up by four-star ratings.
  const four = Math.min(Math.max(0, Math.round(reviewCount * missing - (three * 2 + two * 3 + one * 4))), reviewCount - one - two - three);
  return { 1: one, 2: two, 3: three, 4: four, 5: reviewCount - one - two - three - four };
}

export const sampleReviews: readonly Review[] = Object.entries(SAMPLES).flatMap(([rating, texts]) =>
  texts.map((text, index) => ({ id: `sample-${rating}-${index}`, rating: Number(rating), ...text, author: 'Sample reviewer', date: null, mine: false })),
);

/** The visitor's own review comes first, whatever the order of the samples. */
export function listReviews(own: MyReview | undefined, { sort, rating }: { sort: ReviewSort; rating: number | null }): Review[] {
  const mine: Review[] = own ? [{ id: 'mine', rating: own.rating, title: own.title, body: own.body, author: 'You, on this device', date: own.date, mine: true }] : [];
  const samples = [...sampleReviews].sort((a, b) => (sort === 'lowest' ? a.rating - b.rating : b.rating - a.rating));
  return [...mine, ...samples].filter((review) => rating === null || review.rating === rating);
}

const LIMITS = { title: 80, body: 600 } as const;
export const REVIEW_LIMITS = LIMITS;

export function sanitizeReviews(value: unknown): MyReview[] {
  if (!Array.isArray(value)) return [];
  return (value as unknown[]).filter((entry): entry is MyReview => {
    if (typeof entry !== 'object' || entry === null) return false;
    const { productId, rating, title, body, date } = entry as Record<string, unknown>;
    return (
      typeof productId === 'string' &&
      Number.isInteger(rating) &&
      (rating as number) >= 1 &&
      (rating as number) <= 5 &&
      typeof title === 'string' &&
      title.length <= LIMITS.title &&
      typeof body === 'string' &&
      body.length <= LIMITS.body &&
      typeof date === 'string' &&
      !Number.isNaN(Date.parse(date))
    );
  });
}
