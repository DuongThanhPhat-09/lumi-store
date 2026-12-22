import { expect, test, type Page } from '@playwright/test';
import { ALL_PRODUCTS } from './helpers';

const products = (page: Page) => page.getByRole('region', { name: 'Products' });
const count = (page: Page) => products(page).getByRole('status');
const sidebar = (page: Page) => page.getByRole('complementary', { name: 'Filters' });

test('removes filters one at a time and keeps the keyboard in place', async ({ page }) => {
  await page.goto('/shop?category=audio&brand=apple&max=300');
  const chips = page.getByRole('list', { name: 'Active filters' }).getByRole('button');
  await expect(chips).toHaveCount(3);
  await chips.nth(0).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/shop?brand=apple&max=300');
  await expect(chips).toHaveCount(2);
  await expect(chips.nth(0)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/shop?max=300');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/shop');
  await expect(count(page)).toBeFocused();
  await expect(count(page)).toHaveText(ALL_PRODUCTS);
});

test('clears everything but keeps the sort order', async ({ page }) => {
  await page.goto('/shop?category=audio&stock=in&q=wireless&sort=price-asc');
  await page.getByRole('button', { name: 'Clear all' }).click();
  await expect(page).toHaveURL('/shop?sort=price-asc');
  await expect(count(page)).toHaveText(ALL_PRODUCTS);
  await expect(page.getByLabel('Search products in this list')).toHaveValue('');
});

test('back and forward step through filters', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Shop' }).click();
  await sidebar(page).getByRole('checkbox', { name: /^Audio/ }).check();
  await sidebar(page).getByRole('checkbox', { name: /^Apple/ }).check();
  await expect(page).toHaveURL('/shop?category=audio&brand=apple');
  await page.goBack();
  await expect(page).toHaveURL('/shop?category=audio');
  await expect(sidebar(page).getByRole('checkbox', { name: /^Apple/ })).not.toBeChecked();
  await expect(count(page)).toHaveText('20 products, showing 1 to 12');
  await page.goForward();
  await expect(sidebar(page).getByRole('checkbox', { name: /^Apple/ })).toBeChecked();
  await page.goBack();
  await page.goBack();
  await expect(count(page)).toHaveText(ALL_PRODUCTS);
  await page.goBack();
  await expect(page).toHaveURL('/about');
});

test('each option shows how many products it leads to', async ({ page }) => {
  await page.goto('/shop?category=audio');
  const label = (await sidebar(page).getByRole('checkbox', { name: /^Bose/ }).locator('xpath=..').innerText()).replace(/\D+/g, '');
  await sidebar(page).getByRole('checkbox', { name: /^Bose/ }).check();
  await expect(count(page)).toHaveText(`${label} products`);
});

for (const height of [640, 900]) {
  test(`the sidebar never scrolls inside itself at ${height}px high`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height });
    await page.goto('/shop');
    const nested = await sidebar(page).evaluate((aside) => [aside, ...aside.querySelectorAll('*')].filter((node) => /auto|scroll/.test(getComputedStyle(node).overflowY)).length);
    expect(nested).toBe(0);
    await page.mouse.wheel(0, 900);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(600);
    // The panel is longer than the screen, so it moves with the page and every filter can be reached.
    await expect(sidebar(page).getByText('Category', { exact: true })).not.toBeInViewport();
    const last = sidebar(page).getByRole('checkbox', { name: 'In stock only' });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
  });
}
