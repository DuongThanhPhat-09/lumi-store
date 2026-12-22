import { Bot, HeartHandshake, MapPinned, ShieldCheck } from 'lucide-react';

const benefits = [
  { icon: ShieldCheck, title: 'Nothing to lose', body: 'No payment, no password, no tracking. The checkout is a demonstration from start to finish.' },
  { icon: Bot, title: 'A finder that explains itself', body: 'Fixed rules match your words to the catalog, and it says so when it cannot check something.' },
  { icon: MapPinned, title: 'Your data stays here', body: 'The cart, wishlist and demo orders are kept in this browser and never sent to a server.' },
  { icon: HeartHandshake, title: 'Honest labels', body: 'Sample prices, sample stock and sample reviews are marked as what they are.' },
];

/** What visitors can rely on. Nothing here promises a service the demo does not provide. */
export function Benefits() {
  return (
    <section aria-labelledby="benefits-heading" className="shell section-gap">
      <h2 id="benefits-heading" className="max-w-[20ch] text-title">
        Good to know before you browse
      </h2>
      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(({ icon: Icon, title, body }) => (
          <li key={title}>
            <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="mt-4 text-lg tracking-tight">{title}</h3>
            <p className="mt-2 max-w-sm leading-relaxed text-muted">{body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
