import { Button, ButtonLink } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { useCart } from '@/hooks/use-cart';
import { formatPrice } from '@/lib/format';
import { useUiStore } from '@/stores/ui-store';
import type { CartTotals } from '@/types';
import { CartLineItem } from './CartLineItem';
import { FreeShippingNote } from './FreeShippingNote';

function DrawerFooter({ totals, onNavigate }: { totals: CartTotals; onNavigate: () => void }) {
  return (
    <div className="flex flex-col gap-5">
      <FreeShippingNote subtotal={totals.subtotal} />
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg font-semibold">
        Subtotal <span className="tabular-nums">{formatPrice(totals.subtotal)}</span>
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
        <ButtonLink to="/cart" variant="secondary" onClick={onNavigate}>
          View cart
        </ButtonLink>
        <ButtonLink to="/checkout" onClick={onNavigate}>
          Checkout
        </ButtonLink>
      </div>
    </div>
  );
}

export function CartDrawer() {
  const open = useUiStore((state) => state.overlay === 'cart');
  const close = useUiStore((state) => state.close);
  const { lines, totals } = useCart();

  return (
    <Dialog open={open} onClose={close} title="Your cart" footer={lines.length > 0 && <DrawerFooter totals={totals} onNavigate={close} />}>
      {lines.length === 0 ? (
        <div className="flex h-full flex-col items-start justify-center gap-4 p-6">
          <p className="text-heading font-semibold">Nothing here yet</p>
          <p className="text-muted">When you add something it waits for you here, even if you close the page.</p>
          <Button variant="secondary" onClick={close}>
            Keep browsing
          </Button>
        </div>
      ) : (
        <ul className="px-[min(1.5rem,7.5vw)]">
          {lines.map((line) => (
            <CartLineItem key={line.key} line={line} onNavigate={close} />
          ))}
        </ul>
      )}
    </Dialog>
  );
}
