# Portfolio: LUMI Store

## Title

Premium E-commerce Website | React, TypeScript & Modern UI/UX

## Short description

LUMI Store is a concept storefront for a premium electronics brand. It covers the complete shopping journey, from a visual homepage to a four-step demo checkout, and works from small phones to large desktop screens. It is a frontend demonstration with fictional products and no real payments.

## Business problem

Many online stores make buying harder than it needs to be. Crowded pages hide the products, filters reset when you go back, and mobile layouts feel like an afterthought. A premium brand also needs a site that looks as considered as what it sells.

## Solution

I designed and built a calm, product-first storefront. Large original imagery does the selling, and the interface stays out of the way. Shoppers can search, filter, compare colors, save items and check out in a few clear steps. Those who are unsure can describe what they need in plain words.

## Key features

- Homepage with editorial sections, featured products and best sellers
- Catalog of 38 products with search, filters that show live counts, sorting and shareable links
- Quick add from any product card, which asks for the color whenever there is a choice
- Product pages with full-screen image zoom, color selection and stock limits
- A purchase bar on small screens that appears only when it is needed
- Cart and wishlist that are still there on the next visit
- Four-step demo checkout with clear, inline validation
- Instant search that works entirely from the keyboard
- Smart Product Finder that turns "Laptop for work" into matching products using fixed rules, not AI, understands "without" and "no", and admits what the product data cannot confirm

## Technical highlights

- React 19 and strict TypeScript, with no backend needed
- Business logic kept separate from the interface, so it is easy to test and to connect to a real API later
- Saved cart data checked against the catalog, so outdated or edited data cannot break the store
- Main content on mobile visible in 1.3 s on the homepage, down from 3.3 s, measured with Lighthouse on a local production build
- Page code and the main image preloaded for each address, with animation code loaded afterwards
- 250 unit and component tests, plus 134 browser tests in Microsoft Edge covering shopping, checkout, keyboard and touch use, layout from 320 to 2560 pixels wide and automated accessibility checks
- A strict Content Security Policy without `unsafe-inline`, checked by the browser tests
- A ready-made GitHub Actions workflow for type checks, linting, tests and the production build
- 273 original 3D product renders, so the project uses no stock photos or real brands

## Suggested screenshots

Ready to upload from `docs/screenshots/`, in this order:

1. `home.jpg`: the homepage, as the cover image
2. `product.jpg`: a product page with color selection
3. `shop.jpg`: the catalog with filters
4. `quick-add.jpg`: choosing a color without leaving the shop
5. `zoom.jpg`: full-screen image zoom
6. `finder.jpg`: Smart Product Finder results
7. `checkout.jpg`: the demo checkout
8. `mobile-home.jpg`, `mobile-shop.jpg`, `mobile-product.jpg`: the phone layouts, placed side by side

## Suggested demo video flow

About 85 seconds, without narration:

1. **0:00** Open the homepage and scroll slowly to the best sellers.
2. **0:15** Open the shop, choose Audio, set a maximum price, then remove a filter chip.
3. **0:27** Use Quick add on a product and pick a color.
4. **0:35** Open Arc One, switch colors, zoom into an image and add it to the cart.
5. **0:48** Search for "lamp" with the keyboard and save a product to the wishlist.
6. **0:56** Ask the Smart Product Finder for "Smartwatch under $300".
7. **1:04** Go through the checkout with sample details to the demo confirmation.
8. **1:16** Finish on the phone layout: filters, a swipe through the gallery and the purchase bar.

## Please keep in the listing

This is a concept project. It has no real customers, sales, payments or AI integration, and it should not be described as having them.
