import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { getMyOrders, getOrderById } from '@/api/index';
import { formatPrice, formatDate, getOrderStatusColor } from '@/utils';
import styles from './OrdersPage.module.css';

// ─── Orders List ─────────────────────────────────────────────────────────────

export const OrdersPage: React.FC = () => {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: getMyOrders,
  });

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        <h1 className={styles.title}>My Orders</h1>
        {isLoading ? (
          <div className={styles.loading}>Loading orders...</div>
        ) : !orders?.length ? (
          <div className={styles.empty}>
            <p>No orders yet</p>
            <Link to="/shop" className={styles.shopLink}>Start Shopping →</Link>
          </div>
        ) : (
          <ul className={styles.list}>
            {orders.map((order) => (
              <li key={order.id}>
                <Link to={`/orders/${order.id}`} className={styles.orderRow}>
                  <div className={styles.orderMeta}>
                    <span className={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className={styles.orderDate}>{formatDate(order.createdAt)}</span>
                  </div>
                  <div className={styles.orderItems}>
                    {order.items.slice(0, 2).map((item) => (
                      <span key={item.id} className={styles.itemName}>{item.productNameSnapshot}</span>
                    ))}
                    {order.items.length > 2 && <span className={styles.more}>+{order.items.length - 2} more</span>}
                  </div>
                  <div className={styles.orderRight}>
                    <span className={styles.total}>{formatPrice(order.totalCents)}</span>
                    <span
                      className={styles.status}
                      style={{ color: getOrderStatusColor(order.status) }}
                    >
                      {order.status}
                    </span>
                  </div>
                  <ChevronRight size={16} className={styles.arrow} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
};

// ─── Order Detail ─────────────────────────────────────────────────────────────

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderById(id!),
    enabled: !!id,
  });

  if (isLoading) return <main className={styles.main}><div className={styles.loading}>Loading...</div></main>;
  if (!order) return <main className={styles.main}><div className={styles.loading}>Order not found.</div></main>;

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        <Link to="/orders" className={styles.back}>← My Orders</Link>
        <div className={styles.detailHeader}>
          <div>
            <h1 className={styles.title}>Order #{order.id.slice(0, 8).toUpperCase()}</h1>
            <p className={styles.detailDate}>{formatDate(order.createdAt)}</p>
          </div>
          <span
            className={styles.bigStatus}
            style={{ color: getOrderStatusColor(order.status) }}
          >
            {order.status}
          </span>
        </div>

        <div className={styles.detailLayout}>
          <div>
            <h3 className={styles.sectionLabel}>Items</h3>
            <ul className={styles.itemList}>
              {order.items.map((item) => (
                <li key={item.id} className={styles.itemRow}>
                  <div className={styles.itemImg}>
                    {item.productImageSnapshot ? (
                      <img src={item.productImageSnapshot} alt={item.productNameSnapshot} />
                    ) : (
                      <div className={styles.itemImgPlaceholder} />
                    )}
                  </div>
                  <div className={styles.itemInfo}>
                    <p className={styles.itemName}>{item.productNameSnapshot}</p>
                    <p className={styles.itemQty}>Qty: {item.quantity}</p>
                  </div>
                  <p className={styles.itemTotal}>{formatPrice(item.lineTotalCents)}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.detailSide}>
            <div className={styles.sideCard}>
              <h3 className={styles.sectionLabel}>Shipping Address</h3>
              <address className={styles.address}>
                {order.shippingName}<br />
                {order.shippingStreet}<br />
                {order.shippingCity}, {order.shippingCountry}<br />
                {order.shippingPhone}
              </address>
            </div>
            <div className={styles.sideCard}>
              <h3 className={styles.sectionLabel}>Payment</h3>
              <p>{order.paymentMethod.replace('_', ' ')}</p>
              <p style={{ color: getOrderStatusColor(order.paymentStatus) }}>
                {order.paymentStatus}
              </p>
            </div>
            <div className={styles.sideCard}>
              <h3 className={styles.sectionLabel}>Order Total</h3>
              <div className={styles.totalRow}><span>Subtotal</span><span>{formatPrice(order.subtotalCents)}</span></div>
              <div className={styles.totalRow}><span>Shipping</span><span>{order.shippingFeeCents === 0 ? 'Free' : formatPrice(order.shippingFeeCents)}</span></div>
              <div className={`${styles.totalRow} ${styles.grandTotal}`}><span>Total</span><span>{formatPrice(order.totalCents)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
