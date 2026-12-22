import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { categories } from '@/data/categories';
import { sceneImage } from '@/lib/images';
import { SectionHeading } from './SectionHeading';

export function CategoryGrid() {
  return (
    <section aria-labelledby="categories-heading" className="shell section-gap">
      <SectionHeading id="categories-heading" title="Shop by category" />
      <ul className="product-grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
        {categories.map((category) => (
          <li key={category.id}>
            <Link to={`/shop?category=${category.id}`} className="group relative block aspect-[4/5] overflow-hidden rounded-tile bg-tile sm:aspect-square">
              <Picture
                image={sceneImage(category.image, [640, 1200, 1400])}
                alt={category.imageAlt}
                sizes="(min-width: 1024px) 31vw, 48vw"
                className="absolute inset-0 size-full object-cover object-bottom duration-1000 group-hover:scale-[1.035]"
              />
              <span className="absolute inset-x-0 top-0 flex flex-col p-4 sm:p-6">
                <span className="text-lg leading-tight font-semibold tracking-tight sm:text-2xl">{category.name}</span>
                <span className="mt-1 hidden text-[0.9375rem] text-neutral-800 sm:block">{category.tagline}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
