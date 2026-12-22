import { useRef, type MouseEvent, type PointerEvent } from 'react';

const DISTANCE = 44;
/** A click this soon after a swipe belongs to the swipe. Anything later is a separate tap. */
const CLICK_WINDOW_MS = 100;

/** Horizontal swipes for touch and pen. The click a browser may send after a swipe is swallowed. */
export function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swipedAt = useRef(-Infinity);
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = event.isPrimary && event.pointerType !== 'mouse' ? { x: event.clientX, y: event.clientY } : null;
    },
    onPointerUp: (event: PointerEvent) => {
      if (!start.current || !event.isPrimary) return;
      const x = event.clientX - start.current.x;
      const y = event.clientY - start.current.y;
      start.current = null;
      if (Math.abs(x) < DISTANCE || Math.abs(x) < Math.abs(y) * 1.4) return;
      swipedAt.current = event.timeStamp;
      onSwipe(x < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      start.current = null;
    },
    onClickCapture: (event: MouseEvent) => {
      const fromKeyboard = event.detail === 0;
      if (fromKeyboard || event.timeStamp - swipedAt.current > CLICK_WINDOW_MS) return;
      event.stopPropagation();
      event.preventDefault();
    },
  };
}
