import { expect, test } from '@playwright/test';
import { CART_KEY, expectAccessible, expectNoOverflow, watchForErrors } from './helpers';

test('quick add asks for a color and adds exactly that one', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('/shop');
  const card = page.getByRole('article').filter({ hasText: 'Arc One' });
  await card.hover();
  const trigger = card.getByRole('button', { name: 'Quick add Tonara Arc One' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Choose a color for Arc One' });
  await expect(dialog).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_KEY)).toBeNull();

  await dialog.getByRole('radio', { name: 'Indigo' }).check();
  await expect(dialog.getByRole('img', { name: /Arc One in Indigo/ })).toHaveAttribute('src', /indigo-1/);
  await expect(dialog.getByText('Only 3 left in this color')).toBeVisible();
  await expectAccessible(page);
  await dialog.getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByText('Arc One in Indigo added to your cart')).toBeVisible();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_KEY)).toContain('"items":[{"productId":"aud-01","colorId":"indigo","quantity":1}]');
  expect(errors).toEqual([]);
});

test('quick add blocks a sold-out color', async ({ page }) => {
  await page.goto('/shop?q=arc%20lite');
  await page.getByRole('article').hover();
  await page.getByRole('button', { name: 'Quick add Tonara Arc Lite' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio', { name: 'Clay, sold out' }).check();
  await expect(dialog.getByRole('button', { name: 'Sold out' })).toBeDisabled();
});

test('the finder also asks for a color', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('contentinfo').getByRole('button', { name: 'Smart Product Finder' }).click();
  await page.getByRole('button', { name: 'Headphones under $150' }).click();
  await page.getByRole('button', { name: 'Quick add Tonara Arc Lite' }).click();
  await expect(page.getByRole('dialog', { name: 'Choose a color for Arc Lite' })).toBeVisible();
});

test('zooms into images with the keyboard', async ({ page }) => {
  const errors = watchForErrors(page);
  const loaded: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/arc-one-headphones/')) loaded.push(request.url().split('/').at(-1) ?? '');
  });
  await page.goto('/product/arc-one-headphones', { waitUntil: 'networkidle' });
  const before = loaded.length;
  const trigger = page.getByRole('button', { name: 'Zoom image 1 of 3' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const viewer = page.getByRole('dialog', { name: 'Arc One images' });
  await expect(viewer.getByRole('button', { name: 'Close image view' })).toBeFocused();
  await expect(viewer.getByRole('img', { name: /three-quarter view/ })).toBeVisible();
  await page.waitForLoadState('networkidle');
  // At most one more file: the same picture at the larger size.
  expect(loaded.slice(before).filter((name) => !name.startsWith('graphite-1-'))).toEqual([]);
  expect(loaded.length - before).toBeLessThanOrEqual(1);

  await page.keyboard.press('ArrowRight');
  await expect(viewer.getByText('2 of 3')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(viewer.getByText('3 of 3')).toBeVisible();
  await expectAccessible(page);

  // Focus stays inside the viewer.
  for (let step = 0; step < 6; step++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement?.closest('dialog')))).toBe(true);
  }

  await viewer.getByRole('button', { name: 'Zoom in' }).click();
  const width = async () => (await viewer.getByRole('img').last().boundingBox())?.width ?? 0;
  await expect.poll(width).toBeGreaterThan(1300);
  await viewer.getByRole('button', { name: 'Zoom out' }).click();
  await expect.poll(width).toBeLessThan(1000);

  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(page.getByRole('button', { name: 'Zoom image 3 of 3' })).toBeFocused();
  expect(errors).toEqual([]);
});

test('zooms to the point that was clicked, and drags to move around', async ({ page }) => {
  await page.goto('/product/arc-one-headphones');
  await page.getByRole('button', { name: 'Zoom image 1 of 3' }).click();
  const viewer = page.getByRole('dialog');
  await expect(viewer.getByRole('img')).toBeVisible();
  const box = await viewer.getByRole('img').boundingBox();
  if (!box) throw new Error('The zoomed image has no size');
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.7);
  const top = () => viewer.getByRole('img').evaluate((image) => image.closest('.overflow-auto')?.scrollTop ?? -1);
  await expect.poll(top).toBeGreaterThan(400);
  const start = await top();
  await page.mouse.move(700, 400);
  await page.mouse.down();
  await page.mouse.move(700, 550, { steps: 5 });
  await page.mouse.up();
  expect(await top()).toBeLessThan(start - 100);
  await expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeVisible();
});

test('the page behind an open dialog does not scroll', async ({ page }) => {
  await page.goto('/product/arc-one-headphones');
  await page.getByRole('button', { name: 'Zoom image 1 of 3' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('reduced motion removes movement but keeps everything working', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const moving = await page.evaluate(() => document.getAnimations().filter((animation) => Number(animation.effect?.getTiming().duration) > 1).length);
  expect(moving).toBe(0);
  await page.getByRole('banner').getByRole('button', { name: /cart/i }).click();
  const drawer = page.getByRole('dialog', { name: 'Your cart' });
  // The panel appears where it belongs instead of sliding in.
  const box = await drawer.locator('> div').last().boundingBox();
  expect(Math.round((box?.x ?? 0) + (box?.width ?? 0))).toBeLessThanOrEqual(1440);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

for (const width of [320, 768, 1440]) {
  test(`quick add and zoom fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('/product/arc-one-headphones');
    await page.getByRole('button', { name: 'Zoom image 1 of 3' }).click();
    await expectNoOverflow(page);
    await expectAccessible(page);
    await page.keyboard.press('Escape');
    const card = page.getByRole('article').first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await card.getByRole('button', { name: /^Quick add/ }).click();
    const add = page.getByRole('dialog').getByRole('button', { name: 'Add to Cart' });
    await add.scrollIntoViewIfNeeded();
    await expect(add).toBeInViewport({ ratio: 1 });
    await expectNoOverflow(page);
    await expectAccessible(page);
  });
}
