import { LazyMotion, MotionConfig } from 'motion/react';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Toaster } from '@/components/common/Toaster';
import { markMotionReady } from '@/hooks/use-enter-from';
import { cn } from '@/lib/cn';
import { useUiStore, type Overlay } from '@/stores/ui-store';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileMenu } from './MobileMenu';

type PanelModule = Promise<{ default: () => ReactNode }>;

/**
 * A panel that is downloaded the first time it opens. If that fails, the page carries on without it.
 * `lazy` keeps the first outcome, so only a reload can try again, and every attempt until then has to say so.
 */
const lazyPanel = (overlay: Exclude<Overlay, null>, load: () => PanelModule) =>
  lazy(() => load().catch(() => ({ default: () => <PanelUnavailable overlay={overlay} /> })));

const SearchOverlay = lazyPanel('search', () => import('@/components/search/SearchOverlay'));
const QuickAdd = lazyPanel('quick-add', () => import('@/components/products/QuickAdd'));
const FinderDrawer = lazyPanel('finder', () => import('@/components/finder/FinderDrawer'));

function PanelUnavailable({ overlay }: { overlay: Overlay }) {
  const requested = useUiStore((state) => state.overlay === overlay);
  const close = useUiStore((state) => state.close);
  const notify = useUiStore((state) => state.notify);
  useEffect(() => {
    if (!requested) return;
    close();
    notify('This panel could not load. Please reload the page.');
  }, [requested, close, notify]);
  return null;
}

/** Animation is an extra, so its code waits until the page has settled or someone starts using it. */
const pageReady = new Promise<void>((resolve) => {
  const done = () => {
    resolve();
  };
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, done, { once: true, capture: true });
  setTimeout(done, 2500);
});
const loadMotion = () => pageReady.then(() => import('@/app/motion-features')).then((module) => {
    markMotionReady();
    return module.default;
  });

/** True from the first time an overlay opens, so its code loads on demand and can still animate out. */
function useOpenedOnce(overlay: Overlay): boolean {
  const isOpen = useUiStore((state) => state.overlay === overlay);
  const [opened, setOpened] = useState(isOpen);
  if (isOpen && !opened) setOpened(true);
  return opened;
}

export function RootLayout() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  const close = useUiStore((state) => state.close);
  const searchOpened = useOpenedOnce('search');
  const finderOpened = useOpenedOnce('finder');
  const quickAddOpened = useOpenedOnce('quick-add');
  // The page someone lands on paints at once. Only later navigation fades in.
  const [entryPath] = useState(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    close();
    // Client-side navigation is silent for screen readers, so move focus to the new page.
    main.current?.focus({ preventScroll: true });
  }, [pathname, close]);

  return (
    <LazyMotion features={loadMotion} strict>
      <MotionConfig reducedMotion="user">
        <a href="#main" className="sr-only z-50 rounded-control bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <Header />
        <main id="main" ref={main} tabIndex={-1} key={pathname} className={cn('min-h-[70vh]', pathname !== entryPath && 'page-enter')}>
          <Outlet />
        </main>
        <Footer />
        <MobileMenu />
        <CartDrawer />
        <Suspense>
          {searchOpened && <SearchOverlay />}
          {finderOpened && <FinderDrawer />}
          {quickAddOpened && <QuickAdd />}
        </Suspense>
        <Toaster />
        {/* Every full page load has the key 'default', so on its own it would reuse the position of the page before. */}
        <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
      </MotionConfig>
    </LazyMotion>
  );
}
