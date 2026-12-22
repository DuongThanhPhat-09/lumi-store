import { Link } from 'react-router';
import { ButtonLink } from '@/components/common/Button';
import { Picture } from '@/components/common/Picture';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { usePageTitle } from '@/hooks/use-page-title';
import { getProductBySlug } from '@/lib/catalog';
import { variantImage } from '@/lib/images';

const questions = [
  { title: 'Is it a real product?', body: 'Every product has a real name and real specifications. Each product page links to the page the specifications were checked against.' },
  { title: 'Is there an honest photo?', body: 'Only photographs of the exact model are used, never a render or a similar product. A finish is only offered when a photo of it exists.' },
  { title: 'Is everything else labeled?', body: 'Prices, stock, ratings, reviews, delivery times and promo codes are sample data, and the store says so where you see them.' },
];

const values = [
  { term: 'Clarity', detail: 'Say what a thing is, what it does and what it costs, in that order and in plain words.' },
  { term: 'Restraint', detail: 'Leave out whatever does not help someone choose. No countdowns, no fake urgency, no crossed-out promises.' },
  { term: 'Access', detail: 'Everything works with a keyboard, at large text sizes and on a small phone.' },
];

const pictured = ['fujifilm-x100v', 'airpods-max', 'mac-studio-2022'].flatMap((slug) => getProductBySlug(slug) ?? []);

export default function AboutPage() {
  usePageTitle('About');
  const brands = new Set(products.map((product) => product.brand)).size;
  return (
    <>
      <section className="shell pt-14 pb-12 lg:pt-24 lg:pb-16">
        <h1 className="max-w-[15ch] text-display">An electronics store, shown honestly.</h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed text-soft">
          LUMI is a portfolio project: a complete storefront for real electronics, from search to a sample order, that runs entirely in your browser.
        </p>
      </section>

      <ul className="shell grid grid-cols-1 gap-5 sm:grid-cols-3">
        {pictured.map((product) => (
          <li key={product.id} className="aspect-square overflow-hidden rounded-tile bg-tile">
            <Picture image={variantImage(product)} alt={product.images[0]?.alt ?? ''} sizes="(min-width: 1440px) 430px, (min-width: 640px) 30vw, 92vw" priority className="size-full object-cover" />
          </li>
        ))}
      </ul>

      <section aria-labelledby="philosophy-heading" className="shell section-gap grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
        <h2 id="philosophy-heading" className="max-w-[16ch] text-title">
          Choosing electronics should not be work.
        </h2>
        <div className="max-w-prose space-y-5 text-lg leading-relaxed text-soft">
          <p>Most electronics stores ask you to read forty rows of specifications before you know whether something suits you. LUMI starts with a sentence, a good photo and the few numbers that matter.</p>
          <p>
            The catalog covers {products.length} products from {brands} brands in {categories.length} categories. You can filter it, search it, or describe what you need to the Smart Finder in your own words.
          </p>
        </div>
      </section>

      <section aria-labelledby="curation-heading" className="bg-tile">
        <div className="shell section-gap">
          <h2 id="curation-heading" className="text-title">
            Three questions for every product page
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-16">
            {questions.map((question, index) => (
              <li key={question.title} className="border-t border-ink pt-5">
                <p aria-hidden="true" className="text-sm font-semibold text-soft tabular-nums">
                  {index + 1}
                </p>
                <h3 className="mt-6 text-heading">{question.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-soft">{question.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="values-heading" className="shell section-gap grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <h2 id="values-heading" className="max-w-[14ch] text-title">
          What guides the design
        </h2>
        <dl>
          {values.map((value) => (
            <div key={value.term} className="grid gap-2 border-t border-line py-6 last:border-b sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-lg font-semibold tracking-tight">{value.term}</dt>
              <dd className="max-w-prose leading-relaxed text-soft">{value.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="disclosure-heading" className="shell pb-24">
        <div className="grid grid-cols-1 gap-8 rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
          <h2 id="disclosure-heading" className="max-w-[18ch] text-title big-text:text-[10vw]">
            This is a portfolio demonstration
          </h2>
          <div className="space-y-5 leading-relaxed text-soft">
            <p>
              LUMI is not a real company and has no connection with the brands it shows. Product names and logos belong to their owners. Prices, stock, ratings and reviews are sample data written for this project. The photos come from Wikimedia Commons and are listed on the{' '}
              <Link to="/image-credits" className="underline underline-offset-2 hover:text-ink">
                image credits page
              </Link>
              .
            </p>
            <p>Nothing is for sale. There is no payment, no real account and no server. Your cart, wishlist, sample orders and demo profile are saved on this device only, and no card number is ever asked for.</p>
            <ButtonLink to="/shop" className="mt-2">
              Explore the store
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
