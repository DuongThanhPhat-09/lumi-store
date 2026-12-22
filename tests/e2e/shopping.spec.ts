import { expect, test } from '@playwright/test';
import { CART_KEY, completeCheckout, seed, watchForErrors, WISHLIST_KEY } from './helpers';

let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = watchForErrors(page);
});
test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('browses from the homepage to a product', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Designed\s*for the way\s*you live\./);
  await page.getByRole('link', { name: 'Explore Collection' }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByRole('region', { name: 'Products' }).getByRole('heading', { level: 2 })).toHaveCount(38);
  await page.getByRole('link', { name: /Arc One/ }).first().click();
  await expect(page).toHaveURL(/\/product\/arc-one-headphones/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Arc One');
});

test('the best sellers button scrolls to that section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Shop Best Sellers' }).click();
  await expect(page.getByRole('heading', { name: 'Best sellers' })).toBeInViewport();
});

test('filters, sorts and restores the view from the URL', async ({ page }) => {
  await page.goto('/shop');
  const filters = page.getByRole('complementary', { name: 'Filters' });
  const count = page.getByRole('region', { name: 'Products' }).getByRole('status');
  await filters.getByRole('checkbox', { name: /Audio/ }).check();
  await filters.getByRole('checkbox', { name: 'Tonara' }).check();
  await expect(page).toHaveURL(/category=audio&brand=tonara/);
  await page.getByLabel('Sort products').selectOption('price-asc');
  await expect(page).toHaveURL(/sort=price-asc/);
  const label = (await count.textContent()) ?? '';
  expect(label).toMatch(/^\d products$/);

  await page.reload();
  await expect(filters.getByRole('checkbox', { name: /Audio/ })).toBeChecked();
  await expect(count).toHaveText(label);

  await page.getByRole('button', { name: 'Remove filter: Audio' }).click();
  await expect(page).toHaveURL(/shop\?brand=tonara/);
  await page.getByRole('button', { name: 'Clear all' }).click();
  await expect(count).toHaveText('38 products');
});

test('a price beyond the catalog finds nothing, and says so everywhere', async ({ page }) => {
  const count = page.getByRole('region', { name: 'Products' }).getByRole('status');
  const expectNothing = async () => {
    await expect(count).toHaveText('0 products');
    await expect(page.getByRole('heading', { name: 'No products match' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove filter: From $5,000' })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Filters' }).getByText('From $5,000')).toBeVisible();
  };
  await page.goto('/shop?min=5000');
  await expectNothing();
  await page.reload();
  await expectNothing();
  await page.getByRole('button', { name: 'Clear all filters' }).click();
  await expect(page).toHaveURL('/shop');
  await expect(count).toHaveText('38 products');
  await page.goBack();
  await expectNothing();

  await page.goto('/shop?min=abc&max=-5');
  await expect(count).toHaveText('38 products');
  await expect(page.getByRole('list', { name: 'Active filters' })).toHaveCount(0);
});

test('shop search keeps focus while typing and explains an empty result', async ({ page }) => {
  await page.goto('/shop');
  const search = page.getByLabel('Search products in this list');
  await search.pressSequentially('head', { delay: 30 });
  await expect(page).toHaveURL(/q=head/);
  await search.pressSequentially('phones', { delay: 30 });
  await expect(page).toHaveURL(/q=headphones/);
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('headphones');
  await search.fill('spaceship');
  await expect(page.getByRole('heading', { name: 'No products match' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear all filters' }).click();
  await expect(search).toHaveValue('');
  await expect(page.getByRole('region', { name: 'Products' }).getByRole('status')).toHaveText('38 products');
});

test('the price slider works from the keyboard and keeps focus', async ({ page }) => {
  await page.goto('/shop');
  const maximum = page.getByRole('complementary', { name: 'Filters' }).getByLabel('Maximum price');
  await maximum.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/max=\d+/);
  const first = page.url();
  await page.keyboard.press('ArrowLeft');
  await expect(page).not.toHaveURL(first);
  await expect(maximum).toBeFocused();
});

test('selects a color, adds to cart and changes the quantity', async ({ page }) => {
  await page.goto('/product/arc-one-headphones');
  // The choice shows at once. If it waited for the router, the old color would flick back first.
  expect(
    await page.getByRole('radio', { name: 'Indigo' }).evaluate((radio: HTMLInputElement) => {
      radio.click();
      return radio.checked;
    }),
  ).toBe(true);
  await page.getByRole('radio', { name: 'Sand' }).check();
  await expect(page.getByRole('img', { name: /Arc One in Sand/ }).first()).toHaveAttribute('src', /sand-1/);
  await page.getByRole('button', { name: 'Show image 2 of 3' }).click();
  await expect(page.getByRole('img', { name: /Arc One in Sand/ }).first()).toHaveAttribute('src', /sand-2/);
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();

  await expect(page.getByRole('button', { name: 'Added', exact: true })).toBeVisible();
  await expect(page.getByRole('banner').getByRole('button', { name: /cart/i })).toHaveAccessibleName(/1/);
  await expect(page.getByText('Arc One in Sand added to your cart')).toBeVisible();
  await page.getByRole('link', { name: 'View cart' }).click();
  await expect(page).toHaveURL(/\/cart$/);
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(main.getByText('2 items')).toBeVisible();
  await expect(main).toContainText('$698');

  await page.reload();
  await expect(main.getByText('2 items')).toBeVisible();
  await main.getByRole('button', { name: 'Remove Arc One in Sand' }).click();
  await expect(page.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
});

test('completes the demo checkout without storing personal details', async ({ page }) => {
  await seed(page);
  const external: string[] = [];
  page.on('request', (request) => {
    if (!/^(http:\/\/localhost|data:|blob:)/.test(request.url())) external.push(request.url());
  });
  await page.goto('/checkout');
  await expect(page.getByText('Demo checkout — no payment will be processed.')).toBeVisible();

  await page.getByRole('button', { name: 'Continue to address' }).click();
  await expect(page.getByText('Enter your email address')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeFocused();

  await completeCheckout(page, { express: true });
  await expect(page.getByRole('heading', { name: 'Review your order' })).toBeFocused();
  await expect(page.getByRole('main')).toContainText('$423');
  await page.getByRole('button', { name: /place demo order/i }).click();

  await expect(page).toHaveURL(/order-confirmation/);
  await expect(page.getByText('This is a demonstration order. No payment has been processed.')).toBeVisible();
  await expect(page.getByText(/^DEMO-[A-Z0-9]{6}$/)).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(stored).not.toMatch(/Sample Person|sample@example|Sample Street|94107/);
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_KEY)).toContain('"items":[]');
  expect(external).toEqual([]);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'There is no order to show' })).toBeVisible();
});

test('adds, syncs, moves and removes wishlist items', async ({ page }) => {
  await page.goto('/shop');
  const heart = page.getByRole('button', { name: 'Save Tonara Arc One to wishlist' });
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Save Veyra One to wishlist', exact: true }).click();
  await page.goto('/product/arc-one-headphones');
  await expect(page.getByRole('button', { name: /wishlist/i, pressed: true }).first()).toBeVisible();

  await page.goto('/wishlist');
  await expect(page.getByText('2 saved products')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Quick add/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Move to cart: Arc One' }).click();
  const chooser = page.getByRole('dialog', { name: 'Choose a color for Arc One' });
  await chooser.getByRole('radio', { name: 'Indigo' }).check();
  await expect(page.getByText('2 saved products')).toBeAttached();
  await chooser.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByText('1 saved product', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Save Veyra One to wishlist' }).click();
  await expect(page.getByRole('heading', { name: 'Nothing saved yet' })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_KEY)).toContain('"productId":"aud-01","colorId":"indigo"');
  expect(await page.evaluate((key) => localStorage.getItem(key), WISHLIST_KEY)).toContain('"productIds":[]');
});

test('the finder recommends products and admits when it does not understand', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('button', { name: 'Smart Product Finder' }).click();
  const finder = page.getByRole('dialog', { name: 'Smart Product Finder' });
  const input = finder.getByLabel('What are you looking for?');
  await input.fill('something for my spaceship');
  await input.press('Enter');
  await expect(finder.getByRole('heading', { name: 'Try one of these' })).toBeVisible();
  await finder.getByRole('button', { name: 'Headphones under $150' }).click();
  await input.fill('laptop without touchscreen');
  await input.press('Enter');
  await expect(finder.getByText(/We could not check: no touchscreen\./)).toBeVisible();
  await input.fill("I don't want wireless headphones");
  await input.press('Enter');
  await expect(finder.getByRole('heading', { name: 'Nothing in stock matches that right now' })).toBeVisible();
  await input.fill('headphones under $200 without ANC');
  await input.press('Enter');
  await expect(finder.getByRole('list', { name: 'What we understood' })).toContainText('No noise cancelling');
  await expect(finder.getByRole('link', { name: /Arc One/ })).toHaveCount(0);
  await finder.getByRole('link', { name: /Arc Lite/ }).click();
  await expect(page).toHaveURL(/arc-lite-headphones/);
  await expect(finder).toBeHidden();
});

test('search works from the keyboard', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('banner').getByRole('button', { name: /search/i });
  await trigger.click();
  const box = page.getByRole('combobox', { name: /search products/i });
  await expect(box).toBeFocused();
  await box.fill('zzzz');
  await expect(page.getByRole('option')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await box.fill('dome');
  await expect(page.getByRole('option').first()).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/product\/.*dome/);
});

test('a new address opens at the top, and a refresh keeps the position', async ({ page }) => {
  const scrollY = () => page.evaluate(() => Math.round(window.scrollY));
  await page.goto('/product/arc-one-headphones');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => {
    window.scrollTo(0, 600);
  });
  await expect.poll(scrollY).toBe(600);
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await scrollY()).toBe(0);
  await page.evaluate(() => {
    window.scrollTo(0, 400);
  });
  await expect.poll(scrollY).toBe(400);
  await page.reload();
  await expect.poll(scrollY).toBe(400);
});

test('unknown pages and products are handled', async ({ page }) => {
  await page.goto('/nowhere');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist');
  await page.goto('/product/nothing');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('We could not find that product');
  await page.goto('/checkout');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('There is nothing to check out');
});

test('the newsletter form validates and never claims a subscription', async ({ page }) => {
  await page.goto('/');
  const email = page.getByLabel('Email address');
  const form = page.getByRole('region', { name: /New arrivals/ });
  await email.fill('nope');
  await page.getByRole('button', { name: 'Check address' }).click();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('sample@example.com');
  await page.getByRole('button', { name: 'Check address' }).click();
  await expect(email).toHaveAttribute('aria-invalid', 'false');
  await expect(form.getByRole('status')).not.toBeEmpty();
  await expect(form).toContainText('you have not been subscribed and nothing was stored');
});
