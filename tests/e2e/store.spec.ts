import { expect, test, type Page } from '@playwright/test';
import { ALL_PRODUCTS, completeCheckout, expectAccessible, seed, watchForErrors } from './helpers';

let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = watchForErrors(page);
});
test.afterEach(() => {
  expect(errors).toEqual([]);
});

const products = (page: Page) => page.getByRole('region', { name: 'Products' });
const count = (page: Page) => products(page).getByRole('status');
const pages = (page: Page) => page.getByRole('navigation', { name: 'Pages' });
const names = (page: Page) => products(page).getByRole('heading', { level: 2 }).allTextContents();

test.describe('pagination', () => {
  test('next, previous and numbers change the address, the products and the position', async ({ page }) => {
    await page.goto('/shop');
    await expect(count(page)).toHaveText(ALL_PRODUCTS);
    const first = await names(page);
    await expect(pages(page).getByRole('link', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true');
    await expect(pages(page).getByRole('link', { name: 'Page 1', exact: true })).toHaveAttribute('aria-current', 'page');

    await pages(page).getByRole('link', { name: 'Next page' }).click();
    await expect(page).toHaveURL('/shop?page=2');
    await expect(count(page)).toHaveText('131 products, showing 13 to 24');
    await expect(count(page)).toBeInViewport();
    expect(await names(page)).not.toEqual(first);
    await expect(pages(page).getByRole('link', { name: 'Page 2', exact: true })).toHaveAttribute('aria-current', 'page');

    await pages(page).getByRole('link', { name: 'Page 11', exact: true }).click();
    await expect(count(page)).toHaveText('131 products, showing 121 to 131');
    await expect(products(page).getByRole('article')).toHaveCount(11);
    await expect(pages(page).getByRole('link', { name: 'Next page' })).toHaveAttribute('aria-disabled', 'true');
    await pages(page).getByRole('link', { name: 'Previous page' }).click();
    await expect(page).toHaveURL('/shop?page=10');
  });

  test('back and forward restore the page and the scroll position', async ({ page }) => {
    await page.goto('/shop');
    await pages(page).getByRole('link', { name: 'Next page' }).scrollIntoViewIfNeeded();
    const position = await page.evaluate(() => Math.round(scrollY));
    expect(position).toBeGreaterThan(500);
    await pages(page).getByRole('link', { name: 'Next page' }).click();
    await expect(count(page)).toHaveText('131 products, showing 13 to 24');
    await page.goBack();
    await expect(page).toHaveURL('/shop');
    await expect(count(page)).toHaveText(ALL_PRODUCTS);
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(position);
    await page.goForward();
    await expect(count(page)).toHaveText('131 products, showing 13 to 24');
  });

  test('works from the keyboard and moves focus to the new results', async ({ page }) => {
    await page.goto('/shop');
    await pages(page).getByRole('link', { name: 'Page 2', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/shop?page=2');
    await expect(count(page)).toBeFocused();
  });

  test('a shared address keeps brand, page and order', async ({ page }) => {
    await page.goto('/shop?brand=apple&page=2&sort=price-asc');
    await expect(count(page)).toHaveText('44 products, showing 13 to 24');
    await expect(page.getByLabel('Sort products')).toHaveValue('price-asc');
    const shown = await names(page);
    expect(shown).toHaveLength(12);
    await page.reload();
    await expect.poll(() => names(page)).toEqual(shown);
  });

  test('changing a filter, the order or the page size starts again on page one', async ({ page }) => {
    await page.goto('/shop?page=3');
    await page.getByLabel('Sort products').selectOption('price-asc');
    await expect(page).toHaveURL('/shop?sort=price-asc');
    await page.goto('/shop?page=3');
    await page.getByRole('complementary', { name: 'Filters' }).getByRole('checkbox', { name: /^Apple/ }).check();
    await expect(page).toHaveURL('/shop?brand=apple');
    await expect(count(page)).toHaveText('44 products, showing 1 to 12');
    await page.goto('/shop?page=3');
    await page.getByLabel('Per page').selectOption('48');
    await expect(count(page)).toHaveText('131 products, showing 1 to 48');
    await expect(products(page).getByRole('article')).toHaveCount(48);
  });

  for (const [page_, text] of [['999', '131 products, showing 121 to 131'], ['0', ALL_PRODUCTS], ['-4', ALL_PRODUCTS], ['abc', ALL_PRODUCTS]] as const) {
    test(`page=${page_} in the address is handled`, async ({ page }) => {
      await page.goto(`/shop?page=${page_}`);
      await expect(count(page)).toHaveText(text);
    });
  }
});

test('switches to a list, keeps it in the address, and adds from it', async ({ page }) => {
  await page.goto('/shop');
  await page.getByRole('button', { name: 'List view' }).click();
  await expect(page).toHaveURL('/shop?view=list');
  await page.reload();
  await expect(page.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Add to cart: Sony WH-1000XM3' }).click();
  await expect(page.getByText('WH-1000XM3 in Black added to your cart')).toBeVisible();
});

test('demo codes change the total, explain themselves and survive a reload', async ({ page }) => {
  await seed(page);
  await page.goto('/cart');
  const main = page.getByRole('main');
  await expect(main).toContainText('$139');
  const field = main.getByRole('textbox', { name: 'Demo code' });
  await field.fill('nope');
  await field.press('Enter');
  await expect(main.getByText('That is not one of the demo codes.')).toBeVisible();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await field.fill('welcome15');
  await field.press('Enter');
  await expect(main.getByText('WELCOME15 needs a subtotal of $200 or more.')).toBeVisible();
  await expectAccessible(page);

  // 10% of $139, rounded down, is $13.
  await field.fill(' lumi10 ');
  await field.press('Enter');
  await expect(main.getByText('Demo promotion: 10% off')).toBeVisible();
  await expect(main).toContainText('$126');
  await page.reload();
  await expect(main).toContainText('$126');
  await main.getByRole('button', { name: 'Remove demo code LUMI10' }).click();
  await expect(main).not.toContainText('$126');

  await main.getByRole('button', { name: /^Use demo code FREESHIP/ }).click();
  await main.getByRole('link', { name: 'Proceed to Checkout' }).click();
  await completeCheckout(page, { express: true });
  // Express would add $24.
  await expect(main.getByText('$139').first()).toBeVisible();
  await expect(main).not.toContainText('$163');
});

test('buy now goes straight to checkout with the chosen version', async ({ page }) => {
  await page.goto('/product/iphone-17?color=sage');
  await page.getByRole('radio', { name: '512 GB' }).check();
  await page.getByRole('button', { name: 'Buy now' }).click();
  await expect(page).toHaveURL('/checkout');
  await expect(page.getByRole('main')).toContainText('iPhone 17');
  await expect(page.getByRole('main')).toContainText('Sage, 512 GB');
});

test('the payment step never offers a field for payment details', async ({ page }) => {
  await seed(page);
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Sample Person');
  await page.getByLabel('Email').fill('sample@example.com');
  await page.getByLabel('Phone').fill('+1 555 010 0199');
  await page.getByRole('button', { name: 'Continue to address' }).click();
  await page.getByLabel('Address', { exact: true }).fill('1 Sample Street');
  await page.getByLabel('City').fill('Springfield');
  await page.getByLabel('State / Province').fill('California');
  await page.getByLabel('Postal code').fill('94107');
  await page.getByRole('button', { name: 'Continue to delivery' }).click();
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  const main = page.getByRole('main');
  const form = main.locator('form').filter({ has: page.getByRole('radio', { name: /^Card demonstration/ }) });
  await expect(main.getByRole('heading', { name: 'Demo payment' })).toBeFocused();
  for (const method of [/^Card demonstration/, /^Cash on delivery/, /^Bank transfer/]) {
    await form.getByRole('radio', { name: method }).check();
    await expect(form.getByRole('textbox')).toHaveCount(0);
    await expect(form.locator('input:not([type="radio"])')).toHaveCount(0);
  }
  await main.getByRole('button', { name: 'Review order' }).click();
  await expect(main.getByText('Bank transfer')).toBeVisible();
});

test('a demo account fills in checkout, and the order can be followed and repeated', async ({ page }) => {
  await seed(page);
  await page.goto('/account');
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue as Demo Shopper' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Demo Shopper');
  await expect(page.getByRole('main').getByRole('note')).toContainText('not synchronized with a server');

  await page.goto('/checkout');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: /demo/i }).first().click();
  await expect(page.getByLabel('Full name')).toHaveValue('Demo Shopper');
  await page.getByRole('button', { name: 'Continue to address' }).click();
  await main.getByRole('button', { name: /^Demo home/ }).click();
  await expect(page.getByLabel('City')).toHaveValue('San Francisco');
  await page.getByRole('button', { name: 'Continue to delivery' }).click();
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  await page.getByRole('radio', { name: /^Cash on delivery/ }).check();
  await page.getByRole('button', { name: 'Review order' }).click();
  await page.getByRole('button', { name: 'Place demo order' }).click();
  const reference = (await page.getByText(/^DEMO-[A-Z0-9]{6}$/).textContent()) ?? '';

  await page.goto('/account/orders');
  await page.getByRole('link', { name: reference }).click();
  await expect(page).toHaveURL(`/account/orders/${reference}`);
  await expect(main).toContainText('cash on delivery (demo)');
  await expect(main).toContainText('There is no parcel and no carrier tracking.');
  for (const next of ['Processing', 'Shipped', 'Delivered']) {
    await main.getByRole('button', { name: `Simulate next step: ${next}` }).click();
    await expect(main.getByRole('status')).toHaveText(`Status: ${next}`);
  }
  await expect(main.getByRole('button', { name: 'Demo complete' })).toHaveAttribute('aria-disabled', 'true');
  await expectAccessible(page);

  await page.reload();
  await expect(main.getByRole('status')).toHaveText('Status: Delivered');
  await main.getByRole('button', { name: 'Order these items again' }).click();
  await page.getByRole('link', { name: 'View cart' }).click();
  await expect(main.getByText('3 items')).toBeVisible();

  await page.goto('/account/orders');
  await page.getByRole('button', { name: 'Delete all demo orders' }).click();
  await expect(page.getByRole('heading', { name: 'No demo orders yet' })).toBeVisible();
  await page.goto(`/account/orders/${reference}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('We could not find that demo order');
});

test('reviews are labeled as samples, filter by rating, and accept a demo review', async ({ page }) => {
  await page.goto('/product/homepod-mini');
  const reviews = page.getByRole('region', { name: 'Reviews' });
  await expect(reviews.getByRole('note')).toContainText('demonstration data');
  await expect(reviews.getByText(/verified/i)).toHaveCount(0);
  await reviews.getByRole('button', { name: /^3 stars/ }).click();
  await expect(reviews.getByText('1 review shown')).toBeVisible();
  await reviews.getByRole('button', { name: 'Show all ratings' }).click();
  await reviews.getByLabel('Sort reviews').selectOption('lowest');
  await expect(reviews.getByRole('heading', { level: 3 }).first()).toHaveText('Sample: not the right fit');

  await reviews.getByRole('button', { name: 'Write a demo review' }).click();
  const form = reviews.getByRole('form', { name: 'Demo review' });
  await form.getByRole('button', { name: 'Save demo review' }).click();
  await expect(form.getByText('Choose a rating')).toBeVisible();
  await expect(form.getByText('Enter a title')).toBeVisible();
  await expectAccessible(page);
  await form.getByRole('radio', { name: '4 stars' }).check();
  await form.getByLabel('Title').fill('Fits on a shelf');
  await form.getByLabel('Review', { exact: true }).fill('<b>Small</b> and easy to place.');
  await form.getByRole('button', { name: 'Save demo review' }).click();
  await expect(reviews.getByRole('status')).toContainText('not published anywhere');
  await expect(reviews.getByText('<b>Small</b> and easy to place.')).toBeVisible();
  await page.reload();
  await expect(reviews.getByRole('heading', { name: 'Fits on a shelf' })).toBeVisible();
  await reviews.getByRole('button', { name: 'Delete' }).click();
  await expect(reviews.getByRole('heading', { name: 'Fits on a shelf' })).toHaveCount(0);
});

test('remembers viewed products and recommends similar ones', async ({ page }) => {
  await page.goto('/product/sony-a7-iv');
  await expect(page.getByRole('region', { name: 'Recently viewed' })).toHaveCount(0);
  await page.getByRole('region', { name: 'You may also like' }).getByRole('article').first().getByRole('link').first().click();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Alpha 7 IV');
  await expect(page.getByRole('region', { name: 'Recently viewed' }).getByRole('link', { name: 'Alpha 7 IV' })).toBeVisible();
  await page.getByRole('link', { name: /LUMI/ }).first().click();
  await expect(page.getByRole('region', { name: 'Recommended for you' })).toBeVisible();
});

test('search suggests brands and categories, and remembers the search', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('banner').getByRole('button', { name: /search/i });
  const box = page.getByRole('combobox', { name: /search products/i });
  await trigger.click();
  await box.fill('sony');
  await expect(page.getByRole('option', { name: /Sony/ }).first()).toBeVisible();
  await box.press('Enter');
  await expect(page).toHaveURL('/shop?q=sony');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Results for “sony”');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await trigger.click();
  await page.getByRole('dialog').getByRole('button', { name: 'sony', exact: true }).click();
  await expect(box).toHaveValue('sony');
  await box.fill('camer');
  await page.getByRole('option', { name: /Cameras/ }).first().click();
  await expect(page).toHaveURL('/shop?category=cameras');
});

test('every photo on the credits page names its author and license', async ({ page }) => {
  await page.goto('/image-credits');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Image credits');
  await expect(page.getByRole('main').getByRole('link', { name: /CC|Public domain/ }).first()).toBeVisible();
  const photos = page.getByRole('main').locator('li li');
  await expect(photos).toHaveCount(227);
  // The photo on Wikimedia Commons, then the license.
  await expect(photos.filter({ has: page.locator('a[href^="https://commons.wikimedia.org/"]') })).toHaveCount(227);
  expect(await photos.evaluateAll((items) => items.filter((item) => item.querySelectorAll('a').length !== 2 || !/ by .+, /.test(item.textContent)).length)).toBe(0);
});

test('every product photo in the shop loads', async ({ page }) => {
  const missing: string[] = [];
  page.on('response', (response) => {
    if (response.url().includes('/images/') && response.status() >= 400) missing.push(response.url());
  });
  for (const number of [1, 2, 3]) {
    await page.goto(`/shop?size=48&page=${number}`);
    await expect(products(page).getByRole('article').first()).toBeVisible();
    const images = products(page).getByRole('article').locator('img');
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
    }
  }
  expect(missing).toEqual([]);
});
