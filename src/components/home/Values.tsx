const values = [
  { title: 'Curated technology', body: 'A short list on purpose. Each product earns its place by doing one job clearly well, so choosing takes minutes and not evenings.' },
  { title: 'Thoughtful design', body: 'We look for honest materials, quiet interfaces and objects that still look right on the shelf a few years from now.' },
  { title: 'Exceptional experience', body: 'Clear descriptions, plain prices and no clutter between you and the thing you came for.' },
];

/** Brand positioning only. Nothing here promises a service the demo does not provide. */
export function Values() {
  return (
    <section aria-labelledby="values-heading" className="shell section-gap">
      <h2 id="values-heading" className="max-w-[18ch] text-title">
        Fewer things, chosen with more care.
      </h2>
      <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-16 lg:gap-16">
        {values.map((value) => (
          <li key={value.title} className="border-t border-ink pt-5">
            <h3 className="text-lg tracking-tight">{value.title}</h3>
            <p className="mt-3 max-w-sm leading-relaxed text-muted">{value.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
