/**
 * The products at the top of the homepage, in order. Each picture is a cut-out of the catalog photo named by `photo`,
 * which holds its license record.
 */
export const HERO_SLIDES = [
  { slug: 'macbook-pro-13-m1', photo: 'macbook-pro-13-m1/angle', alt: 'An open 13-inch Apple MacBook Pro (M1), seen from an angle' },
  { slug: 'iphone-16', photo: 'iphone-16/ultramarine', alt: 'The back of an Apple iPhone 16 in ultramarine' },
  { slug: 'galaxy-s24-ultra', photo: 'galaxy-s24-ultra/pen', alt: 'A Samsung Galaxy S24 Ultra lying flat with its S Pen partly pulled out' },
  { slug: 'airpods-2', photo: 'airpods-2/white', alt: 'Apple AirPods (2nd generation) in their open charging case' },
  { slug: 'wh-1000xm3', photo: 'wh-1000xm3/flat', alt: 'Black Sony WH-1000XM3 headphones lying flat' },
] as const;

/** Hand-picked order for the first product row. */
export const FEATURED_SLUGS = [
  'iphone-17-pro-max',
  'macbook-air-15-m4',
  'wh-1000xm3',
  'galaxy-z-fold7',
  'apple-watch-ultra-3',
  'dji-mini-4-pro',
  'logitech-mx-master-3s',
  'nintendo-switch-2',
] as const;

export const CAMPAIGNS = [
  { slug: 'fujifilm-x-t5', to: '/shop?category=cameras', title: 'Cameras for people who go outside', body: 'Small mirrorless bodies, pocketable classics and drones that weigh less than 250 grams.', action: 'Shop cameras' },
  { slug: 'airpods-max', to: '/shop?category=audio', title: 'Listen without the room', body: 'Headphones and earbuds that quiet a train, an office or a very loud neighbor.', action: 'Shop audio' },
] as const;
