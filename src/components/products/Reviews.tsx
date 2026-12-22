import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/common/Button';
import { controlStyles, FieldShell, TextField } from '@/components/common/Field';
import { Stars } from '@/components/common/Stars';
import { cn } from '@/lib/cn';
import { fullName } from '@/lib/catalog';
import { formatDate } from '@/lib/format';
import { listReviews, ratingDistribution, REVIEW_LIMITS, REVIEW_SORTS, type MyReview, type ReviewSort } from '@/lib/reviews';
import { useReviewStore } from '@/stores/review-store';
import type { Product } from '@/types';

const STARS = [5, 4, 3, 2, 1] as const;

export function Reviews({ product }: { product: Product }) {
  const own = useReviewStore((state) => state.reviews.find((review) => review.productId === product.id));
  const remove = useReviewStore((state) => state.remove);
  const [rating, setRating] = useState<number | null>(null);
  const [sort, setSort] = useState<ReviewSort>('highest');
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState('');
  const distribution = ratingDistribution(product);
  const reviews = listReviews(own, { sort, rating });

  return (
    <section aria-labelledby="reviews-heading" className="border-t border-line">
      <div className="shell py-16 lg:py-24">
        <h2 id="reviews-heading" className="text-title">
          Reviews
        </h2>
        <p role="note" className="mt-4 max-w-2xl rounded-tile border-l-3 border-accent bg-accent/6 px-4 py-3 text-[0.9375rem]">
          The rating, its distribution and the sample reviews below are demonstration data. They were not written by customers and say nothing about the real {fullName(product)}.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[20rem_1fr] lg:gap-20">
          <div>
            <p className="flex items-end gap-4">
              <span className="text-display leading-none tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="pb-1">
                <Stars value={product.rating} />
                <span className="block text-sm text-muted">{product.reviewCount} sample ratings</span>
              </span>
            </p>
            <ul className="mt-6" aria-label="Filter reviews by rating">
              {STARS.map((stars) => {
                const share = product.reviewCount ? Math.round((distribution[stars] / product.reviewCount) * 100) : 0;
                return (
                  <li key={stars}>
                    <button
                      type="button"
                      aria-pressed={rating === stars}
                      onClick={() => {
                        setRating(rating === stars ? null : stars);
                      }}
                      className={cn('flex min-h-9 w-full items-center gap-3 rounded-control px-2 text-sm transition-colors hover:bg-ink/5 max-lg:min-h-11', rating === stars && 'bg-ink/5 font-semibold')}
                    >
                      <span className="w-12 shrink-0 text-left">{stars === 1 ? '1 star' : `${stars} stars`}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                        <span className="block h-full rounded-full bg-ink" style={{ width: `${share}%` }} />
                      </span>
                      <span className="w-9 shrink-0 text-right text-muted tabular-nums">{share}%</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Button
              variant="secondary"
              className="mt-6 w-full"
              aria-expanded={writing}
              onClick={() => {
                setWriting(!writing);
                setMessage('');
              }}
            >
              {own ? 'Edit your demo review' : 'Write a demo review'}
            </Button>
          </div>

          <div className="min-w-0">
            <p role="status" className="text-sm font-medium">
              {message}
            </p>
            {writing && (
              <ReviewForm
                key={own?.date}
                product={product}
                own={own}
                onDone={(text) => {
                  setWriting(false);
                  setRating(null);
                  setMessage(text);
                }}
              />
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <p className="text-sm font-medium">
                {reviews.length === 1 ? '1 review' : `${reviews.length} reviews`} shown
                {rating !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setRating(null);
                    }}
                    className="ml-3 min-h-9 text-muted underline underline-offset-4 hover:text-ink"
                  >
                    Show all ratings
                  </button>
                )}
              </p>
              <select
                aria-label="Sort reviews"
                value={sort}
                onChange={(event) => {
                  const next = REVIEW_SORTS.find((option) => option.id === event.target.value);
                  if (next) setSort(next.id);
                }}
                className="h-11 rounded-control border border-control bg-surface px-3 text-sm font-semibold"
              >
                {REVIEW_SORTS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            {reviews.length === 0 ? (
              <p className="py-8 text-muted">There is no sample review with this rating.</p>
            ) : (
              <ul>
                {reviews.map((review) => (
                  <li key={review.id} className="border-b border-line py-6">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars value={review.rating} />
                      <span className="sr-only">{review.rating} out of 5 stars.</span>
                      <span className={cn('rounded-[4px] px-2 py-0.5 text-xs font-semibold', review.mine ? 'bg-accent/8 text-accent-deep' : 'bg-tile text-soft')}>{review.mine ? 'Your demo review' : 'Sample review'}</span>
                    </div>
                    <h3 className="mt-2 tracking-tight wrap-anywhere">{review.title}</h3>
                    <p className="mt-1.5 max-w-prose leading-relaxed whitespace-pre-line text-soft wrap-anywhere">{review.body}</p>
                    <p className="mt-2 text-sm text-muted">
                      {review.author}
                      {review.date && `, ${formatDate(review.date)}`}
                      {review.mine && (
                        <button
                          type="button"
                          onClick={() => {
                            remove(product.id);
                            setMessage('Your demo review was deleted from this device.');
                          }}
                          className="ml-3 min-h-9 underline underline-offset-4 hover:text-ink"
                        >
                          Delete
                        </button>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ product, own, onDone }: { product: Product; own: MyReview | undefined; onDone: (message: string) => void }) {
  const save = useReviewStore((state) => state.save);
  const id = useId();
  const [rating, setRating] = useState(own?.rating ?? 0);
  const [title, setTitle] = useState(own?.title ?? '');
  const [body, setBody] = useState(own?.body ?? '');
  const [submitted, setSubmitted] = useState(false);
  const errors = {
    rating: rating === 0 ? 'Choose a rating' : undefined,
    title: title.trim() ? undefined : 'Enter a title',
    body: body.trim().length >= 10 ? undefined : 'Write at least 10 characters',
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    save({ productId: product.id, rating, title: title.trim(), body: body.trim(), date: new Date().toISOString() });
    onDone('Your demo review was saved on this device. It was not published anywhere.');
  };

  return (
    <form onSubmit={submit} noValidate aria-label="Demo review" className="mb-10 grid gap-5 rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)]">
      <p className="text-sm text-muted">Saved only in this browser, so please leave out personal details. Your rating does not change the sample average.</p>
      <fieldset aria-describedby={submitted && errors.rating ? `${id}-rating` : undefined}>
        <legend className="text-sm font-semibold">Your rating</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {[...STARS].reverse().map((stars) => (
            <label key={stars} className="relative grid size-11 cursor-pointer place-items-center rounded-control border border-control/60 text-sm font-semibold hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
              <input
                type="radio"
                name={`${id}-stars`}
                checked={rating === stars}
                onChange={() => {
                  setRating(stars);
                }}
                aria-label={stars === 1 ? '1 star' : `${stars} stars`}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span aria-hidden="true">{stars}</span>
            </label>
          ))}
        </div>
        {submitted && errors.rating && (
          <p id={`${id}-rating`} className="mt-2 text-sm text-danger">
            {errors.rating}
          </p>
        )}
      </fieldset>
      <TextField
        id={`${id}-title`}
        label="Title"
        maxLength={REVIEW_LIMITS.title}
        value={title}
        error={submitted ? errors.title : undefined}
        onChange={(event) => {
          setTitle(event.target.value);
        }}
      />
      <FieldShell id={`${id}-body`} label="Review" error={submitted ? errors.body : undefined}>
        {(aria) => (
          <textarea
            {...aria}
            rows={4}
            maxLength={REVIEW_LIMITS.body}
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
            }}
            className={cn(controlStyles, 'h-auto py-3')}
          />
        )}
      </FieldShell>
      <Button type="submit" className="justify-self-start">
        Save demo review
      </Button>
    </form>
  );
}
