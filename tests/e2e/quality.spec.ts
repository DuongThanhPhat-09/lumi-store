import { expect, test } from '@playwright/test';
import { completeCheckout, expectAccessible, expectNoOverflow, seed, watchForErrors } from './helpers';

const PAGES = ['/', '/shop', '/shop?q=spaceship', '/shop?page=2&view=list', '/product/homepod-mini', '/product/iphone-17-pro-max', '/product/fujifilm-x100v', '/cart', '/checkout', '/order-confirmation', '/wishlist', '/account', '/account/orders', '/account/addresses', '/about', '/image-credits', '/nowhere'];
const WIDTHS = [320, 375, 768, 1024, 1440, 1920, 2560];

test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const path of PAGES) {
  test(`layout and accessibility of ${path}`, async ({ page }) => {
    const errors = watchForErrors(page);
    await seed(page);
    await page.goto(path, { waitUntil: 'networkidle' });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoOverflow(page);
      if (width === 375 || width === 1440) await expectAccessible(page);
    }
    expect(errors).toEqual([]);
  });
}

test('a shared link has a title, a description and an image that exists', async ({ page, request }) => {
  await page.goto('/');
  const meta = (name: string) => page.locator(`head meta[property="${name}"]`).getAttribute('content');
  expect(await meta('og:title')).toContain('LUMI Store');
  expect(await meta('og:description')).toContain('portfolio project');
  const image = await request.get(new URL((await meta('og:image')) ?? '', page.url()).pathname);
  expect(image.headers()['content-type']).toBe('image/jpeg');
});

for (const width of [320, 1440]) {
  test(`overlays at ${width}px`, async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const banner = page.getByRole('banner');
    const check = async (open: () => Promise<void>) => {
      await open();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.waitForTimeout(400);
      await expectNoOverflow(page);
      await expectAccessible(page);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    };
    await check(() => banner.getByRole('button', { name: /cart/i }).click());
    await check(async () => {
      await banner.getByRole('button', { name: /search/i }).click();
      await page.getByRole('combobox').fill('galaxy');
    });
    await check(async () => {
      await page.getByRole('contentinfo').getByRole('button', { name: 'Smart Product Finder' }).click();
      await page.getByRole('button', { name: 'Wireless headphones under $200' }).click();
    });
    if (width < 1024) {
      await check(() => banner.getByRole('button', { name: 'Open menu' }).click());
      await page.goto('/shop');
      await check(() => page.getByRole('button', { name: 'Filters' }).click());
    }
  });

  test(`checkout steps at ${width}px`, async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/checkout');
    await page.getByRole('button', { name: 'Continue to address' }).click();
    await expectAccessible(page);
    await completeCheckout(page);
    await expectNoOverflow(page);
    await expectAccessible(page);
    await page.getByRole('button', { name: /place demo order/i }).click();
    await expect(page.getByText(/^DEMO-/)).toBeVisible();
    await expectNoOverflow(page);
    await expectAccessible(page);
  });
}
