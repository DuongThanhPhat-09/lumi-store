import { ButtonLink } from '@/components/common/Button';
import { Picture } from '@/components/common/Picture';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { usePageTitle } from '@/hooks/use-page-title';
import { sceneImage } from '@/lib/images';

const questions = [
  { title: 'Would we miss it?', body: 'If a product left the house for a week, would anyone notice? The ones that pass tend to be simple, dependable and used every day.' },
  { title: 'Is it honest?', body: 'Materials should be what they look like. Controls should do what they suggest. A specification should mean something in use.' },
  { title: 'Will it age well?', body: 'We favor shapes and colors that settle into a room over products designed to look new for one season.' },
];

const values = [
  { term: 'Restraint', detail: 'Leave out whatever does not help. A smaller choice, made well, is a better service than a larger one.' },
  { term: 'Clarity', detail: 'Say what a thing is, what it does and what it costs, in that order and in plain words.' },
  { term: 'Warmth', detail: 'Technology lives with people. It should feel at home next to books, plants and half-finished coffee.' },
];

export default function AboutPage() {
  usePageTitle('About');
  return (
    <>
      <section className="shell pt-14 pb-12 lg:pt-24 lg:pb-16">
        <h1 className="max-w-[15ch] text-display">Technology, beautifully considered.</h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed text-soft">
          LUMI is a concept for a different kind of electronics store. One that starts with how you live, carries less, and takes the time to explain why each thing is there.
        </p>
      </section>

      <div className="shell">
        <Picture
          image={sceneImage('about', [640, 1200, 2000, 2400])}
          alt="A walnut turntable, a fabric home speaker, a small camera and a keyboard arranged in window light"
          sizes="(min-width: 1440px) 1328px, 92vw"
          width={2400}
          height={1350}
          priority
          className="aspect-[4/3] w-full rounded-tile bg-tile object-cover sm:aspect-video"
        />
      </div>

      <section aria-labelledby="philosophy-heading" className="shell section-gap grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
        <h2 id="philosophy-heading" className="max-w-[16ch] text-title">
          Good technology gets quieter over time.
        </h2>
        <div className="max-w-prose space-y-5 text-lg leading-relaxed text-soft">
          <p>The best things we own rarely ask for attention. A lamp that is always the right brightness. Headphones you forget you are wearing. A phone that lasts until you get home.</p>
          <p>
            LUMI is built around that idea. The range covers {categories.length} categories and {products.length} products, small enough to look through in one sitting and broad enough to furnish a day.
          </p>
        </div>
      </section>

      <section aria-labelledby="curation-heading" className="bg-tile">
        <div className="shell section-gap">
          <h2 id="curation-heading" className="text-title">
            Three questions before anything joins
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
          What we mean by design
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
              LUMI is not a real company. The brands, products, prices, stock levels and ratings are fictional and were written for this project. Product images are original 3D renders made for the demo.
            </p>
            <p>The store runs entirely in your browser. There is no account, no payment and no server. Your cart, wishlist and recent searches are saved on this device only, and checkout details are never saved at all.</p>
            <ButtonLink to="/shop" className="mt-2">
              Explore the store
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
