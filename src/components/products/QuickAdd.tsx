import { X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { Price } from '@/components/common/Price';
import { useAddToCart } from '@/hooks/use-add-to-cart';
import { defaultColor, defaultOption, getProductById, priceOf, variantStock } from '@/lib/catalog';
import { variantAlt, variantImage } from '@/lib/images';
import { useUiStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product } from '@/types';
import { ColorPicker } from './ColorPicker';
import { CrossfadeImage } from './CrossfadeImage';
import { OptionPicker } from './OptionPicker';
import { StockNote } from './StockNote';

/** Asks for a finish and configuration before anything goes into the cart. Opened from product cards, the finder and the wishlist. */
export default function QuickAdd() {
  const isOpen = useUiStore((state) => state.overlay === 'quick-add');
  const request = useUiStore((state) => state.quickAdd);
  const close = useUiStore((state) => state.close);
  const product = request && getProductById(request.productId);
  return (
    <Dialog open={isOpen && Boolean(product)} onClose={close} title={product ? `Choose a version of ${product.name}` : 'Choose a version'} placement="sheet" bare>
      {product && <QuickAddForm key={product.id} product={product} fromWishlist={request.fromWishlist} onClose={close} />}
    </Dialog>
  );
}

function QuickAddForm({ product, fromWishlist = false, onClose }: { product: Product; fromWishlist?: boolean; onClose: () => void }) {
  const [color, setColor] = useState(() => defaultColor(product));
  const [option, setOption] = useState(() => defaultOption(product));
  const addToCart = useAddToCart();
  const removeFromWishlist = useWishlistStore((state) => state.remove);
  const stock = variantStock(color, option);
  const soldOut = stock === 0;
  const { price, originalPrice } = priceOf(product, option);

  return (
    <div className="relative grid grid-cols-[min(7rem,40%)_minmax(0,1fr)] gap-x-5 gap-y-6 p-5 sm:grid-cols-[17rem_minmax(0,1fr)] sm:gap-8 sm:p-6">
      <div className="relative aspect-square self-start overflow-hidden rounded-tile bg-tile sm:row-span-2">
        <CrossfadeImage image={variantImage(product, color)} alt={variantAlt(product, color)} sizes="(min-width: 640px) 272px, 112px" />
      </div>
      <div className="min-w-0 pr-10">
        <p className="text-sm text-muted">{product.brand}</p>
        <p className="mt-0.5 text-heading font-semibold">{product.name}</p>
        <Price price={price} originalPrice={originalPrice} className="mt-1.5" />
        <Link to={`/product/${product.slug}?color=${color.id}${option ? `&option=${option.id}` : ''}`} onClick={onClose} className="mt-1 flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">
          View details
        </Link>
      </div>
      <div className="col-span-full flex flex-col gap-5 sm:col-span-1 sm:col-start-2">
        <ColorPicker product={product} selected={color} onSelect={setColor} />
        {option && <OptionPicker product={product} selected={option} onSelect={setOption} />}
        <StockNote stock={stock} />
        <Button
          size="lg"
          disabled={soldOut}
          onClick={() => {
            const added = addToCart(product, color, { option });
            if (added && fromWishlist) removeFromWishlist(product.id);
            onClose();
          }}
        >
          {soldOut ? 'Sold out' : 'Add to Cart'}
        </Button>
      </div>
      <IconButton label="Close" onClick={onClose} className="absolute! top-2.5 right-2.5">
        <X className="size-5" strokeWidth={1.75} />
      </IconButton>
    </div>
  );
}
