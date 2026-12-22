import { ButtonLink } from '@/components/common/Button';
import { getProductBySlug } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { sceneImage } from '@/lib/images';

const wide = sceneImage('editorial', [640, 1200, 2000, 2800]);
const square = sceneImage('editorial-mobile', [640, 1200]);
const details = ['Drivers', 'Battery', 'Weight'];

/** The one dark moment on the page: a single product, lit from the edge. */
export function Editorial() {
  const product = getProductBySlug('arc-one-headphones');
  if (!product) return null;
  const facts = product.specifications.filter((spec) => details.includes(spec.label));

  return (
    <section aria-labelledby="editorial-heading" className="relative isolate overflow-hidden bg-night text-white">
      <picture>
        <source media="(min-width: 64rem)" srcSet={wide.srcSet} sizes="100vw" width={2800} height={1500} />
        <img
          src={square.src}
          srcSet={square.srcSet}
          sizes="100vw"
          width={1200}
          height={1200}
          loading="lazy"
          decoding="async"
          alt="Arc One headphones in Graphite, lit from one side against a dark background"
          className="aspect-square w-full object-cover sm:max-lg:aspect-[4/3] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto lg:h-full lg:object-right"
        />
      </picture>
      <div className="shell flex flex-col justify-center py-14 lg:min-h-176 lg:py-28">
        <h2 id="editorial-heading" className="max-w-[11ch] text-display">
          Hear the quiet parts.
        </h2>
        <p className="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-neutral-300">
          {product.name} by {product.brand}. Adaptive noise cancelling that softens the world without flattening the music.
        </p>
        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-5">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-neutral-400">{fact.label}</dt>
              <dd className="text-lg font-semibold tracking-tight">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink to={`/product/${product.slug}`} size="lg" variant="inverted" className="focus-visible:outline-white">
            Discover {product.name}
          </ButtonLink>
          <p className="font-medium tabular-nums">{formatPrice(product.price)}</p>
        </div>
      </div>
    </section>
  );
}
