import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '@/types';
import { formatPrice } from '@/utils';
import { useCartStore } from '@/store/cartStore';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem, openCart } = useCartStore();

  const primaryImage = product.images[0]?.url;
  const secondaryImage = product.images[1]?.url;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    openCart();
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className={styles.card}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={styles.imageWrap}>
        {primaryImage ? (
          <>
            <img
              src={primaryImage}
              alt={product.name}
              className={`${styles.img} ${hovered && secondaryImage ? styles.hidden : ''}`}
            />
            {secondaryImage && (
              <img
                src={secondaryImage}
                alt={product.name}
                className={`${styles.img} ${styles.secondary} ${hovered ? styles.visible : ''}`}
              />
            )}
          </>
        ) : (
          <div className={styles.placeholder} />
        )}

        {product.isFeatured && <span className={styles.tag}>New</span>}
        {product.stock < 5 && product.stock > 0 && (
          <span className={`${styles.tag} ${styles.low}`}>Low Stock</span>
        )}

        <button
          className={`${styles.addBtn} ${hovered ? styles.show : ''}`}
          onClick={handleAddToCart}
          aria-label="Add to bag"
        >
          <ShoppingBag size={14} />
          {added ? 'Added!' : 'Add to Bag'}
        </button>
      </div>

      <div className={styles.info}>
        <p className={styles.category}>{product.category?.name}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.price}>{formatPrice(product.priceCents, product.currency)}</p>
      </div>
    </Link>
  );
};
