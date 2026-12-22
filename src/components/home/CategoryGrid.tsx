import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { categories } from '@/data/categories';
import { getProductBySlug } from '@/lib/catalog';
import { variantImage } from '@/lib/images';
import { SectionHeading } from './SectionHeading';

export function CategoryGrid() {
  return (
    <section aria-labelledby="categories-heading" className="shell section-gap pt-[clamp(3.3rem,6.6vw,6.2rem)]">
      <SectionHeading id="categories-heading" title="Shop by category" />
      <ul className="product-grid gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
        {categories.map((category) => {
          const cover = getProductBySlug(category.coverSlug);
          return (
            <li key={category.id}>
              <Link to={`/shop?category=${category.id}`} className="group block">
                <span className="block aspect-square overflow-hidden rounded-tile bg-tile">
                  {cover && <Picture image={variantImage(cover)} alt="" sizes="(min-width: 1440px) 317px, (min-width: 768px) 22vw, 46vw" className="size-full object-cover duration-1000 group-hover:scale-[1.035]" />}
                </span>
                <span className="mt-3 block text-lg leading-tight font-semibold tracking-tight">{category.name}</span>
                <span className="mt-1 block text-sm text-muted">{category.tagline}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
