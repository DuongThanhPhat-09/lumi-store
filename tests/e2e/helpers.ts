import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const CART_KEY = 'lumi.cart.v1';
export const WISHLIST_KEY = 'lumi.wishlist.v1';

/** Fails the test on any uncaught error or console error. */
export function watchForErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

/** Fills the cart with one Arc One in Sand ($349) and two indigo cables ($25 each), and saves one product. */
export async function seed(page: Page) {
  await page.addInitScript(
    ([cartKey, wishlistKey]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', 'yes');
      const items = [
        { productId: 'aud-01', colorId: 'sand', quantity: 1 },
        { productId: 'acc-05', colorId: 'indigo', quantity: 2 },
      ];
      localStorage.setItem(cartKey, JSON.stringify({ state: { items }, version: 1 }));
      localStorage.setItem(wishlistKey, JSON.stringify({ state: { productIds: ['hom-01'] }, version: 1 }));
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
  await page.getByRole('button', { name: /^Continue to/ }).click();
  if (express) await page.getByRole('radio', { name: /Express/ }).check();
  await page.getByRole('button', { name: 'Review order' }).click();
}
