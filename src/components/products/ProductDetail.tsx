import { Heart } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/common/Button';
import { Price } from '@/components/common/Price';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { Rating } from '@/components/common/Rating';
import { SectionHeading } from '@/components/home/SectionHeading';
import { categoryName } from '@/data/categories';
import { useAddToCart } from '@/hooks/use-add-to-cart';
import { useIsOffScreen } from '@/hooks/use-is-off-screen';
import { useProductSelection, type ProductSelection } from '@/hooks/use-product-selection';
import { useWishlist } from '@/hooks/use-wishlist';
import { DELIVERY_METHODS, FREE_SHIPPING_THRESHOLD, variantName } from '@/lib/cart';
import { isAvailable, relatedProducts, variantStock } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import { useRecentlyViewedStore } from '@/stores/recently-viewed-store';
import type { Product } from '@/types';
import { AddToCartButton } from './AddToCartButton';
import { ColorPicker } from './ColorPicker';
import { OptionPicker } from './OptionPicker';
import { ProductGallery } from './ProductGallery';
import { ProductGrid } from './ProductGrid';
import { RecentlyViewed } from './RecentlyViewed';
import { Reviews } from './Reviews';
import { StockNote } from './StockNote';

function Breadcrumb({ product }: { product: Product }) {
  const link = 'inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline';
  return (
    <nav aria-label="Breadcrumb" className="py-3 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li>
          <Link to="/shop" className={link}>
            Shop
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link to={`/shop?category=${product.category}`} className={link}>
            {categoryName(product.category)}
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="truncate text-ink">
          {product.name}
        </li>
      </ol>
    </nav>
  );
}

function PurchasePanel({ product, selection }: { product: Product; selection: ProductSelection }) {
  const { color, option, price, originalPrice, max, quantity, setQuantity, selectColor, selectOption } = selection;
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const wishlist = useWishlist(product);
  const soldOut = max === 0;
  const variant = variantName({ color, option });
  const actions = useRef<HTMLDivElement>(null);
  const actionsOffScreen = useIsOffScreen(actions);
  const add = () => {
    const added = addToCart(product, color, { option, quantity });
    if (added) setQuantity(1);
    return added;
  };
  const buyNow = () => {
    // Goes to checkout even when the cart already holds the most it can.
    addToCart(product, color, { option, quantity });
    void navigate('/checkout');
  };

  return (
    <div className="tall:lg:sticky tall:lg:top-24">
      <p className="text-muted">
        {product.type} by{' '}
        <Link to={`/shop?brand=${encodeURIComponent(product.brand.toLowerCase())}`} className="font-medium text-ink underline-offset-4 hover:underline">
          {product.brand}
        </Link>
      </p>
      <h1 className="mt-1 text-title">{product.name}</h1>
      <p className="mt-3 text-lg leading-snug text-soft">{product.shortDescription}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Price price={price} originalPrice={originalPrice} className="text-xl" />
        {originalPrice !== undefined && <span className="rounded-[4px] bg-ink px-2 py-0.5 text-sm font-semibold text-white">Save {Math.round((1 - price / originalPrice) * 100)}%</span>}
        <Rating value={product.rating} count={product.reviewCount} />
      </div>
      <p className="mt-2 text-sm text-muted">Sample price for this demo. Not an offer, and not a price from {product.brand}.</p>

      <div className="mt-7 flex flex-col gap-6 border-t border-line pt-7">
        <ColorPicker product={product} selected={color} onSelect={selectColor} />
        {option && <OptionPicker product={product} selected={option} onSelect={selectOption} />}
        <StockNote stock={variantStock(color, option)} available={isAvailable(product)} />
        <div ref={actions} className="flex flex-wrap gap-3">
          <QuantityStepper value={quantity} max={max} onChange={setQuantity} label={`${product.name}, ${variant}`} disabled={soldOut} />
          <AddToCartButton soldOut={soldOut} onAdd={add} className="h-11.5! min-w-[min(11rem,100%)] flex-1" />
          <Button variant="secondary" size="lg" disabled={soldOut} onClick={buyNow} className="h-11.5! min-w-[min(9rem,100%)] flex-1">
            Buy now
          </Button>
          <Button variant="ghost" size="lg" aria-pressed={wishlist.saved} onClick={wishlist.toggle} className="h-11.5! min-w-[min(9rem,100%)] flex-1 border border-line">
            <Heart className={cn('size-4.5', wishlist.saved && 'fill-current')} strokeWidth={1.8} aria-hidden="true" />
            {wishlist.saved ? 'Saved to Wishlist' : 'Add to Wishlist'}
          </Button>
        </div>
        <dl className="divide-y divide-line rounded-tile border border-line text-sm *:px-4 *:py-3">
          <div>
            <dt className="font-semibold">Delivery (demo example)</dt>
            <dd className="mt-0.5 text-muted">
              Standard in {DELIVERY_METHODS[0].estimate}, free from {formatPrice(FREE_SHIPPING_THRESHOLD)}. Express in {DELIVERY_METHODS[1].estimate} for {formatPrice(DELIVERY_METHODS[1].price)}. Nothing is really shipped.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Returns (demo example)</dt>
            <dd className="mt-0.5 text-muted">A store like this might accept unused items within 30 days. No sale takes place here, so there is nothing to return.</dd>
          </div>
        </dl>
      </div>

      {/* Small screens only, and only while the buttons above are out of reach. */}
      {actionsOffScreen && (
        <section aria-label="Buy" data-buy-bar className="buy-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas lg:hidden">
          <div className="shell flex h-18 items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{product.name}</p>
              <p className="truncate text-sm text-muted big-text:whitespace-normal">
                <span className="tabular-nums">{formatPrice(price)}</span>, {variant}
              </p>
            </div>
            <AddToCartButton soldOut={soldOut} onAdd={add} describe={`${quantity} in ${variant}`} className="h-12! min-w-[min(9rem,50%)] max-w-1/2 shrink-0" />
          </div>
        </section>
      )}
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const selection = useProductSelection(product);
  const view = useRecentlyViewedStore((state) => state.view);
  useEffect(() => {
    // After the list below was read, so this product only shows up there on the next page.
    view(product.id);
  }, [view, product.id]);

  return (
    <>
      <div className="shell">
        <Breadcrumb product={product} />
        <div className="grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,1fr)] lg:gap-14 xl:gap-20">
          <ProductGallery product={product} color={selection.color} />
          <PurchasePanel product={product} selection={selection} />
        </div>
      </div>

      <div className="shell grid grid-cols-1 gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24">
        <section aria-labelledby="description-heading">
          <h2 id="description-heading" className="text-heading">
            About {product.name}
          </h2>
          <p className="mt-4 max-w-prose text-lg leading-relaxed text-soft">{product.description}</p>
        </section>
        <section aria-labelledby="specifications-heading">
          <h2 id="specifications-heading" className="text-heading">
            Specifications
          </h2>
          <dl className="mt-4">
            {[{ label: 'Type', value: product.type }, ...product.specifications].map((spec) => (
              <div key={spec.label} className="flex flex-wrap gap-x-4 border-b border-line py-3.5 text-[0.9375rem]">
                <dt className="basis-34 text-muted sm:basis-44">{spec.label}</dt>
                <dd className="min-w-0 flex-1 basis-28">{spec.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">
            Checked against{' '}
            <a href={product.specSource} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
              {new URL(product.specSource).hostname.replace(/^www\./, '')}
            </a>
            . Details can differ by region and configuration. LUMI is not affiliated with {product.brand}.
          </p>
        </section>
      </div>

      <Reviews product={product} />

      <section aria-labelledby="related-heading" className="shell pb-24">
        <SectionHeading id="related-heading" title="You may also like" link={{ to: `/shop?category=${product.category}`, label: `All ${categoryName(product.category).toLowerCase()}` }} />
        <ProductGrid products={relatedProducts(product)} />
      </section>
      <RecentlyViewed key={product.id} exclude={product.id} />
    </>
  );
}
