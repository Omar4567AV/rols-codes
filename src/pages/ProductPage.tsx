import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Plus, Minus } from 'lucide-react';
import { getProductBySlug } from '@/api/productApi';
import { useCartStore } from '@/store/cartStore';
import { Button } from '@/components/ui/Button';
import { ReviewSection } from '@/components/product/ReviewSection';
import { formatPrice } from '@/utils';
import styles from './ProductPage.module.css';

export const ProductPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem, openCart } = useCartStore();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProductBySlug(slug!),
    enabled: !!slug,
  });

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    openCart();
  };

  if (isLoading) {
    return (
      <main className={styles.main}>
        <div className={`${styles.skeleton} container`}>
          <div className={styles.skeletonGallery} />
          <div className={styles.skeletonInfo} />
        </div>
      </main>
    );
  }

  if (isError || !product) {
    return (
      <main className={styles.main}>
        <div className={`${styles.error} container`}>
          <h2>Product not found</h2>
          <Link to="/shop"><Button variant="secondary">Back to Shop</Button></Link>
        </div>
      </main>
    );
  }

  const avgRating = product.reviews?.length
    ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
    : null;

  return (
    <main className={styles.main}>
      <div className={`container`}>
        <Link to="/shop" className={styles.back}>
          <ChevronLeft size={16} /> Back to Shop
        </Link>

        <div className={styles.layout}>
          {/* Gallery */}
          <div className={styles.gallery}>
            <div className={styles.thumbs}>
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  className={`${styles.thumb} ${selectedImage === i ? styles.activeThumb : ''}`}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={img.url} alt={img.altText ?? product.name} />
                </button>
              ))}
            </div>
            <div className={styles.mainImage}>
              {product.images[selectedImage] ? (
                <img
                  src={product.images[selectedImage].url}
                  alt={product.images[selectedImage].altText ?? product.name}
                  className={styles.productImg}
                />
              ) : (
                <div className={styles.noImage}>
                  <span>ROLS</span>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className={styles.info}>
            <p className={styles.category}>
              <Link to={`/shop?category=${product.category?.slug}`}>
                {product.category?.name}
              </Link>
            </p>
            <h1 className={styles.name}>{product.name}</h1>

            {avgRating && (
              <div className={styles.rating}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < Math.round(avgRating) ? 'currentColor' : 'none'}
                    className={i < Math.round(avgRating) ? styles.starFilled : styles.starEmpty}
                  />
                ))}
                <span>({product.reviews?.length})</span>
              </div>
            )}

            <p className={styles.price}>{formatPrice(product.priceCents, product.currency)}</p>

            <p className={styles.description}>{product.description}</p>

            {product.tags?.length > 0 && (
              <div className={styles.tags}>
                {product.tags.map((t) => (
                  <span key={t.id} className={styles.tag}>{t.tag}</span>
                ))}
              </div>
            )}

            <div className={styles.stock}>
              {product.stock > 0 ? (
                <span className={styles.inStock}>
                  {product.stock < 10 ? `Only ${product.stock} left` : 'In Stock'}
                </span>
              ) : (
                <span className={styles.outOfStock}>Out of Stock</span>
              )}
            </div>

            {product.stock > 0 && (
              <>
                <div className={styles.qtyRow}>
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease qty">
                    <Minus size={14} />
                  </button>
                  <span>{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase qty">
                    <Plus size={14} />
                  </button>
                </div>
                <Button fullWidth size="lg" onClick={handleAddToCart} loading={added}>
                  {added ? '✓ Added to Bag' : 'Add to Bag'}
                </Button>
              </>
            )}

            {product.sku && (
              <p className={styles.sku}>SKU: {product.sku}</p>
            )}
          </div>
        </div>

        {/* Reviews */}
        <ReviewSection productId={product.id} />
      </div>
    </main>
  );
};
