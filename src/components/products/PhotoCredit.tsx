import { useEffect, useState } from 'react';
import type { ImageCredit } from '@/data/image-credits';
import type { ProductImage } from '@/types';

/** Names the photographer and the license right below the photo. The full list is on the image credits page. */
export function PhotoCredit({ slug, image }: { slug: string; image: ProductImage | undefined }) {
  const [credits, setCredits] = useState<Record<string, ImageCredit | undefined>>({});
  useEffect(() => {
    let current = true;
    // Kept out of the main bundle. If it cannot be loaded, the credits page still has everything.
    import('@/data/image-credits').then(
      (module) => {
        if (current) setCredits(module.imageCredits);
      },
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, []);

  if (!image) return <p>No freely licensed photo of this exact model was found, so none is shown.</p>;
  const credit = credits[`${slug}/${image.id}`];
  // Holds the line while the credit loads, so nothing below it moves.
  if (!credit) return <p className="min-h-5" />;
  const link = 'underline underline-offset-2 hover:text-ink';
  return (
    <p className="min-h-5 wrap-anywhere">
      Photo:{' '}
      <a href={credit.page} target="_blank" rel="noreferrer" className={link}>
        {credit.author}
      </a>
      ,{' '}
      <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className={link}>
        {credit.license}
      </a>
      , cropped and resized.
    </p>
  );
}
