import { useParams } from 'react-router';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductDetail } from '@/components/products/ProductDetail';
import { usePageTitle } from '@/hooks/use-page-title';
import { getProductBySlug } from '@/lib/catalog';

export default function ProductPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);
  usePageTitle(product ? `${product.brand} ${product.name}` : 'Product not found');

  if (!product) {
    return (
      <div className="shell">
        <EmptyState as="h1" title="We could not find that product" action={<ButtonLink to="/shop">Browse all products</ButtonLink>}>
          The link may be out of date, or the product may have left the catalog.
        </EmptyState>
      </div>
    );
  }
  return <ProductDetail product={product} />;
}
