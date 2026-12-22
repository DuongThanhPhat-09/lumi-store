import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { useEffect, useState, type Ref } from 'react';
import { Link } from 'react-router';
import { useEnterFrom } from '@/hooks/use-enter-from';
import { useUiStore, type Toast } from '@/stores/ui-store';
import { Picture } from './Picture';

const VISIBLE_MS = 5000;

export function Toaster() {
  const toast = useUiStore((state) => state.toast);
  return (
    <div role="status" aria-live="polite" className="toaster pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 sm:p-6">
      <AnimatePresence mode="popLayout">{toast && <ToastCard key={toast.id} toast={toast} />}</AnimatePresence>
    </div>
  );
}

/** `popLayout` measures the card through the ref while the next message takes its place. */
function ToastCard({ toast, ref }: { toast: Toast; ref?: Ref<HTMLDivElement> }) {
  const dismiss = useUiStore((state) => state.dismissToast);
  const isPresent = useIsPresent();
  const initial = useEnterFrom({ opacity: 0, y: 20 });
  // Stays up while someone is reading it or reaching for the link. Kept per message, because a
  // message replaced under the pointer never reports that the pointer left.
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || !isPresent) return;
    const timer = setTimeout(dismiss, VISIBLE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [held, isPresent, dismiss]);

  const hold = () => {
    setHeld(true);
  };
  const release = () => {
    setHeld(false);
  };

  return (
    <m.div
      ref={ref}
      initial={initial}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onPointerEnter={hold}
      onPointerLeave={release}
      onFocus={hold}
      onBlur={release}
      className="pointer-events-auto flex min-h-14 w-full max-w-md items-center gap-3.5 rounded-control bg-ink py-1.5 pr-5 pl-2 text-sm font-medium text-white shadow-[0_12px_32px_-12px_rgb(0_0_0/0.45)] sm:w-auto"
    >
      {toast.image ? (
        <span className="size-11 shrink-0 overflow-hidden rounded-[4px] bg-tile">
          <Picture image={toast.image} alt="" sizes="44px" priority className="size-full object-contain" />
        </span>
      ) : (
        <span className="w-1" />
      )}
      <span className="flex-1 py-2">{toast.message}</span>
      {toast.action && (
        <Link to={toast.action.to} onClick={dismiss} className="ml-1 inline-flex min-h-11 shrink-0 items-center font-semibold underline underline-offset-4 outline-offset-0 focus-visible:outline-white">
          {toast.action.label}
        </Link>
      )}
    </m.div>
  );
}
