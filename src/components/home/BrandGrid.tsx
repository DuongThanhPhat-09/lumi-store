import { Link } from 'react-router';
import { products } from '@/data/products';
import { brands } from '@/lib/catalog';
import { pluralize } from '@/lib/format';
import { SectionHeading } from './SectionHeading';

const counted = brands.map((brand) => ({ brand, count: products.filter((product) => product.brand === brand).length })).sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));

/** Names in the store's own type. Logos belong to the manufacturers and are left out. */
export function BrandGrid() {
  return (
    <section aria-labelledby="brands-heading" className="shell pb-[clamp(4rem,8vw,7.5rem)]">
      <SectionHeading id="brands-heading" title="Shop by brand" />
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-tile border border-line bg-line big-text:grid-cols-1 sm:grid-cols-3 lg:grid-cols-6">
        {counted.slice(0, 12).map(({ brand, count }) => (
          <li key={brand}>
            <Link to={`/shop?brand=${encodeURIComponent(brand.toLowerCase())}`} className="flex h-full min-h-24 flex-col justify-center bg-canvas px-5 py-4 transition-colors hover:bg-surface focus-visible:-outline-offset-2">
              <span className="text-lg font-semibold tracking-tight">{brand}</span>
              <span className="text-sm text-muted">{pluralize(count, 'product')}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
