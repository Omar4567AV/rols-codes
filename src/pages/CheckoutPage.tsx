import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { createOrder } from '@/api/index';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils';
import type { PaymentMethod } from '@/types';
import toast from 'react-hot-toast';
import styles from './CheckoutPage.module.css';

export const CheckoutPage: React.FC = () => {
  const { items, totalCents, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shippingName: '',
    shippingPhone: '',
    shippingCountry: '',
    shippingCity: '',
    shippingStreet: '',
    paymentMethod: 'CASH_ON_DELIVERY' as PaymentMethod,
  });

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${order.id}`);
    },
    onError: () => toast.error('Failed to place order. Please try again.'),
  });

  if (!isAuthenticated) {
    return (
      <main className={styles.main}>
        <div className={styles.gate}>
          <h2>Sign in to checkout</h2>
          <p>You need an account to complete your purchase.</p>
          <Link to="/login"><Button>Sign In</Button></Link>
          <Link to="/register"><Button variant="secondary">Create Account</Button></Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className={styles.main}>
        <div className={styles.gate}>
          <h2>Your bag is empty</h2>
          <Link to="/shop"><Button>Continue Shopping</Button></Link>
        </div>
      </main>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      ...form,
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
    });
  };

  const subtotal = totalCents();
  const shipping = subtotal >= 15000 ? 0 : 1000; // $10 shipping, free over $150
  const total = subtotal + shipping;

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        <h1 className={styles.title}>Checkout</h1>
        <div className={styles.layout}>
          {/* Form */}
          <form onSubmit={handleSubmit} className={styles.form}>
            <section className={styles.section}>
              <h3>Shipping Information</h3>
              <div className={styles.grid2}>
                <Input label="Full Name" value={form.shippingName} onChange={set('shippingName')} required />
                <Input label="Phone" type="tel" value={form.shippingPhone} onChange={set('shippingPhone')} required />
              </div>
              <Input label="Country" value={form.shippingCountry} onChange={set('shippingCountry')} required />
              <div className={styles.grid2}>
                <Input label="City" value={form.shippingCity} onChange={set('shippingCity')} required />
                <Input label="Street Address" value={form.shippingStreet} onChange={set('shippingStreet')} required />
              </div>
            </section>

            <section className={styles.section}>
              <h3>Payment</h3>
              <div className={styles.paymentOptions}>
                {(['CASH_ON_DELIVERY', 'CARD'] as PaymentMethod[]).map((method) => (
                  <label key={method} className={`${styles.payOpt} ${form.paymentMethod === method ? styles.payActive : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={set('paymentMethod')}
                    />
                    {method === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Credit / Debit Card'}
                  </label>
                ))}
              </div>
              {form.paymentMethod === 'CARD' && (
                <p className={styles.cardNote}>Card payment integration coming soon. Please use Cash on Delivery for now.</p>
              )}
            </section>

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={mutation.isPending}
              disabled={form.paymentMethod === 'CARD'}
            >
              Place Order — {formatPrice(total)}
            </Button>
          </form>

          {/* Summary */}
          <div className={styles.summary}>
            <h3>Order Summary</h3>
            <ul className={styles.summaryItems}>
              {items.map(({ product, quantity }) => (
                <li key={product.id} className={styles.summaryItem}>
                  <div className={styles.summaryImg}>
                    {product.images[0] ? (
                      <img src={product.images[0].url} alt={product.name} />
                    ) : (
                      <div className={styles.summaryImgPlaceholder} />
                    )}
                    <span className={styles.qtyBadge}>{quantity}</span>
                  </div>
                  <div className={styles.summaryDetails}>
                    <p>{product.name}</p>
                    <p>{formatPrice(product.priceCents * quantity, product.currency)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
              <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
