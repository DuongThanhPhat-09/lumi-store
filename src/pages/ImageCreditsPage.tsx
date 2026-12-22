import { imageCredits } from '@/data/image-credits';
import { products } from '@/data/products';
import { usePageTitle } from '@/hooks/use-page-title';
import { fullName } from '@/lib/catalog';

const external = 'underline underline-offset-2 hover:text-ink';

export default function ImageCreditsPage() {
  usePageTitle('Image credits');
  const pictured = products.filter((product) => product.images.length > 0);
  const missing = products.filter((product) => product.images.length === 0);
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="text-title">Image credits</h1>
      <div className="mt-5 max-w-prose space-y-4 leading-relaxed text-soft">
        <p>
          Every product photo comes from Wikimedia Commons, where its author published it under a free license or in the public domain. Each photo was cropped to a square, resized and saved as WebP. Where a photo was too narrow for the square, its background was extended at the edges. One photo each of the MacBook Pro 13-inch (M1), iPhone 16, Galaxy S24 Ultra, AirPods (2nd generation) and WH-1000XM3 also appears on the homepage with its background removed. The cropped versions of photos under a ShareAlike license stay under that same license.
        </p>
        <p>The authors and manufacturers have nothing to do with this demo and do not endorse it. Product names and logos are trademarks of their owners.</p>
      </div>
      <ul className="mt-10 border-t border-line">
        {pictured.map((product) => (
          <li key={product.id} id={product.slug} className="grid scroll-mt-24 gap-x-8 gap-y-2 border-b border-line py-4 text-[0.9375rem] md:grid-cols-[18rem_1fr]">
            <h2 className="text-base">{fullName(product)}</h2>
            <ul className="space-y-1 text-muted">
              {product.images.map((image) => {
                const credit = imageCredits[`${product.slug}/${image.id}`];
                return (
                  credit && (
                    <li key={image.id} className="wrap-anywhere">
                      <a href={credit.page} target="_blank" rel="noreferrer" className={external}>
                        {credit.title}
                      </a>{' '}
                      by {credit.author},{' '}
                      <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className={external}>
                        {credit.license}
                      </a>
                    </li>
                  )
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
      {missing.length > 0 && <p className="mt-8 max-w-prose text-soft">Shown with a placeholder, because no freely licensed photo of the exact model was found: {missing.map(fullName).join(', ')}.</p>}
    </div>
  );
}
