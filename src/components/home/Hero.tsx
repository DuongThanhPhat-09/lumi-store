import type { MouseEvent } from 'react';
import { ButtonLink } from '@/components/common/Button';
import { HERO } from '@/lib/scenes';

/** The link only scrolls. This takes keyboard focus along, unless the page opens in a new tab or window. */
function focusBestSellers(event: MouseEvent) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  document.getElementById('best-sellers')?.focus({ preventScroll: true });
}

/** Full-width still life on large screens. On small screens the set sits below the copy and its wall blends into the section. */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#ddd5c9]">
      <div className="shell relative z-10 pt-12 pb-2 sm:pt-16 lg:flex lg:h-[min(calc(100svh-4rem),53.5vw)] lg:min-h-136 lg:flex-col lg:justify-center lg:pt-0 lg:pb-4 xl:pb-16">
        <h1 className="rise-in max-w-[10ch] text-display big-text:text-[length:min(2.625rem,22vw)]">Designed for the way you live.</h1>
        <p className="rise-in mt-6 max-w-[26rem] text-[1.0625rem] leading-relaxed text-neutral-800 [animation-delay:90ms] lg:max-w-[21rem] xl:max-w-[23rem]">
          Discover thoughtfully selected technology that makes every moment better.
        </p>
        <div className="rise-in mt-8 flex flex-wrap gap-3 [animation-delay:180ms] lg:max-xl:flex-col lg:max-xl:items-start">
          <ButtonLink to="/shop" size="lg">
            Explore Collection
          </ButtonLink>
          <ButtonLink to="/#best-sellers" size="lg" variant="secondary" onClick={focusBestSellers}>
            Shop Best Sellers
          </ButtonLink>
        </div>
      </div>
      <picture>
        <source media={HERO.wideQuery} srcSet={HERO.wide.srcSet} sizes={HERO.sizes} width={2800} height={1500} />
        <img
          src={HERO.tall.src}
          srcSet={HERO.tall.srcSet}
          sizes={HERO.sizes}
          width={1200}
          height={1300}
          fetchPriority="high"
          alt="A still life of LUMI products in window light: a sage portable speaker, sand headphones, earbuds, a gold watch and a clay-colored lamp"
          className="-mt-10 aspect-[12/11] w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,black_14%)] sm:-mt-[32vw] sm:aspect-square sm:object-[50%_25%] lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto lg:h-full lg:object-[72%_80%] lg:[mask-image:none]"
        />
      </picture>
    </section>
  );
}
