import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectNoOverflow, WISHLIST_KEY } from './helpers';

type Layout = 'full' | 'shop' | 'rail';

const GRIDS: { name: string; path: string; region: string | null; layout: Layout }[] = [
  { name: 'trending', path: '/', region: 'Trending in this demo', layout: 'full' },
  { name: 'best-sellers', path: '/', region: 'Best sellers', layout: 'rail' },
  { name: 'shop', path: '/shop', region: 'Products', layout: 'shop' },
  { name: 'related', path: '/product/homepod-mini', region: 'You may also like', layout: 'full' },
  { name: 'wishlist', path: '/wishlist', region: null, layout: 'full' },
];
// The sizes people use, and both sides of every breakpoint.
const WIDTHS = [320, 375, 425, 639, 640, 767, 768, 900, 1023, 1024, 1279, 1280, 1440, 1920];
const SCREENSHOT_WIDTHS = [320, 375, 425, 640, 768, 900, 1024, 1280, 1440, 1920];

test.use({ contextOptions: { reducedMotion: 'reduce' } });

function columnsAt(width: number, layout: Layout): number {
  if (width < 768) return 2;
  if (width < 1024) return 3;
  if (layout === 'shop') return width < 1280 ? 2 : 3;
  return 4;
}

async function open(page: Page, path: string, region: string | null): Promise<Locator> {
  await page.addInitScript(
    ([key, ids]) => {
      localStorage.setItem(key, JSON.stringify({ state: { productIds: ids }, version: 1 }));
    },
    [WISHLIST_KEY, ['airtag', 'homepod-mini', 'macbook-air-15-m4', 'apple-watch-ultra-3', 'iphone-17']] as const,
  );
  await page.goto(path);
  const scope = region ? page.getByRole('region', { name: region, exact: true }) : page.getByRole('main');
  const list = scope.getByRole('list').filter({ has: page.getByRole('article') });
  await expect(list).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return list;
}

/** Measures every card, because the page can report no overflow while a card covers its neighbour or the page margin. */
async function measure(list: Locator, scrolls: boolean) {
  return list.evaluate((node, scrolls) => {
    const TOLERANCE = 0.5;
    const viewport = document.documentElement.clientWidth;
    const grid = node.getBoundingClientRect();
    const cards = [...node.querySelectorAll('article')];
    const boxes = cards.map((card) => card.getBoundingClientRect());
    const problems: string[] = [];
    cards.forEach((card, index) => {
      const name = card.querySelector('h2, h3')?.textContent ?? '';
      const box = card.getBoundingClientRect();
      const column = card.parentElement?.getBoundingClientRect() ?? grid;
      const check = (what: string, inner: DOMRect, outer: { left: number; right: number }) => {
        const extra = Math.max(outer.left - inner.left, inner.right - outer.right);
        if (extra > TOLERANCE) problems.push(`${name}: ${what} by ${extra.toFixed(1)}px`);
      };
      check('card leaves its column', box, column);
      // A rail continues past the screen on purpose, and scrolls inside itself.
      if (!scrolls) {
        check('card leaves the grid', box, grid);
        check('card leaves the viewport', box, { left: 0, right: viewport });
      }
      for (const part of card.querySelectorAll('*')) {
        // Text for screen readers is placed off to the side, and hidden parts have no box at all.
        if (!part.closest('.sr-only') && part.getClientRects().length > 0) check(`${part.tagName.toLowerCase()} leaves the card`, part.getBoundingClientRect(), box);
      }
      const tile = card.firstElementChild?.getBoundingClientRect();
      if (!tile || Math.abs(tile.width - tile.height) > TOLERANCE) problems.push(`${name}: image is not square`);
      boxes.slice(index + 1).forEach((other) => {
        const across = Math.min(box.right, other.right) - Math.max(box.left, other.left);
        const down = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
        if (across > TOLERANCE && down > TOLERANCE) problems.push(`${name}: overlaps another card`);
      });
    });
    return { problems, columns: new Set(boxes.map((box) => Math.round(box.left))).size };
  }, scrolls);
}

async function expectCardsToFit(list: Locator, layout: Layout, columns?: number) {
  const result = await measure(list, layout === 'rail');
  expect(result.problems).toEqual([]);
  if (columns !== undefined) expect(result.columns, 'columns').toBe(columns);
}

/** Hovers a card, then checks that both of its buttons can be reached and that nothing moved out. */
async function expectHoverToWork(card: Locator, list: Locator, layout: Layout) {
  await card.hover();
  await card.getByRole('button', { name: /to wishlist$/ }).click({ trial: true });
  const quickAdd = card.getByRole('button', { name: /^(Quick add|Add to cart)/ });
  if ((await quickAdd.count()) > 0) {
    await expect(quickAdd).toHaveCSS('opacity', '1');
    await quickAdd.click({ trial: true });
  }
  await expectCardsToFit(list, layout);
}

for (const width of WIDTHS) {
  for (const { name, path, region, layout } of GRIDS) {
    test(`${name} cards fit at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      const list = await open(page, path, region);
      await expectCardsToFit(list, layout, layout === 'rail' ? undefined : columnsAt(width, layout));
      await expectNoOverflow(page);

      const cards = await list.getByRole('article').all();
      // Every trending card, and one card where the same component is used again.
      for (const card of name === 'trending' ? cards : cards.slice(0, 1)) await expectHoverToWork(card, list, layout);

      if (name === 'trending' && SCREENSHOT_WIDTHS.includes(width)) {
        await page.waitForLoadState('networkidle');
        await page.getByRole('region', { name: 'Trending in this demo' }).screenshot({
          path: testInfo.outputPath(`trending-${width}.png`),
          style: 'header { visibility: hidden !important; }', // The sticky header would cover some cards.
        });
      }
    });
  }
}

// Larger text makes a card's content wider than a narrow column. The column has to win.
for (const { name, path, region, layout } of GRIDS) {
  test(`${name} cards fit with text at 150%`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const list = await open(page, path, region);
    // Not an added style element: the content policy blocks those.
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '150%';
    });
    // Right after loading, the browser can still report the old size for a moment.
    await expect(page.locator('html')).toHaveCSS('font-size', '24px');
    for (const width of [320, 375, 425, 640]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => innerWidth)).toBe(width);
      await expectCardsToFit(list, layout);
      await expectHoverToWork(list.getByRole('article').first(), list, layout);
    }
  });
}

test('quick add opens from a hovered card in the three-column layout', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  const list = await open(page, '/', 'Trending in this demo');
  const card = list.getByRole('article').nth(3);
  await card.hover();
  await card.getByRole('button', { name: /^Quick add/ }).click();
  await expect(page.getByRole('dialog', { name: /^Choose a version of/ })).toBeVisible();
});

// The photos are opaque, so the second one covers the first completely and nothing shows through.
test('hovering swaps the image and leaving brings the first one back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const list = await open(page, '/', 'Trending in this demo');
  let swapped = 0;
  for (const card of await list.getByRole('article').all()) {
    const images = card.locator('img');
    await card.hover();
    if ((await card.getByRole('link', { name: 'MacBook Air 15-inch (M4)' }).count()) > 0) {
      // This one has a single photo.
      await expect(images).toHaveCount(1);
      continue;
    }
    await expect(images).toHaveCount(2);
    await expect(images.nth(1)).toHaveCSS('opacity', '1');
    expect(await images.nth(1).boundingBox()).toEqual(await images.nth(0).boundingBox());
    await page.mouse.move(0, 0);
    await expect(images.nth(1)).toHaveCSS('opacity', '0');
    await expect(images.nth(0)).toHaveCSS('opacity', '1');
    swapped += 1;
  }
  expect(swapped).toBe(7);
});

test('the first image stays while the second one cannot be loaded', async ({ page }) => {
  // The first photo of this product is black-*, the second flat-*.
  await page.route(/wh-1000xm3\/flat-\d+\.webp$/, (route) => route.abort());
  await page.setViewportSize({ width: 1440, height: 900 });
  const list = await open(page, '/', 'Trending in this demo');
  const card = list.getByRole('article').filter({ hasText: 'WH-1000XM3' });
  await card.hover();
  await expect(card.locator('img')).toHaveCount(2);
  await page.waitForTimeout(300);
  await expect(card.locator('img').first()).toHaveCSS('opacity', '1');
  // The failed one draws nothing over it: no picture, no alternative text and no background.
  await expect(card.locator('img').nth(1)).toHaveJSProperty('naturalWidth', 0);
  await expect(card.locator('img').nth(1)).toHaveAttribute('alt', '');
  await expect(card.locator('img').nth(1)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

for (const width of [320, 768, 1440]) {
  test(`list view fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const list = await open(page, '/shop?view=list', 'Products');
    await expectNoOverflow(page);
    const boxes = await list.getByRole('article').evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })));
    expect(boxes).toHaveLength(12);
    expect(new Set(boxes.map((box) => Math.round(box.left))).size, 'columns').toBe(1);
    boxes.forEach((box, index) => {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
      expect(box.top).toBeGreaterThanOrEqual(boxes[index - 1]?.bottom ?? 0);
    });
  });
}
