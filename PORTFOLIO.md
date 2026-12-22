# Portfolio: LUMI Store

## Title

Premium E-commerce Website | React, TypeScript & Modern UI/UX

## Short description

LUMI Store is a complete electronics storefront with 131 real products from 24 brands. It covers the whole shopping journey: finding a product, choosing a version, a six-step demo checkout, and an order history. It works from small phones to large desktop screens. It is a frontend demonstration with sample prices and no real payments.

## Business problem

A large catalog is hard to shop. Filters reset when you go back, long lists have no clear place to return to, and shoppers who are unsure what to buy get no help. On a phone, all of this gets worse.

## Solution

I designed and built a calm, product-first storefront around a real catalog. Every filter, page and product version has its own address, so nothing is lost on the way back and any view can be shared. Shoppers who are unsure can describe what they need in plain words. What is sample data is always labeled as such.

## Key features

- Catalog of 131 real products in 8 categories, with finishes, storage options and sourced specifications
- Homepage with campaigns, trending products, new arrivals, brands, offers and recommendations
- Shop with live filter counts, six sort orders, grid and list view, and pagination that works with Back and Forward
- Product pages with full-screen zoom, versions that change the price, Buy now, reviews and recently viewed products
- Cart with demo promotion codes, stock limits and shipping rules
- Six-step demo checkout with clear validation, which never asks for card details
- Demo account with saved addresses, order history, a status timeline and reordering
- Search with suggestions for products, brands and categories, usable entirely from the keyboard
- Smart Product Finder that turns "Gaming laptop under $1500" into matching products using fixed rules, not AI, and admits what the product data cannot confirm

## Technical highlights

- React 19 and strict TypeScript, with no backend needed
- Business logic kept separate from the interface, so it is easy to test and to connect to a real API later
- Saved data checked against the catalog, so outdated or edited data cannot break the store
- Lighthouse scores of 100 for performance, accessibility, best practices and SEO on the homepage, shop and product page, measured on a local production build
- 359 unit and component tests, plus 174 browser tests in Microsoft Edge covering shopping, pagination, checkout, orders, keyboard and touch use, layout from 320 to 2560 pixels wide and automated accessibility checks
- A strict Content Security Policy without `unsafe-inline`, checked by the browser tests
- A GitHub Actions workflow for type checks, linting, tests and the production build
- 227 freely licensed photos from Wikimedia Commons, each credited with its author, license and source

## Suggested screenshots

Ready to upload from `docs/screenshots/`, in this order:

1. `home.jpg`: the homepage, as the cover image
2. `shop.jpg`: the catalog with filters
3. `product.jpg`: a product page with finishes and storage options
4. `cart.jpg`: the cart with a demo promotion code
5. `checkout.jpg`: the demo payment step
6. `order.jpg`: a demo order with its status timeline
7. `finder.jpg`: Smart Product Finder results
8. `mobile-home.jpg`, `mobile-shop.jpg`, `mobile-product.jpg`: the phone layouts, placed side by side

The photos in these screenshots are licensed from their authors, many under CC BY-SA. Add this line to the listing: "Product photos: Wikimedia Commons contributors, credited in the project."

## Suggested demo video flow

About 90 seconds, without narration:

1. **0:00** Open the homepage and scroll slowly past the categories and trending products.
2. **0:12** Open the shop, choose Cameras, switch to list view, go to page 2 and press Back.
3. **0:27** Open iPhone 17, switch finishes and storage, and zoom into a photo.
4. **0:40** Add it to the cart and apply `LUMI10`.
5. **0:48** Ask the Smart Product Finder for "Wireless headphones under $200".
6. **0:56** Switch on the demo account and go through the checkout with its sample details.
7. **1:12** Open the demo order and step through its status.
8. **1:20** Finish on the phone layout: filters, a swipe through the gallery and the purchase bar.

## Please keep in the listing

This is a concept project. It has no real customers, sales, payments, accounts or AI integration, and it should not be described as having them. The products are real, but their prices, stock, ratings and reviews are sample data. The project is not affiliated with or endorsed by any brand it shows.
