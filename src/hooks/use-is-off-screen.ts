import { useEffect, useState, type RefObject } from 'react';

/** True once the element is measured and found to be outside the viewport. */
export function useIsOffScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [offScreen, setOffScreen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setOffScreen(entry ? !entry.isIntersecting : false);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
    };
  }, [ref]);
  return offScreen;
}
