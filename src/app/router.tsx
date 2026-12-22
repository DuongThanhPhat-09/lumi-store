import { createBrowserRouter, type RouteObject } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { LayoutError, RouteError } from '@/components/layout/RouteError';
import HomePage from '@/pages/HomePage';

const page = (load: () => Promise<{ default: React.ComponentType }>): Pick<RouteObject, 'lazy'> => ({
  lazy: { Component: async () => (await load()).default },
});

/** Home ships in the main bundle because it is the usual entry point. Everything else is split by route. */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: LayoutError,
    HydrateFallback: () => null,
    children: [
      {
        // Inside the layout, so the header, footer and cart stay usable when a page fails.
        ErrorBoundary: RouteError,
        children: [
          { index: true, Component: HomePage },
          { path: 'shop', ...page(() => import('@/pages/ShopPage')) },
          { path: 'product/:slug', ...page(() => import('@/pages/ProductPage')) },
          { path: 'cart', ...page(() => import('@/pages/CartPage')) },
          { path: 'checkout', ...page(() => import('@/pages/CheckoutPage')) },
          { path: 'order-confirmation', ...page(() => import('@/pages/OrderConfirmationPage')) },
          { path: 'account', ...page(() => import('@/pages/AccountPage')) },
          { path: 'account/orders', ...page(() => import('@/pages/OrdersPage')) },
          { path: 'account/orders/:reference', ...page(() => import('@/pages/OrderPage')) },
          { path: 'account/addresses', ...page(() => import('@/pages/AddressesPage')) },
          { path: 'image-credits', ...page(() => import('@/pages/ImageCreditsPage')) },
          { path: 'wishlist', ...page(() => import('@/pages/WishlistPage')) },
          { path: 'about', ...page(() => import('@/pages/AboutPage')) },
          { path: '*', ...page(() => import('@/pages/NotFoundPage')) },
        ],
      },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
