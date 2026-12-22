import { expect, test } from '@playwright/test';
import { completeCheckout, seed, watchForErrors } from './helpers';

test('navigates with the mobile menu', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await menu.getByRole('link', { name: 'Smart Home' }).click();
  await expect(page).toHaveURL(/category=smart-home/);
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
  await drawer.getByRole('button', { name: 'Show 5 products' }).click();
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
  await drawer.getByRole('checkbox', { name: /^Tonara/ }).check();
  await expect(page).toHaveURL(/category=audio&brand=tonara/);
  await expect(drawer.getByRole('button', { name: /^Show \d+ products$/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleName('Filters 2 selected');

  await trigger.click();
  await drawer.getByRole('button', { name: 'Clear all' }).click();
  await expect(drawer.getByRole('button', { name: 'Show 38 products' })).toBeVisible();
  await expect(page).toHaveURL(/\/shop$/);
});

test('quick add works without hover', async ({ page }) => {
  await page.goto('/shop');
  const button = page.getByRole('button', { name: 'Quick add Tonara Arc One' });
  await expect(button).toBeVisible();
  await button.tap();
  const sheet = page.getByRole('dialog', { name: 'Choose a color for Arc One' });
  await sheet.getByRole('radio', { name: 'Sand' }).tap();
  await sheet.getByRole('button', { name: 'Add to Cart' }).tap();
  await expect(page.getByText('Arc One in Sand added to your cart')).toBeVisible();
});

test('the purchase bar follows until the main buttons are in view', async ({ page }) => {
  await page.goto('/product/arc-one-headphones?color=sand');
  const bar = page.getByRole('region', { name: 'Buy' });
  await expect(bar).toContainText('Sand, $349');
  await bar.getByRole('button', { name: /^Add to Cart/ }).tap();
  const toast = page.getByText('Arc One in Sand added to your cart');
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
  await page.goto('/product/arc-one-headphones');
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
  const viewer = page.getByRole('dialog', { name: 'Arc One images' });
  await expect(viewer.getByText('2 of 3')).toBeVisible();
  await swipe(320, 90, 420);
  await expect(viewer.getByText('3 of 3')).toBeVisible();
  await swipe(90, 320, 420);
  await expect(viewer.getByText('2 of 3')).toBeVisible();
  await viewer.getByRole('button', { name: 'Close image view' }).press('Enter');
  await expect(viewer).toBeHidden();
});
