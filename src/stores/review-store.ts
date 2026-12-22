import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sanitizeReviews, type MyReview } from '@/lib/reviews';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { safeStorage } from './safe-storage';

interface ReviewState {
  reviews: MyReview[];
  /** One review per product: saving again replaces it. */
  save: (review: MyReview) => void;
  remove: (productId: string) => void;
}

/** Reviews written in this browser. They are never sent anywhere and do not change the sample rating. */
export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
      reviews: [],
      save: (review) => {
        set(({ reviews }) => ({ reviews: [review, ...reviews.filter((item) => item.productId !== review.productId)] }));
      },
      remove: (productId) => {
        set(({ reviews }) => ({ reviews: reviews.filter((item) => item.productId !== productId) }));
      },
    }),
    {
      name: STORAGE_KEYS.reviews,
      version: 1,
      storage: safeStorage(),
      partialize: ({ reviews }) => ({ reviews }),
      merge: (persisted, current) => ({ ...current, reviews: sanitizeReviews((persisted as { reviews?: unknown } | undefined)?.reviews) }),
    },
  ),
);
