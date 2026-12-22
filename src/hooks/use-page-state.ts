import { useSyncExternalStore } from 'react';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function onMotionChange(notify: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', notify);
  return () => {
    query.removeEventListener('change', notify);
  };
}
function onVisibilityChange(notify: () => void) {
  document.addEventListener('visibilitychange', notify);
  return () => {
    document.removeEventListener('visibilitychange', notify);
  };
}

/** Whether the visitor asked for less motion. Follows the setting while the page is open. */
export const useReducedMotion = () => useSyncExternalStore(onMotionChange, () => window.matchMedia(REDUCED_MOTION).matches);

/** Whether the tab is in the background. */
export const useIsPageHidden = () => useSyncExternalStore(onVisibilityChange, () => document.hidden);
