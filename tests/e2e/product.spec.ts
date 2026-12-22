import { expect, test } from '@playwright/test';
import { CART_KEY, expectAccessible, expectNoOverflow, watchForErrors } from './helpers';

test('quick add asks for a version and adds exactly that one', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('/shop?q=homepod');
  const card = page.getByRole('article').filter({ hasText: 'HomePod mini' });
  await card.hover();
  const trigger = card.getByRole('button', { name: 'Quick add Apple HomePod mini' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Choose a version of HomePod mini' });
  await expect(dialog).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_KEY)).toBeNull();

  await dialog.getByRole('radio', { name: 'Space Gray' }).check();
  await expect(dialog.getByRole('img', { name: 'A HomePod mini in Space Gray' })).toHaveAttribute('src', /homepod-mini\/space-gray-/);
  await expect(dialog.getByText('Only 3 left in this version')).toBeVisible();
  await expectAccessible(page);
  await dialog.getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByText('HomePod mini in Space Gray added to your cart')).toBeVisible();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_KEY)).toContain('"items":[{"productId":"homepod-mini","colorId":"space-gray","optionId":"","quantity":1}]');
  expect(errors).toEqual([]);
});

test('quick add blocks a sold-out color', async ({ page }) => {
  await page.goto('/shop?q=iphone%2017');
  await page.getByRole('article').filter({ has: page.getByRole('link', { name: 'iPhone 17', exact: true }) }).hover();
  await page.getByRole('button', { name: 'Quick add Apple iPhone 17', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio', { name: 'Black, sold out' }).check();
  await expect(dialog.getByRole('button', { name: 'Sold out' })).toBeDisabled();
});

test('the finder also asks for a version', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('contentinfo').getByRole('button', { name: 'Smart Product Finder' }).click();
  await page.getByRole('button', { name: 'iPhone under $800' }).click();
  await page.getByRole('button', { name: 'Quick add Apple iPhone 17', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Choose a version of iPhone 17' })).toBeVisible();
});

test('zooms into images with the keyboard', async ({ page }) => {
  const errors = watchForErrors(page);
  const loaded: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/homepod-mini/')) loaded.push(request.url().split('/').at(-1) ?? '');
  });
  await page.goto('/product/homepod-mini', { waitUntil: 'networkidle' });
  const before = loaded.length;
  const trigger = page.getByRole('button', { name: 'Zoom image 1 of 3' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const viewer = page.getByRole('dialog', { name: 'HomePod mini images' });
  await expect(viewer.getByRole('button', { name: 'Close image view' })).toBeFocused();
  await expect(viewer.getByRole('img', { name: 'A HomePod mini in White' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  // At most one more file: the same picture at the larger size.
  expect(loaded.slice(before).filter((name) => !name.startsWith('white-'))).toEqual([]);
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
  await page.goto('/product/homepod-mini');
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
  await page.goto('/product/homepod-mini');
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
    await page.goto('/product/iphone-17');
    await page.getByRole('button', { name: 'Zoom image 1 of 5' }).click();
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
