import { useState } from 'react';
import { Benefits } from '@/components/home/Benefits';
import { BrandGrid } from '@/components/home/BrandGrid';
import { Campaigns } from '@/components/home/Campaigns';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { FinderPrompt } from '@/components/home/FinderPrompt';
import { Hero } from '@/components/home/Hero';
import { Newsletter } from '@/components/home/Newsletter';
import { ProductRail } from '@/components/home/ProductRail';
import { SectionHeading } from '@/components/home/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';
import { homeSections } from '@/lib/home-sections';
import { recommendFor } from '@/lib/recommendations';
import { usePageTitle } from '@/hooks/use-page-title';
import { useRecentlyViewedStore } from '@/stores/recently-viewed-store';
import { useWishlistStore } from '@/stores/wishlist-store';

const { trending, arrivals, bestSellers, offers } = homeSections;

export default function HomePage() {
  usePageTitle();
  // Read once, so the row does not change while someone looks at it.
  const [recommended] = useState(() => recommendFor([...useRecentlyViewedStore.getState().productIds, ...useWishlistStore.getState().productIds]));
  return (
    <>
      <Hero />
      <CategoryGrid />
      <Campaigns />
      <section aria-labelledby="trending-heading" className="shell pb-[clamp(4rem,8vw,7.5rem)]">
        <SectionHeading id="trending-heading" title="Trending in this demo" link={{ to: '/shop', label: 'Shop all' }} />
        <ProductGrid products={trending} />
      </section>
      <ProductRail id="new" title="New arrivals" link={{ to: '/shop?sort=newest', label: 'See the newest' }} products={arrivals} />
      <BrandGrid />
      <ProductRail id="offers" title="Special offers" description="Demo discounts on sample prices." link={{ to: '/shop?discount=5&sort=discount', label: 'All offers' }} products={offers} />
      <FinderPrompt />
      <div className="h-[clamp(4rem,8vw,7.5rem)]" />
      <ProductRail id="best" title="Best sellers" description="Sample sales data." link={{ to: '/shop?sort=popular', label: 'View all' }} products={bestSellers} />
      <section aria-labelledby="recommended-heading" className="shell">
        <SectionHeading
          id="recommended-heading"
          title={recommended.personal ? 'Recommended for you' : 'A good place to start'}
          description={recommended.personal ? 'Similar to what you viewed or saved on this device.' : 'One highly rated pick from different categories.'}
        />
        <ProductGrid products={recommended.products} />
      </section>
      <Benefits />
      <Newsletter />
    </>
  );
}
