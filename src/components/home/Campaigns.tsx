import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { CAMPAIGNS } from '@/data/home';
import { getProductBySlug } from '@/lib/catalog';
import { variantImage } from '@/lib/images';

/** Two editorial picks. The text sits below the photo, so it stays readable on any picture. */
export function Campaigns() {
  return (
    <section aria-labelledby="campaigns-heading" className="shell pb-[clamp(4rem,8vw,7.5rem)]">
      <h2 id="campaigns-heading" className="sr-only">
        Featured
      </h2>
      <ul className="grid grid-cols-1 gap-x-5 gap-y-10 md:grid-cols-2">
        {CAMPAIGNS.map((campaign) => {
          const product = getProductBySlug(campaign.slug);
          return (
            <li key={campaign.to}>
              <Link to={campaign.to} className="group block">
                <span className="block aspect-[4/3] overflow-hidden rounded-tile bg-tile">
                  {product && <Picture image={variantImage(product)} alt="" sizes="(min-width: 1440px) 654px, (min-width: 768px) 45vw, 92vw" className="size-full object-cover duration-1000 group-hover:scale-[1.02]" />}
                </span>
                <span className="mt-5 block text-heading font-semibold">{campaign.title}</span>
                <span className="mt-1.5 block max-w-md text-muted">{campaign.body}</span>
                <span className="mt-3 inline-block text-[0.9375rem] font-semibold underline decoration-ink/25 underline-offset-6 group-hover:decoration-ink">{campaign.action}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
