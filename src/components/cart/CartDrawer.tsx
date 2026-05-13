import React from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/utils';
import { Button } from '@/components/ui/Button';
import styles from './CartDrawer.module.css';

export const CartDrawer: React.FC = () => {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalCents } = useCartStore();

  if (!isOpen) return null;

  return (
    <>
      <div className={styles.overlay} onClick={closeCart} />
      <aside className={styles.drawer}>
        <div className={styles.header}>
          <h3>Shopping Bag ({items.length})</h3>
          <button onClick={closeCart} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <p>Your bag is empty</p>
            <Button variant="secondary" size="sm" onClick={closeCart}>
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ul className={styles.items}>
              {items.map(({ product, quantity }) => (
                <li key={product.id} className={styles.item}>
                  <div className={styles.imageWrap}>
                    {product.images[0] ? (
                      <img src={product.images[0].url} alt={product.name} />
                    ) : (
                      <div className={styles.placeholder} />
                    )}
                  </div>
                  <div className={styles.details}>
                    <p className={styles.name}>{product.name}</p>
                    <p className={styles.price}>{formatPrice(product.priceCents, product.currency)}</p>
                    <div className={styles.qty}>
                      <button onClick={() => updateQuantity(product.id, quantity - 1)} aria-label="Decrease">
                        <Minus size={12} />
                      </button>
                      <span>{quantity}</span>
                      <button onClick={() => updateQuantity(product.id, quantity + 1)} aria-label="Increase">
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button
                    className={styles.remove}
                    onClick={() => removeItem(product.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>

            <div className={styles.footer}>
              <div className={styles.subtotal}>
                <span>Subtotal</span>
                <span>{formatPrice(totalCents())}</span>
              </div>
              <p className={styles.note}>Shipping calculated at checkout</p>
              <Link to="/checkout" onClick={closeCart}>
                <Button fullWidth size="lg">Checkout</Button>
              </Link>
              <Button variant="ghost" fullWidth size="sm" onClick={closeCart}>
                Continue Shopping
              </Button>
            </div>
          </>
        )}
      </aside>
    </>
  );
};
