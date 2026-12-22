import { expect, test } from '@playwright/test';
import { completeCheckout, expectSteadyHero, pause, seed, watchForErrors } from './helpers';

test('navigates with the mobile menu', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await menu.getByRole('link', { name: 'Gaming' }).click();
  await expect(page).toHaveURL(/category=gaming/);
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  expect(errors).toEqual([]);
});

test('filters in the mobile drawer', async ({ page }) => {
  await page.goto('/shop');
  await page.getByRole('button', { name: /^Filters/ }).click();
  const drawer = page.getByRole('dialog', { name: 'Filters' });
  await drawer.getByText('Wearables').click();
  await drawer.getByRole('button', { name: 'Show 13 products' }).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wearables');
});

test('buys on a phone', async ({ page }) => {
  await seed(page);
  await page.goto('/checkout');
  await completeCheckout(page);
  await page.getByRole('button', { name: /place demo order/i }).click();
  await expect(page.getByText(/^DEMO-/)).toBeVisible();
});

test('the filter drawer applies, clears and gives focus back', async ({ page }) => {
  await page.goto('/shop');
  const trigger = page.getByRole('button', { name: /^Filters/ });
  await trigger.click();
  const drawer = page.getByRole('dialog', { name: 'Filters' });
  await drawer.getByRole('checkbox', { name: /^Audio/ }).check();
  await drawer.getByRole('checkbox', { name: /^Apple/ }).check();
  await expect(page).toHaveURL(/category=audio&brand=apple/);
  await expect(drawer.getByRole('button', { name: /^Show \d+ products$/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleName('Filters 2 selected');

  await trigger.click();
  await drawer.getByRole('button', { name: 'Clear all' }).click();
  await expect(drawer.getByRole('button', { name: 'Show 131 products' })).toBeVisible();
  await expect(page).toHaveURL(/\/shop$/);
});

test('quick add works without hover', async ({ page }) => {
  await page.goto('/shop?q=homepod');
  const button = page.getByRole('button', { name: 'Quick add Apple HomePod mini' });
  await expect(button).toBeVisible();
  await button.tap();
  const sheet = page.getByRole('dialog', { name: 'Choose a version of HomePod mini' });
  await sheet.getByRole('radio', { name: 'Orange' }).tap();
  await sheet.getByRole('button', { name: 'Add to Cart' }).tap();
  await expect(page.getByText('HomePod mini in Orange added to your cart')).toBeVisible();
});

test('the purchase bar follows until the main buttons are in view', async ({ page }) => {
  await page.goto('/product/homepod-mini?color=orange');
  const bar = page.getByRole('region', { name: 'Buy' });
  await expect(bar).toContainText('$89, Orange');
  await bar.getByRole('button', { name: /^Add to Cart/ }).tap();
  const toast = page.getByText('HomePod mini in Orange added to your cart');
  await expect(toast).toBeVisible();
  const [toastBox, barBox] = [await toast.boundingBox(), await bar.boundingBox()];
  expect((toastBox?.y ?? 0) + (toastBox?.height ?? 0)).toBeLessThanOrEqual(barBox?.y ?? 0);
  await page.getByRole('button', { name: 'Add to Wishlist' }).scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  // The last line of the page can still be read above the bar.
  await page.evaluate(() => { scrollTo(0, document.documentElement.scrollHeight); });
  const last = await page.getByText('not a real shop').boundingBox();
  expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThanOrEqual((await bar.boundingBox())?.y ?? 0);
});

test('swiping changes the image in the gallery and the zoom viewer', async ({ page }) => {
  await page.goto('/product/homepod-mini');
  const swipe = async (from: number, to: number, y: number) => {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
    for (let step = 1; step <= 5; step++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + ((to - from) * step) / 5, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  // Raw touches do not wait for anything, and the page's code can arrive after the load event.
  await expect(page.getByRole('button', { name: 'Zoom image 1 of 3' })).toBeVisible();
  await swipe(320, 90, 300);
  await expect(page.getByRole('button', { name: 'Zoom image 2 of 3' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // The keyboard still works straight after a swipe. (A tap cannot be tested here: the emulator drops the first one, even on a blank page.)
  await page.getByRole('button', { name: 'Zoom image 2 of 3' }).press('Enter');
  const viewer = page.getByRole('dialog', { name: 'HomePod mini images' });
  await expect(viewer.getByText('2 of 3')).toBeVisible();
  await swipe(320, 90, 420);
  await expect(viewer.getByText('3 of 3')).toBeVisible();
  await swipe(90, 320, 420);
  await expect(viewer.getByText('2 of 3')).toBeVisible();
  await viewer.getByRole('button', { name: 'Close image view' }).press('Enter');
  await expect(viewer).toBeHidden();
});

test('swiping changes the product at the top of the homepage without opening it', async ({ page }) => {
  await page.goto('/');
  const carousel = page.getByRole('region', { name: 'Featured products' });
  const link = carousel.getByRole('link', { name: /^View / });
  await pause(page);
  const box = await link.boundingBox();
  if (!box) throw new Error('The product is not on screen');
  const session = await page.context().newCDPSession(page);
  const drag = async (from: [number, number], to: [number, number]) => {
    const at = (part: number) => [{ x: from[0] + (to[0] - from[0]) * part, y: from[1] + (to[1] - from[1]) * part }];
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
    for (let step = 1; step <= 5; step++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(step / 5) });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const y = box.y + box.height / 2;
  await expect(link).toHaveAttribute('href', '/product/macbook-pro-13-m1');
  await drag([300, y], [100, y]);
  await expect(link).toHaveAttribute('href', '/product/iphone-16');
  await drag([100, y], [300, y]);
  await expect(link).toHaveAttribute('href', '/product/macbook-pro-13-m1');
  await expect(page).toHaveURL('/');

  // A vertical drag that starts on the product scrolls the page.
  await drag([200, y], [200, y - 250]);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect(link).toHaveAttribute('href', '/product/macbook-pro-13-m1');
});

for (const width of [320, 375]) {
  test(`the homepage carousel keeps its size on every slide at ${width}px`, async ({ page }) => {
    await expectSteadyHero(page, width);
  });
}
