# LUMI Store

A complete electronics storefront built with React and TypeScript. It covers the whole shopping journey, from browsing 131 real products to a demo order with its own history page, and runs entirely in the browser.

> **LUMI Store is a portfolio demonstration, not a shop.** The products and their specifications are real. The prices, discounts, stock, ratings and reviews are sample data. No payment is taken, there is no real account, and nothing you type is sent anywhere. LUMI is not affiliated with or endorsed by any brand shown.

![LUMI Store homepage](docs/screenshots/home.jpg)

## Features

- **Catalog:** 131 real products from 24 brands in 8 categories, with finishes, storage options and specifications. Every product links to the source its specifications were checked against.
- **Homepage:** a hero with a five-product carousel, categories, campaigns, trending products, new arrivals, brands, offers, best sellers, recommendations and a demo newsletter form.
- **Shop:** search, grid and list view, six sort orders, and filters for category, brand, price, rating, discount and availability with live counts.
- **Pagination:** 12, 24 or 48 products per page. The address holds everything, for example `/shop?brand=apple&page=2&sort=price-asc`, so views can be shared, and Back and Forward restore the page and the scroll position.
- **Product pages:** gallery with full-screen zoom, finishes, storage options that change the price, stock limits, Buy now, specifications, demo delivery and return information, reviews, related and recently viewed products.
- **Cart and demo codes:** `LUMI10`, `WELCOME15` (from $200) and `FREESHIP`, with the reason shown when a code does not apply.
- **Demo checkout in six steps:** contact, address, delivery, payment choice, review and confirmation.
- **Demo account:** one made-up shopper with saved addresses, order history, a status timeline you step through yourself, and reordering.
- **Reviews:** sample reviews with a rating distribution, filter and sorting, and a form that saves your own review on your device.
- **Search:** suggestions for products, brands and categories, recent searches and full keyboard control.
- **Smart Product Finder:** reads requests such as "Samsung phone with 256GB storage" or "Headphones under $200 without ANC" using fixed rules. It says so when the product data cannot confirm a condition. It does not use AI.
- **Responsive layout:** checked from 320 to 2560 pixels wide.

## Screenshots

| Shop | Product |
| --- | --- |
| ![Shop page with filters](docs/screenshots/shop.jpg) | ![Product page](docs/screenshots/product.jpg) |

| Quick add | Image zoom |
| --- | --- |
| ![Choosing a version in the quick add panel](docs/screenshots/quick-add.jpg) | ![Full-screen image zoom](docs/screenshots/zoom.jpg) |

| Cart | Checkout |
| --- | --- |
| ![Cart page with a demo code](docs/screenshots/cart.jpg) | ![Payment step of the demo checkout](docs/screenshots/checkout.jpg) |

| Demo order |
| --- |
| ![Demo order with its status timeline](docs/screenshots/order.jpg) |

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
  data/         Product catalog, categories and photo credits
  hooks/        Shared behavior, such as filters kept in the URL
  lib/          Pure logic: filtering, cart math, validation, finder rules
  pages/        One file per route
  stores/       Zustand stores, saved on the device
tests/e2e/      Browser tests
public/images/  Product photos
build/          Build plugins: preloading, link previews and the content policy
studio/         3D tool that made the images of V1; no longer used by the site
```

- **The URL holds the view.** Shop filters, page, layout, and the selected finish and storage live in the address, so views can be shared and survive a refresh.
- **Saved data is not trusted.** The cart stores only the product, its version, the quantity and a demo code. Prices come from the catalog. Unknown or sold-out items are dropped and quantities are limited to stock.
- **Checkout details stay in memory.** Contact and address details are held by the checkout page and discarded when you leave it.
- **Business rules are separate from the interface.** Everything in `lib/` can be tested without rendering a page.

## Sample data

| Shown in the store | What it is |
| --- | --- |
| Product names and specifications | Real. Each product page names its source: the manufacturer where possible, otherwise Wikipedia, a review or a retailer. Details can differ by region |
| Prices and discounts | Made up for this demo. They are not official or current prices |
| Stock, "Trending", "Best sellers" | Made up. Nothing is counted |
| Ratings and reviews | Made up and labeled as samples. No customer wrote them |
| Delivery, returns, demo codes | Examples of how a store could present them |
| "Recommended for you" | Based on what you viewed or saved on this device |

## Product photos

All 227 photos come from [Wikimedia Commons](https://commons.wikimedia.org/), where their authors published them under a free license or in the public domain. None was generated or taken from a manufacturer or retailer. Every photo shows the exact model it is listed under.

- **Credits:** author, license and source of every photo are in [IMAGE_CREDITS.md](IMAGE_CREDITS.md), on the `/image-credits` page and below each photo in the gallery.
- **Changes:** cropped to a square, resized to four widths and saved as WebP. Some photos were extended at the edges with a blurred copy of their background. The five photos in the homepage carousel also had their background removed.
- **ShareAlike:** most photos are under CC BY-SA. The edited versions stay under that license, so keep the credits if you reuse them.
- **Placeholder:** a product without a licensed photo would show a labeled placeholder. No product in this version needs it.

## Performance

Median of three Lighthouse 13.9 runs per page, against a local production build. A deployed site will differ, because the network and host are different.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking time |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Homepage, mobile | 100 | 100 | 100 | 100 | 1.7 s | 0.00 | 43 ms |
| Homepage, desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.00 | 0 ms |
| Product page, mobile | 100 | 100 | 100 | 100 | 1.1 s | 0.00 | 3 ms |
| Shop, mobile | 100 | 100 | 100 | 100 | 1.1 s | 0.00 | 3 ms |

LCP (Largest Contentful Paint) is the time until the main content is visible. In V1.3, with a far smaller catalog, the homepage took 1.3 s. What keeps the store fast:

- **No hidden first paint.** The headline moves in without ever being transparent.
- **Preloading by address.** A small inline script starts loading the current page's code and its one main image before the app runs.
- **Animation code waits.** It loads once the page has settled, or as soon as someone interacts.
- **Smaller images.** Thumbnails have their own 240-pixel size, and image sizes match the layout.
- **Separate files.** Libraries, the catalog and the photo credits are split from the page code, and every page loads on demand.
- **A matched fallback font.** Text does not move when the web font arrives.

Lighthouse cannot measure how quickly the page responds to real visitors, so blocking time stands in for it.

## Accessibility

Automated axe checks run on every page and overlay, and browser tests cover keyboard use, focus handling and reduced motion. The site has not been tested with a screen reader, so no WCAG conformance is claimed.

## Test results

Last run for V2.0, on Windows 11:

| Check | Result |
| --- | --- |
| Type check and ESLint | No errors |
| Unit and component tests | 359 of 359 passed |
| Browser tests in Microsoft Edge | 174 of 174 passed: 164 on desktop, 10 with phone emulation |
| Firefox and Safari (WebKit) | Not tested yet. The test setup is ready |

## Demo limitations

- **No server.** There is no real sign-in, payment, order processing or email.
- **Checkout:** the payment step is only a choice between a card demonstration, cash on delivery and bank transfer. It has no fields for card details. Contact and address details stay in memory and are discarded after the order.
- **Account:** "Continue as Demo Shopper" switches on one made-up identity. It never asks for a password, and you cannot enter your own profile or addresses.
- **Saved data:** cart, wishlist, demo orders, reviews and recently viewed products exist only in the browser you used. Clearing its data deletes them.
- **Orders:** a `DEMO-` reference is not a real order number. The status moves only when you press the button. There is no tracking.
- **Stock** does not go down after an order.
- **Shipping** follows a simple demo policy: standard is $8, or free from $100, and express is $24. Tax is not calculated.
- **Photos** were taken by many different people, so backgrounds and light vary. Not every finish has its own photo, and the page says when the photo shows a different one. Some finishes are listed "As pictured", because the source does not name the color.
- **Smart Product Finder** understands a fixed English vocabulary and reads prices only in US dollars.
