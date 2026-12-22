import { useEffect, useRef } from 'react';
import { useRouteError } from 'react-router';
import { Button, ButtonLink } from '@/components/common/Button';
import { usePageTitle } from '@/hooks/use-page-title';

/** Shown in place of a page that throws or whose code cannot be downloaded, for example after going offline. */
export function RouteError() {
  const error = useRouteError();
  const heading = useRef<HTMLHeadingElement>(null);
  usePageTitle('This page did not load');
  useEffect(() => {
    console.error(error);
  }, [error]);
  useEffect(() => {
    // After a link was followed, the layout moves focus to the page. If the page broke while in use, whatever had focus is gone.
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="shell flex min-h-[70vh] flex-col items-start justify-center gap-4 py-16">
      <h1 ref={heading} tabIndex={-1} className="text-title">
        This page did not load
      </h1>
      <p className="max-w-md text-muted">Check your connection and reload. Your cart and wishlist are saved on this device.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => { window.location.reload(); }}>Reload page</Button>
        <ButtonLink to="/" variant="secondary">
          Go to homepage
        </ButtonLink>
      </div>
    </div>
  );
}

/** The last resort, for when the header or footer itself fails and there is no layout to show the message in. */
export function LayoutError() {
  return (
    <main>
      <RouteError />
    </main>
  );
}
