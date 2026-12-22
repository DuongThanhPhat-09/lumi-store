import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const CART_KEY = 'lumi.cart.v1';
export const WISHLIST_KEY = 'lumi.wishlist.v1';

/** What the shop says about its results while nothing is filtered. */
export const ALL_PRODUCTS = '131 products, showing 1 to 12';

/** Fails the test on any uncaught error or console error. */
export function watchForErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

/** Fills the cart with one HomePod mini in Orange ($89) and two AirTags ($25 each), and saves one product. */
export async function seed(page: Page) {
  await page.addInitScript(
    ([cartKey, wishlistKey]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', 'yes');
      const items = [
        { productId: 'homepod-mini', colorId: 'orange', optionId: '', quantity: 1 },
        { productId: 'airtag', colorId: 'white', optionId: '', quantity: 2 },
      ];
      localStorage.setItem(cartKey, JSON.stringify({ state: { items }, version: 1 }));
      localStorage.setItem(wishlistKey, JSON.stringify({ state: { productIds: ['airtag'] }, version: 1 }));
    },
    [CART_KEY, WISHLIST_KEY] as const,
  );
}

export async function expectNoOverflow(page: Page) {
  // The browser applies media queries a frame after an emulated resize.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, 'horizontal overflow in pixels').toBeLessThanOrEqual(0);
}

export async function expectAccessible(page: Page) {
  // Halfway through a fade, text is lighter than it ends up.
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'));
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target.join(' ')} ${node.any[0]?.message ?? ''}`).join(' | ')}`)).toEqual([]);
}

export async function completeCheckout(page: Page, { express = false } = {}) {
  await page.getByLabel('Full name').fill('Sample Person');
  await page.getByLabel('Email').fill('sample@example.com');
  await page.getByLabel('Phone').fill('+1 555 010 0199');
  await page.getByRole('button', { name: 'Continue to address' }).click();
  await page.getByLabel('Address', { exact: true }).fill('1 Sample Street');
  await page.getByLabel('City').fill('Springfield');
  await page.getByLabel('State / Province').fill('California');
  await page.getByLabel('Postal code').fill('94107');
  await page.getByRole('button', { name: 'Continue to delivery' }).click();
  if (express) await page.getByRole('radio', { name: /Express/ }).check();
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  await page.getByRole('button', { name: 'Review order' }).click();
}

export const HERO_PRODUCTS = [
  ['macbook-pro-13-m1', 'Apple MacBook Pro 13-inch (M1)'],
  ['iphone-16', 'Apple iPhone 16'],
  ['galaxy-s24-ultra', 'Samsung Galaxy S24 Ultra'],
  ['airpods-2', 'Apple AirPods (2nd generation)'],
  ['wh-1000xm3', 'Sony WH-1000XM3'],
] as const;

export const carousel = (page: Page) => page.getByRole('region', { name: 'Featured products' });
export const productLink = (page: Page) => carousel(page).getByRole('link', { name: /^View / });
/** Stops the slides by asking for less motion, so a slow machine cannot change what a test is looking at. */
export const pause = (page: Page) => page.emulateMedia({ reducedMotion: 'reduce' });

/** Every slide of the hero takes the same space, with nothing cut off and the arrows beside the product. */
export async function expectSteadyHero(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/');
  await pause(page);
  const measure = () =>
    carousel(page).evaluate((region) => {
      const box = (element: Element | null | undefined) => {
        const { x, y, width: w, height: h } = element?.getBoundingClientRect() ?? new DOMRect();
        return [x, y, w, h].map(Math.round);
      };
      return { hero: box(region.closest('section.bg-tile')), region: box(region), image: box(region.querySelector('[aria-hidden="false"] img')) };
    });
  const first = await measure();
  const [left = 0, , imageWidth = 0, imageHeight = 0] = first.image;
  expect(imageWidth / imageHeight).toBeCloseTo(1.5, 1);
  expect(left).toBeGreaterThanOrEqual(0);
  expect(left + imageWidth).toBeLessThanOrEqual(width);
  // An arrow at each edge, beside the product link and halfway down the photo.
  const [previous, next, link] = await Promise.all([carousel(page).getByRole('button', { name: 'Previous product' }).boundingBox(), carousel(page).getByRole('button', { name: 'Next product' }).boundingBox(), productLink(page).boundingBox()]);
  if (!previous || !next || !link) throw new Error('The controls are not on screen');
  expect(previous.x + previous.width).toBeLessThanOrEqual(link.x + 1);
  expect(next.x).toBeGreaterThanOrEqual(link.x + link.width - 1);
  expect(next.x + next.width).toBeLessThanOrEqual(width);
  for (const arrow of [previous, next]) expect(Math.abs(arrow.y + arrow.height / 2 - link.y - link.height / 2)).toBeLessThanOrEqual(1);
  for (const [slug] of HERO_PRODUCTS.slice(1)) {
    await carousel(page).getByRole('button', { name: 'Next product' }).click();
    await expect(productLink(page)).toHaveAttribute('href', `/product/${slug}`);
    expect(await measure()).toEqual(first);
  }
  await expectNoOverflow(page);
}
