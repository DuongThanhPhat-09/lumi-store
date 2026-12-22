import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { Price } from '@/components/common/Price';
import { needsChoice, useQuickAdd } from '@/hooks/use-quick-add';
import { defaultColor, priceOf } from '@/lib/catalog';
import type { FinderResult, Recommendation } from '@/lib/finder';
import { formatPrice } from '@/lib/format';
import { variantAlt, variantImage } from '@/lib/images';
import { headline } from './headline';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function criteriaChips({ criteria }: FinderResult): string[] {
  const { min, max } = criteria.budget;
  return [
    ...criteria.makers,
    ...(criteria.subject ? [criteria.subject] : []),
    ...criteria.sizes,
    ...(min !== null && max !== null ? [`${formatPrice(min)} to ${formatPrice(max)}`] : []),
    ...(min === null && max !== null ? [`Up to ${formatPrice(max)}`] : []),
    ...(min !== null && max === null ? [`From ${formatPrice(min)}`] : []),
    ...criteria.traits.map((trait) => `For ${trait}`.replace(/^For (wireless|noise cancelling|a compact size|foldable|mechanical|OLED)$/, (_, trait: string) => capitalize(trait))),
    ...criteria.avoided.map((label) => `No ${label.toLowerCase()}`),
    ...criteria.notFor.map((label) => `Not for ${label}`),
    ...criteria.preferred.map((label) => `${capitalize(label)} preferred`),
    ...criteria.optional.map((label) => `${capitalize(label)} optional`),
    ...(criteria.pricePreference === 'low' ? ['Lowest price first'] : []),
    ...(criteria.pricePreference === 'high' ? ['Premium first'] : []),
  ];
}

function RecommendationCard({ item, onNavigate }: { item: Recommendation; onNavigate: () => void }) {
  const { product, option, price, reasons } = item;
  const color = defaultColor(product);
  const quickAdd = useQuickAdd();
  return (
    <li className="relative flex gap-4 big-text:flex-wrap big-text:justify-between border-b border-line py-5 last:border-b-0">
      <div className="size-24 big-text:size-[96px] shrink-0 overflow-hidden rounded-tile bg-tile">
        <Picture image={variantImage(product, color)} alt={variantAlt(product, color)} sizes="96px" className="size-full object-cover" />
      </div>
      <div className="min-w-0 flex-1 big-text:order-last big-text:basis-full">
        <h4 className="font-semibold tracking-tight">
          <Link to={`/product/${product.slug}${option ? `?option=${option.id}` : ''}`} onClick={onNavigate} className="after:absolute after:inset-0 after:content-['']">
            {product.brand} {product.name}
          </Link>
        </h4>
        <Price price={price} originalPrice={priceOf(product, option).originalPrice} className="text-sm" />
        <ul className="mt-1.5 text-sm text-muted">
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
      <button type="button" aria-haspopup="dialog" aria-label={needsChoice(product) ? `Quick add ${product.brand} ${product.name}` : `Add to cart: ${product.brand} ${product.name}`} onClick={() => { quickAdd(product, { openCart: true }); }} className="relative z-10 grid size-11 shrink-0 place-items-center self-center rounded-control border border-line bg-surface transition-colors hover:border-ink">
        <Plus className="size-4.5" strokeWidth={1.8} aria-hidden="true" />
      </button>
    </li>
  );
}

export function FinderResults({ result, onNavigate }: { result: FinderResult; onNavigate: () => void }) {
  const chips = criteriaChips(result);
  const { unknownWords, unusedAmounts, unverified, conflicts } = result.criteria;
  const unused = [...unusedAmounts, ...unknownWords];
  return (
    <section>
      <h3 className="text-lg tracking-tight">{headline(result)}</h3>
      {result.status === 'not-understood' && (
        <p className="mt-2 text-[0.9375rem] text-muted wrap-anywhere">
          {unknownWords.length > 0 ? `We do not have anything filed under “${unknownWords.join(', ')}”. ` : ''}
          Name a type of product, and add a budget or a use if you like.
        </p>
      )}
      {chips.length > 0 && result.status !== 'not-understood' && (
        <ul aria-label="What we understood" className="mt-3 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip} className="rounded-[4px] bg-accent/8 px-2.5 py-1 text-sm font-medium text-accent-deep">{chip}</li>
          ))}
        </ul>
      )}
      {result.status === 'conflict' && (
        <p className="mt-3 text-[0.9375rem] text-muted">You asked both for and against {conflicts.map((label) => label.toLowerCase()).join(' and ')}. Remove one of the two and search again.</p>
      )}
      {result.status === 'no-match' && chips.length > 1 && <p className="mt-3 text-[0.9375rem] text-muted">No product in stock meets all of these at once. Remove one and search again.</p>}
      {'recommendations' in result && unverified.length > 0 && (
        <p className="mt-3 text-sm text-muted wrap-anywhere">We could not check: {unverified.join(', ')}. Our product data does not say, so these may not fit. See the product details before you choose.</p>
      )}
      {result.status !== 'not-understood' && unused.length > 0 && (
        <p className="mt-3 text-sm text-muted wrap-anywhere">
          Not used in this match: {unused.join(', ')}
          {unusedAmounts.length > 0 && '. For a budget, write US dollars, such as under $200.'}
        </p>
      )}
      {'recommendations' in result && (
        <ul className="mt-2">
          {result.recommendations.map((item) => (
            <RecommendationCard key={item.product.id} item={item} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
    </section>
  );
}
