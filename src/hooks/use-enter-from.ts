import { useState } from 'react';

let motionReady = false;

/** Called once the animation code has arrived. */
export const markMotionReady = () => {
  motionReady = true;
};

/**
 * Where a panel starts its entrance. Without the animation code nothing would move it from there,
 * so it starts in its final place instead. Decided once, because the code can arrive while the panel is open.
 */
export function useEnterFrom<T extends object>(hidden: T): T | false {
  const [initial] = useState<T | false>(() => (motionReady ? hidden : false));
  return initial;
}
