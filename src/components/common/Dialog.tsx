import { X } from 'lucide-react';
import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useEnterFrom } from '@/hooks/use-enter-from';
import { cn } from '@/lib/cn';
import { IconButton } from './IconButton';

/** `sheet` rises from the bottom on phones and sits in the center from the `sm` breakpoint. */
type Placement = 'right' | 'left' | 'top' | 'sheet' | 'full';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  placement?: Placement;
  /** Hides the visual header. The title still names the dialog for assistive technology. */
  bare?: boolean;
  /** Stays below the scrolling content. On very short screens the whole panel scrolls instead. */
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

const hidden = { right: { x: '100%' }, left: { x: '-100%' }, top: { y: '-100%' }, sheet: { opacity: 0, y: 40 }, full: { opacity: 0 } } as const;
const position: Record<Placement, string> = {
  right: 'inset-y-0 right-0 h-full w-full max-w-md',
  left: 'inset-y-0 left-0 h-full w-full max-w-sm',
  top: 'inset-x-0 top-0 max-h-full w-full',
  sheet: 'inset-x-0 bottom-0 max-h-[92%] w-full rounded-t-[10px] sm:inset-0 sm:m-auto sm:h-fit sm:max-w-2xl sm:rounded-tile',
  full: 'inset-0',
};

/**
 * Animated panel on top of the native dialog element, which provides the focus trap and inert page.
 * Focus starts on the element marked `data-autofocus`, or on the first control.
 */
export function Dialog({ open, ...props }: DialogProps) {
  return <AnimatePresence>{open && <DialogPanel key="dialog" {...props} />}</AnimatePresence>;
}

function DialogPanel({ onClose, title, placement = 'right', bare = false, footer, className, children }: Omit<DialogProps, 'open'>) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isPresent = useIsPresent();
  const opener = useRef<Element>(null);

  const panelStart = useEnterFrom(hidden[placement]);
  const backdropStart = useEnterFrom({ opacity: 0 });

  // Hand the page back as soon as closing starts, so scrolling, focus and live announcements
  // do not wait for the exit animation. The panel stays on screen only as an inert picture.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (isPresent || !dialog) return;
    dialog.close();
    dialog.inert = true;
    dialog.setAttribute('open', '');
    const back = opener.current;
    if (!(back instanceof HTMLElement) || back === document.body) return;
    back.focus({ preventScroll: true });
    // The opener can be gone or hidden by now, such as a card that was moved to the cart.
    if (document.activeElement !== back) document.getElementById('main')?.focus({ preventScroll: true });
  }, [isPresent]);

  // Also runs when the dialog is opened again during its exit animation, which undoes the hand-back above.
  useEffect(() => {
    const dialog = ref.current;
    if (!isPresent || !dialog) return;
    if (dialog.inert) {
      dialog.inert = false;
      dialog.removeAttribute('open');
    }
    if (dialog.open) return;
    opener.current = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [isPresent]);

  // Only on unmount. Closing in the effect above would cut the exit animation short.
  useEffect(() => {
    const dialog = ref.current;
    return () => {
      dialog?.close();
    };
  }, []);

  const scrollsWhole = Boolean(footer);
  return (
    // `clip` rather than `hidden`: a hidden box can still be scrolled, so focus moving into a panel
    // that waits off screen would drag it into view and skip the slide.
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 z-50 m-0 h-dvh max-h-none w-screen max-w-none overflow-clip bg-transparent backdrop:bg-transparent"
    >
      <m.div className="absolute inset-0 bg-ink/35" initial={backdropStart} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} aria-hidden="true" />
      <m.div
        className={cn('absolute flex flex-col bg-canvas', position[placement], scrollsWhole && 'short:scroll-pt-20 short:overflow-y-auto short:overscroll-contain', className)}
        initial={panelStart}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={hidden[placement]}
        transition={{ duration: placement === 'full' ? 0.22 : 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        {bare ? (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        ) : (
          <header
            className={cn(
              'flex items-center justify-between border-b border-line py-3 pr-3 pl-[min(1.5rem,7.5vw)]',
              scrollsWhole && 'short:sticky short:top-0 short:z-10 short:shrink-0 short:bg-canvas',
            )}
          >
            <h2 id={titleId} className="text-lg tracking-tight">
              {title}
            </h2>
            <IconButton label={`Close ${title.toLowerCase()}`} onClick={onClose}>
              <X className="size-5" strokeWidth={1.75} />
            </IconButton>
          </header>
        )}
        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', scrollsWhole && 'short:flex-none short:overflow-visible')}>{children}</div>
        {footer && <footer className="border-t border-line bg-surface p-[min(1.5rem,7.5vw)] short:mt-auto short:shrink-0">{footer}</footer>}
      </m.div>
    </dialog>
  );
}
