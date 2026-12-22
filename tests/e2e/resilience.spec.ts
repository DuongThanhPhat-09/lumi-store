import { expect, test } from '@playwright/test';
import { expectAccessible, expectNoOverflow, seed, watchForErrors } from './helpers';

test('a page that cannot be downloaded leaves the rest of the store usable', async ({ page }) => {
  await page.goto('/');
  await page.route(/\/assets\/AboutPage-.*\.js$/, (route) => route.abort());
  const menu = page.getByRole('navigation', { name: 'Main' });
  await menu.getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page did not load');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  // Colors are only final once the page has faded in.
  await expect.poll(() => page.getByRole('main').evaluate((main) => main.getAnimations().length)).toBe(0);
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await expectNoOverflow(page);
  await page.setViewportSize({ width: 1440, height: 900 });

  await menu.getByRole('link', { name: 'Shop' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All products');

  await menu.getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page did not load');
  await page.unroute(/\/assets\/AboutPage-.*\.js$/);
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('This page did not load');
  await expect(page).toHaveURL(/\/about$/);
});

test('the quantity buttons keep keyboard focus at both limits', async ({ page }) => {
  await seed(page);
  // Three in stock.
  await page.goto('/product/arc-one-headphones?color=indigo');
  const more = page.getByRole('button', { name: 'Increase quantity' });
  const fewer = page.getByRole('button', { name: 'Decrease quantity' });
  await more.focus();
  for (let press = 0; press < 5; press++) await page.keyboard.press('Enter');
  await expect(page.getByRole('group', { name: /^Quantity for/ })).toContainText('3');
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute('aria-disabled', 'true');
  await expectAccessible(page);
  await page.keyboard.press('Shift+Tab');
  await expect(fewer).toBeFocused();
  for (let press = 0; press < 5; press++) await page.keyboard.press('Space');
  await expect(page.getByRole('group', { name: /^Quantity for/ })).toContainText('1');
  await expect(fewer).toBeFocused();
});

test('the content policy allows the store and nothing else', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('/shop', { waitUntil: 'networkidle' });
  // One message replacing another needs a style element.
  const save = page.getByRole('button', { name: /^Save .* to wishlist/ });
  await page.waitForFunction(() => performance.getEntriesByType('resource').some(({ name }) => name.includes('motion-features')));
  await save.nth(0).click();
  await save.nth(1).click();
  await expect(page.getByText(/saved to your wishlist|added to your wishlist/i).first()).toBeVisible();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
  const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(policy).not.toMatch(/unsafe|\*/);
  // The inline script that preloads files is the one exception, by its fingerprint.
  await expect(page.locator('head link[rel="preload"][as="image"]')).not.toHaveCount(0);
  const ran = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.head.append(script);
    return 'injected' in window;
  });
  expect(ran).toBe(false);
});
