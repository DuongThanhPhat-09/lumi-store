import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/common/Button';

const CONFIRM_MS = 1800;

interface AddToCartButtonProps {
  soldOut: boolean;
  /** Returns true when something was added. */
  onAdd: () => boolean;
  /** Read after the label, where the button alone does not say what it adds. */
  describe?: string;
  className?: string;
}

/** Confirms in place for a moment. The toast carries the details, the announcement and the link to the cart. */
export function AddToCartButton({ soldOut, onAdd, describe, className }: AddToCartButtonProps) {
  const [confirmations, setConfirmations] = useState(0);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (confirmations === 0) return;
    const timer = setTimeout(() => {
      setConfirming(false);
    }, CONFIRM_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [confirmations]);

  return (
    <Button
      size="lg"
      disabled={soldOut}
      className={className}
      onClick={() => {
        if (!onAdd()) return;
        setConfirming(true);
        setConfirmations((count) => count + 1);
      }}
    >
      {confirming && !soldOut && <Check className="size-4.5" strokeWidth={2.25} aria-hidden="true" />}
      {soldOut ? 'Sold out' : confirming ? 'Added' : 'Add to Cart'}
      {describe && <span className="sr-only">: {describe}</span>}
    </Button>
  );
}
