import { expect, test } from '@playwright/test';
import { carousel, expectAccessible, expectSteadyHero, HERO_PRODUCTS, pause, productLink, watchForErrors } from './helpers';

const isDecoded = (image: Element) => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0;

test('shows one product and moves with the arrows and the indicators', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('/');
  await pause(page);
  const link = productLink(page);
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAccessibleName(/^View Apple MacBook Pro 13-inch \(M1\):/);
  for (const [slug, name] of [...HERO_PRODUCTS.slice(1), HERO_PRODUCTS[0]]) {
    await carousel(page).getByRole('button', { name: 'Next product' }).click();
    await expect(link).toHaveAttribute('href', `/product/${slug}`);
    await expect(carousel(page).getByRole('link', { name: `Photo credits for ${name}` })).toBeVisible();
    await expect.poll(() => link.getByRole('img').evaluate(isDecoded)).toBe(true);
  }
  await carousel(page).getByRole('button', { name: 'Previous product' }).click();
  await expect(link).toHaveAttribute('href', '/product/wh-1000xm3');
  await carousel(page).getByRole('button', { name: 'Show Samsung Galaxy S24 Ultra, 3 of 5' }).click();
  await expect(link).toHaveAttribute('href', '/product/galaxy-s24-ultra');
  await expect(page).toHaveURL('/');
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('opens the product on screen, and its photo credit', async ({ page }) => {
  await page.goto('/');
  await pause(page);
  await carousel(page).getByRole('button', { name: 'Show Sony WH-1000XM3, 5 of 5' }).click();
  await productLink(page).click();
  await expect(page).toHaveURL('/product/wh-1000xm3');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('WH-1000XM3');

  await page.goBack();
  await pause(page);
  await carousel(page).getByRole('button', { name: 'Show Apple iPhone 16, 2 of 5' }).click();
  await carousel(page).getByRole('link', { name: 'Photo credits for Apple iPhone 16' }).click();
  await expect(page).toHaveURL('/image-credits#iphone-16');
  await expect(page.getByRole('heading', { name: 'Apple iPhone 16', exact: true })).toBeInViewport();
});

test('works with the keyboard and leaves the hidden slides out', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Explore products' }).focus();
  const reached: string[] = [];
  for (let stop = 0; stop < 9; stop++) {
    await page.keyboard.press('Tab');
    reached.push(await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? '').trim()));
  }
  expect(reached.filter((name) => name.startsWith('View '))).toHaveLength(1);
  expect(reached.filter((name) => name.startsWith('Show '))).toHaveLength(5);
  expect(reached.at(-1)).toBe('Photo credits for Apple MacBook Pro 13-inch (M1)');

  await carousel(page).getByRole('button', { name: 'Next product' }).focus();
  await page.keyboard.press('Enter');
  await expect(productLink(page)).toHaveAttribute('href', '/product/iphone-16');
});

test('changes by itself after five seconds, but not under the mouse', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const link = productLink(page);
  // The timer starts once the next photo has arrived.
  await expect.poll(() => carousel(page).locator('img').evaluateAll((images) => images.length === 2 && images.every((image) => (image as HTMLImageElement).complete))).toBe(true);
  await page.clock.runFor(5100);
  await expect(link).toHaveAttribute('href', '/product/iphone-16');
  await carousel(page).hover();
  await page.clock.runFor(16_000);
  await expect(link).toHaveAttribute('href', '/product/iphone-16');
});

test('stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  await expect.poll(() => carousel(page).locator('img').count()).toBe(2);
  await page.clock.runFor(16_000);
  await expect(productLink(page)).toHaveAttribute('href', '/product/macbook-pro-13-m1');
  await carousel(page).getByRole('button', { name: 'Next product' }).click();
  await expect(productLink(page)).toHaveAttribute('href', '/product/iphone-16');
});

// Phone widths are in mobile.spec.ts: a desktop window that narrow loses part of its width to the scrollbar.
for (const width of [768, 1024, 1440, 1920]) {
  test(`keeps its size on every slide at ${width}px`, async ({ page }) => {
    await expectSteadyHero(page, width);
  });
}
