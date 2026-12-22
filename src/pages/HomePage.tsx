import { BestSellers } from '@/components/home/BestSellers';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { Editorial } from '@/components/home/Editorial';
import { FinderPrompt } from '@/components/home/FinderPrompt';
import { Hero } from '@/components/home/Hero';
import { Newsletter } from '@/components/home/Newsletter';
import { SectionHeading } from '@/components/home/SectionHeading';
import { Values } from '@/components/home/Values';
import { ProductGrid } from '@/components/products/ProductGrid';
import { FEATURED_SLUGS } from '@/data/home';
import { products } from '@/data/products';
import { usePageTitle } from '@/hooks/use-page-title';
import { getProductBySlug } from '@/lib/catalog';
import { sortProducts } from '@/lib/product-filters';

const featured = FEATURED_SLUGS.flatMap((slug) => getProductBySlug(slug) ?? []);
const bestSellers = sortProducts(
  products.filter((product) => product.bestSeller && !featured.includes(product)),
  'popular',
);

export default function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <CategoryGrid />
      <section aria-labelledby="featured-heading" className="shell pb-[clamp(4rem,8vw,7.5rem)]">
        <SectionHeading id="featured-heading" title="Featured this season" link={{ to: '/shop?sort=newest', label: 'See what is new' }} />
        <ProductGrid products={featured} />
      </section>
      <Editorial />
      <BestSellers products={bestSellers} />
      <FinderPrompt />
      <Values />
      <Newsletter />
    </>
  );
}
