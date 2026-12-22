import { fileURLToPath } from 'node:url';
import { runnerImport, type Plugin } from 'vite';
import type { RouteHints } from '../src/app/route-hints';

/** Route pattern (first path segment) to the page module that renders it. */
const PAGES: Record<string, string> = {
  shop: 'ShopPage',
  product: 'ProductPage',
  cart: 'CartPage',
  checkout: 'CheckoutPage',
  'order-confirmation': 'OrderConfirmationPage',
  wishlist: 'WishlistPage',
  about: 'AboutPage',
};

/**
 * Runs in the browser before the app loads. It is turned into text, so it cannot use anything from this file.
 * The address decides what is preloaded, so no page pays for another page's files.
 */
function preload(hints: RouteHints, chunks: Record<string, string[]>) {
  const add = (attributes: Record<string, string>) => {
    const link = document.createElement('link');
    for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
    document.head.append(link);
  };
  const image = (srcSet: string, sizes: string, media = 'all') => {
    add({ rel: 'preload', as: 'image', fetchpriority: 'high', imagesrcset: srcSet, imagesizes: sizes, media });
  };
  const product = (slug: string, color: string, sizes: string) => {
    image(hints.productWidths.map((width) => `/images/products/${slug}/${color}-1-${width}.webp ${width}w`).join(', '), sizes);
  };

  const [segment = '', slug = ''] = location.pathname.split('/').filter(Boolean);
  // An address such as /constructor would otherwise find what every object inherits.
  const files = Object.hasOwn(chunks, segment) ? chunks[segment] : undefined;
  for (const href of files ?? []) add({ rel: 'modulepreload', href });
  if (!segment) for (const { srcSet, sizes, media } of hints.hero) image(srcSet, sizes, media);
  if (segment === 'shop' && !location.search) product(hints.shopSlug, hints.colors[hints.shopSlug]?.[0] ?? '', hints.cardSizes);
  const colors = segment === 'product' ? hints.colors[slug] : undefined;
  if (colors?.[0]) {
    const asked = new URLSearchParams(location.search).get('color') ?? '';
    product(slug, colors.includes(asked) ? asked : colors[0], hints.productSizes);
  }
}

/**
 * Adds a small inline script that starts loading the current route's code and main image straight away.
 * Without it, the browser only finds out about them after the main bundle has loaded and run.
 */
export function routeHintsPlugin(): Plugin {
  return {
    name: 'lumi-route-hints',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: async (html, { bundle }) => {
        const outputs = Object.values(bundle ?? {}).flatMap((output) => (output.type === 'chunk' ? [output] : []));
        const loaded = new Set(outputs.filter((chunk) => chunk.isEntry).flatMap((chunk) => [chunk.fileName, ...chunk.imports]));
        const chunks = Object.fromEntries(
          Object.entries(PAGES).map(([segment, page]) => {
            const chunk = outputs.find((output) => output.facadeModuleId?.endsWith(`/pages/${page}.tsx`));
            if (!chunk) throw new Error(`No chunk found for ${page}`);
            return [segment, [chunk.fileName, ...chunk.imports].filter((file) => !loaded.has(file)).map((file) => `/${file}`)];
          }),
        );
        const { module } = await runnerImport<{ routeHints: () => RouteHints }>(fileURLToPath(new URL('../src/app/route-hints.ts', import.meta.url)), {
          configFile: false,
          resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
        });
        // Text waits for this file on every page. Asked for late, it moves the text that was already on screen.
        const fonts = Object.keys(bundle ?? {}).filter((file) => /(^|\/)manrope-latin-wght-normal-[\w-]+\.woff2$/.test(file));
        const [font] = fonts;
        if (!font || fonts.length > 1) throw new Error(`Expected one Latin font file, found ${fonts.length}`);
        const fontLink = `<link rel="preload" as="font" type="font/woff2" href="/${font}" crossorigin>`;
        // `<` is escaped so the data can never close the script element.
        const data = [module.routeHints(), chunks].map((value) => JSON.stringify(value).replaceAll('<', '\\u003c')).join(',');
        // After the viewport tag, or a phone would pick images for a 980px page. Before the stylesheet, which would hold it up.
        // The font comes last, so the main image is asked for first.
        const anchor = /<meta name="viewport"[^>]*>/i;
        if (!anchor.test(html)) throw new Error('index.html needs a viewport meta tag');
        return html.replace(anchor, (meta) => `${meta}\n    <script>(${preload.toString()})(${data})</script>\n    ${fontLink}`);
      },
    },
  };
}
