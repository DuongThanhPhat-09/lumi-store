import { ButtonLink } from '@/components/common/Button';
import { HeroCarousel } from './HeroCarousel';

/** One headline, one sentence, one action and one product at a time. The demo notice is in the benefits section and the footer. */
export function Hero() {
  return (
    <section className="bg-tile">
      <div className="shell grid grid-cols-1 items-center gap-x-8 gap-y-8 pt-10 pb-6 md:grid-cols-2 md:py-10 lg:py-12 lg:grid-cols-[9fr_11fr] lg:gap-x-12 xl:gap-x-16">
        <div>
          {/* Sized to its column, so the second line never breaks. */}
          <h1 className="text-[length:min(calc(0.5rem+6.8vw),2.5rem)] leading-[1.1] tracking-[-0.035em] text-balance md:text-[length:min(calc(0.5rem+3.3vw),3.5rem)]">Technology, thoughtfully chosen.</h1>
          <p className="mt-4 max-w-[24rem] leading-relaxed text-balance text-soft lg:mt-5 lg:text-[1.0625rem]">Explore everyday technology from the brands you love.</p>
          <ButtonLink to="/shop" size="lg" className="mt-7 lg:mt-8">
            Explore products
          </ButtonLink>
        </div>
        <HeroCarousel />
      </div>
    </section>
  );
}
