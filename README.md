# LUMI Store

A premium electronics storefront built with React and TypeScript. It covers the full shopping journey, from browsing to a demo order confirmation, and runs entirely in the browser.

> LUMI Store is a portfolio demonstration. The brands, products, prices, ratings and stock levels are fictional. No payment is taken, and nothing you type is sent anywhere.

![LUMI Store homepage](docs/screenshots/home.jpg)

## Features

- **Catalog:** 38 products in 6 categories, with 91 color variants and stock tracked per color.
- **Shop:** search, filters with live product counts, four sort orders, removable filter chips, and a shareable URL for every view. Back and forward step through filter changes.
- **Product pages:** image gallery with full-screen zoom, color selection, stock-limited quantity, specifications and related products. Small screens get a purchase bar while the main buttons are out of view.
- **Quick add:** adds from any product card, and asks for a color first when there is a choice.
- **Cart and wishlist:** saved on the device and checked against the catalog every time they load.
- **Demo checkout:** contact, address, delivery and review steps with inline validation.
- **Instant search:** full keyboard control and optional recent searches.
- **Smart Product Finder:** reads requests such as "Headphones under $200 without ANC" using fixed rules. It tells required, refused and optional features apart, and says so when the product data cannot confirm a condition. It does not use AI.
- **Responsive layout:** checked from 320 to 2560 pixels wide.

## Screenshots

| Shop | Product |
| --- | --- |
| ![Shop page with filters](docs/screenshots/shop.jpg) | ![Product page](docs/screenshots/product.jpg) |

| Quick add | Image zoom |
| --- | --- |
| ![Choosing a color in the quick add panel](docs/screenshots/quick-add.jpg) | ![Full-screen image zoom](docs/screenshots/zoom.jpg) |

| Cart | Checkout |
| --- | --- |
| ![Cart page](docs/screenshots/cart.jpg) | ![Demo checkout](docs/screenshots/checkout.jpg) |

| Smart Product Finder | About |
| --- | --- |
| ![Smart Product Finder results](docs/screenshots/finder.jpg) | ![About page](docs/screenshots/about.jpg) |

| Mobile home | Mobile shop | Mobile product |
| --- | --- | --- |
| ![Homepage on a phone](docs/screenshots/mobile-home.jpg) | ![Shop on a phone](docs/screenshots/mobile-shop.jpg) | ![Product page on a phone](docs/screenshots/mobile-product.jpg) |

## Technology

| Purpose | Tool |
| --- | --- |
| Interface | React 19, TypeScript in strict mode |
| Build | Vite 8 |
| Styling | Tailwind CSS 4, Manrope (self-hosted) |
| Routing | React Router 8 |
| State | Zustand |
| Forms | React Hook Form, Zod |
| Motion and icons | Motion, Lucide |
| Testing | Vitest, Testing Library, Playwright, axe-core |

## Installation

You need Node.js 24 or later, which is the version this project was built and tested with.

```bash
npm install
```

## Local development

```bash
npm run dev
```

Vite prints the local address, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Checks types |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the unit and component tests |
| `npm run build` then `npm run test:e2e` | Runs the browser tests against the production build, in Edge or another Chromium browser |
| `npm run build` then `npm run test:e2e:browsers` | Runs the desktop browser tests in Firefox and WebKit, the engine of Safari. Needs `npx playwright install firefox webkit` once |

The browser tests use an installed copy of Microsoft Edge. To use Chrome, set the environment variable `PW_CHANNEL` to `chrome`.

On Windows, if `npm test` reports "Vitest failed to find the runner", the terminal was opened with a lowercase drive letter (`c:\`). Change to the folder again with an uppercase one (`cd C:\...`).

## Production build

```bash
npm run build
npm run preview
```

The site is written to `dist/` and can be served by any static host. Every address must fall back to `index.html`:

- **Vercel:** set up in `vercel.json`.
- **Netlify:** set up in `netlify.toml`.
- **Cloudflare Pages:** falls back automatically. Use `npm run build` as the command and `dist` as the output folder.

Link previews on social sites need the full address of the preview image. Vercel, Netlify and Cloudflare Pages provide the address during the build. For another host or a custom domain, set the environment variable `SITE_URL`, for example `https://shop.example.com`, before building.

Browser caching rules and security headers are in `public/_headers` (Netlify and Cloudflare Pages) and `vercel.json`. Keep the two the same.

### Security settings

- **Content Security Policy:** written into `index.html` by `build/content-policy.ts` during the build. Only files from the site itself may load. The one inline script is allowed by its fingerprint, so `unsafe-inline` is not used. A script added by the host or an analytics service is blocked until it is added to the policy.
- **Headers:** `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options` with `frame-ancestors 'none'`, which means the site cannot be shown inside a frame on another site.

The policy is tested in the browser tests. The headers were only tried on a local server that reads the same files, not on a real host.

### Missing files and unknown pages

- On Vercel and Netlify, a missing file under `/assets/` or `/images/` is set up to answer with status 404. Cloudflare Pages has no such setting for a single-page app and sends the homepage file instead.
- An unknown address shows the "This page does not exist" page, but the server answers with status 200 on every host, because only the app knows which pages exist.

## Continuous integration

`.github/workflows/ci.yml` runs the type check, ESLint, the unit tests, the build and the browser tests in Chromium on every push to `main` and every pull request. Started by hand, it also runs the browser tests in Firefox and WebKit. It does not deploy anything.

## Architecture

```text
src/
  app/          Router and the lazily loaded animation features
  components/   Interface, grouped by feature (cart, checkout, finder, products, ...)
  data/         Product catalog and categories
  hooks/        Shared behavior, such as filters kept in the URL
  lib/          Pure logic: filtering, cart math, validation, finder rules
  pages/        One file per route
  stores/       Zustand stores
tests/e2e/      Browser tests
public/images/  Product and scene images
build/          Build plugins: preloading, link previews and the content policy
studio/         Offline 3D tool that rendered the images; not part of the site
```

- **The URL holds the filters.** Shop filters and the selected color live in the address, so views can be shared and survive a refresh.
- **Saved data is not trusted.** The cart stores only product, color and quantity. Prices come from the catalog. Unknown or sold-out items are dropped and quantities are limited to stock.
- **Checkout details stay in memory.** Contact and address details are held by the checkout page and discarded when you leave it.
- **Business rules are separate from the interface.** Everything in `lib/` can be tested without rendering a page.

### Images

All product images are original 3D renders made for this project. To render them again:

```bash
cd studio
npm install
npm run render
```

## Performance

Median of three Lighthouse 13.9 runs per page, against local production builds on the same machine. A deployed site will differ, because the network and host are different.

| Page | Score, V1.0 | Score, V1.3 | LCP, V1.0 | LCP, V1.3 | Accessibility | SEO | CLS | Blocking time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Homepage, mobile | 92 | 100 | 3.3 s | 1.3 s | 100 | 100 | 0.00 | 13 ms |
| Homepage, desktop | 100 | 100 | 0.8 s | 0.4 s | 100 | 100 | 0.00 | 0 ms |
| Product page, mobile | 95 | 100 | 2.9 s | 1.9 s | 100 | 100 | 0.00 | 0 ms |
| Shop, mobile | 91 | 100 | 3.5 s | 1.2 s | 100 | 100 | 0.00 | 0 ms |

LCP (Largest Contentful Paint) is the time until the main content is visible. The last four columns are for V1.3. What made the difference:

- **No hidden first paint.** The headline used to fade in from transparent, which delayed the largest paint. It now moves without ever being hidden.
- **Preloading by address.** A small inline script starts loading the current page's code and its one main image before the app runs.
- **Animation code waits.** It loads once the page has settled, or as soon as someone interacts.
- **Smaller images.** Thumbnails have their own 240-pixel size, and image sizes match the layout.
- **A matched fallback font.** Text does not move when the web font arrives.

The trade-off is a slightly later first paint on mobile: about 0.9 s, up from 0.8 s. Lighthouse cannot measure how quickly the page responds to real visitors, so blocking time stands in for it.

## Accessibility

Automated axe checks run on every page and overlay, and browser tests cover keyboard use, focus handling and reduced motion. The site has not been tested with a screen reader, so no WCAG conformance is claimed.

## Tested browsers

| Browser | Status in V1.3 |
| --- | --- |
| Microsoft Edge (Chromium) | Full browser test suite passes, on desktop and with phone emulation |
| Firefox | Not tested yet. The test setup is ready |
| Safari (WebKit) | Not tested yet. The test setup is ready |

## Demo limitations

- There are no accounts, payments, order processing, email or server.
- A demo order is lost when the page is refreshed. Its `DEMO-` reference is not a real order number.
- Stock levels are fixed and do not go down after an order.
- Shipping follows a simple demo policy: standard is $8, or free from $100, and express is $24. Tax is not calculated.
- The newsletter form only checks the address format.
- The Smart Product Finder understands a fixed English vocabulary. Screen sizes, memory and other measurements are recognised but not used to filter, and prices are only read in US dollars.
