import { FREE_SHIPPING_THRESHOLD } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

export function FreeShippingNote({ subtotal }: { subtotal: number }) {
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const progress = Math.min(subtotal / FREE_SHIPPING_THRESHOLD, 1);
  return (
    <div>
      <p className="text-sm">{remaining > 0 ? `Add ${formatPrice(remaining)} more for free standard shipping.` : 'Your order ships free with standard delivery.'}</p>
      <div className="mt-2.5 h-0.5 bg-line" aria-hidden="true">
        <div className="h-full origin-left bg-accent transition-transform duration-500 ease-out-soft" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}
